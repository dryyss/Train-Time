import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'

import { profilPourSession } from '@/lib/auth'
import {
  ajouterJustificatif,
  badgesDuCoach,
  enregistrerProfilCoach,
  soumettrePourVerification,
  type DonneesProfilCoach,
} from '@/lib/coachs'
import { lireReglages } from '@/lib/reglages'
import type { Utilisateur } from '@/payload-types'

import {
  creerAdminDeTest,
  fichierPdf,
  supprimerAdminDeTest,
  supprimerComptesDeTest,
  unique,
  type AdminConnecte,
} from './aides'
import { payloadDeTest } from './payload'

let payload: Payload
let admin: AdminConnecte
const suffixe = unique()
const RPPS = '10001234567'

async function nouvelUtilisateur(nom: string): Promise<Utilisateur> {
  const utilisateur = await profilPourSession({
    identifiant: `test|${nom}-${suffixe}-${unique()}`,
    email: `${nom}-${suffixe}-${unique()}@test.traintime.test`,
  })
  return utilisateur!
}

/** Profil complet d'un spécialiste, sans sport (facultatif pour ces métiers). */
const profilSpecialiste = (surcharge: DonneesProfilCoach = {}): DonneesProfilCoach => ({
  metier: 'psychologue',
  nomAffiche: 'Spécialiste De Test',
  accroche: 'Profil fictif pour les tests automatiques.',
  presentation: 'Profil fictif utilisé par les tests automatiques.',
  tarifSeance: 6000,
  lieux: ['visio'],
  codeCommune: '75056',
  disponibilites: [{ jour: 2, debut: '10:00', fin: '12:00' }],
  ...surcharge,
})

const manquants = async (utilisateur: Utilisateur) => {
  const resultat = await soumettrePourVerification(utilisateur)
  return resultat.ok ? 'envoyé' : (resultat.manquants?.map((m) => m.cle) ?? resultat.message)
}

const parAdmin = { overrideAccess: false as const, get user() { return admin } }

async function validerPieces(coachId: string) {
  const { docs } = await payload.find({ collection: 'justificatifs', where: { coach: { equals: coachId } } })
  for (const piece of docs) {
    await payload.update({ collection: 'justificatifs', id: piece.id, data: { statut: 'valide' }, ...parAdmin })
  }
}

const etatCoach = (id: string) => payload.findByID({ collection: 'coachs', id, depth: 0 })

beforeAll(async () => {
  payload = await payloadDeTest()
  admin = await creerAdminDeTest(payload)
})

afterAll(async () => {
  await supprimerComptesDeTest(payload, suffixe)
  await supprimerAdminDeTest(payload, admin)
})

