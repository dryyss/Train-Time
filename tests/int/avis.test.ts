import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { avisDuCoach, laisserAvis, repondreAvis } from '@/lib/avis'
import { lireCoachPublic } from '@/lib/recherche'
import { confirmerSeance, marquerPayee, mesReservations, reserver } from '@/lib/reservations'
import type { Coach, Reservation, Sport, Utilisateur } from '@/payload-types'

import { creerAdminDeTest, supprimerAdminDeTest, unique, type AdminConnecte } from './aides'
import { payloadDeTest } from './payload'
import { LUNDI_10H, LUNDI_11H, LUNDI_9H, MAINTENANT, Monde, REGLAGES_DE_TEST, heures, plusTard } from './reservations-aides'

let payload: Payload
let monde: Monde
let admin: AdminConnecte
let sport: Sport

const APRES = plusTard(LUNDI_11H, heures(2))
const CRENEAUX = [LUNDI_9H, LUNDI_10H, LUNDI_11H]

beforeAll(async () => {
  payload = await payloadDeTest()
  monde = new Monde(payload)
  admin = await creerAdminDeTest(payload)
  await payload.updateGlobal({ slug: 'reglages', data: REGLAGES_DE_TEST })
  sport = await monde.sport('Judo de test')
})

afterAll(async () => {
  await monde.nettoyer()
  await supprimerAdminDeTest(payload, admin)
})

const nouveauCoach = () => monde.coach({ sports: [sport.id] })

async function reserverSeance(eleve: Utilisateur, coach: Coach, rang = 0): Promise<Reservation> {
  const resultat = await reserver(
    eleve,
    { coachId: coach.id, sportId: sport.id, debut: CRENEAUX[rang]!, lieu: 'visio' },
    { maintenant: MAINTENANT },
  )
  if (!resultat.ok) throw new Error(`Réservation refusée : ${resultat.code}`)
  return resultat.reservation
}

async function payer(reservation: Reservation): Promise<void> {
  const resultat = await marquerPayee(
    reservation.id,
    { reference: `pay_${unique()}`, evenementId: `evt_${unique()}`, prestataire: 'simulation', montant: reservation.prix },
    { maintenant: MAINTENANT },
  )
  if (!resultat.ok) throw new Error(`Paiement refusé : ${resultat.code}`)
}

/** Une séance payée, réalisée et validée par l'élève. */
async function seanceTerminee(eleve: Utilisateur, coach: Coach, rang = 0): Promise<Reservation> {
  const reservation = await reserverSeance(eleve, coach, rang)
  await payer(reservation)
  const resultat = await confirmerSeance(eleve, reservation.id, { maintenant: APRES })
  if (!resultat.ok) throw new Error(`Validation refusée : ${resultat.code}`)
  return resultat.reservation
}

const noteDuCoach = async (coach: Coach) => {
  const { noteMoyenne, nombreAvis } = await payload.findByID({ collection: 'coachs', id: coach.id, depth: 0 })
  return { noteMoyenne: noteMoyenne ?? null, nombreAvis: nombreAvis ?? 0 }
}

