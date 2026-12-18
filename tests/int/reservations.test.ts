import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import {
  annulerReservation,
  apercuRemboursement,
  confirmerSeance,
  creneauxDisponibles,
  enregistrerMouvement,
  expirerReservation,
  expirerReservationsNonPayees,
  lireReservation,
  marquerPayee,
  mesReservations,
  ouvrirLitige,
  reservationsDuCoach,
  reserver,
  validerSeancesAutomatiquement,
  type DemandeReservation,
} from '@/lib/reservations'
import type { Coach, Reservation, Sport, Utilisateur } from '@/payload-types'

import { creerAdminDeTest, supprimerAdminDeTest, unique, type AdminConnecte } from './aides'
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

let payload: Payload
let monde: Monde
let admin: AdminConnecte
let sport: Sport
let autreSport: Sport

const horloge = { maintenant: MAINTENANT }
const MINUTE = 60_000
const ID_INCONNU = '00000000-0000-4000-8000-000000000000'

beforeAll(async () => {
  payload = await payloadDeTest()
  monde = new Monde(payload)
  admin = await creerAdminDeTest(payload)
  await payload.updateGlobal({ slug: 'reglages', data: REGLAGES_DE_TEST })
  sport = await monde.sport('Boxe de test')
  autreSport = await monde.sport('Yoga de test')
})

afterAll(async () => {
  await monde.nettoyer()
  await payload.updateGlobal({ slug: 'reglages', data: REGLAGES_DE_TEST })
  await supprimerAdminDeTest(payload, admin)
})

const coachSportif = (donnees: Parameters<Monde['coach']>[0] = {}, statut?: Coach['statut']) =>
  monde.coach({ sports: [sport.id], ...donnees }, statut)

const demande = (coach: Pick<Coach, 'id'>, surcharge: Partial<DemandeReservation> = {}): DemandeReservation => ({
  coachId: coach.id,
  sportId: sport.id,
  debut: LUNDI_9H,
  lieu: 'visio',
  ...surcharge,
})

async function reserverOk(
  eleve: Utilisateur,
  coach: Coach,
  surcharge: Partial<DemandeReservation> = {},
  maintenant: Date = MAINTENANT,
): Promise<Reservation> {
  const resultat = await reserver(eleve, demande(coach, surcharge), { maintenant })
  if (!resultat.ok) throw new Error(`Réservation refusée : ${resultat.code}`)
  return resultat.reservation
}

const evenement = () => `evt_test_${unique()}`

async function payer(reservation: Reservation, maintenant: Date = MAINTENANT): Promise<Reservation> {
  const resultat = await marquerPayee(
    reservation.id,
    { reference: `pay_test_${unique()}`, evenementId: evenement(), prestataire: 'simulation', montant: reservation.prix },
    { maintenant },
  )
  if (!resultat.ok) throw new Error(`Paiement refusé : ${resultat.code}`)
  return resultat.reservation
}

const relire = (id: string) => payload.findByID({ collection: 'reservations', id, depth: 0 })

const mouvements = async (reservationId: string) =>
  (
    await payload.find({
      collection: 'paiements',
      where: { reservation: { equals: reservationId } },
      pagination: false,
      depth: 0,
    })
  ).docs

describe('créneaux disponibles', () => {
  it('renvoie les créneaux réels du coach, dans les délais des réglages', async () => {
    const { coach } = await coachSportif()
    const resultat = await creneauxDisponibles(coach.id, horloge)
    expect(resultat.ok).toBe(true)
    if (!resultat.ok) return
    // Quatre lundis dans les 28 jours, trois créneaux d'une heure entre 9 h et 12 h.
    expect(resultat.creneaux).toHaveLength(12)
    expect(resultat.creneaux[0]?.debut.toISOString()).toBe(LUNDI_9H.toISOString())
    expect(resultat.dureeMinutes).toBe(60)
    expect(resultat.tarifSeance).toBe(5000)
  })

  it("ne renvoie rien pour un coach qui n'est pas vérifié, ni pour un identifiant inconnu", async () => {
    const { coach } = await coachSportif({}, 'en_attente')
    expect(await creneauxDisponibles(coach.id, horloge)).toMatchObject({ ok: false, code: 'coach_indisponible' })
    expect(await creneauxDisponibles('pas-un-identifiant', horloge)).toMatchObject({ ok: false })
    expect(await creneauxDisponibles(ID_INCONNU, horloge)).toMatchObject({ ok: false, code: 'coach_indisponible' })
  })
})

