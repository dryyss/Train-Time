import type { Payload } from 'payload'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import { ErreurPaiement, type PrestatairePaiement } from '@/lib/paiement'
import { creerPrestataireSimule } from '@/lib/paiement/simulation'
import {
  annulerEtRembourser,
  appliquerDecisionLitige,
  codeInvitation,
  confirmerSeanceEtLibererVersement,
  demarrerPaiement,
  etatComptePaiement,
  litigeDeReservation,
  origineDepuisCode,
  ouvrirComptePaiement,
  ouvrirLitigeEtNotifier,
  recuDeReservation,
  refuserPaiementSimule,
  rejouerVersementsEnAttente,
  revenusDuCoach,
  traiterEvenementPaiement,
  validerPaiementSimule,
  validerSeancesPassees,
  expirerNonPayees,
} from '@/lib/parcours'
import { reserver, type DemandeReservation } from '@/lib/reservations'
import type { Coach, Paiement, Reservation, Sport, Utilisateur } from '@/payload-types'

import { payloadDeTest } from './payload'
import {
  LUNDI_10H,
  LUNDI_11H,
  LUNDI_9H,
  LUNDI_SUIVANT_9H,
  MAINTENANT,
  Monde,
  REGLAGES_DE_TEST,
  heures,
  plusTard,
} from './reservations-aides'

/**
 * Parcours complet avec le paiement simulé : aucun argent, aucun appel réseau, identités fictives.
 * Tarif de test : 50 € (5 000 centimes). Commission standard 15 % : 750 pour la plateforme, 4 250 pour le coach.
 */

let payload: Payload
let monde: Monde
let sport: Sport

const horloge = { maintenant: MAINTENANT }
const MINUTE = 60_000
const ID_INCONNU = '00000000-0000-4000-8000-000000000000'
const APRES_LA_SEANCE = { maintenant: plusTard(LUNDI_11H, heures(2)) }

beforeAll(async () => {
  payload = await payloadDeTest()
  monde = new Monde(payload)
  await payload.updateGlobal({ slug: 'reglages', data: REGLAGES_DE_TEST })
  sport = await monde.sport('Boxe de test')
})

afterAll(async () => {
  await monde.nettoyer()
  await payload.updateGlobal({ slug: 'reglages', data: REGLAGES_DE_TEST })
})

afterEach(() => {
  vi.restoreAllMocks()
})

const coachSportif = (donnees: Parameters<Monde['coach']>[0] = {}) => monde.coach({ sports: [sport.id], ...donnees })

async function reserverOk(
  eleve: Utilisateur,
  coach: Coach,
  surcharge: Partial<DemandeReservation> = {},
  maintenant: Date = MAINTENANT,
): Promise<Reservation> {
  const resultat = await reserver(
    eleve,
    { coachId: coach.id, sportId: sport.id, debut: LUNDI_9H, lieu: 'visio', ...surcharge },
    { maintenant },
  )
  if (!resultat.ok) throw new Error(`Réservation refusée : ${resultat.code}`)
  return resultat.reservation
}

/** Réserve puis paie par la page de paiement simulé. */
async function reserverEtPayer(
  eleve: Utilisateur,
  coach: Coach,
  surcharge: Partial<DemandeReservation> = {},
): Promise<Reservation> {
  const reservation = await reserverOk(eleve, coach, surcharge)
  const paiement = await demarrerPaiement(eleve, reservation.id, horloge)
  if (!paiement.ok) throw new Error(`Paiement refusé : ${paiement.message}`)
  const valide = await validerPaiementSimule(eleve, reservation.id, horloge)
  if (!valide.ok) throw new Error(`Paiement simulé refusé : ${valide.message}`)
  return relire(reservation.id)
}

const relire = (id: string): Promise<Reservation> => payload.findByID({ collection: 'reservations', id, depth: 0 })

async function journal(reservationId: string): Promise<Paiement[]> {
  const { docs } = await payload.find({
    collection: 'paiements',
    where: { reservation: { equals: reservationId } },
    sort: 'createdAt',
    pagination: false,
    depth: 0,
  })
  return docs
}

const lignes = (mouvements: Paiement[], type: Paiement['type'], statut: Paiement['statut']): Paiement[] =>
  mouvements.filter((mouvement) => mouvement.type === type && mouvement.statut === statut)

/** Simulation dont le versement échoue : les fonds ne sont pas encore disponibles chez le prestataire. */
function prestataireSansFonds(): PrestatairePaiement {
  return {
    ...creerPrestataireSimule(),
    async libererVersement() {
      throw new ErreurPaiement('fonds_indisponibles', 'Fonds pas encore disponibles (test).')
    },
  }
}