describe('laisserAvis', () => {
  it("refuse un avis tant que la séance n'est pas terminée", async () => {
    const { coach } = await nouveauCoach()
    const eleve = await monde.utilisateur()
    const reservation = await reserverSeance(eleve, coach)
    const demande = { reservationId: reservation.id, note: 5, commentaire: 'Très bien' }

    // Réservée mais pas payée.
    expect(await laisserAvis(eleve, demande)).toMatchObject({ ok: false, code: 'statut' })
    // Payée, mais la séance n'est pas encore validée.
    await payer(reservation)
    expect(await laisserAvis(eleve, demande)).toMatchObject({ ok: false, code: 'statut' })

    const { totalDocs } = await payload.count({ collection: 'avis', where: { coach: { equals: coach.id } } })
    expect(totalDocs).toBe(0)
    expect(await noteDuCoach(coach)).toEqual({ noteMoyenne: null, nombreAvis: 0 })
  })

  it("refuse l'avis d'une autre personne que l'élève de la réservation", async () => {
    const { coach, compte } = await nouveauCoach()
    const eleve = await monde.utilisateur()
    const reservation = await seanceTerminee(eleve, coach)
    const demande = { reservationId: reservation.id, note: 5 }
    expect(await laisserAvis(await monde.utilisateur(), demande)).toMatchObject({ ok: false, code: 'introuvable' })
    // Le coach ne peut pas se noter lui-même.
    expect(await laisserAvis(compte, demande)).toMatchObject({ ok: false, code: 'introuvable' })
    expect(await laisserAvis(eleve, { reservationId: 'pas-un-identifiant', note: 5 })).toMatchObject({
      ok: false,
      code: 'introuvable',
    })
    expect(await laisserAvis({ ...eleve, suspendu: true }, demande)).toMatchObject({ ok: false, code: 'compte_suspendu' })
  })

  it('refuse une note hors de 1 à 5 et un commentaire trop long', async () => {
    const { coach } = await nouveauCoach()
    const eleve = await monde.utilisateur()
    const reservation = await seanceTerminee(eleve, coach)
    for (const note of [0, 6, 3.5, Number.NaN]) {
      expect(await laisserAvis(eleve, { reservationId: reservation.id, note }), String(note)).toMatchObject({
        ok: false,
        code: 'invalide',
      })
    }
    expect(
      await laisserAvis(eleve, { reservationId: reservation.id, note: 4, commentaire: 'a'.repeat(1001) }),
    ).toMatchObject({ ok: false, code: 'invalide' })
  })

  it('accepte un seul avis par séance terminée', async () => {
    const { coach } = await nouveauCoach()
    const eleve = await monde.utilisateur('Lina', 'Fictive')
    const reservation = await seanceTerminee(eleve, coach)

    const resultat = await laisserAvis(eleve, { reservationId: reservation.id, note: 4, commentaire: '  Séance claire.  ' })
    expect(resultat).toMatchObject({
      ok: true,
      avis: {
        reservation: reservation.id,
        eleve: eleve.id,
        coach: coach.id,
        note: 4,
        commentaire: 'Séance claire.',
        statut: 'publie',
        dateSeance: LUNDI_9H.toISOString(),
      },
    })
    expect(await laisserAvis(eleve, { reservationId: reservation.id, note: 1 })).toMatchObject({
      ok: false,
      code: 'deja_fait',
    })
    const { totalDocs } = await payload.count({ collection: 'avis', where: { reservation: { equals: reservation.id } } })
    expect(totalDocs).toBe(1)

    // L'élève retrouve son avis sur sa réservation.
    const miennes = await mesReservations(eleve)
    expect(miennes.ok && miennes.reservations[0]?.avis).toMatchObject({ note: 4 })
  })

  it("n'enregistre qu'un avis quand deux envois partent en même temps", async () => {
    const { coach } = await nouveauCoach()
    const eleve = await monde.utilisateur()
    const reservation = await seanceTerminee(eleve, coach)
    const resultats = await Promise.all(
      Array.from({ length: 4 }, () => laisserAvis(eleve, { reservationId: reservation.id, note: 5 })),
    )
    expect(resultats.filter((resultat) => resultat.ok)).toHaveLength(1)
    for (const refus of resultats.filter((resultat) => !resultat.ok)) {
      expect(refus).toMatchObject({ ok: false, code: 'deja_fait' })
    }
    expect(await noteDuCoach(coach)).toEqual({ noteMoyenne: 5, nombreAvis: 1 })
  })
})