describe('reserver', () => {
  it('crée la réservation en attente de paiement et fige le prix, la commission et la règle', async () => {
    const { coach } = await coachSportif({ tarifSeance: 5000 })
    const eleve = await monde.utilisateur()
    const resultat = await reserver(
      eleve,
      demande(coach, { lieu: 'domicile', adresse: ' 12 rue du Test, Paris ', message: ' Première séance ' }),
      horloge,
    )
    expect(resultat.ok).toBe(true)
    if (!resultat.ok) return
    expect(resultat.reservation).toMatchObject({
      statut: 'en_attente_paiement',
      eleve: eleve.id,
      coach: coach.id,
      sport: sport.id,
      debut: LUNDI_9H.toISOString(),
      fin: LUNDI_10H.toISOString(),
      lieu: 'domicile',
      adresse: '12 rue du Test, Paris',
      message: 'Première séance',
      prix: 5000,
      origine: 'plateforme',
      tauxCommission: 15,
      commission: 750,
      montantCoach: 4250,
      politiqueAnnulation: 'moderee',
      regleAnnulation: { totalJusquaHeures: 48, partielJusquaHeures: 24, partielPourcentage: 50 },
      expireLe: plusTard(MAINTENANT, 30 * MINUTE).toISOString(),
    })

    // Figé : ni un changement des réglages ni un changement de tarif ne touchent la réservation.
    await payload.updateGlobal({ slug: 'reglages', data: { tauxCommissionStandard: 30 } })
    await payload.update({ collection: 'coachs', id: coach.id, data: { tarifSeance: 9000 } })
    try {
      expect(await relire(resultat.reservation.id)).toMatchObject({
        prix: 5000,
        tauxCommission: 15,
        commission: 750,
        montantCoach: 4250,
      })
      // La réservation suivante, elle, prend le nouveau taux et le nouveau tarif.
      const suivante = await reserverOk(await monde.utilisateur(), coach, { debut: LUNDI_10H })
      expect(suivante).toMatchObject({ prix: 9000, tauxCommission: 30, commission: 2700, montantCoach: 6300 })
    } finally {
      await payload.updateGlobal({ slug: 'reglages', data: REGLAGES_DE_TEST })
    }
  })

  it("applique le taux réduit quand l'élève a été apporté par le coach", async () => {
    const { coach } = await coachSportif({ tarifSeance: 3333 })
    const reservation = await reserverOk(await monde.utilisateur(), coach, { origine: 'coach' })
    expect(reservation).toMatchObject({ origine: 'coach', tauxCommission: 5, commission: 167, montantCoach: 3166 })
    expect(reservation.commission + reservation.montantCoach).toBe(reservation.prix)
  })

  it("refuse un coach qui n'est pas vérifié", async () => {
    const eleve = await monde.utilisateur()
    for (const statut of ['brouillon', 'en_attente', 'refuse', 'suspendu'] as const) {
      const { coach } = await coachSportif({}, statut)
      const resultat = await reserver(eleve, demande(coach), horloge)
      expect(resultat, statut).toMatchObject({ ok: false, code: 'coach_indisponible' })
    }
    expect(await reserver(eleve, demande({ id: ID_INCONNU }), horloge)).toMatchObject({
      ok: false,
      code: 'coach_indisponible',
    })
  })

  it('refuse de réserver chez soi-même', async () => {
    const { coach, compte } = await coachSportif()
    expect(await reserver(compte, demande(coach), horloge)).toMatchObject({ ok: false, code: 'propre_coach' })
  })

  it("refuse un sport que le coach ne propose pas, et l'absence de sport pour un coach sportif", async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    const refuse = { ok: false, code: 'sport_non_propose' }
    expect(await reserver(eleve, demande(coach, { sportId: autreSport.id }), horloge)).toMatchObject(refuse)
    expect(await reserver(eleve, demande(coach, { sportId: null }), horloge)).toMatchObject(refuse)
    expect(await reserver(eleve, demande(coach, { sportId: 'boxe' }), horloge)).toMatchObject(refuse)
  })

  it("refuse la salle de l'élève si le coach ne l'a pas déclarée, et tout autre lieu non déclaré", async () => {
    const { coach } = await coachSportif({ lieux: ['visio', 'exterieur'] })
    const eleve = await monde.utilisateur()
    const refuse = { ok: false, code: 'lieu_non_propose' }
    const salle = await reserver(eleve, demande(coach, { lieu: 'salle_client', adresse: 'Salle du Test' }), horloge)
    expect(salle).toMatchObject(refuse)
    if (!salle.ok) expect(salle.message).toContain("n'a pas déclaré")
    expect(await reserver(eleve, demande(coach, { lieu: 'domicile', adresse: '1 rue du Test' }), horloge)).toMatchObject(
      refuse,
    )
    expect(await reserver(eleve, demande(coach, { lieu: 'cabinet' }), horloge)).toMatchObject(refuse)
    expect(await reserver(eleve, demande(coach, { lieu: 'gymnase' as 'visio' }), horloge)).toMatchObject({
      ok: false,
      code: 'invalide',
    })
    // Aucune réservation n'a été créée par ces refus.
    const { totalDocs } = await payload.count({ collection: 'reservations', where: { coach: { equals: coach.id } } })
    expect(totalDocs).toBe(0)
  })

  it("accepte la salle de l'élève quand le coach l'a déclarée", async () => {
    const { coach } = await coachSportif({
      lieux: ['salle_client'],
      precisionsSalle: 'Salles de test où le coach déclare pouvoir exercer.',
    })
    const reservation = await reserverOk(await monde.utilisateur(), coach, {
      lieu: 'salle_client',
      adresse: 'Salle du Test, Paris',
    })
    expect(reservation).toMatchObject({ lieu: 'salle_client', adresse: 'Salle du Test, Paris' })
  })

  it("exige une adresse pour une séance à domicile ou en extérieur, et n'en garde pas pour la visio", async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    const refuse = { ok: false, code: 'adresse_obligatoire' }
    for (const lieu of ['domicile', 'exterieur'] as const) {
      expect(await reserver(eleve, demande(coach, { lieu }), horloge), lieu).toMatchObject(refuse)
      expect(await reserver(eleve, demande(coach, { lieu, adresse: '   ' }), horloge), lieu).toMatchObject(refuse)
    }
    const visio = await reserverOk(eleve, coach, { lieu: 'visio', adresse: '1 rue Inutile' })
    expect(visio.adresse ?? null).toBeNull()
  })

  it("refuse un créneau qui n'est pas exactement un créneau disponible", async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    const refuse = { ok: false, code: 'creneau_indisponible' }
    const tenter = (debut: Date, maintenant: Date = MAINTENANT) =>
      reserver(eleve, demande(coach, { debut }), { maintenant })
    // À cheval sur deux créneaux.
    expect(await tenter(plusTard(LUNDI_9H, 30 * MINUTE))).toMatchObject(refuse)
    // Hors des disponibilités (lundi 13 h, mardi 9 h).
    expect(await tenter(plusTard(LUNDI_9H, heures(4)))).toMatchObject(refuse)
    expect(await tenter(plusTard(LUNDI_9H, heures(24)))).toMatchObject(refuse)
    // Dans le passé, puis avant le délai minimal de 12 heures (dimanche 22 h pour lundi 9 h).
    expect(await tenter(LUNDI_9H, plusTard(LUNDI_9H, heures(1)))).toMatchObject(refuse)
    expect(await tenter(LUNDI_9H, plusTard(LUNDI_9H, -heures(11)))).toMatchObject(refuse)
    // Au-delà de l'horizon de 28 jours (lundi 1er février).
    expect(await tenter(new Date('2027-02-01T08:00:00.000Z'))).toMatchObject(refuse)
    expect(await reserver(eleve, demande(coach, { debut: 'demain matin' }), horloge)).toMatchObject({
      ok: false,
      code: 'invalide',
    })
  })

  it('refuse un message trop long et un compte suspendu', async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    expect(await reserver(eleve, demande(coach, { message: 'a'.repeat(501) }), horloge)).toMatchObject({
      ok: false,
      code: 'invalide',
    })
    expect(await reserver({ ...eleve, suspendu: true }, demande(coach), horloge)).toMatchObject({
      ok: false,
      code: 'compte_suspendu',
    })
  })

  it("limite le nombre de réservations non payées d'un même élève", async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    await reserverOk(eleve, coach, { debut: LUNDI_9H })
    await reserverOk(eleve, coach, { debut: LUNDI_10H })
    await reserverOk(eleve, coach, { debut: LUNDI_11H })
    expect(await reserver(eleve, demande(coach, { debut: LUNDI_SUIVANT_9H }), horloge)).toMatchObject({
      ok: false,
      code: 'trop_de_reservations_en_attente',
    })
    // Une fois la garde des créneaux finie, il peut réserver à nouveau.
    const apresLaGarde = plusTard(MAINTENANT, 31 * MINUTE)
    expect(
      await reserver(eleve, demande(coach, { debut: LUNDI_SUIVANT_9H }), { maintenant: apresLaGarde }),
    ).toMatchObject({ ok: true })
  })
})