/** Simulation dont le remboursement échoue. */
function prestataireSansRemboursement(): PrestatairePaiement {
  return {
    ...creerPrestataireSimule(),
    async rembourser() {
      throw new ErreurPaiement('prestataire', 'Remboursement refusé (test).')
    },
  }
}

describe('paiement d’une réservation', () => {
  it('réserve, ouvre le paiement, confirme, et ne journalise qu’un encaissement même si l’événement est rejoué', async () => {
    const { coach, compte: comptePro } = await coachSportif()
    const eleve = await monde.utilisateur()
    const autre = await monde.utilisateur('Sam')
    const reservation = await reserverOk(eleve, coach)
    const envois = vi.spyOn(payload, 'sendEmail')

    // Un autre élève ne peut pas payer cette réservation.
    const refus = await demarrerPaiement(autre, reservation.id, horloge)
    expect(refus).toMatchObject({ ok: false, code: 'introuvable' })

    const premiere = await demarrerPaiement(eleve, reservation.id, horloge)
    expect(premiere.ok).toBe(true)
    if (!premiere.ok) return
    expect(premiere.url).toContain('/paiement-simule/')
    expect(premiere.url).toContain(encodeURIComponent(`/espace/reservations/${reservation.id}?paiement=ok`))
    expect(premiere.url).toContain(encodeURIComponent(`/espace/reservations/${reservation.id}?paiement=annule`))

    // En simulation, le compte de paiement du professionnel est créé au besoin.
    const coachApres = await payload.findByID({ collection: 'coachs', id: coach.id, depth: 0 })
    expect(coachApres.stripeCompteId).toBe(`sim_compte_${coach.id}`)
    expect(coachApres.paiementsActifs).toBe(true)

    // Un second clic réutilise la page ouverte : une seule demande au journal.
    const seconde = await demarrerPaiement(eleve, reservation.id, horloge)
    expect(seconde).toEqual({ ok: true, url: premiere.url })
    expect(lignes(await journal(reservation.id), 'encaissement', 'en_attente')).toHaveLength(1)

    expect(await validerPaiementSimule(autre, reservation.id, horloge)).toMatchObject({ ok: false, code: 'introuvable' })
    expect(await validerPaiementSimule(eleve, reservation.id, horloge)).toEqual({
      ok: true,
      reservationId: reservation.id,
      dejaPayee: false,
    })
    const confirmee = await relire(reservation.id)
    expect(confirmee.statut).toBe('confirmee')
    expect(confirmee.payeeLe).toBe(MAINTENANT.toISOString())

    // L'élève et le professionnel sont prévenus, une fois.
    const destinataires = envois.mock.calls.map(([message]) => message.to)
    expect(destinataires).toEqual([eleve.email, comptePro.email])

    // L'événement rejoué ne refait rien.
    expect(await validerPaiementSimule(eleve, reservation.id, horloge)).toEqual({
      ok: true,
      reservationId: reservation.id,
      dejaPayee: true,
    })
    const mouvements = await journal(reservation.id)
    const encaissements = lignes(mouvements, 'encaissement', 'reussi')
    expect(encaissements).toHaveLength(1)
    expect(encaissements[0]).toMatchObject({ montant: 5000, prestataire: 'simulation' })
    expect(lignes(mouvements, 'remboursement', 'reussi')).toHaveLength(0)
    expect(envois).toHaveBeenCalledTimes(2)

    expect(await demarrerPaiement(eleve, reservation.id, horloge)).toMatchObject({ ok: false, code: 'deja_payee' })
    expect(await refuserPaiementSimule(eleve, reservation.id)).toMatchObject({ ok: false, code: 'deja_payee' })
  })

  it('refuse d’ouvrir le paiement une fois la garde du créneau finie', async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    const reservation = await reserverOk(eleve, coach)
    const tard = { maintenant: plusTard(MAINTENANT, 31 * MINUTE) }
    expect(await demarrerPaiement(eleve, reservation.id, tard)).toMatchObject({ ok: false, code: 'trop_tard' })
    expect(await journal(reservation.id)).toHaveLength(0)
  })

  it('libère le créneau quand l’élève refuse le paiement simulé', async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    const reservation = await reserverOk(eleve, coach)
    await demarrerPaiement(eleve, reservation.id, horloge)
    expect(await refuserPaiementSimule(eleve, reservation.id)).toEqual({ ok: true, reservationId: reservation.id })
    expect((await relire(reservation.id)).statut).toBe('expiree')
    expect(lignes(await journal(reservation.id), 'encaissement', 'reussi')).toHaveLength(0)
  })

  it('rembourse un paiement arrivé après l’expiration quand le créneau a été repris', async () => {
    const { coach } = await coachSportif()
    const premier = await monde.utilisateur('Premier')
    const second = await monde.utilisateur('Second')
    const perdue = await reserverOk(premier, coach)
    await demarrerPaiement(premier, perdue.id, horloge)

    // La garde de 30 minutes passe sans paiement : le créneau est libéré, puis repris et payé par un autre.
    const apres = plusTard(MAINTENANT, 31 * MINUTE)
    const expiration = await expirerNonPayees({ maintenant: apres })
    expect(expiration.ok && expiration.expirees).toBeGreaterThanOrEqual(1)
    expect((await relire(perdue.id)).statut).toBe('expiree')
    const reprise = await reserverOk(second, coach, {}, apres)
    await demarrerPaiement(second, reprise.id, { maintenant: apres })
    expect((await validerPaiementSimule(second, reprise.id, { maintenant: apres })).ok).toBe(true)

    // Le paiement du premier arrive trop tard : il est rendu.
    const tard = { maintenant: plusTard(apres, 2 * MINUTE) }
    expect(await validerPaiementSimule(premier, perdue.id, tard)).toMatchObject({ ok: false, code: 'non_confirmee' })
    expect((await relire(perdue.id)).statut).toBe('expiree')

    let mouvements = await journal(perdue.id)
    const encaissements = lignes(mouvements, 'encaissement', 'reussi')
    expect(encaissements).toHaveLength(1)
    expect(encaissements[0]?.details).toMatchObject({ anomalie: 'creneau_repris_apres_expiration' })
    expect(lignes(mouvements, 'remboursement', 'reussi').map((ligne) => ligne.montant)).toEqual([5000])

    // L'événement rejoué ne rembourse pas une seconde fois.
    await validerPaiementSimule(premier, perdue.id, tard)
    mouvements = await journal(perdue.id)
    expect(lignes(mouvements, 'remboursement', 'reussi')).toHaveLength(1)
    expect(lignes(mouvements, 'encaissement', 'reussi')).toHaveLength(1)
    expect((await relire(reprise.id)).statut).toBe('confirmee')
  })

  it('refuse le paiement tant que le compte de paiement du professionnel n’est pas actif (hors simulation)', async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    const reservation = await reserverOk(eleve, coach)
    const commeStripe: PrestatairePaiement = { ...creerPrestataireSimule(), nom: 'stripe' }
    expect(await demarrerPaiement(eleve, reservation.id, { ...horloge, prestataire: commeStripe })).toMatchObject({
      ok: false,
      code: 'compte_de_paiement_inactif',
    })
    expect(await journal(reservation.id)).toHaveLength(0)
  })
})