describe('métiers : spécialistes dans la collection coachs', () => {
  it('le métier vaut coach sportif par défaut', async () => {
    const resultat = await enregistrerProfilCoach(await nouvelUtilisateur('defaut'), { nomAffiche: 'Par Défaut' })
    expect(resultat.ok && resultat.coach.metier).toBe('coach_sportif')
  })

  it('un psychologue ne peut pas envoyer son dossier sans numéro RPPS', async () => {
    const utilisateur = await nouvelUtilisateur('psy')
    const profil = await enregistrerProfilCoach(utilisateur, profilSpecialiste())
    expect(profil.ok).toBe(true)
    await ajouterJustificatif(utilisateur, { type: 'diplome', fichier: fichierPdf() })

    // Le diplôme est là, aucun sport ni carte professionnelle n'est demandé : seul le RPPS manque.
    expect(await manquants(utilisateur)).toEqual(['numeroRpps'])

    const mauvais = await enregistrerProfilCoach(utilisateur, { numeroRpps: '12345' })
    expect(mauvais.ok).toBe(false)
    if (!mauvais.ok) expect(mauvais.erreurs?.numeroRpps).toBeDefined()

    const avecRpps = await enregistrerProfilCoach(utilisateur, { numeroRpps: '10 001 234 567' })
    expect(avecRpps.ok && avecRpps.coach.numeroRpps).toBe(RPPS)
    expect(await manquants(utilisateur)).toBe('envoyé')
  })

  it('un diététicien doit déposer son diplôme ET indiquer son numéro RPPS', async () => {
    const utilisateur = await nouvelUtilisateur('diet')
    await enregistrerProfilCoach(utilisateur, profilSpecialiste({ metier: 'dieteticien' }))
    expect(await manquants(utilisateur)).toEqual(['numeroRpps', 'diplome'])
  })

  it('un préparateur mental doit déposer un justificatif de formation, sans RPPS ni carte professionnelle', async () => {
    const utilisateur = await nouvelUtilisateur('mental')
    const profil = await enregistrerProfilCoach(
      utilisateur,
      profilSpecialiste({ metier: 'preparateur_mental', numeroRpps: RPPS }),
    )
    // Le numéro RPPS n'est pas gardé pour un métier qui n'en a pas.
    expect(profil.ok && (profil.coach.numeroRpps ?? null)).toBeNull()

    const sansPiece = await soumettrePourVerification(utilisateur)
    expect(sansPiece.ok).toBe(false)
    if (!sansPiece.ok) {
      expect(sansPiece.manquants).toEqual([{ cle: 'diplome', libelle: 'Dépose ton justificatif de formation.' }])
    }
    await ajouterJustificatif(utilisateur, { type: 'diplome', fichier: fichierPdf() })
    expect(await manquants(utilisateur)).toBe('envoyé')
  })

  it('un coach sportif doit toujours choisir un sport et déposer diplôme et carte professionnelle', async () => {
    const utilisateur = await nouvelUtilisateur('sportif')
    await enregistrerProfilCoach(utilisateur, profilSpecialiste({ metier: 'coach_sportif' }))
    expect(await manquants(utilisateur)).toEqual(['sports', 'diplome', 'carte_professionnelle'])
  })

  it('réserve la salle de l’élève aux coachs sportifs, et exige l’adresse du cabinet', async () => {
    const utilisateur = await nouvelUtilisateur('lieux')
    const salle = await enregistrerProfilCoach(
      utilisateur,
      profilSpecialiste({ lieux: ['salle_client'], precisionsSalle: 'Salle fictive.' }),
    )
    expect(salle.ok).toBe(false)
    if (!salle.ok) expect(salle.erreurs?.lieux).toBeDefined()

    const cabinetSansAdresse = await enregistrerProfilCoach(utilisateur, profilSpecialiste({ lieux: ['cabinet'] }))
    expect(cabinetSansAdresse.ok).toBe(false)
    if (!cabinetSansAdresse.ok) expect(cabinetSansAdresse.erreurs?.adresseCabinet).toBeDefined()

    const cabinet = await enregistrerProfilCoach(
      utilisateur,
      profilSpecialiste({ lieux: ['cabinet', 'visio'], adresseCabinet: '1 rue Fictive, 75000 Paris (test)' }),
    )
    expect(cabinet.ok).toBe(true)
    if (!cabinet.ok) return

    // La collection refuse aussi, même sans passer par src/lib, y compris en mise à jour partielle.
    await expect(
      payload.update({ collection: 'coachs', id: cabinet.coach.id, data: { lieux: ['salle_client'] } }),
    ).rejects.toThrow()
    await expect(
      payload.update({ collection: 'coachs', id: cabinet.coach.id, data: { adresseCabinet: '' } }),
    ).rejects.toThrow()
    await expect(
      payload.update({ collection: 'coachs', id: cabinet.coach.id, data: { numeroRpps: '123' } }),
    ).rejects.toThrow()
  })

  it('vérifié par un administrateur : visible, sans numéro RPPS ni adresse du cabinet en lecture publique', async () => {
    const utilisateur = await nouvelUtilisateur('public')
    const profil = await enregistrerProfilCoach(
      utilisateur,
      profilSpecialiste({
        numeroRpps: RPPS,
        lieux: ['cabinet'],
        adresseCabinet: '1 rue Fictive, 75000 Paris (test)',
      }),
    )
    if (!profil.ok) throw new Error(profil.message)
    await ajouterJustificatif(utilisateur, { type: 'diplome', fichier: fichierPdf() })
    expect(await manquants(utilisateur)).toBe('envoyé')

    const lecture = () =>
      payload.find({ collection: 'coachs', where: { id: { equals: profil.coach.id } }, overrideAccess: false, depth: 0 })
    expect((await lecture()).docs).toHaveLength(0)

    // Sans pièce validée, même un administrateur ne peut pas vérifier.
    await expect(
      payload.update({ collection: 'coachs', id: profil.coach.id, data: { statut: 'verifie' }, ...parAdmin }),
    ).rejects.toThrow(/diplôme/)
    await validerPieces(profil.coach.id)
    const verifie = await payload.update({
      collection: 'coachs',
      id: profil.coach.id,
      data: { statut: 'verifie' },
      ...parAdmin,
    })
    expect(verifie.statut).toBe('verifie')

    const { docs } = await lecture()
    expect(docs).toHaveLength(1)
    const fiche = docs[0] as unknown as Record<string, unknown>
    expect(fiche.metier).toBe('psychologue')
    expect(fiche.lieux).toEqual(['cabinet'])
    expect(fiche.numeroRpps).toBeUndefined()
    expect(fiche.adresseCabinet).toBeUndefined()
    expect(JSON.stringify(fiche)).not.toContain(RPPS)
    expect(JSON.stringify(fiche)).not.toContain('rue Fictive')

    expect(badgesDuCoach(docs[0]!)[0]).toMatchObject({
      cle: 'controle',
      libelle: 'Diplôme et inscription au RPPS contrôlés',
    })

    // Chercher par un champ caché est refusé aussi.
    await expect(
      payload.find({ collection: 'coachs', where: { numeroRpps: { equals: RPPS } }, overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('un psychologue sans numéro RPPS ne peut pas être vérifié, même par un administrateur', async () => {
    const utilisateur = await nouvelUtilisateur('psy-sans-rpps')
    const profil = await enregistrerProfilCoach(utilisateur, profilSpecialiste({ numeroRpps: RPPS }))
    if (!profil.ok) throw new Error(profil.message)
    await ajouterJustificatif(utilisateur, { type: 'diplome', fichier: fichierPdf() })
    await soumettrePourVerification(utilisateur)
    await validerPieces(profil.coach.id)
    await payload.update({ collection: 'coachs', id: profil.coach.id, data: { numeroRpps: null }, ...parAdmin })
    await expect(
      payload.update({ collection: 'coachs', id: profil.coach.id, data: { statut: 'verifie' }, ...parAdmin }),
    ).rejects.toThrow(/RPPS/)
  })

  it('une fois le dossier envoyé, le métier et le numéro RPPS ne changent plus sans administrateur', async () => {
    const utilisateur = await nouvelUtilisateur('verrou')
    const profil = await enregistrerProfilCoach(utilisateur, profilSpecialiste({ numeroRpps: RPPS }))
    if (!profil.ok) throw new Error(profil.message)

    // Avant l'envoi : libre.
    const change = await enregistrerProfilCoach(utilisateur, { metier: 'dieteticien' })
    expect(change.ok && change.coach.metier).toBe('dieteticien')

    await ajouterJustificatif(utilisateur, { type: 'diplome', fichier: fichierPdf() })
    expect(await manquants(utilisateur)).toBe('envoyé')

    const metier = await enregistrerProfilCoach(utilisateur, { metier: 'preparateur_mental' })
    expect(metier.ok).toBe(false)
    if (!metier.ok) expect(metier.erreurs?.metier).toBeDefined()
    const rpps = await enregistrerProfilCoach(utilisateur, { numeroRpps: '10009999999' })
    expect(rpps.ok).toBe(false)
    if (!rpps.ok) expect(rpps.erreurs?.numeroRpps).toBeDefined()

    await expect(
      payload.update({ collection: 'coachs', id: profil.coach.id, data: { metier: 'coach_sportif' } }),
    ).rejects.toThrow(/administrateur/)
    await expect(
      payload.update({ collection: 'coachs', id: profil.coach.id, data: { numeroRpps: '10009999999' } }),
    ).rejects.toThrow(/administrateur/)

    // Le reste du profil reste modifiable.
    const tarif = await enregistrerProfilCoach(utilisateur, { tarifSeance: 7000, metier: 'dieteticien', numeroRpps: RPPS })
    expect(tarif.ok && tarif.coach.tarifSeance).toBe(7000)
    expect((await etatCoach(profil.coach.id)).metier).toBe('dieteticien')
  })
})

describe('badges : assurance contrôlée et coach fondateur', () => {
  it('l’assurance contrôlée suit la validation, le refus et la suppression de l’attestation', async () => {
    const utilisateur = await nouvelUtilisateur('assurance')
    const profil = await enregistrerProfilCoach(utilisateur, { nomAffiche: 'Assurance' })
    if (!profil.ok) throw new Error(profil.message)
    const { id } = profil.coach
    expect(profil.coach.assuranceControlee).toBe(false)

    const depot = await ajouterJustificatif(utilisateur, { type: 'assurance', fichier: fichierPdf() })
    if (!depot.ok) throw new Error(depot.message)
    expect((await etatCoach(id)).assuranceControlee).toBe(false)

    // Un diplôme validé ne compte pas comme une assurance.
    const diplome = await ajouterJustificatif(utilisateur, { type: 'diplome', fichier: fichierPdf() })
    if (!diplome.ok) throw new Error(diplome.message)
    await payload.update({ collection: 'justificatifs', id: diplome.justificatif.id, data: { statut: 'valide' }, ...parAdmin })
    expect((await etatCoach(id)).assuranceControlee).toBe(false)

    await payload.update({ collection: 'justificatifs', id: depot.justificatif.id, data: { statut: 'valide' }, ...parAdmin })
    expect((await etatCoach(id)).assuranceControlee).toBe(true)

    await payload.update({ collection: 'justificatifs', id: depot.justificatif.id, data: { statut: 'refuse' }, ...parAdmin })
    expect((await etatCoach(id)).assuranceControlee).toBe(false)

    // Deux attestations validées : en supprimer une ne retire pas le badge, supprimer la dernière le retire.
    const seconde = await ajouterJustificatif(utilisateur, { type: 'assurance', fichier: fichierPdf() })
    if (!seconde.ok) throw new Error(seconde.message)
    for (const piece of [depot.justificatif.id, seconde.justificatif.id]) {
      await payload.update({ collection: 'justificatifs', id: piece, data: { statut: 'valide' }, ...parAdmin })
    }
    expect((await etatCoach(id)).assuranceControlee).toBe(true)
    await payload.delete({ collection: 'justificatifs', id: depot.justificatif.id, ...parAdmin })
    expect((await etatCoach(id)).assuranceControlee).toBe(true)
    await payload.delete({ collection: 'justificatifs', id: seconde.justificatif.id, ...parAdmin })
    const final = await etatCoach(id)
    expect(final.assuranceControlee).toBe(false)
    expect(final.statut).toBe('brouillon')
  })

  it('personne ne peut cocher « assurance contrôlée » à la main, et seul un administrateur donne « coach fondateur »', async () => {
    const utilisateur = await nouvelUtilisateur('badges-main')
    const profil = await enregistrerProfilCoach(utilisateur, { nomAffiche: 'Badges' })
    if (!profil.ok) throw new Error(profil.message)
    const { id } = profil.coach

    // Code applicatif : les deux valeurs sont ignorées.
    await payload.update({ collection: 'coachs', id, data: { assuranceControlee: true, coachFondateur: true } })
    expect(await etatCoach(id)).toMatchObject({ assuranceControlee: false, coachFondateur: false })

    // Administrateur : fondateur oui, assurance non (elle ne vient que des justificatifs).
    await payload.update({
      collection: 'coachs',
      id,
      data: { assuranceControlee: true, coachFondateur: true },
      ...parAdmin,
    })
    expect(await etatCoach(id)).toMatchObject({ assuranceControlee: false, coachFondateur: true })

    // Enregistrer son profil ne retire pas le badge donné par l'administrateur.
    await enregistrerProfilCoach(utilisateur, { accroche: 'Nouvelle accroche' })
    expect((await etatCoach(id)).coachFondateur).toBe(true)
  })
})

describe('réglages : commission des spécialistes', () => {
  it('prévoit un taux à part pour les métiers autres que coach sportif', async () => {
    const reglages = await lireReglages()
    expect(typeof reglages.tauxCommissionSpecialiste).toBe('number')
  })
})
