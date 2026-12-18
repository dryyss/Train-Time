import type { Payload } from 'payload'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import { POST as recevoirEvenement } from '@/app/api/paiement/evenements/route'
import { GET as tachesFrequentes } from '@/app/api/taches/frequent/route'
import { GET as tachesQuotidiennes } from '@/app/api/taches/quotidien/route'
import { badgesDuCoach } from '@/lib/coachs/badges'
import { PROFESSIONNELS_DEMO, chargerDonneesDemo, refusDonneesDemo } from '@/lib/demo'
import { ENTETE_SIGNATURE_SIMULATION, referencePaiementSimule, signerEvenementSimule } from '@/lib/paiement'
import {
  accesTache,
  demarrerPaiement,
  envoyerRappels,
  expirerNonPayees,
  purgerDonnees,
  rejouerRemboursementsEnAttente,
  validerPaiementSimule,
  annulerEtRembourser,
} from '@/lib/parcours'
import { ErreurPaiement, type PrestatairePaiement } from '@/lib/paiement'
import { creerPrestataireSimule } from '@/lib/paiement/simulation'
import { reserver } from '@/lib/reservations'
import type { Coach, Paiement, Reservation, Sport, Utilisateur } from '@/payload-types'

import { supprimerComptesDeTest } from './aides'
import { payloadDeTest } from './payload'
import { LUNDI_9H, MAINTENANT, Monde, REGLAGES_DE_TEST, heures, plusTard } from './reservations-aides'

/** Tâches planifiées, routes, rappels et données de démonstration. Identités fictives, paiement simulé. */

let payload: Payload
let monde: Monde
let sport: Sport

const horloge = { maintenant: MAINTENANT }
const MINUTE = 60_000
const SECRET_TACHES = 'secret-de-test-des-taches-planifiees'

beforeAll(async () => {
  payload = await payloadDeTest()
  monde = new Monde(payload)
  await payload.updateGlobal({ slug: 'reglages', data: REGLAGES_DE_TEST })
  sport = await monde.sport('Yoga de test')
})

afterAll(async () => {
  await monde.nettoyer()
  await supprimerComptesDeTest(payload, 'demo|')
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})

async function reserverOk(eleve: Utilisateur, coach: Coach): Promise<Reservation> {
  const resultat = await reserver(
    eleve,
    { coachId: coach.id, sportId: sport.id, debut: LUNDI_9H, lieu: 'domicile', adresse: '12 rue des Essais, 75011 Paris' },
    horloge,
  )
  if (!resultat.ok) throw new Error(`Réservation refusée : ${resultat.code}`)
  return resultat.reservation
}

async function reserverEtPayer(eleve: Utilisateur, coach: Coach): Promise<Reservation> {
  const reservation = await reserverOk(eleve, coach)
  await demarrerPaiement(eleve, reservation.id, horloge)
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

const requeteEvenement = (corps: string, signature?: string): Request =>
  new Request('http://localhost/api/paiement/evenements', {
    method: 'POST',
    body: corps,
    headers: signature ? { [ENTETE_SIGNATURE_SIMULATION]: signature } : {},
  })

const requeteTache = (groupe: string, autorisation?: string): Request =>
  new Request(`http://localhost/api/taches/${groupe}`, { headers: autorisation ? { authorization: autorisation } : {} })

describe('route des événements de paiement', () => {
  it('répond 400 quand la signature est absente ou fausse, et ne confirme rien', async () => {
    const { coach } = await monde.coach({ sports: [sport.id] })
    const eleve = await monde.utilisateur()
    const reservation = await reserverOk(eleve, coach)
    const signe = signerEvenementSimule({
      type: 'paiement_reussi',
      reservationId: reservation.id,
      reference: referencePaiementSimule(reservation.id),
      montant: reservation.prix,
    })

    expect((await recevoirEvenement(requeteEvenement(signe.corps))).status).toBe(400)
    expect((await recevoirEvenement(requeteEvenement(signe.corps, 'signature-inventee'))).status).toBe(400)
    // Corps modifié après la signature : refusé aussi.
    const falsifie = signe.corps.replace(String(reservation.prix), '1')
    expect((await recevoirEvenement(requeteEvenement(falsifie, signe.signature))).status).toBe(400)
    expect((await relire(reservation.id)).statut).toBe('en_attente_paiement')
    expect(await journal(reservation.id)).toHaveLength(0)

    // Le même événement, bien signé : 200, réservation confirmée, une seule ligne même rejoué.
    const reponse = await recevoirEvenement(requeteEvenement(signe.corps, signe.signature))
    expect(reponse.status).toBe(200)
    expect(await reponse.json()).toEqual({ recu: true })
    expect((await recevoirEvenement(requeteEvenement(signe.corps, signe.signature))).status).toBe(200)
    expect((await relire(reservation.id)).statut).toBe('confirmee')
    expect((await journal(reservation.id)).filter((ligne) => ligne.type === 'encaissement')).toHaveLength(1)
  })

  it('répond 503 quand aucun prestataire n’est permis (simulation en production)', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('STRIPE_SECRET_KEY', '')
    expect((await recevoirEvenement(requeteEvenement('{}', 'peu-importe'))).status).toBe(503)
  })
})