describe('double réservation', () => {
  it("n'accepte qu'une seule des réservations lancées en même temps sur le même créneau", async () => {
    const { coach } = await coachSportif()
    const eleves = await Promise.all(Array.from({ length: 6 }, () => monde.utilisateur()))

    const resultats = await Promise.all(eleves.map((eleve) => reserver(eleve, demande(coach), horloge)))

    const reussies = resultats.filter((resultat) => resultat.ok)
    const refusees = resultats.filter((resultat) => !resultat.ok)
    expect(reussies).toHaveLength(1)
    expect(refusees).toHaveLength(5)
    for (const refus of refusees) expect(refus).toMatchObject({ ok: false, code: 'creneau_indisponible' })

    const { totalDocs } = await payload.count({
      collection: 'reservations',
      where: { and: [{ coach: { equals: coach.id } }, { debut: { equals: LUNDI_9H.toISOString() } }] },
    })
    expect(totalDocs).toBe(1)
  })

  it('tient aussi quand deux créneaux voisins sont visés en même temps', async () => {
    const { coach } = await coachSportif()
    const eleves = await Promise.all(Array.from({ length: 8 }, () => monde.utilisateur()))
    // Quatre élèves visent 9 h, quatre visent 10 h, tous en même temps.
    const resultats = await Promise.all(
      eleves.map((eleve, rang) =>
        reserver(eleve, demande(coach, { debut: rang % 2 === 0 ? LUNDI_9H : LUNDI_10H }), horloge),
      ),
    )
    expect(resultats.filter((resultat) => resultat.ok)).toHaveLength(2)
    const debuts = resultats.flatMap((resultat) => (resultat.ok ? [resultat.reservation.debut] : [])).sort()
    expect(debuts).toEqual([LUNDI_9H.toISOString(), LUNDI_10H.toISOString()])
  })

  it('retire le créneau pris de la liste, pour une réservation en attente comme pour une réservation payée', async () => {
    const { coach } = await coachSportif()
    await reserverOk(await monde.utilisateur(), coach, { debut: LUNDI_9H })
    await payer(await reserverOk(await monde.utilisateur(), coach, { debut: LUNDI_10H }))

    const resultat = await creneauxDisponibles(coach.id, horloge)
    expect(resultat.ok).toBe(true)
    if (!resultat.ok) return
    const debuts = resultat.creneaux.map((creneau) => creneau.debut.toISOString())
    expect(debuts).not.toContain(LUNDI_9H.toISOString())
    expect(debuts).not.toContain(LUNDI_10H.toISOString())
    expect(debuts).toContain(LUNDI_11H.toISOString())
    expect(await reserver(await monde.utilisateur(), demande(coach, { debut: LUNDI_10H }), horloge)).toMatchObject({
      ok: false,
      code: 'creneau_indisponible',
    })
  })
})

describe('expiration des réservations non payées', () => {
  it('garde le créneau 30 minutes, puis le libère et passe la réservation à expirée', async () => {
    const { coach } = await coachSportif()
    const second = await monde.utilisateur()
    const reservation = await reserverOk(await monde.utilisateur(), coach)

    // À 29 minutes, le créneau est encore gardé.
    const a29 = plusTard(MAINTENANT, 29 * MINUTE)
    expect(await reserver(second, demande(coach), { maintenant: a29 })).toMatchObject({
      ok: false,
      code: 'creneau_indisponible',
    })
    const avant = await expirerReservationsNonPayees({ maintenant: a29 })
    expect(avant.ok && avant.expirees).not.toContain(reservation.id)
    expect((await relire(reservation.id)).statut).toBe('en_attente_paiement')

    // À 31 minutes, la tâche d'expiration la passe à `expiree`.
    const a31 = plusTard(MAINTENANT, 31 * MINUTE)
    const apres = await expirerReservationsNonPayees({ maintenant: a31 })
    expect(apres.ok && apres.expirees).toContain(reservation.id)
    expect((await relire(reservation.id)).statut).toBe('expiree')

    // Le créneau est de nouveau réservable.
    expect(await reserver(second, demande(coach), { maintenant: a31 })).toMatchObject({ ok: true })
  })

  it("libère le créneau dès la fin de la garde, même si la tâche d'expiration n'est pas encore passée", async () => {
    const { coach } = await coachSportif()
    const reservation = await reserverOk(await monde.utilisateur(), coach)
    const a31 = plusTard(MAINTENANT, 31 * MINUTE)
    expect((await relire(reservation.id)).statut).toBe('en_attente_paiement')
    expect(await reserver(await monde.utilisateur(), demande(coach), { maintenant: a31 })).toMatchObject({ ok: true })
  })

  it('accepte une autre durée de garde et ne touche jamais une réservation payée', async () => {
    const { coach } = await coachSportif()
    const courte = await reserver(await monde.utilisateur(), demande(coach), {
      maintenant: MAINTENANT,
      dureeBlocageMinutes: 5,
    })
    expect(courte.ok && courte.reservation.expireLe).toBe(plusTard(MAINTENANT, 5 * MINUTE).toISOString())

    const payee = await payer(await reserverOk(await monde.utilisateur(), coach, { debut: LUNDI_10H }))
    const resultat = await expirerReservationsNonPayees({ maintenant: plusTard(MAINTENANT, heures(2)) })
    expect(resultat.ok && resultat.expirees).not.toContain(payee.id)
    expect((await relire(payee.id)).statut).toBe('confirmee')
  })

  it('libère tout de suite le créneau quand la page de paiement a expiré', async () => {
    const { coach } = await coachSportif()
    const reservation = await reserverOk(await monde.utilisateur(), coach)
    expect(await expirerReservation(reservation.id)).toMatchObject({ ok: true, reservation: { statut: 'expiree' } })
    expect(await reserver(await monde.utilisateur(), demande(coach), horloge)).toMatchObject({ ok: true })

    const payee = await payer(await reserverOk(await monde.utilisateur(), coach, { debut: LUNDI_10H }))
    expect(await expirerReservation(payee.id)).toMatchObject({ ok: true, reservation: { statut: 'confirmee' } })
  })
})