describe('note moyenne du coach', () => {
  it('est recalculée à chaque avis créé, masqué, republié ou supprimé', async () => {
    const { coach } = await nouveauCoach()
    expect(await noteDuCoach(coach)).toEqual({ noteMoyenne: null, nombreAvis: 0 })

    const notes = [5, 4, 2]
    const avis: string[] = []
    for (const [rang, note] of notes.entries()) {
      const eleve = await monde.utilisateur()
      const reservation = await seanceTerminee(eleve, coach, rang)
      const resultat = await laisserAvis(eleve, { reservationId: reservation.id, note })
      if (!resultat.ok) throw new Error(resultat.code)
      avis.push(resultat.avis.id)
    }
    expect(await noteDuCoach(coach)).toEqual({ noteMoyenne: 3.67, nombreAvis: 3 })

    // Un administrateur masque un avis : il faut un motif, et l'avis ne compte plus.
    await expect(
      payload.update({ collection: 'avis', id: avis[2]!, overrideAccess: false, user: admin, data: { statut: 'masque' } }),
    ).rejects.toThrow()
    const masque = await payload.update({
      collection: 'avis',
      id: avis[2]!,
      overrideAccess: false,
      user: admin,
      data: { statut: 'masque', motifMasquage: 'Propos injurieux (donnée de test).' },
    })
    expect(masque.masqueLe).toBeTruthy()
    expect(await noteDuCoach(coach)).toEqual({ noteMoyenne: 4.5, nombreAvis: 2 })

    // Un administrateur ne peut pas réécrire la note ni le commentaire d'un avis.
    await payload.update({
      collection: 'avis',
      id: avis[1]!,
      overrideAccess: false,
      user: admin,
      data: { note: 5, commentaire: 'Réécrit par la plateforme' },
    })
    expect(await payload.findByID({ collection: 'avis', id: avis[1]!, depth: 0 })).toMatchObject({ note: 4 })
    expect(await noteDuCoach(coach)).toEqual({ noteMoyenne: 4.5, nombreAvis: 2 })

    await payload.update({ collection: 'avis', id: avis[2]!, data: { statut: 'publie' } })
    expect(await noteDuCoach(coach)).toEqual({ noteMoyenne: 3.67, nombreAvis: 3 })

    await payload.delete({ collection: 'avis', id: avis[0]! })
    expect(await noteDuCoach(coach)).toEqual({ noteMoyenne: 3, nombreAvis: 2 })
    await payload.delete({ collection: 'avis', where: { id: { in: [avis[1]!, avis[2]!] } } })
    // Plus aucun avis : la note redevient vide, jamais une note par défaut.
    expect(await noteDuCoach(coach)).toEqual({ noteMoyenne: null, nombreAvis: 0 })
  })
})

describe('repondreAvis et avisDuCoach', () => {
  it('laisse le coach répondre à ses avis, et à eux seuls', async () => {
    const { coach, compte } = await nouveauCoach()
    const { compte: autreCoach } = await nouveauCoach()
    const eleve = await monde.utilisateur('Sacha', 'Inventé')
    const reservation = await seanceTerminee(eleve, coach)
    const cree = await laisserAvis(eleve, { reservationId: reservation.id, note: 3, commentaire: 'Correct.' })
    if (!cree.ok) throw new Error(cree.code)
    const avisId = cree.avis.id

    expect(await repondreAvis(autreCoach, avisId, 'Merci')).toMatchObject({ ok: false, code: 'introuvable' })
    expect(await repondreAvis(eleve, avisId, 'Merci')).toMatchObject({ ok: false, code: 'introuvable' })
    expect(await repondreAvis(compte, 'pas-un-identifiant', 'Merci')).toMatchObject({ ok: false, code: 'introuvable' })
    expect(await repondreAvis(compte, avisId, '   ')).toMatchObject({ ok: false, code: 'invalide' })
    expect(await repondreAvis(compte, avisId, 'a'.repeat(1001))).toMatchObject({ ok: false, code: 'invalide' })

    const reponse = await repondreAvis(compte, avisId, '  Merci pour ton retour.  ')
    expect(reponse).toMatchObject({ ok: true, avis: { reponseCoach: 'Merci pour ton retour.', note: 3 } })
    expect(reponse.ok && reponse.avis.reponduLe).toBeTruthy()
    // Répondre ne change pas la note.
    expect(await noteDuCoach(coach)).toEqual({ noteMoyenne: 3, nombreAvis: 1 })

    const recus = await avisDuCoach(compte)
    expect(recus).toMatchObject({
      ok: true,
      noteMoyenne: 3,
      nombreAvis: 1,
      avis: [{ id: avisId, note: 3, commentaire: 'Correct.', prenom: 'Sacha', reponseCoach: 'Merci pour ton retour.', statut: 'publie' }],
    })
    // Ni le nom, ni l'e-mail, ni le compte de l'élève.
    const brut = JSON.stringify(recus)
    expect(brut).not.toContain('Inventé')
    expect(brut).not.toContain(eleve.email)
    expect(brut).not.toContain(eleve.id)

    expect(await avisDuCoach(autreCoach)).toMatchObject({ ok: true, avis: [], noteMoyenne: null, nombreAvis: 0 })
    expect(await avisDuCoach(eleve)).toMatchObject({ ok: false, code: 'introuvable' })

    // Un avis masqué n'accepte plus de réponse.
    await payload.update({ collection: 'avis', id: avisId, data: { statut: 'masque', motifMasquage: 'Donnée de test.' } })
    expect(await repondreAvis(compte, avisId, 'Encore merci')).toMatchObject({ ok: false, code: 'statut' })
  })
})