describe('annulation et remboursement', () => {
  it('rembourse l’élève selon la politique figée, et verse au coach sa part de ce qui est gardé', async () => {
    const { coach } = await coachSportif({ politiqueAnnulation: 'moderee' })
    const eleve = await monde.utilisateur()
    const reservation = await reserverEtPayer(eleve, coach)

    // 30 heures avant la séance, politique modérée : 50 %.
    const annulation = await annulerEtRembourser(eleve, reservation.id, { maintenant: plusTard(LUNDI_9H, -heures(30)) })
    expect(annulation).toEqual({ ok: true, montantRembourse: 2500, annulePar: 'eleve', remboursement: 'fait' })
    const annulee = await relire(reservation.id)
    expect(annulee.statut).toBe('annulee_eleve')
    expect(annulee.montantRembourse).toBe(2500)

    const mouvements = await journal(reservation.id)
    expect(lignes(mouvements, 'remboursement', 'reussi').map((ligne) => ligne.montant)).toEqual([2500])
    // 2 500 gardés, 15 % de commission (375) : 2 125 pour le coach.
    expect(lignes(mouvements, 'versement', 'reussi').map((ligne) => ligne.montant)).toEqual([2125])

    // Une seconde annulation est refusée et ne rembourse rien de plus.
    expect((await annulerEtRembourser(eleve, reservation.id, horloge)).ok).toBe(false)
    expect(lignes(await journal(reservation.id), 'remboursement', 'reussi')).toHaveLength(1)

    const recu = await recuDeReservation(eleve, reservation.id)
    expect(recu.ok && recu.recu.montantRembourse).toBe(2500)
  })

  it('rembourse tout quand l’élève annule assez tôt', async () => {
    const { coach } = await coachSportif({ politiqueAnnulation: 'moderee' })
    const eleve = await monde.utilisateur()
    const reservation = await reserverEtPayer(eleve, coach)
    expect(await annulerEtRembourser(eleve, reservation.id, horloge)).toEqual({
      ok: true,
      montantRembourse: 5000,
      annulePar: 'eleve',
      remboursement: 'fait',
    })
    const mouvements = await journal(reservation.id)
    expect(lignes(mouvements, 'remboursement', 'reussi').map((ligne) => ligne.montant)).toEqual([5000])
    expect(lignes(mouvements, 'versement', 'reussi')).toHaveLength(0)
  })

  it('rembourse 100 % quand le professionnel annule, même au dernier moment', async () => {
    const { coach, compte: comptePro } = await coachSportif({ politiqueAnnulation: 'stricte' })
    const eleve = await monde.utilisateur()
    const reservation = await reserverEtPayer(eleve, coach)
    const envois = vi.spyOn(payload, 'sendEmail')

    const annulation = await annulerEtRembourser(comptePro, reservation.id, { maintenant: plusTard(LUNDI_9H, -heures(2)) })
    expect(annulation).toEqual({ ok: true, montantRembourse: 5000, annulePar: 'coach', remboursement: 'fait' })
    expect((await relire(reservation.id)).statut).toBe('annulee_coach')
    const mouvements = await journal(reservation.id)
    expect(lignes(mouvements, 'remboursement', 'reussi').map((ligne) => ligne.montant)).toEqual([5000])
    expect(lignes(mouvements, 'versement', 'reussi')).toHaveLength(0)
    expect(envois.mock.calls.map(([message]) => message.to)).toEqual([eleve.email, comptePro.email])
  })

  it('annule sans rien rembourser une réservation jamais payée, et refuse un inconnu', async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    const inconnu = await monde.utilisateur('Inconnu')
    const reservation = await reserverOk(eleve, coach)
    expect(await annulerEtRembourser(inconnu, reservation.id, horloge)).toMatchObject({ ok: false, code: 'introuvable' })
    expect(await annulerEtRembourser(eleve, reservation.id, horloge)).toEqual({
      ok: true,
      montantRembourse: 0,
      annulePar: 'eleve',
      remboursement: 'aucun',
    })
    expect(await journal(reservation.id)).toHaveLength(0)
  })

  it('garde l’annulation et met le remboursement en attente si le prestataire refuse', async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    const reservation = await reserverEtPayer(eleve, coach)
    const annulation = await annulerEtRembourser(eleve, reservation.id, {
      ...horloge,
      prestataire: prestataireSansRemboursement(),
    })
    expect(annulation).toMatchObject({ ok: true, montantRembourse: 5000, remboursement: 'en_attente' })
    expect((await relire(reservation.id)).statut).toBe('annulee_eleve')
    const mouvements = await journal(reservation.id)
    expect(lignes(mouvements, 'remboursement', 'en_attente')).toHaveLength(1)
    expect(lignes(mouvements, 'remboursement', 'reussi')).toHaveLength(0)
  })
})