describe('marquerPayee', () => {
  const paiementDe = (montant: number | null = 5000, prestataire: 'stripe' | 'simulation' = 'stripe') => ({
    reference: `pay_${unique()}`,
    evenementId: evenement(),
    prestataire,
    montant,
  })

  it('confirme la réservation et écrit une ligne au journal', async () => {
    const { coach } = await coachSportif()
    const reservation = await reserverOk(await monde.utilisateur(), coach)
    const paiement = paiementDe(5000, 'simulation')
    const paieLe = plusTard(MAINTENANT, 5 * MINUTE)

    const resultat = await marquerPayee(reservation.id, paiement, { maintenant: paieLe })
    expect(resultat).toMatchObject({
      ok: true,
      dejaTraite: false,
      reservation: { statut: 'confirmee', referencePaiement: paiement.reference, payeeLe: paieLe.toISOString() },
    })
    const journal = await mouvements(reservation.id)
    expect(journal).toHaveLength(1)
    expect(journal[0]).toMatchObject({
      type: 'encaissement',
      statut: 'reussi',
      montant: 5000,
      prestataire: 'simulation',
      reference: paiement.reference,
      evenementId: paiement.evenementId,
    })
  })

  it("est idempotente : le même événement ne produit qu'une ligne, même livré plusieurs fois en même temps", async () => {
    const { coach } = await coachSportif()
    const reservation = await reserverOk(await monde.utilisateur(), coach)
    const paiement = paiementDe()

    const resultats = await Promise.all(Array.from({ length: 4 }, () => marquerPayee(reservation.id, paiement, horloge)))
    expect(resultats.every((resultat) => resultat.ok)).toBe(true)
    expect(resultats.filter((resultat) => resultat.ok && !resultat.dejaTraite)).toHaveLength(1)

    const encore = await marquerPayee(reservation.id, paiement, horloge)
    expect(encore).toMatchObject({ ok: true, dejaTraite: true, reservation: { statut: 'confirmee' } })
    expect(await mouvements(reservation.id)).toHaveLength(1)

    // Un second événement du prestataire pour le même paiement ne crée pas non plus de ligne.
    const autreEvenement = await marquerPayee(reservation.id, { ...paiement, evenementId: evenement() }, horloge)
    expect(autreEvenement).toMatchObject({ ok: true, dejaTraite: true })
    expect(await mouvements(reservation.id)).toHaveLength(1)
  })

  it('accepte un montant non communiqué par le prestataire', async () => {
    const { coach } = await coachSportif()
    const reservation = await reserverOk(await monde.utilisateur(), coach)
    expect(await marquerPayee(reservation.id, paiementDe(null), horloge)).toMatchObject({
      ok: true,
      reservation: { statut: 'confirmee' },
    })
    expect((await mouvements(reservation.id))[0]).toMatchObject({ montant: 5000 })
  })

  it('ne confirme pas si le montant encaissé diffère du prix, et demande de le rendre', async () => {
    const { coach } = await coachSportif()
    const reservation = await reserverOk(await monde.utilisateur(), coach)
    const paiement = paiementDe(100)
    expect(await marquerPayee(reservation.id, paiement, horloge)).toMatchObject({
      ok: false,
      code: 'montant_incorrect',
      montantARembourser: 100,
    })
    expect((await relire(reservation.id)).statut).toBe('en_attente_paiement')
    const journal = await mouvements(reservation.id)
    expect(journal).toHaveLength(1)
    expect(journal[0]).toMatchObject({ montant: 100, details: { anomalie: 'montant_different_du_prix' } })
    // Le même événement relivré ne redemande pas un remboursement.
    expect(await marquerPayee(reservation.id, paiement, horloge)).toMatchObject({ ok: true, dejaTraite: true })
    expect(await mouvements(reservation.id)).toHaveLength(1)
  })

  it('confirme un paiement arrivé après la garde si le créneau est resté libre', async () => {
    const { coach } = await coachSportif()
    const reservation = await reserverOk(await monde.utilisateur(), coach)
    const tard = plusTard(MAINTENANT, 45 * MINUTE)
    await expirerReservationsNonPayees({ maintenant: tard })
    expect((await relire(reservation.id)).statut).toBe('expiree')
    expect((await payer(reservation, tard)).statut).toBe('confirmee')
  })

  it('refuse un paiement arrivé après la garde si le créneau a été repris, et demande de le rendre', async () => {
    const { coach } = await coachSportif()
    const premiere = await reserverOk(await monde.utilisateur(), coach)
    const tard = plusTard(MAINTENANT, 45 * MINUTE)
    const seconde = await reserverOk(await monde.utilisateur(), coach, {}, tard)

    expect(await marquerPayee(premiere.id, paiementDe(), { maintenant: tard })).toMatchObject({
      ok: false,
      code: 'creneau_indisponible',
      montantARembourser: 5000,
    })
    expect((await relire(premiere.id)).statut).not.toBe('confirmee')
    expect(await mouvements(premiere.id)).toHaveLength(1)
    // La seconde réservation, elle, se paie normalement.
    expect((await payer(seconde, tard)).statut).toBe('confirmee')
  })

  it('refuse un paiement sur une réservation annulée, inconnue ou incomplète', async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    const reservation = await reserverOk(eleve, coach)
    await annulerReservation(eleve, reservation.id, horloge)
    const paiement = paiementDe()
    expect(await marquerPayee(reservation.id, paiement, horloge)).toMatchObject({
      ok: false,
      code: 'statut',
      montantARembourser: 5000,
    })
    expect(await marquerPayee(ID_INCONNU, paiement, horloge)).toMatchObject({ ok: false, code: 'introuvable' })
    expect(await marquerPayee(reservation.id, { ...paiement, evenementId: '' }, horloge)).toMatchObject({
      ok: false,
      code: 'invalide',
    })
  })

  it('journalise un versement ou un remboursement une seule fois par événement', async () => {
    const { coach } = await coachSportif()
    const reservation = await payer(await reserverOk(await monde.utilisateur(), coach))
    const versement = {
      reservationId: reservation.id,
      type: 'versement' as const,
      montant: reservation.montantCoach,
      statut: 'reussi' as const,
      prestataire: 'simulation' as const,
      reference: `ver_${unique()}`,
      evenementId: evenement(),
    }
    expect(await enregistrerMouvement(versement)).toMatchObject({ ok: true, dejaEnregistre: false })
    expect(await enregistrerMouvement(versement)).toMatchObject({ ok: true, dejaEnregistre: true })
    expect(await mouvements(reservation.id)).toHaveLength(2)
    expect(await enregistrerMouvement({ ...versement, montant: 12.5, evenementId: evenement() })).toMatchObject({
      ok: false,
      code: 'invalide',
    })
  })
})