describe('tâches planifiées', () => {
  it('refuse tout sans CRON_SECRET (503), et un mauvais en-tête (401)', async () => {
    vi.stubEnv('CRON_SECRET', '')
    expect((await tachesQuotidiennes(requeteTache('quotidien'))).status).toBe(503)
    expect((await tachesFrequentes(requeteTache('frequent', 'Bearer nimporte-quoi'))).status).toBe(503)

    vi.stubEnv('CRON_SECRET', SECRET_TACHES)
    expect((await tachesQuotidiennes(requeteTache('quotidien'))).status).toBe(401)
    expect((await tachesFrequentes(requeteTache('frequent', 'Bearer mauvais-secret'))).status).toBe(401)
    expect((await tachesFrequentes(requeteTache('frequent', SECRET_TACHES))).status).toBe(401)

    expect(accesTache(null, {})).toBe('non_configure')
    expect(accesTache(`Bearer ${SECRET_TACHES}`, { CRON_SECRET: '   ' })).toBe('non_configure')
    expect(accesTache(`Bearer ${SECRET_TACHES}`, { CRON_SECRET: SECRET_TACHES })).toBe('ok')
    expect(accesTache(`bearer ${SECRET_TACHES}`, { CRON_SECRET: SECRET_TACHES })).toBe('refuse')
  })

  it('lance les tâches avec le bon en-tête, et peut être relancée sans dommage', async () => {
    vi.stubEnv('CRON_SECRET', SECRET_TACHES)
    for (const lancer of [tachesFrequentes, tachesQuotidiennes, tachesQuotidiennes]) {
      const reponse = await lancer(requeteTache('x', `Bearer ${SECRET_TACHES}`))
      expect(reponse.status).toBe(200)
      const corps = (await reponse.json()) as { ok: boolean; taches: Record<string, unknown> }
      expect(corps.ok).toBe(true)
      expect(Object.keys(corps.taches)).toEqual(
        expect.arrayContaining([
          'expirerNonPayees',
          'validerSeancesPassees',
          'rejouerVersementsEnAttente',
          'rejouerRemboursementsEnAttente',
        ]),
      )
    }
  })

  it('expire les réservations impayées une seule fois et prévient l’élève', async () => {
    const { coach } = await monde.coach({ sports: [sport.id] })
    const eleve = await monde.utilisateur()
    const reservation = await reserverOk(eleve, coach)
    const envois = vi.spyOn(payload, 'sendEmail')

    const avant = await expirerNonPayees({ maintenant: plusTard(MAINTENANT, 29 * MINUTE) })
    expect(avant).toEqual({ ok: true, expirees: 0 })
    expect((await relire(reservation.id)).statut).toBe('en_attente_paiement')

    const apres = { maintenant: plusTard(MAINTENANT, 31 * MINUTE) }
    expect(await expirerNonPayees(apres)).toEqual({ ok: true, expirees: 1 })
    expect((await relire(reservation.id)).statut).toBe('expiree')
    expect(await expirerNonPayees(apres)).toEqual({ ok: true, expirees: 0 })
    expect(envois.mock.calls.map(([message]) => message.to)).toEqual([eleve.email])
    expect(String(envois.mock.calls[0]?.[0].text)).not.toContain('12 rue des Essais')
  })

  it('rejoue un remboursement resté en attente, une seule fois', async () => {
    const { coach } = await monde.coach({ sports: [sport.id] })
    const eleve = await monde.utilisateur()
    const reservation = await reserverEtPayer(eleve, coach)
    const sansRemboursement: PrestatairePaiement = {
      ...creerPrestataireSimule(),
      async rembourser() {
        throw new ErreurPaiement('prestataire', 'Remboursement refusé (test).')
      },
    }
    expect(await annulerEtRembourser(eleve, reservation.id, { ...horloge, prestataire: sansRemboursement })).toMatchObject({
      ok: true,
      remboursement: 'en_attente',
    })

    const encore = await rejouerRemboursementsEnAttente({ prestataire: sansRemboursement })
    expect(encore.ok && encore.enAttente).toBeGreaterThanOrEqual(1)
    const reprise = await rejouerRemboursementsEnAttente()
    expect(reprise.ok && reprise.rembourses).toBeGreaterThanOrEqual(1)
    await rejouerRemboursementsEnAttente()

    const mouvements = (await journal(reservation.id)).filter((ligne) => ligne.type === 'remboursement')
    expect(mouvements.filter((ligne) => ligne.statut === 'reussi').map((ligne) => ligne.montant)).toEqual([5000])
    expect(mouvements.filter((ligne) => ligne.statut === 'en_attente')).toHaveLength(1)
  })

  it('envoie le rappel de la veille et la demande de confirmation une seule fois, puis purge les marques', async () => {
    const { coach, compte: comptePro } = await monde.coach({ sports: [sport.id] })
    const eleve = await monde.utilisateur()
    const reservation = await reserverEtPayer(eleve, coach)
    const envois = vi.spyOn(payload, 'sendEmail')
    const pour = (email: string) => envois.mock.calls.filter(([message]) => message.to === email)

    // Trop tôt (trois jours avant) : rien.
    await envoyerRappels(horloge)
    expect(pour(eleve.email)).toHaveLength(0)

    const veille = { maintenant: plusTard(LUNDI_9H, -heures(24)) }
    const rappel = await envoyerRappels(veille)
    expect(rappel.ok && rappel.rappels).toBeGreaterThanOrEqual(1)
    expect(pour(eleve.email)).toHaveLength(1)
    expect(pour(comptePro.email)).toHaveLength(1)
    // Séance payée : l'adresse du rendez-vous figure dans le rappel.
    expect(String(pour(eleve.email)[0]?.[0].text)).toContain('12 rue des Essais')

    await envoyerRappels(veille)
    await envoyerRappels({ maintenant: plusTard(LUNDI_9H, -heures(20)) })
    expect(pour(eleve.email)).toHaveLength(1)

    const passee = { maintenant: plusTard(new Date(reservation.fin), heures(1)) }
    const confirmation = await envoyerRappels(passee)
    expect(confirmation.ok && confirmation.confirmations).toBeGreaterThanOrEqual(1)
    await envoyerRappels(passee)
    expect(pour(eleve.email)).toHaveLength(2)
    expect(String(pour(eleve.email)[1]?.[0].text)).not.toContain('12 rue des Essais')
    expect(pour(comptePro.email)).toHaveLength(1)

    // Les marques de plus de 60 jours sont purgées, pas les récentes.
    expect(await purgerDonnees(passee)).toMatchObject({ ok: true, marques: 0 })
    const purge = await purgerDonnees({ maintenant: plusTard(passee.maintenant, heures(24 * 90)) })
    expect(purge.ok && purge.marques).toBeGreaterThanOrEqual(2)
  })
})