describe('validation de la séance et versement', () => {
  it('valide la séance et journalise le versement de la part du coach', async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    const reservation = await reserverEtPayer(eleve, coach)

    expect(await confirmerSeanceEtLibererVersement(eleve, reservation.id, horloge)).toMatchObject({
      ok: false,
      code: 'trop_tot',
    })
    expect(await confirmerSeanceEtLibererVersement(eleve, reservation.id, APRES_LA_SEANCE)).toEqual({
      ok: true,
      versement: 'verse',
    })
    expect((await relire(reservation.id)).statut).toBe('terminee')
    const versements = lignes(await journal(reservation.id), 'versement', 'reussi')
    expect(versements).toHaveLength(1)
    expect(versements[0]).toMatchObject({ montant: 4250, reference: `sim_versement_${reservation.id}` })

    // Déjà validée : refus, et toujours un seul versement.
    expect(await confirmerSeanceEtLibererVersement(eleve, reservation.id, APRES_LA_SEANCE)).toMatchObject({
      ok: false,
      code: 'deja_fait',
    })
    expect(lignes(await journal(reservation.id), 'versement', 'reussi')).toHaveLength(1)
  })

  it('laisse la séance terminée et le versement en attente si les fonds sont indisponibles, puis le rejoue', async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    const reservation = await reserverEtPayer(eleve, coach)
    const sansFonds = prestataireSansFonds()

    expect(
      await confirmerSeanceEtLibererVersement(eleve, reservation.id, { ...APRES_LA_SEANCE, prestataire: sansFonds }),
    ).toEqual({ ok: true, versement: 'en_attente' })
    expect((await relire(reservation.id)).statut).toBe('terminee')
    let mouvements = await journal(reservation.id)
    expect(lignes(mouvements, 'versement', 'en_attente')).toHaveLength(1)
    expect(lignes(mouvements, 'versement', 'en_attente')[0]?.details).toMatchObject({ raison: 'fonds_indisponibles' })
    expect(lignes(mouvements, 'versement', 'reussi')).toHaveLength(0)

    // Toujours pas de fonds : rien de plus au journal.
    const encore = await rejouerVersementsEnAttente({ prestataire: sansFonds })
    expect(encore.ok && encore.enAttente).toBeGreaterThanOrEqual(1)
    mouvements = await journal(reservation.id)
    expect(lignes(mouvements, 'versement', 'en_attente')).toHaveLength(1)
    expect(lignes(mouvements, 'versement', 'reussi')).toHaveLength(0)

    // Les fonds arrivent : le versement part, une seule fois.
    const reprise = await rejouerVersementsEnAttente()
    expect(reprise.ok && reprise.verses).toBeGreaterThanOrEqual(1)
    await rejouerVersementsEnAttente()
    mouvements = await journal(reservation.id)
    expect(lignes(mouvements, 'versement', 'reussi').map((ligne) => ligne.montant)).toEqual([4250])
  })

  it('valide automatiquement après le délai des réglages, puis verse, une seule fois', async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    const reservation = await reserverEtPayer(eleve, coach)
    const fin = new Date(reservation.fin)

    // 47 heures après la fin : trop tôt.
    await validerSeancesPassees({ maintenant: plusTard(fin, heures(47)) })
    expect((await relire(reservation.id)).statut).toBe('confirmee')

    const validation = await validerSeancesPassees({ maintenant: plusTard(fin, heures(48)) })
    expect(validation.ok && validation.validees).toBeGreaterThanOrEqual(1)
    expect((await relire(reservation.id)).statut).toBe('terminee')
    expect(lignes(await journal(reservation.id), 'versement', 'reussi').map((ligne) => ligne.montant)).toEqual([4250])

    await validerSeancesPassees({ maintenant: plusTard(fin, heures(49)) })
    await rejouerVersementsEnAttente()
    expect(lignes(await journal(reservation.id), 'versement', 'reussi')).toHaveLength(1)
  })
})