describe('annulerReservation', () => {
  const troisJoursAvant = MAINTENANT // 70 heures avant la séance de 9 h
  const douzeHeuresAvant = plusTard(LUNDI_9H, -heures(12))

  it("annule sans remboursement une réservation qui n'était pas payée, et libère le créneau", async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    const reservation = await reserverOk(eleve, coach)
    expect(await annulerReservation(eleve, reservation.id, horloge)).toMatchObject({
      ok: true,
      annulePar: 'eleve',
      montantARembourser: 0,
      reservation: { statut: 'annulee_eleve', montantRembourse: 0, annuleeLe: MAINTENANT.toISOString() },
    })
    expect(await reserver(await monde.utilisateur(), demande(coach), horloge)).toMatchObject({ ok: true })
  })

  it("rembourse l'élève selon la règle figée : tout, la moitié, puis rien", async () => {
    const { coach } = await coachSportif()
    const cas = [
      { heuresAvant: 70, montant: 5000, pourcentage: 100 },
      { heuresAvant: 36, montant: 2500, pourcentage: 50 },
      { heuresAvant: 12, montant: 0, pourcentage: 0 },
    ]
    for (const [rang, { heuresAvant, montant, pourcentage }] of cas.entries()) {
      const debut = [LUNDI_9H, LUNDI_10H, LUNDI_11H][rang]!
      const quand = plusTard(debut, -heures(heuresAvant))
      const eleve = await monde.utilisateur()
      const reservation = await payer(await reserverOk(eleve, coach, { debut }))

      // L'aperçu annonce le même montant, sans rien modifier.
      expect(await apercuRemboursement(eleve, reservation.id, { maintenant: quand }), `aperçu à ${heuresAvant} h`).toMatchObject(
        { ok: true, annulePar: 'eleve', pourcentage, montantRembourse: montant },
      )
      expect((await relire(reservation.id)).statut).toBe('confirmee')

      expect(await annulerReservation(eleve, reservation.id, { maintenant: quand }), `à ${heuresAvant} h`).toMatchObject({
        ok: true,
        annulePar: 'eleve',
        montantARembourser: montant,
        pourcentageRembourse: pourcentage,
        reservation: { statut: 'annulee_eleve', montantRembourse: montant },
      })
    }
  })

  it('garde la règle vue au moment de réserver, même si les réglages changent ensuite', async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    const reservation = await payer(await reserverOk(eleve, coach))
    await payload.updateGlobal({
      slug: 'reglages',
      data: {
        annulation: {
          ...REGLAGES_DE_TEST.annulation,
          moderee: { totalJusquaHeures: 500, partielJusquaHeures: 400, partielPourcentage: 10 },
        },
      },
    })
    try {
      expect(await annulerReservation(eleve, reservation.id, { maintenant: troisJoursAvant })).toMatchObject({
        ok: true,
        montantARembourser: 5000,
      })
    } finally {
      await payload.updateGlobal({ slug: 'reglages', data: REGLAGES_DE_TEST })
    }
  })

  it('rembourse tout quand le coach annule, quel que soit le moment', async () => {
    const { coach, compte } = await coachSportif()
    const reservation = await payer(await reserverOk(await monde.utilisateur(), coach))
    expect(await apercuRemboursement(compte, reservation.id, { maintenant: douzeHeuresAvant })).toMatchObject({
      ok: true,
      annulePar: 'coach',
      pourcentage: 100,
      montantRembourse: 5000,
    })
    expect(await annulerReservation(compte, reservation.id, { maintenant: douzeHeuresAvant })).toMatchObject({
      ok: true,
      annulePar: 'coach',
      montantARembourser: 5000,
      pourcentageRembourse: 100,
      reservation: { statut: 'annulee_coach', montantRembourse: 5000 },
    })
  })

  it('refuse une personne étrangère à la réservation, un autre coach, une séance commencée et une double annulation', async () => {
    const { coach } = await coachSportif()
    const { compte: autreCoach } = await coachSportif()
    const eleve = await monde.utilisateur()
    const reservation = await payer(await reserverOk(eleve, coach))
    const introuvable = { ok: false, code: 'introuvable' }

    expect(await annulerReservation(await monde.utilisateur(), reservation.id, horloge)).toMatchObject(introuvable)
    expect(await apercuRemboursement(await monde.utilisateur(), reservation.id, horloge)).toMatchObject(introuvable)
    expect(await annulerReservation(autreCoach, reservation.id, horloge)).toMatchObject(introuvable)
    expect(await annulerReservation(eleve, 'nimporte-quoi', horloge)).toMatchObject(introuvable)
    const pendant = { maintenant: plusTard(LUNDI_9H, MINUTE) }
    expect(await annulerReservation(eleve, reservation.id, pendant)).toMatchObject({ ok: false, code: 'trop_tard' })
    expect(await apercuRemboursement(eleve, reservation.id, pendant)).toMatchObject({ ok: false, code: 'trop_tard' })
    expect((await relire(reservation.id)).statut).toBe('confirmee')

    expect(await annulerReservation(eleve, reservation.id, horloge)).toMatchObject({ ok: true })
    expect(await annulerReservation(eleve, reservation.id, horloge)).toMatchObject({ ok: false, code: 'statut' })
    expect(await apercuRemboursement(eleve, reservation.id, horloge)).toMatchObject({ ok: false, code: 'statut' })
  })
})