describe('lecture publique des avis', () => {
  it('ne montre que les avis publiés, avec le prénom seulement', async () => {
    const { coach } = await nouveauCoach()
    const publies = await monde.utilisateur('Maël', 'Factice')
    const masques = await monde.utilisateur('Élio', 'Factice')
    const premiere = await seanceTerminee(publies, coach, 0)
    const seconde = await seanceTerminee(masques, coach, 1)
    const visible = await laisserAvis(publies, { reservationId: premiere.id, note: 5, commentaire: 'Parfait.' })
    const cache = await laisserAvis(masques, { reservationId: seconde.id, note: 1, commentaire: 'Texte masqué.' })
    if (!visible.ok || !cache.ok) throw new Error('avis refusé')
    await payload.update({
      collection: 'avis',
      id: cache.avis.id,
      data: { statut: 'masque', motifMasquage: 'Donnée de test.' },
    })

    const fiche = await lireCoachPublic(coach.slug)
    expect(fiche).toMatchObject({ noteMoyenne: 5, nombreAvis: 1 })
    expect(fiche?.avis).toHaveLength(1)
    expect(fiche?.avis[0]).toMatchObject({
      id: visible.avis.id,
      note: 5,
      commentaire: 'Parfait.',
      prenom: 'Maël',
      dateSeance: LUNDI_9H.toISOString(),
    })
    const brut = JSON.stringify(fiche)
    expect(brut).not.toContain('Factice')
    expect(brut).not.toContain('Texte masqué')
    expect(brut).not.toContain(publies.id)

    // La collection elle-même : sans administrateur, seulement les avis publiés, sans l'élève ni la réservation.
    const { docs } = await payload.find({
      collection: 'avis',
      overrideAccess: false,
      where: { coach: { equals: coach.id } },
      depth: 0,
    })
    expect(docs.map((avis) => avis.id)).toEqual([visible.avis.id])
    expect(docs[0]).not.toHaveProperty('eleve')
    expect(docs[0]).not.toHaveProperty('reservation')
    expect(docs[0]).not.toHaveProperty('motifMasquage')
    // Personne ne crée un avis par l'API publique, pas même un administrateur.
    await expect(
      payload.create({
        collection: 'avis',
        overrideAccess: false,
        user: admin,
        data: {
          reservation: premiere.id,
          eleve: publies.id,
          coach: coach.id,
          dateSeance: premiere.debut,
          note: 5,
          statut: 'publie',
        },
      }),
    ).rejects.toThrow()
  })
})