describe('décision de litige', () => {
  const signalement = { motif: 'seance_non_realisee' as const, description: 'Personne n’est venu au rendez-vous.' }

  async function reservationEnLitige() {
    const { coach, compte: comptePro } = await coachSportif()
    const eleve = await monde.utilisateur()
    const reservation = await reserverEtPayer(eleve, coach)
    const ouverture = await ouvrirLitigeEtNotifier(eleve, reservation.id, signalement, APRES_LA_SEANCE)
    if (!ouverture.ok) throw new Error(`Litige refusé : ${ouverture.message}`)
    expect((await relire(reservation.id)).statut).toBe('litige')
    return { coach, comptePro, eleve, reservation, litigeId: ouverture.litige.id }
  }

  const litige = (id: string) => payload.findByID({ collection: 'litiges', id, depth: 0 })

  it('rembourser : rend tout à l’élève, clôt le litige, et ne rembourse pas deux fois', async () => {
    const { eleve, comptePro, reservation, litigeId } = await reservationEnLitige()
    const envois = vi.spyOn(payload, 'sendEmail')
    const demande = { litigeId, decision: 'rembourser' as const, commentaire: 'La séance n’a pas eu lieu.' }

    const resultat = await appliquerDecisionLitige(demande, APRES_LA_SEANCE)
    expect(resultat).toMatchObject({ ok: true, dejaAppliquee: false, montantRembourse: 5000, versement: null })
    expect(await litige(litigeId)).toMatchObject({ statut: 'rembourse', decision: 'La séance n’a pas eu lieu.' })
    expect((await litige(litigeId)).traiteLe).toBeTruthy()
    const apres = await relire(reservation.id)
    expect(apres.statut).toBe('litige')
    expect(apres.montantRembourse).toBe(5000)
    expect(envois.mock.calls.map(([message]) => message.to)).toEqual([eleve.email, comptePro.email])

    expect(await appliquerDecisionLitige(demande, APRES_LA_SEANCE)).toMatchObject({ ok: true, dejaAppliquee: true })
    const mouvements = await journal(reservation.id)
    expect(lignes(mouvements, 'remboursement', 'reussi').map((ligne) => ligne.montant)).toEqual([5000])
    expect(lignes(mouvements, 'versement', 'reussi')).toHaveLength(0)

    // Une autre décision n'est plus possible, et rien n'est versé ensuite.
    expect(
      await appliquerDecisionLitige({ litigeId, decision: 'verser', commentaire: 'Changement d’avis.' }, APRES_LA_SEANCE),
    ).toMatchObject({ ok: false, code: 'statut' })
    await rejouerVersementsEnAttente()
    expect(lignes(await journal(reservation.id), 'versement', 'reussi')).toHaveLength(0)

    const vu = await litigeDeReservation(eleve, reservation.id)
    expect(vu.ok && vu.litige).toMatchObject({ statut: 'rembourse', ouvertParMoi: true, decision: 'La séance n’a pas eu lieu.' })
    const revenus = await revenusDuCoach(comptePro)
    expect(revenus.ok && revenus.mouvements[0]).toMatchObject({ etat: 'rembourse', montantCoach: 0 })
  })

  it('verser : valide la séance et verse la part du coach, une seule fois', async () => {
    const { reservation, litigeId } = await reservationEnLitige()
    const demande = { litigeId, decision: 'verser' as const, commentaire: 'La séance a bien eu lieu.' }

    expect(await appliquerDecisionLitige(demande, APRES_LA_SEANCE)).toMatchObject({
      ok: true,
      dejaAppliquee: false,
      montantRembourse: 0,
      versement: 'verse',
    })
    expect((await litige(litigeId)).statut).toBe('verse_au_coach')
    const apres = await relire(reservation.id)
    expect(apres.statut).toBe('terminee')
    expect(apres.termineeLe).toBe(APRES_LA_SEANCE.maintenant.toISOString())

    expect(await appliquerDecisionLitige(demande, APRES_LA_SEANCE)).toMatchObject({ ok: true, dejaAppliquee: true })
    const mouvements = await journal(reservation.id)
    expect(lignes(mouvements, 'versement', 'reussi').map((ligne) => ligne.montant)).toEqual([4250])
    expect(lignes(mouvements, 'remboursement', 'reussi')).toHaveLength(0)
  })

  it('rejeter : la réservation retrouve son statut d’avant, sans mouvement d’argent', async () => {
    const { reservation, litigeId } = await reservationEnLitige()
    expect(
      await appliquerDecisionLitige({ litigeId, decision: 'rejeter', commentaire: 'Signalement sans objet.' }, APRES_LA_SEANCE),
    ).toMatchObject({ ok: true, dejaAppliquee: false, montantRembourse: 0, versement: null })
    expect((await litige(litigeId)).statut).toBe('rejete')
    expect((await relire(reservation.id)).statut).toBe('confirmee')
    const mouvements = await journal(reservation.id)
    expect(lignes(mouvements, 'versement', 'reussi')).toHaveLength(0)
    expect(lignes(mouvements, 'remboursement', 'reussi')).toHaveLength(0)
  })

  it('laisse le litige ouvert si le remboursement échoue, et refuse une demande incomplète', async () => {
    const { reservation, litigeId } = await reservationEnLitige()
    expect(
      await appliquerDecisionLitige(
        { litigeId, decision: 'rembourser', commentaire: 'La séance n’a pas eu lieu.' },
        { ...APRES_LA_SEANCE, prestataire: prestataireSansRemboursement() },
      ),
    ).toMatchObject({ ok: false, code: 'remboursement_impossible' })
    expect((await litige(litigeId)).statut).toBe('ouvert')
    expect((await relire(reservation.id)).statut).toBe('litige')
    // Aucune ligne en attente : la tâche planifiée ne remboursera pas dans le dos de l'administrateur.
    expect(lignes(await journal(reservation.id), 'remboursement', 'en_attente')).toHaveLength(0)

    expect(await appliquerDecisionLitige({ litigeId, decision: 'verser', commentaire: '   ' })).toMatchObject({
      ok: false,
      code: 'invalide',
    })
    expect(
      await appliquerDecisionLitige({ litigeId: ID_INCONNU, decision: 'verser', commentaire: 'Litige inconnu.' }),
    ).toMatchObject({ ok: false, code: 'introuvable' })
    expect((await litige(litigeId)).statut).toBe('ouvert')
  })
})