describe('validation de la séance', () => {
  const apresLaSeance = plusTard(LUNDI_10H, heures(1))

  it("l'élève confirme la séance : elle est terminée et le versement est à libérer", async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    const reservation = await payer(await reserverOk(eleve, coach))

    expect(await confirmerSeance(eleve, reservation.id, horloge)).toMatchObject({ ok: false, code: 'trop_tot' })
    expect(await confirmerSeance(await monde.utilisateur(), reservation.id, { maintenant: apresLaSeance })).toMatchObject({
      ok: false,
      code: 'introuvable',
    })

    const resultat = await confirmerSeance(eleve, reservation.id, { maintenant: apresLaSeance })
    expect(resultat).toMatchObject({
      ok: true,
      reservation: { statut: 'terminee', termineeLe: apresLaSeance.toISOString() },
    })
    expect(resultat.ok && resultat.versementsALiberer.map((une) => une.id)).toEqual([reservation.id])
    expect(resultat.ok && resultat.versementsALiberer[0]).toMatchObject({ montantCoach: 4250, coach: coach.id })

    expect(await confirmerSeance(eleve, reservation.id, { maintenant: apresLaSeance })).toMatchObject({
      ok: false,
      code: 'deja_fait',
    })
  })

  it("ne valide pas une séance qui n'a pas été payée, et le coach ne peut pas la valider lui-même", async () => {
    const { coach, compte } = await coachSportif()
    const eleve = await monde.utilisateur()
    const nonPayee = await reserverOk(eleve, coach)
    expect(await confirmerSeance(eleve, nonPayee.id, { maintenant: apresLaSeance })).toMatchObject({
      ok: false,
      code: 'statut',
    })
    const payee = await payer(await reserverOk(eleve, coach, { debut: LUNDI_10H }))
    expect(await confirmerSeance(compte, payee.id, { maintenant: apresLaSeance })).toMatchObject({
      ok: false,
      code: 'introuvable',
    })
  })

  it('valide automatiquement après le délai des réglages, sauf litige ouvert', async () => {
    const { coach } = await coachSportif()
    const eleveEnLitige = await monde.utilisateur()
    const silencieuse = await payer(await reserverOk(await monde.utilisateur(), coach, { debut: LUNDI_9H }))
    const enLitige = await payer(await reserverOk(eleveEnLitige, coach, { debut: LUNDI_10H }))
    const nonPayee = await reserverOk(await monde.utilisateur(), coach, { debut: LUNDI_11H })

    expect(
      await ouvrirLitige(
        eleveEnLitige,
        enLitige.id,
        { motif: 'seance_non_realisee', description: 'Le coach ne s’est pas présenté au rendez-vous.' },
        { maintenant: plusTard(LUNDI_11H, heures(1)) },
      ),
    ).toMatchObject({ ok: true })

    // 47 heures après la fin de la séance de 9 h : trop tôt.
    const tropTot = await validerSeancesAutomatiquement({ maintenant: plusTard(LUNDI_10H, heures(47)) })
    expect(tropTot.ok && tropTot.versementsALiberer.map((une) => une.id)).not.toContain(silencieuse.id)
    expect((await relire(silencieuse.id)).statut).toBe('confirmee')

    // Plus de 48 heures après : la séance sans réponse est validée, pas celle en litige ni celle non payée.
    const quand = plusTard(LUNDI_11H, heures(49))
    const resultat = await validerSeancesAutomatiquement({ maintenant: quand })
    expect(resultat.ok).toBe(true)
    const ids = resultat.ok ? resultat.versementsALiberer.map((une) => une.id) : []
    expect(ids).toContain(silencieuse.id)
    expect(ids).not.toContain(enLitige.id)
    expect(ids).not.toContain(nonPayee.id)
    expect(await relire(silencieuse.id)).toMatchObject({ statut: 'terminee', termineeLe: quand.toISOString() })
    expect((await relire(enLitige.id)).statut).toBe('litige')
    expect((await relire(nonPayee.id)).statut).toBe('en_attente_paiement')

    // Un second passage ne renvoie pas deux fois le même versement.
    const second = await validerSeancesAutomatiquement({ maintenant: quand })
    expect(second.ok && second.versementsALiberer.map((une) => une.id)).not.toContain(silencieuse.id)
  })
})