describe('données de démonstration', () => {
  const LOCALE = 'postgresql://traintime:traintime@127.0.0.1:54329/traintime_test_d'
  const DISTANTE = 'postgresql://utilisateur:motdepasse@ep-exemple.eu-central-1.aws.neon.tech/base'

  it('sont refusées en production et hors base locale', async () => {
    expect(refusDonneesDemo({ NODE_ENV: 'test', DATABASE_URL: LOCALE })).toBeNull()
    expect(refusDonneesDemo({ NODE_ENV: 'development', DATABASE_URL: 'postgresql://u:p@localhost:5432/base' })).toBeNull()
    expect(refusDonneesDemo({ NODE_ENV: 'production', DATABASE_URL: LOCALE })).toContain('production')
    expect(refusDonneesDemo({ NODE_ENV: 'test', DATABASE_URL: DISTANTE })).toContain('neon.tech')
    expect(refusDonneesDemo({ NODE_ENV: 'test', DATABASE_URL: 'postgresql://u:p@postgres:5432/base' })).not.toBeNull()
    expect(refusDonneesDemo({ NODE_ENV: 'test' })).not.toBeNull()

    await supprimerComptesDeTest(payload, 'demo|')
    await expect(chargerDonneesDemo({ env: { NODE_ENV: 'test', DATABASE_URL: DISTANTE } })).rejects.toThrow(/base locale/)
    await expect(chargerDonneesDemo({ env: { NODE_ENV: 'production', DATABASE_URL: LOCALE } })).rejects.toThrow(
      /production/,
    )
    const { totalDocs } = await payload.count({ collection: 'utilisateurs', where: { auth0Id: { contains: 'demo|' } } })
    expect(totalDocs).toBe(0)
  })

  it('créent des professionnels fictifs et vérifiés, sans avis, et peuvent être relancées', async () => {
    await supprimerComptesDeTest(payload, 'demo|')
    const premier = await chargerDonneesDemo()
    expect(premier.professionnelsCrees).toBe(PROFESSIONNELS_DEMO.length)
    expect(PROFESSIONNELS_DEMO.length).toBeGreaterThanOrEqual(12)
    const second = await chargerDonneesDemo()
    expect(second).toMatchObject({ professionnelsCrees: 0, professionnelsDejaPresents: PROFESSIONNELS_DEMO.length })

    const { docs: comptes } = await payload.find({
      collection: 'utilisateurs',
      where: { auth0Id: { contains: 'demo|' } },
      pagination: false,
      depth: 0,
    })
    expect(comptes).toHaveLength(PROFESSIONNELS_DEMO.length)
    for (const compte of comptes) {
      expect(compte.email.endsWith('@demo.traintime.test')).toBe(true)
      expect(compte.roles).toContain('coach')
      // Personne n'accepte les conditions à la place d'un compte, même fictif.
      expect(compte.conditionsAccepteesLe ?? null).toBeNull()
    }
    // Les deux coachs de la connexion de démonstration ont un profil.
    expect(comptes.map((compte) => compte.auth0Id)).toEqual(expect.arrayContaining(['demo|coach', 'demo|coach-bis']))

    const { docs: coachs } = await payload.find({
      collection: 'coachs',
      where: { utilisateur: { in: comptes.map((compte) => compte.id) } },
      pagination: false,
      depth: 0,
    })
    expect(coachs).toHaveLength(PROFESSIONNELS_DEMO.length)
    for (const coach of coachs) {
      expect(coach.statut).toBe('verifie')
      expect(coach.nomAffiche).toContain('(démo)')
      expect(coach.photo ?? null).toBeNull()
      expect(coach.noteMoyenne ?? null).toBeNull()
      expect(coach.nombreAvis ?? 0).toBe(0)
      expect(coach.latitude).toBeTypeOf('number')
      expect((coach.disponibilites ?? []).length).toBeGreaterThan(0)
      expect(coach.tarifSeance).toBeGreaterThanOrEqual(3000)
      if (coach.metier !== 'coach_sportif') expect(coach.lieux ?? []).not.toContain('salle_client')
    }
    expect(new Set(coachs.map((coach) => coach.metier))).toEqual(
      new Set(['coach_sportif', 'dieteticien', 'psychologue', 'preparateur_mental']),
    )
    expect(new Set(coachs.map((coach) => coach.codeCommune)).size).toBeGreaterThanOrEqual(8)
    const avecSalle = coachs.filter((coach) => (coach.lieux ?? []).includes('salle_client'))
    expect(avecSalle.length).toBeGreaterThanOrEqual(1)
    expect(avecSalle.length).toBeLessThan(coachs.filter((coach) => coach.metier === 'coach_sportif').length)

    const badges = coachs.flatMap((coach) => badgesDuCoach(coach).map((badge) => badge.cle))
    expect(badges).toEqual(expect.arrayContaining(['controle', 'assurance', 'fondateur', 'nouveau']))

    const { totalDocs: avis } = await payload.count({
      collection: 'avis',
      where: { coach: { in: coachs.map((coach) => coach.id) } },
    })
    expect(avis).toBe(0)
  })
})