describe('revenus, commission et reçu', () => {
  it('calcule les revenus du coach à partir des réservations et du journal', async () => {
    const { coach, compte: comptePro } = await coachSportif()
    const eleve = await monde.utilisateur()
    const aVenir = await reserverEtPayer(eleve, coach, { debut: LUNDI_SUIVANT_9H })
    const versee = await reserverEtPayer(eleve, coach, { debut: LUNDI_9H })
    const enAttente = await reserverEtPayer(eleve, coach, { debut: LUNDI_10H })
    const annulee = await reserverEtPayer(eleve, coach, { debut: LUNDI_11H })
    await reserverOk(eleve, coach, { debut: plusTard(LUNDI_SUIVANT_9H, heures(1)) }) // jamais payée : absente des revenus

    await annulerEtRembourser(eleve, annulee.id, horloge)
    await confirmerSeanceEtLibererVersement(eleve, versee.id, APRES_LA_SEANCE)
    await confirmerSeanceEtLibererVersement(eleve, enAttente.id, { ...APRES_LA_SEANCE, prestataire: prestataireSansFonds() })

    const revenus = await revenusDuCoach(comptePro)
    expect(revenus.ok).toBe(true)
    if (!revenus.ok) return
    expect(revenus.totaux).toEqual({
      aVenir: 4250,
      enAttenteDeVersement: 4250,
      verses: 4250,
      commissions: 1500,
      enLitige: 0,
    })
    expect(revenus.mouvements).toHaveLength(4)
    const etat = (id: string) => revenus.mouvements.find((mouvement) => mouvement.reservationId === id)
    expect(etat(aVenir.id)).toMatchObject({ etat: 'a_venir', montantCoach: 4250, commission: 750, verseLe: null })
    expect(etat(versee.id)).toMatchObject({ etat: 'verse', montantCoach: 4250, commission: 750 })
    expect(etat(versee.id)?.verseLe).toBeTruthy()
    expect(etat(enAttente.id)).toMatchObject({ etat: 'en_attente_de_versement', montantCoach: 4250 })
    expect(etat(annulee.id)).toMatchObject({ etat: 'rembourse', montantCoach: 0, montantRembourse: 5000 })

    // Un élève n'a pas de revenus de coach.
    expect((await revenusDuCoach(eleve)).ok).toBe(false)
  })

  it('applique le taux réduit avec le code d’invitation du coach, et le garde figé', async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    expect(origineDepuisCode(coach.id, 'code-invente')).toBe('plateforme')
    const origine = origineDepuisCode(coach.id, codeInvitation(coach.id))
    expect(origine).toBe('coach')

    const reservation = await reserverOk(eleve, coach, { origine })
    expect(reservation).toMatchObject({ origine: 'coach', tauxCommission: 5, commission: 250, montantCoach: 4750 })

    try {
      // Les réglages changent après la réservation : le taux de la réservation ne bouge pas.
      await payload.updateGlobal({ slug: 'reglages', data: { tauxCommissionClientApporte: 9 } })
      await demarrerPaiement(eleve, reservation.id, horloge)
      expect((await validerPaiementSimule(eleve, reservation.id, horloge)).ok).toBe(true)
      expect(await confirmerSeanceEtLibererVersement(eleve, reservation.id, APRES_LA_SEANCE)).toEqual({
        ok: true,
        versement: 'verse',
      })
    } finally {
      await payload.updateGlobal({ slug: 'reglages', data: REGLAGES_DE_TEST })
    }
    expect(await relire(reservation.id)).toMatchObject({ tauxCommission: 5, commission: 250, montantCoach: 4750 })
    expect(lignes(await journal(reservation.id), 'versement', 'reussi').map((ligne) => ligne.montant)).toEqual([4750])
  })

  it('ne prend aucune commission sur la consultation d’un spécialiste', async () => {
    const { coach, compte: comptePro } = await monde.coach({ metier: 'psychologue', lieux: ['visio'], sports: [] })
    const eleve = await monde.utilisateur()
    const reservation = await reserverEtPayer(eleve, coach, { sportId: null })
    expect(reservation).toMatchObject({ tauxCommission: 0, commission: 0, montantCoach: 5000, statut: 'confirmee' })

    expect(await confirmerSeanceEtLibererVersement(eleve, reservation.id, APRES_LA_SEANCE)).toEqual({
      ok: true,
      versement: 'verse',
    })
    expect(lignes(await journal(reservation.id), 'versement', 'reussi').map((ligne) => ligne.montant)).toEqual([5000])
    const revenus = await revenusDuCoach(comptePro)
    expect(revenus.ok && revenus.totaux).toMatchObject({ verses: 5000, commissions: 0 })
  })

  it('donne un reçu, pas une facture, à l’élève et au professionnel seulement', async () => {
    const { coach, compte: comptePro } = await coachSportif()
    const eleve = await monde.utilisateur('Camille', 'Essai')
    const inconnu = await monde.utilisateur('Inconnu')
    const impayee = await reserverOk(eleve, coach, { debut: LUNDI_10H })
    const reservation = await reserverEtPayer(eleve, coach)

    const recu = await recuDeReservation(eleve, reservation.id)
    expect(recu.ok).toBe(true)
    if (!recu.ok) return
    expect(recu.recu).toMatchObject({
      date: MAINTENANT.toISOString(),
      eleve: { prenom: 'Camille', nom: 'Essai' },
      professionnel: { nom: coach.nomAffiche, metier: 'Coach sportif' },
      prestation: { debut: reservation.debut, fin: reservation.fin, lieu: 'visio' },
      montantPaye: 5000,
      montantRembourse: null,
      mention: 'Reçu de paiement, ne vaut pas facture',
    })
    expect(recu.recu.numero).toBe(`TT-2027-${reservation.id.replace(/-/g, '').slice(0, 8).toUpperCase()}`)
    expect(recu.recu.prestation.libelle).toContain('Boxe de test')

    expect((await recuDeReservation(comptePro, reservation.id)).ok).toBe(true)
    expect(await recuDeReservation(inconnu, reservation.id)).toMatchObject({ ok: false, code: 'introuvable' })
    expect(await recuDeReservation(eleve, impayee.id)).toMatchObject({ ok: false, code: 'statut' })
    expect(await recuDeReservation(eleve, ID_INCONNU)).toMatchObject({ ok: false, code: 'introuvable' })
  })
})