describe('ouvrirLitige', () => {
  const pendant = plusTard(LUNDI_9H, 30 * MINUTE)
  const motifValide = {
    motif: 'seance_ecourtee' as const,
    description: 'La séance a duré vingt minutes au lieu d’une heure.',
  }

  it('passe une séance payée en litige, pour l’élève comme pour le coach', async () => {
    const { coach, compte } = await coachSportif()
    const eleve = await monde.utilisateur()
    const reservation = await payer(await reserverOk(eleve, coach))

    expect(await ouvrirLitige(eleve, reservation.id, motifValide, horloge)).toMatchObject({ ok: false, code: 'trop_tot' })
    expect(await ouvrirLitige(eleve, reservation.id, motifValide, { maintenant: pendant })).toMatchObject({
      ok: true,
      versementDejaLibere: false,
      reservation: { statut: 'litige' },
      litige: {
        reservation: reservation.id,
        ouvertPar: eleve.id,
        motif: 'seance_ecourtee',
        statut: 'ouvert',
        statutReservationAvant: 'confirmee',
      },
    })
    expect(await ouvrirLitige(compte, reservation.id, motifValide, { maintenant: pendant })).toMatchObject({
      ok: false,
      code: 'deja_fait',
    })

    const autre = await payer(await reserverOk(await monde.utilisateur(), coach, { debut: LUNDI_10H }))
    expect(
      await ouvrirLitige(compte, autre.id, { ...motifValide, motif: 'absence' }, { maintenant: plusTard(LUNDI_10H, MINUTE) }),
    ).toMatchObject({ ok: true, litige: { ouvertPar: compte.id } })
  })

  it('reste possible 48 heures après la validation de la séance, pas au-delà', async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    const termineeLe = plusTard(LUNDI_11H, heures(1))

    const recente = await payer(await reserverOk(eleve, coach, { debut: LUNDI_9H }))
    await confirmerSeance(eleve, recente.id, { maintenant: termineeLe })
    expect(
      await ouvrirLitige(eleve, recente.id, motifValide, { maintenant: plusTard(termineeLe, heures(47)) }),
    ).toMatchObject({ ok: true, versementDejaLibere: true, litige: { statutReservationAvant: 'terminee' } })

    const ancienne = await payer(await reserverOk(eleve, coach, { debut: LUNDI_10H }))
    await confirmerSeance(eleve, ancienne.id, { maintenant: termineeLe })
    expect(
      await ouvrirLitige(eleve, ancienne.id, motifValide, { maintenant: plusTard(termineeLe, heures(48)) }),
    ).toMatchObject({ ok: false, code: 'trop_tard' })
    expect((await relire(ancienne.id)).statut).toBe('terminee')
  })

  it('refuse une personne étrangère, une séance non payée et une demande incomplète', async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur()
    const nonPayee = await reserverOk(eleve, coach)
    expect(await ouvrirLitige(eleve, nonPayee.id, motifValide, { maintenant: pendant })).toMatchObject({
      ok: false,
      code: 'statut',
    })
    const payee = await payer(await reserverOk(eleve, coach, { debut: LUNDI_10H }))
    const apres = { maintenant: plusTard(LUNDI_10H, MINUTE) }
    expect(await ouvrirLitige(await monde.utilisateur(), payee.id, motifValide, apres)).toMatchObject({
      ok: false,
      code: 'introuvable',
    })
    expect(
      await ouvrirLitige(eleve, payee.id, { motif: 'vengeance' as 'autre', description: motifValide.description }, apres),
    ).toMatchObject({ ok: false, code: 'invalide' })
    expect(await ouvrirLitige(eleve, payee.id, { motif: 'autre', description: 'Bof' }, apres)).toMatchObject({
      ok: false,
      code: 'invalide',
    })
    expect((await relire(payee.id)).statut).toBe('confirmee')
  })
})

describe('lecture des réservations', () => {
  it("montre à l'élève ses réservations, et seulement les siennes", async () => {
    const { coach } = await coachSportif()
    const eleve = await monde.utilisateur('Jade', 'Fictive')
    const autre = await monde.utilisateur()
    const reservation = await reserverOk(eleve, coach, { lieu: 'domicile', adresse: '3 allée du Test', message: 'Bonjour' })
    await reserverOk(autre, coach, { debut: LUNDI_10H })

    const miennes = await mesReservations(eleve)
    expect(miennes.ok && miennes.reservations).toHaveLength(1)
    expect(miennes.ok && miennes.reservations[0]).toMatchObject({
      id: reservation.id,
      statut: 'en_attente_paiement',
      adresse: '3 allée du Test',
      message: 'Bonjour',
      prix: 5000,
      sport: { id: sport.id, slug: sport.slug },
      coach: { id: coach.id, slug: coach.slug, nomAffiche: coach.nomAffiche, metier: 'coach_sportif' },
      avis: null,
    })
    // Rien du compte du coach ni du partage du prix ne sort dans la vue de l'élève.
    const brut = JSON.stringify(miennes)
    for (const interdit of ['utilisateur', 'stripeCompteId', 'motifRefus', 'precisionsSalle', 'montantCoach', 'commission']) {
      expect(brut, interdit).not.toContain(interdit)
    }

    expect(await lireReservation(eleve, reservation.id)).toMatchObject({ ok: true, role: 'eleve' })
    expect(await lireReservation(autre, reservation.id)).toMatchObject({ ok: false, code: 'introuvable' })
    expect(await lireReservation(eleve, 'x')).toMatchObject({ ok: false, code: 'introuvable' })
  })

  it("ne montre l'adresse, le message et le nom de l'élève au coach qu'une fois la réservation payée", async () => {
    const { coach, compte } = await coachSportif()
    const eleve = await monde.utilisateur('Noa', 'Inventee')
    const reservation = await reserverOk(eleve, coach, {
      lieu: 'domicile',
      adresse: '7 impasse du Test, Paris',
      message: 'Code de la porte : fictif',
    })

    const avant = await reservationsDuCoach(compte)
    expect(avant.ok && avant.reservations).toHaveLength(1)
    expect(avant.ok && avant.reservations[0]).toMatchObject({
      id: reservation.id,
      adresse: null,
      message: null,
      eleve: { prenom: 'Noa', nom: null },
      montantCoach: 4250,
      commission: 750,
    })
    expect(JSON.stringify(avant)).not.toContain('impasse du Test')
    expect(await lireReservation(compte, reservation.id)).toMatchObject({
      ok: true,
      role: 'coach',
      reservation: { adresse: null },
    })

    await payer(reservation)
    const apres = await reservationsDuCoach(compte)
    expect(apres.ok && apres.reservations[0]).toMatchObject({
      statut: 'confirmee',
      adresse: '7 impasse du Test, Paris',
      message: 'Code de la porte : fictif',
      eleve: { prenom: 'Noa', nom: 'Inventee' },
    })
    // Jamais l'e-mail ni l'identifiant de connexion de l'élève.
    expect(JSON.stringify(apres)).not.toContain(eleve.email)
    expect(JSON.stringify(apres)).not.toContain(eleve.auth0Id)

    expect(await reservationsDuCoach(eleve)).toMatchObject({ ok: false, code: 'introuvable' })
  })
})

