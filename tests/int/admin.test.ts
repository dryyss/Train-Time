import { randomUUID } from 'node:crypto'

import { handleEndpoints, type Payload, type PayloadRequest } from 'payload'
import React, { type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { endpointsAdministration } from '@/lib/admin/endpoints'
import { deciderLitige, resumeLitige, type DemandeDecisionLitige } from '@/lib/admin/litiges'
import { brancherInformationDecision, type InformationDecision } from '@/lib/admin/notifications'
import { chiffresTableauDeBord } from '@/lib/admin/tableau-de-bord'
import {
  AVERTISSEMENT_SANTE,
  RAPPEL_RPPS,
  controlerJustificatif,
  refuserCoach,
  suspendreCoach,
  verifierCoach,
} from '@/lib/admin/verification'
import type { Coach, Justificatif, Litige, Reservation } from '@/payload-types'
import config from '@/payload.config'

import { fichierPdf, unique } from './aides'
import { payloadDeTest } from './payload'
import { LUNDI_9H, LUNDI_10H, Monde } from './reservations-aides'

// Les composants d'interface de Payload ne se chargent pas hors d'un navigateur : un bouton nu suffit ici.
vi.mock('@payloadcms/ui', async () => {
  const { createElement } = await import('react')
  return {
    Button: ({ children, disabled }: { children?: string; disabled?: boolean }) =>
      createElement('button', { type: 'button', disabled }, children),
    toast: { success: () => undefined, error: () => undefined },
  }
})

// Vitest compile le JSX des composants avec l'ancien mode (`React.createElement`) : Next.js, lui, n'en a pas besoin.
vi.stubGlobal('React', React)

/**
 * Administration : endpoints `/api/administration/...`, vérification d'un professionnel, export de la liste
 * d'attente, litiges, tableau de bord. Les demandes passent par le vrai routeur de Payload (`handleEndpoints`)
 * avec une vraie session d'administrateur (jeton obtenu par `payload.login`). Identités fictives.
 */

let payload: Payload
let monde: Monde
let adminId: string
let jeton: string
const emailAdmin = `admin-${unique()}@test.traintime.test`
const informations: InformationDecision[] = []
const inscriptions: string[] = []

const API = 'http://localhost:3000/api'
const base = '/administration'
const MOTIF = 'Un motif assez long pour passer.'

type Appel = { jeton?: string | null; corps?: unknown; origine?: string }

async function appel(methode: 'GET' | 'POST', chemin: string, { jeton: session, corps, origine }: Appel = {}) {
  const entetes = new Headers()
  if (session) entetes.set('Authorization', `JWT ${session}`)
  if (corps !== undefined) entetes.set('Content-Type', 'application/json')
  if (origine) entetes.set('Origin', origine)
  return handleEndpoints({
    config,
    request: new Request(`${API}${chemin}`, {
      method: methode,
      headers: entetes,
      body: corps === undefined ? undefined : JSON.stringify(corps),
    }),
  })
}

const post = (chemin: string, corps: unknown = {}, session: string | null = jeton) =>
  appel('POST', `${base}${chemin}`, { jeton: session, corps })

async function deposer(coachId: string, type: Justificatif['type'], statut: Justificatif['statut'] = 'a_verifier') {
  const fichier = fichierPdf()
  const piece = await payload.create({
    collection: 'justificatifs',
    data: { coach: coachId, type, statut: 'a_verifier' },
    file: {
      data: Buffer.from(await fichier.arrayBuffer()),
      mimetype: 'application/pdf',
      name: `${randomUUID()}.pdf`,
      size: fichier.size,
    },
    depth: 0,
  })
  if (statut === 'a_verifier') return piece
  const resultat = await controlerJustificatif(
    {
      justificatifId: piece.id,
      statut,
      commentaire: statut === 'refuse' ? 'Document illisible, à renvoyer.' : null,
      adminId,
    },
    { payload },
  )
  if (!resultat.ok) throw new Error(resultat.message)
  return resultat.justificatif
}

const lire = (coachId: string): Promise<Coach> => payload.findByID({ collection: 'coachs', id: coachId, depth: 0 })

/** Ce que voit un visiteur : l'API de Payload sans session. */
async function visiblePubliquement(coachId: string): Promise<boolean> {
  const { totalDocs } = await payload.count({
    collection: 'coachs',
    where: { id: { equals: coachId } },
    overrideAccess: false,
  })
  return totalDocs === 1
}

async function reservationEnLitige(): Promise<{ reservation: Reservation; litige: Litige; coach: Coach }> {
  const { coach } = await monde.coach()
  const eleve = await monde.utilisateur()
  const reservation = await payload.create({
    collection: 'reservations',
    data: {
      statut: 'litige',
      eleve: eleve.id,
      coach: coach.id,
      debut: LUNDI_9H.toISOString(),
      fin: LUNDI_10H.toISOString(),
      lieu: 'exterieur',
      prix: 5000,
      origine: 'plateforme',
      tauxCommission: 15,
      commission: 750,
      montantCoach: 4250,
      politiqueAnnulation: 'moderee',
      regleAnnulation: { totalJusquaHeures: 48, partielJusquaHeures: 24, partielPourcentage: 50 },
    },
    depth: 0,
  })
  await payload.create({
    collection: 'paiements',
    data: {
      reservation: reservation.id,
      type: 'encaissement',
      montant: 5000,
      statut: 'reussi',
      prestataire: 'simulation',
      reference: `test-${unique()}`,
    },
    depth: 0,
  })
  const litige = await payload.create({
    collection: 'litiges',
    data: {
      reservation: reservation.id,
      ouvertPar: eleve.id,
      motif: 'seance_non_realisee',
      description: 'La séance de test n’a pas eu lieu.',
      statut: 'ouvert',
      statutReservationAvant: 'confirmee',
    },
    depth: 0,
  })
  return { reservation, litige, coach }
}

beforeAll(async () => {
  payload = await payloadDeTest()
  monde = new Monde(payload)
  const motDePasse = randomUUID()
  const admin = await payload.create({
    collection: 'admins',
    data: { email: emailAdmin, password: motDePasse, nom: 'Admin de test' },
  })
  adminId = admin.id
  const session = await payload.login({ collection: 'admins', data: { email: emailAdmin, password: motDePasse } })
  if (!session.token) throw new Error('Pas de jeton de session pour l’administrateur de test.')
  jeton = session.token
  // Témoin à la place de l'envoi : aucun message ne part pendant les tests.
  brancherInformationDecision(async (information) => {
    informations.push(information)
  })
})

afterAll(async () => {
  brancherInformationDecision(undefined)
  if (!payload) return
  if (inscriptions.length > 0) await payload.delete({ collection: 'liste-attente', where: { id: { in: inscriptions } } })
  const { docs } = await payload.find({
    collection: 'coachs',
    where: { nomAffiche: { contains: monde.marque } },
    limit: 1000,
    depth: 0,
    select: {},
  })
  if (docs.length > 0) {
    await payload.delete({ collection: 'justificatifs', where: { coach: { in: docs.map((doc) => doc.id) } } })
  }
  await monde.nettoyer()
  if (adminId) await payload.delete({ collection: 'admins', id: adminId })
})

describe('sécurité : chaque endpoint exige un administrateur connecté', () => {
  const identifiant = randomUUID()
  const routes: ['GET' | 'POST', string][] = [
    ['POST', `/coachs/${identifiant}/verifier`],
    ['POST', `/coachs/${identifiant}/refuser`],
    ['POST', `/coachs/${identifiant}/suspendre`],
    ['POST', `/justificatifs/${identifiant}/controler`],
    ['POST', `/litiges/${identifiant}/decision`],
    ['GET', '/liste-attente/export'],
  ]

  it('la liste des routes testées couvre tous les endpoints déclarés', () => {
    expect(endpointsAdministration).toHaveLength(routes.length)
  })

  it.each(routes)('%s %s : 401 pour un visiteur sans session', async (methode, chemin) => {
    const reponse = await appel(methode, `${base}${chemin}`, { corps: methode === 'POST' ? { motif: MOTIF } : undefined })
    expect(reponse.status).toBe(401)
  })

  it.each(routes)('%s %s : 401 avec un jeton inventé', async (methode, chemin) => {
    const reponse = await appel(methode, `${base}${chemin}`, {
      jeton: 'jeton-invente',
      corps: methode === 'POST' ? { motif: MOTIF } : undefined,
    })
    expect(reponse.status).toBe(401)
  })

  it('403 pour un compte connecté qui n’est pas un administrateur, sur chaque endpoint', async () => {
    const eleve = await monde.utilisateur()
    for (const endpoint of endpointsAdministration) {
      const requete = {
        user: { ...eleve, collection: 'utilisateurs' },
        payload,
        headers: new Headers(),
        routeParams: { id: identifiant },
        json: async () => ({ motif: MOTIF, commentaire: MOTIF, decision: 'rejeter', statut: 'valide' }),
      } as unknown as PayloadRequest
      const reponse = await endpoint.handler(requete)
      expect(reponse.status, endpoint.path).toBe(403)
    }
  })

  it('les fonctions refusent un identifiant qui n’est pas celui d’un administrateur', async () => {
    const { coach } = await monde.coach({}, 'en_attente')
    const piece = await deposer(coach.id, 'diplome')
    const eleve = await monde.utilisateur()
    for (const faux of [eleve.id, randomUUID(), '']) {
      const resultats = await Promise.all([
        verifierCoach({ coachId: coach.id, adminId: faux }, { payload }),
        refuserCoach({ coachId: coach.id, adminId: faux, motif: MOTIF }, { payload }),
        suspendreCoach({ coachId: coach.id, adminId: faux, motif: MOTIF }, { payload }),
        controlerJustificatif({ justificatifId: piece.id, statut: 'valide', adminId: faux }, { payload }),
        deciderLitige({ litigeId: randomUUID(), decision: 'rejeter', commentaire: MOTIF, adminId: faux }, { payload }),
      ])
      for (const resultat of resultats) expect(resultat).toMatchObject({ ok: false, code: 'interdit' })
    }
    expect((await lire(coach.id)).statut).toBe('en_attente')
    expect((await payload.findByID({ collection: 'justificatifs', id: piece.id, depth: 0 })).statut).toBe('a_verifier')
  })

  it('403 pour une écriture annoncée depuis un autre site', async () => {
    const reponse = await appel('POST', `${base}/coachs/${identifiant}/refuser`, {
      jeton,
      corps: { motif: MOTIF },
      origine: 'https://autre-site.example',
    })
    expect(reponse.status).toBe(403)
  })

  it('404 pour un professionnel inconnu', async () => {
    const reponse = await post(`/coachs/${identifiant}/refuser`, { motif: MOTIF })
    expect(reponse.status).toBe(404)
  })
})

describe('vérifier un professionnel', () => {
  it('refuse de valider tant qu’une pièce exigée manque ou n’est pas validée', async () => {
    const { coach } = await monde.coach({}, 'en_attente')

    const sansPiece = await post(`/coachs/${coach.id}/verifier`)
    expect(sansPiece.status).toBe(409)
    const corps = await sansPiece.json()
    expect(corps).toMatchObject({ ok: false, code: 'pieces_manquantes' })
    expect(corps.manquants).toHaveLength(2)

    // Diplôme validé, carte professionnelle déposée mais pas contrôlée : toujours refusé.
    await deposer(coach.id, 'diplome', 'valide')
    await deposer(coach.id, 'carte_professionnelle')
    const partiel = await post(`/coachs/${coach.id}/verifier`)
    expect(partiel.status).toBe(409)
    expect((await partiel.json()).manquants).toHaveLength(1)

    expect((await lire(coach.id)).statut).toBe('en_attente')
    expect(await visiblePubliquement(coach.id)).toBe(false)
  })

  it('une carte professionnelle refusée bloque la validation', async () => {
    const { coach } = await monde.coach({}, 'en_attente')
    await deposer(coach.id, 'diplome', 'valide')
    await deposer(coach.id, 'carte_professionnelle', 'refuse')
    const resultat = await verifierCoach({ coachId: coach.id, adminId }, { payload })
    expect(resultat).toMatchObject({ ok: false, code: 'pieces_manquantes' })
    expect(await visiblePubliquement(coach.id)).toBe(false)
  })

  it('valide un dossier complet : le professionnel devient visible publiquement', async () => {
    const { coach } = await monde.coach({}, 'en_attente')
    const diplome = await deposer(coach.id, 'diplome')
    const carte = await deposer(coach.id, 'carte_professionnelle')
    expect(await visiblePubliquement(coach.id)).toBe(false)

    // Contrôle des pièces par l'endpoint, comme depuis la fiche.
    for (const piece of [diplome, carte]) {
      const controle = await post(`/justificatifs/${piece.id}/controler`, { statut: 'valide' })
      expect(controle.status).toBe(200)
    }
    informations.length = 0
    const reponse = await post(`/coachs/${coach.id}/verifier`)
    expect(reponse.status).toBe(200)
    expect(await reponse.json()).toMatchObject({ ok: true })

    const verifie = await lire(coach.id)
    expect(verifie.statut).toBe('verifie')
    expect(verifie.verifiePar).toBe(adminId)
    expect(verifie.verifieLe).toBeTruthy()
    expect(await visiblePubliquement(coach.id)).toBe(true)
    expect(informations).toHaveLength(1)
    expect(informations[0]).toMatchObject({ decision: 'verifie', motif: null })

    // Une seconde validation ne refait rien.
    expect((await post(`/coachs/${coach.id}/verifier`)).status).toBe(409)
  })

  it('refuser une pièce exige un commentaire', async () => {
    const { coach } = await monde.coach({}, 'en_attente')
    const piece = await deposer(coach.id, 'diplome')
    expect((await post(`/justificatifs/${piece.id}/controler`, { statut: 'refuse' })).status).toBe(400)
    expect((await post(`/justificatifs/${piece.id}/controler`, { statut: 'autre' })).status).toBe(400)
    const refus = await post(`/justificatifs/${piece.id}/controler`, {
      statut: 'refuse',
      commentaire: 'Le document est illisible.',
    })
    expect(refus.status).toBe(200)
    const relue = await payload.findByID({ collection: 'justificatifs', id: piece.id, depth: 0 })
    expect(relue).toMatchObject({ statut: 'refuse', commentaire: 'Le document est illisible.' })
  })

  it('un brouillon ne se valide pas, même avec des pièces validées', async () => {
    const { coach } = await monde.coach({}, 'brouillon')
    await deposer(coach.id, 'diplome', 'valide')
    await deposer(coach.id, 'carte_professionnelle', 'valide')
    const reponse = await post(`/coachs/${coach.id}/verifier`)
    expect(reponse.status).toBe(409)
    expect((await lire(coach.id)).statut).toBe('brouillon')
    expect(await visiblePubliquement(coach.id)).toBe(false)
  })

  it('refuser : le motif est obligatoire', async () => {
    const { coach } = await monde.coach({}, 'en_attente')

    for (const corps of [{}, { motif: '' }, { motif: '   ' }, { motif: 'court' }, { motif: 42 }]) {
      const reponse = await post(`/coachs/${coach.id}/refuser`, corps)
      expect(reponse.status).toBe(400)
      expect(await reponse.json()).toMatchObject({ ok: false, code: 'invalide' })
    }
    expect((await lire(coach.id)).statut).toBe('en_attente')

    informations.length = 0
    const reponse = await post(`/coachs/${coach.id}/refuser`, { motif: '  Le diplôme déposé ne correspond pas.  ' })
    expect(reponse.status).toBe(200)
    const refuse = await lire(coach.id)
    expect(refuse).toMatchObject({ statut: 'refuse', motifRefus: 'Le diplôme déposé ne correspond pas.' })
    expect(await visiblePubliquement(coach.id)).toBe(false)
    expect(informations[0]).toMatchObject({ decision: 'refuse', motif: 'Le diplôme déposé ne correspond pas.' })

    // Un dossier refusé ne se valide pas directement : le professionnel doit le renvoyer.
    expect((await post(`/coachs/${coach.id}/verifier`)).status).toBe(409)
  })

  it('suspendre : motif obligatoire, le professionnel n’est plus visible, puis levée de la suspension', async () => {
    const { coach } = await monde.coach({}, 'en_attente')
    await deposer(coach.id, 'diplome', 'valide')
    await deposer(coach.id, 'carte_professionnelle', 'valide')

    // Seul un professionnel vérifié se suspend.
    expect((await post(`/coachs/${coach.id}/suspendre`, { motif: 'Signalement en cours d’étude.' })).status).toBe(409)
    expect((await post(`/coachs/${coach.id}/verifier`)).status).toBe(200)
    expect(await visiblePubliquement(coach.id)).toBe(true)

    expect((await post(`/coachs/${coach.id}/suspendre`, {})).status).toBe(400)
    expect(await visiblePubliquement(coach.id)).toBe(true)

    expect((await post(`/coachs/${coach.id}/suspendre`, { motif: 'Signalement en cours d’étude.' })).status).toBe(200)
    expect(await lire(coach.id)).toMatchObject({ statut: 'suspendu', motifRefus: 'Signalement en cours d’étude.' })
    expect(await visiblePubliquement(coach.id)).toBe(false)

    // Un professionnel suspendu ne se « refuse » pas.
    expect((await post(`/coachs/${coach.id}/refuser`, { motif: MOTIF })).status).toBe(409)

    expect((await post(`/coachs/${coach.id}/verifier`)).status).toBe(200)
    const retabli = await lire(coach.id)
    expect(retabli.statut).toBe('verifie')
    expect(retabli.motifRefus ?? null).toBeNull()
    expect(await visiblePubliquement(coach.id)).toBe(true)
  })

  it('métier de santé : numéro RPPS exigé', async () => {
    const { coach } = await monde.coach({ metier: 'dieteticien', numeroRpps: null, lieux: ['visio'] }, 'en_attente')
    await deposer(coach.id, 'diplome', 'valide')
    const sansRpps = await post(`/coachs/${coach.id}/verifier`, { cadreSanteConfirme: true })
    expect(sansRpps.status).toBe(409)
    expect(await sansRpps.json()).toMatchObject({ code: 'pieces_manquantes' })
    expect(await visiblePubliquement(coach.id)).toBe(false)
  })

  it('métier de santé : confirmation explicite du cadre juridique (B10) avant de valider', async () => {
    const { coach } = await monde.coach(
      { metier: 'psychologue', numeroRpps: '10000000001', lieux: ['visio'] },
      'en_attente',
    )
    await deposer(coach.id, 'diplome', 'valide')

    for (const corps of [{}, { cadreSanteConfirme: false }, { cadreSanteConfirme: 'oui' }]) {
      const sansConfirmation = await post(`/coachs/${coach.id}/verifier`, corps)
      expect(sansConfirmation.status).toBe(409)
      expect(await sansConfirmation.json()).toMatchObject({ code: 'confirmation_requise' })
    }
    expect(await visiblePubliquement(coach.id)).toBe(false)

    const confirme = await post(`/coachs/${coach.id}/verifier`, { cadreSanteConfirme: true })
    expect(confirme.status).toBe(200)
    expect(await visiblePubliquement(coach.id)).toBe(true)
  })
})

describe('liste d’attente : export CSV', () => {
  it('réservé aux administrateurs, sans l’empreinte IP, formules neutralisées', async () => {
    const marque = unique()
    const empreinte = `empreinte-secrete-${marque}`
    const donnees = [
      { prenom: `=HYPERLINK("http://x")${marque}`, ville: '+33 Paris', sport: '@boxe', role: 'eleve' as const },
      { prenom: `Camille ${marque}`, ville: '-Lyon; "centre"', sport: 'Yoga', role: 'coach' as const },
    ]
    for (const [indice, entree] of donnees.entries()) {
      const inscription = await payload.create({
        collection: 'liste-attente',
        data: {
          ...entree,
          email: `attente-${marque}-${indice}@test.traintime.test`,
          coachGaming: entree.role === 'coach',
          consentement: true,
          consentementVersion: '2026-12-v1',
          consentementLe: new Date().toISOString(),
          empreinteIp: empreinte,
        },
      })
      inscriptions.push(inscription.id)
    }

    const reponse = await appel('GET', `${base}/liste-attente/export`, { jeton })
    expect(reponse.status).toBe(200)
    expect(reponse.headers.get('content-type')).toContain('text/csv')
    expect(reponse.headers.get('content-disposition')).toContain('attachment')
    expect(reponse.headers.get('cache-control')).toBe('no-store')

    // Marque d'ordre des octets en tête : le tableur lit les accents. Le décodeur la retire ensuite.
    const octets = new Uint8Array(await reponse.arrayBuffer())
    expect([...octets.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf])
    const csv = new TextDecoder('utf-8').decode(octets)
    const lignes = csv.split('\r\n')
    expect(lignes[0]).toBe(
      "Rôle;Prénom;E-mail;Ville;Sport;Coach de jeux vidéo;Accord donné;Version du texte;Date de l'accord (UTC);Date d'inscription (UTC)",
    )
    expect(csv).not.toContain(empreinte)
    expect(csv.toLowerCase()).not.toContain('empreinte')

    const formule = lignes.find((ligne) => ligne.includes(`attente-${marque}-0@`))
    expect(formule).toContain(
      `Élève;"'=HYPERLINK(""http://x"")${marque}";attente-${marque}-0@test.traintime.test;'+33 Paris;'@boxe;;oui;2026-12-v1;`,
    )
    const coach = lignes.find((ligne) => ligne.includes(`attente-${marque}-1@`))
    expect(coach).toContain(
      `Coach;Camille ${marque};attente-${marque}-1@test.traintime.test;"'-Lyon; ""centre""";Yoga;oui;oui;2026-12-v1;`,
    )
    // Aucune cellule ne commence par un caractère de formule.
    for (const ligne of [formule, coach]) {
      expect(ligne?.split(';').some((cellule) => /^"?[=+\-@]/.test(cellule))).toBe(false)
    }
  })
})

describe('litiges', () => {
  const COMMENTAIRE = 'Décision prise après échange avec les deux personnes.'

  it('rappel de la réservation : parties, montants, mouvements du journal', async () => {
    const { litige, reservation, coach } = await reservationEnLitige()
    const resume = await resumeLitige(litige.id, { payload })
    expect(resume?.ouvert).toBe(true)
    expect(resume?.reservation).toMatchObject({
      id: reservation.id,
      statut: 'litige',
      prix: 5000,
      commission: 750,
      montantCoach: 4250,
      coach: { id: coach.id, nom: coach.nomAffiche },
    })
    expect(resume?.reservation?.eleve?.nom).toBe('Camille Essai')
    expect(resume?.mouvements).toHaveLength(1)
    expect(resume?.mouvements[0]).toMatchObject({ type: 'encaissement', montant: 5000, statut: 'reussi' })
    expect(await resumeLitige(randomUUID(), { payload })).toBeNull()
  })

  it('le commentaire est obligatoire, la décision doit être connue', async () => {
    const { litige } = await reservationEnLitige()
    const appliquer = vi.fn(async (_demande: DemandeDecisionLitige) => ({ ok: true }))

    expect((await post(`/litiges/${litige.id}/decision`, { decision: 'rembourser' })).status).toBe(400)
    expect((await post(`/litiges/${litige.id}/decision`, { decision: 'rembourser', commentaire: 'court' })).status).toBe(400)
    expect((await post(`/litiges/${litige.id}/decision`, { decision: 'effacer', commentaire: COMMENTAIRE })).status).toBe(400)
    const sansCommentaire = await deciderLitige(
      { litigeId: litige.id, decision: 'verser', commentaire: '   ', adminId },
      { payload, appliquer },
    )
    expect(sansCommentaire).toMatchObject({ ok: false, code: 'invalide' })
    expect(appliquer).not.toHaveBeenCalled()
    expect((await payload.findByID({ collection: 'litiges', id: litige.id, depth: 0 })).statut).toBe('ouvert')
  })

  it.each(['rembourser', 'verser', 'rejeter'] as const)('transmet la décision « %s » avec son commentaire', async (decision) => {
    const { litige } = await reservationEnLitige()
    const appliquer = vi.fn(async (_demande: DemandeDecisionLitige) => ({ ok: true }))
    const resultat = await deciderLitige(
      { litigeId: litige.id, decision, commentaire: `  ${COMMENTAIRE}  `, adminId },
      { payload, appliquer },
    )
    expect(resultat.ok).toBe(true)
    expect(appliquer).toHaveBeenCalledTimes(1)
    expect(appliquer).toHaveBeenCalledWith({ litigeId: litige.id, decision, commentaire: COMMENTAIRE })
  })

  it('remonte le refus de la fonction appelée, et ne décide rien sans branchement', async () => {
    const { litige } = await reservationEnLitige()
    const demande = { litigeId: litige.id, decision: 'rembourser' as const, commentaire: COMMENTAIRE, adminId }
    const refus = await deciderLitige(demande, {
      payload,
      appliquer: async () => ({ ok: false, code: 'remboursement_impossible', message: 'Le prestataire a refusé.' }),
    })
    expect(refus).toEqual({ ok: false, code: 'indisponible', message: 'Le prestataire a refusé.' })

    const panne = await deciderLitige(demande, {
      payload,
      appliquer: async () => {
        throw new Error('panne')
      },
    })
    expect(panne).toMatchObject({ ok: false, code: 'indisponible' })

    expect(await deciderLitige(demande, { payload, appliquer: null })).toMatchObject({ ok: false, code: 'non_branche' })
    expect((await payload.findByID({ collection: 'litiges', id: litige.id, depth: 0 })).statut).toBe('ouvert')
  })

  it('par l’endpoint, « rejeter » applique la vraie décision : litige clos, réservation rétablie', async () => {
    const { litige, reservation } = await reservationEnLitige()
    const commentaire = 'Les éléments fournis ne permettent pas de retenir le signalement.'
    const reponse = await post(`/litiges/${litige.id}/decision`, { decision: 'rejeter', commentaire })
    expect(reponse.status).toBe(200)

    const clos = await payload.findByID({ collection: 'litiges', id: litige.id, depth: 0 })
    expect(clos).toMatchObject({ statut: 'rejete', decision: commentaire })
    expect(clos.traiteLe).toBeTruthy()
    expect((await payload.findByID({ collection: 'reservations', id: reservation.id, depth: 0 })).statut).toBe('confirmee')

    // Un litige traité ne se rejoue pas, et aucun remboursement n'a été écrit.
    const rejoue = await post(`/litiges/${litige.id}/decision`, { decision: 'rembourser', commentaire })
    expect(rejoue.status).toBe(409)
    const { docs } = await payload.find({
      collection: 'paiements',
      where: { and: [{ reservation: { equals: reservation.id } }, { type: { equals: 'remboursement' } }] },
      depth: 0,
    })
    expect(docs).toHaveLength(0)
  })
})

describe('tableau de bord', () => {
  it('compte ce qui est en base, sans rien inventer', async () => {
    const instant = new Date('2026-12-18T08:00:00.000Z')
    const avant = await chiffresTableauDeBord(payload, instant)
    for (const valeur of [
      avant.dossiersEnAttente,
      avant.justificatifsAVerifier,
      avant.litigesOuverts,
      avant.reservationsAVenir,
      avant.listeAttente.total,
      avant.journal.encaisse,
      avant.journal.rembourse,
      avant.journal.verse,
      avant.commissions,
    ]) {
      expect(Number.isInteger(valeur) && valeur >= 0).toBe(true)
    }
    expect(avant.listeAttente.eleves + avant.listeAttente.coachs).toBe(avant.listeAttente.total)

    const { coach } = await monde.coach({}, 'en_attente')
    await deposer(coach.id, 'diplome')
    await reservationEnLitige()
    const inscription = await payload.create({
      collection: 'liste-attente',
      data: {
        role: 'coach',
        prenom: 'Sacha',
        email: `attente-${unique()}@test.traintime.test`,
        consentement: true,
        consentementVersion: '2026-12-v1',
        consentementLe: new Date().toISOString(),
      },
    })
    inscriptions.push(inscription.id)

    const apres = await chiffresTableauDeBord(payload, instant)
    expect(apres.dossiersEnAttente).toBe(avant.dossiersEnAttente + 1)
    expect(apres.justificatifsAVerifier).toBe(avant.justificatifsAVerifier + 1)
    expect(apres.litigesOuverts).toBe(avant.litigesOuverts + 1)
    expect(apres.listeAttente.total).toBe(avant.listeAttente.total + 1)
    expect(apres.listeAttente.coachs).toBe(avant.listeAttente.coachs + 1)
    expect(apres.listeAttente.eleves).toBe(avant.listeAttente.eleves)
    // Une réservation en litige, payée 50 € avec 7,50 € de commission.
    expect(apres.journal.encaisse).toBe(avant.journal.encaisse + 5000)
    expect(apres.commissions).toBe(avant.commissions + 750)
    expect(apres.journal.mouvements).toBe(avant.journal.mouvements + 1)
  })
})

describe('écrans de l’administration (rendu côté serveur)', () => {
  const rendre = (element: unknown): string => (element ? renderToStaticMarkup(element as ReactElement) : '')
  const requeteAdmin = () => ({ user: { id: adminId, collection: 'admins' } }) as unknown as PayloadRequest

  it('tableau de bord : affiché à un administrateur seulement', async () => {
    const { default: TableauDeBord } = await import('@/components/admin/TableauDeBord')
    const html = rendre(await TableauDeBord({ payload, user: { collection: 'admins' } }))
    expect(html).toContain('Dossiers en attente de vérification')
    expect(html).toContain('Justificatifs à vérifier')
    expect(html).toContain('Litiges ouverts')
    expect(html).toContain('/admin/collections/coachs?where[or][0][and][0][statut][equals]=en_attente')
    expect(html).not.toContain('NaN')
    expect(await TableauDeBord({ payload, user: null })).toBeNull()
    expect(await TableauDeBord({ payload, user: { collection: 'utilisateurs' } })).toBeNull()
  })

  it('fiche d’un professionnel : pièces avec lien vers le fichier, rappel RPPS et avertissement de santé', async () => {
    const { default: DossierCoach } = await import('@/components/admin/DossierCoach')
    type Props = Parameters<typeof DossierCoach>[0]
    const { coach } = await monde.coach(
      { metier: 'psychologue', numeroRpps: '10000000001', lieux: ['visio'] },
      'en_attente',
    )
    const piece = await deposer(coach.id, 'diplome')

    const props = { id: coach.id, operation: 'update', payload, req: requeteAdmin() } as unknown as Props
    const html = rendre(await DossierCoach(props))
    expect(html).toContain('Vérification du dossier')
    expect(piece.url).toContain('/api/justificatifs/file/')
    expect(html).toContain(`href="${piece.url}"`)
    expect(html).toContain('10000000001')
    expect(html).toContain(RAPPEL_RPPS)
    expect(html).toContain(AVERTISSEMENT_SANTE)
    expect(html).toContain('Valider le dossier')
    expect(html).toContain('Refuser')
    expect(html).not.toContain('Suspendre')

    const visiteur = { ...props, req: { user: null } } as unknown as Props
    expect(await DossierCoach(visiteur)).toBeNull()
    const eleve = { ...props, req: { user: { id: 'x', collection: 'utilisateurs' } } } as unknown as Props
    expect(await DossierCoach(eleve)).toBeNull()

    // Le fichier lui-même reste fermé à qui n'est pas administrateur.
    const sansSession = await handleEndpoints({ config, request: new Request(`http://localhost:3000${piece.url}`) })
    expect([401, 403, 404]).toContain(sansSession.status)
    const avecSession = await handleEndpoints({
      config,
      request: new Request(`http://localhost:3000${piece.url}`, { headers: { Authorization: `JWT ${jeton}` } }),
    })
    expect(avecSession.status).toBe(200)
  })

  it('fiche d’un coach sportif vérifié : pas d’avertissement de santé, action « Suspendre »', async () => {
    const { default: DossierCoach } = await import('@/components/admin/DossierCoach')
    type Props = Parameters<typeof DossierCoach>[0]
    const { coach } = await monde.coach({}, 'verifie')
    const html = rendre(
      await DossierCoach({ id: coach.id, operation: 'update', payload, req: requeteAdmin() } as unknown as Props),
    )
    expect(html).toContain('Suspendre')
    expect(html).not.toContain(AVERTISSEMENT_SANTE)
    expect(html).not.toContain('Valider le dossier')
  })

  it('fiche d’un litige : rappel de la réservation et trois décisions', async () => {
    const { default: ResumeLitige } = await import('@/components/admin/ResumeLitige')
    type Props = Parameters<typeof ResumeLitige>[0]
    const { litige } = await reservationEnLitige()
    const props = { id: litige.id, operation: 'update', payload, req: requeteAdmin() } as unknown as Props
    const html = rendre(await ResumeLitige(props))
    for (const texte of ['Rembourser l’élève', 'Verser au professionnel', 'Rejeter', 'Encaissement', 'En litige']) {
      expect(html).toContain(texte)
    }
    expect(html.replace(/\s/g, ' ')).toContain('50,00 €')
    expect(await ResumeLitige({ ...props, req: { user: null } } as unknown as Props)).toBeNull()
  })

  it('liste d’attente : bouton d’export vers l’endpoint protégé', async () => {
    const { default: ExportListeAttente } = await import('@/components/admin/ExportListeAttente')
    const html = rendre(ExportListeAttente({ payload, user: { collection: 'admins' } }))
    expect(html).toContain('href="/api/administration/liste-attente/export"')
    expect(ExportListeAttente({ payload, user: null })).toBeNull()
  })
})