describe('compte de paiement du professionnel', () => {
  it('ouvre le compte, enregistre son identifiant et suit son état', async () => {
    const { coach, compte: comptePro } = await coachSportif()
    const eleve = await monde.utilisateur()

    expect(await etatComptePaiement(comptePro)).toMatchObject({ ok: true, etat: 'absent', prestataire: 'simulation' })
    expect((await ouvrirComptePaiement(eleve)).ok).toBe(false)

    const ouverture = await ouvrirComptePaiement(comptePro)
    expect(ouverture.ok).toBe(true)
    if (!ouverture.ok) return
    expect(ouverture.url.endsWith('/espace/pro/paiements')).toBe(true)
    expect((await payload.findByID({ collection: 'coachs', id: coach.id, depth: 0 })).stripeCompteId).toBe(
      `sim_compte_${coach.id}`,
    )

    expect(await etatComptePaiement(comptePro)).toMatchObject({ ok: true, etat: 'actif', versementsActifs: true })
    expect((await payload.findByID({ collection: 'coachs', id: coach.id, depth: 0 })).paiementsActifs).toBe(true)

    // Le prestataire annonce que le compte ne peut plus recevoir de paiement.
    expect(
      await traiterEvenementPaiement({
        type: 'compte_mis_a_jour',
        evenementId: `evt_test_${coach.id}`,
        compteId: `sim_compte_${coach.id}`,
        etat: { paiementsActifs: false, versementsActifs: false, informationsManquantes: true },
      }),
    ).toEqual({ ok: true, action: 'compte_mis_a_jour' })
    const apres = await payload.findByID({ collection: 'coachs', id: coach.id, depth: 0 })
    expect(apres.paiementsActifs).toBe(false)
    expect(apres.statut).toBe('verifie')

    // Un compte créé par la simulation ne vaut rien chez Stripe : il compte comme absent.
    const commeStripe: PrestatairePaiement = { ...creerPrestataireSimule(), nom: 'stripe' }
    expect(await etatComptePaiement(comptePro, { prestataire: commeStripe })).toMatchObject({ ok: true, etat: 'absent' })
  })

  it('ignore un événement sans effet et un compte inconnu', async () => {
    expect(await traiterEvenementPaiement({ type: 'ignore', evenementId: 'evt_test_ignore', raison: 'test' })).toEqual({
      ok: true,
      action: 'ignore',
    })
    expect(
      await traiterEvenementPaiement({
        type: 'compte_mis_a_jour',
        evenementId: 'evt_test_compte_inconnu',
        compteId: 'sim_compte_inconnu',
        etat: { paiementsActifs: true, versementsActifs: true, informationsManquantes: false },
      }),
    ).toEqual({ ok: true, action: 'ignore' })
  })
})