describe('spécialistes (diététicien, psychologue, préparateur mental)', () => {
  const psychologue = (donnees: Parameters<Monde['coach']>[0] = {}) =>
    monde.coach({
      metier: 'psychologue',
      sports: [],
      tarifSeance: 6000,
      lieux: ['visio'],
      rayonKm: null,
      ...donnees,
    })

  it('se réserve sans sport, avec le taux des spécialistes figé à 0', async () => {
    const { coach } = await psychologue()
    const eleve = await monde.utilisateur()
    const resultat = await reserver(eleve, { coachId: coach.id, debut: LUNDI_9H, lieu: 'visio' }, horloge)
    expect(resultat.ok).toBe(true)
    if (!resultat.ok) return
    expect(resultat.reservation.sport ?? null).toBeNull()
    expect(resultat.reservation).toMatchObject({ prix: 6000, tauxCommission: 0, commission: 0, montantCoach: 6000 })
    // L'origine ne change rien pour un spécialiste.
    const apporte = await reserverOk(await monde.utilisateur(), coach, {
      sportId: null,
      debut: LUNDI_10H,
      origine: 'coach',
    })
    expect(apporte).toMatchObject({ tauxCommission: 0, commission: 0, montantCoach: 6000 })

    const vue = await mesReservations(eleve)
    expect(vue.ok && vue.reservations[0]).toMatchObject({ sport: null, coach: { metier: 'psychologue' } })
  })

  it('fige le taux des spécialistes lu dans les réglages, pas celui des coachs sportifs', async () => {
    const { coach } = await psychologue()
    await payload.updateGlobal({ slug: 'reglages', data: { tauxCommissionSpecialiste: 10 } })
    try {
      const reservation = await reserverOk(await monde.utilisateur(), coach, { sportId: null })
      expect(reservation).toMatchObject({ tauxCommission: 10, commission: 600, montantCoach: 5400 })
      await payload.updateGlobal({ slug: 'reglages', data: { tauxCommissionSpecialiste: 0 } })
      expect(await relire(reservation.id)).toMatchObject({ tauxCommission: 10, commission: 600 })
    } finally {
      await payload.updateGlobal({ slug: 'reglages', data: REGLAGES_DE_TEST })
    }
  })

  it("refuse le cabinet s'il n'est pas déclaré, et la salle de l'élève pour un spécialiste", async () => {
    const { coach } = await psychologue({ lieux: ['visio'] })
    const eleve = await monde.utilisateur()
    const refuse = { ok: false, code: 'lieu_non_propose' }
    expect(await reserver(eleve, { coachId: coach.id, debut: LUNDI_9H, lieu: 'cabinet' }, horloge)).toMatchObject(refuse)
    const salle = await reserver(
      eleve,
      { coachId: coach.id, debut: LUNDI_9H, lieu: 'salle_client', adresse: 'Salle du Test' },
      horloge,
    )
    expect(salle).toMatchObject(refuse)
    if (!salle.ok) expect(salle.message).toContain('coach sportif')
    // Un sport qui n'est pas sur la fiche est refusé lui aussi.
    expect(
      await reserver(eleve, { coachId: coach.id, sportId: sport.id, debut: LUNDI_9H, lieu: 'visio' }, horloge),
    ).toMatchObject({ ok: false, code: 'sport_non_propose' })
  })

  it("ne communique l'adresse du cabinet à l'élève qu'une fois la réservation payée", async () => {
    const adresseCabinet = '5 place du Cabinet Fictif, Paris'
    const { coach, compte } = await psychologue({ lieux: ['cabinet', 'visio'], adresseCabinet })
    const eleve = await monde.utilisateur()
    const reservation = await reserverOk(eleve, coach, {
      sportId: null,
      lieu: 'cabinet',
      // Une adresse saisie par l'élève est ignorée : c'est celle du professionnel qui compte.
      adresse: 'Adresse inventée par l’élève',
    })
    expect(reservation).toMatchObject({ lieu: 'cabinet', adresse: adresseCabinet })

    const avant = await mesReservations(eleve)
    expect(avant.ok && avant.reservations[0]).toMatchObject({ lieu: 'cabinet', adresse: null })
    expect(JSON.stringify(avant)).not.toContain('Cabinet Fictif')
    expect(await lireReservation(eleve, reservation.id)).toMatchObject({ ok: true, reservation: { adresse: null } })
    // Le professionnel, lui, voit sa propre adresse.
    const cote = await reservationsDuCoach(compte)
    expect(cote.ok && cote.reservations[0]).toMatchObject({ adresse: adresseCabinet, message: null })

    await payer(reservation)
    const apres = await mesReservations(eleve)
    expect(apres.ok && apres.reservations[0]).toMatchObject({ statut: 'confirmee', adresse: adresseCabinet })
  })
})

describe("contrôle d'accès des collections", () => {
  it('ferme les réservations, les paiements et les litiges à tout ce qui n’est pas administrateur', async () => {
    const { coach } = await coachSportif()
    const reservation = await payer(await reserverOk(await monde.utilisateur(), coach))

    for (const collection of ['reservations', 'paiements', 'litiges'] as const) {
      await expect(payload.find({ collection, overrideAccess: false }), collection).rejects.toThrow()
      const lu = await payload.find({ collection, overrideAccess: false, user: admin, limit: 1 })
      expect(Array.isArray(lu.docs), collection).toBe(true)
    }
    await expect(
      payload.findByID({ collection: 'reservations', id: reservation.id, overrideAccess: false }),
    ).rejects.toThrow()
    const vueAdmin = await payload.findByID({
      collection: 'reservations',
      id: reservation.id,
      overrideAccess: false,
      user: admin,
      depth: 0,
    })
    expect(vueAdmin.id).toBe(reservation.id)
  })

  it('empêche un administrateur de supprimer une réservation, de retoucher un montant ou de modifier le journal', async () => {
    const { coach } = await coachSportif()
    const reservation = await payer(await reserverOk(await monde.utilisateur(), coach))

    await expect(
      payload.delete({ collection: 'reservations', id: reservation.id, overrideAccess: false, user: admin }),
    ).rejects.toThrow()
    // Les champs figés sont ignorés à la modification : le prix ne bouge pas.
    await payload.update({
      collection: 'reservations',
      id: reservation.id,
      overrideAccess: false,
      user: admin,
      data: { prix: 1, commission: 0, montantCoach: 1, adresse: 'Adresse corrigée' },
    })
    expect(await relire(reservation.id)).toMatchObject({
      prix: 5000,
      commission: 750,
      montantCoach: 4250,
      adresse: 'Adresse corrigée',
    })

    // Le journal des paiements est en lecture seule, même pour un administrateur.
    const [ligne] = await mouvements(reservation.id)
    await expect(
      payload.update({ collection: 'paiements', id: ligne!.id, overrideAccess: false, user: admin, data: { montant: 1 } }),
    ).rejects.toThrow()
    await expect(
      payload.delete({ collection: 'paiements', id: ligne!.id, overrideAccess: false, user: admin }),
    ).rejects.toThrow()
  })
})
