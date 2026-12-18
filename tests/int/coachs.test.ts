import { existsSync } from 'node:fs'
import path from 'node:path'

import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'

import config from '@/payload.config'
import { profilPourSession } from '@/lib/auth'
import {
  ajouterJustificatif,
  enregistrerProfilCoach,
  lireMonProfilCoach,
  listerMesJustificatifs,
  soumettrePourVerification,
  type DonneesProfilCoach,
} from '@/lib/coachs'
import { initialiserSports, SPORTS_INITIAUX } from '@/lib/sports'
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
let sportId: string
const suffixe = unique()

async function nouvelUtilisateur(nom: string): Promise<Utilisateur> {
  const utilisateur = await profilPourSession({
    identifiant: `test|${nom}-${suffixe}-${unique()}`,
    email: `${nom}-${suffixe}-${unique()}@test.traintime.test`,
  })
  return utilisateur!
}

const profilComplet = (): DonneesProfilCoach => ({
  nomAffiche: 'Coach De Test',
  accroche: 'Préparation physique pour tous les niveaux.',
  presentation: 'Profil fictif utilisé par les tests automatiques.',
  sports: [sportId],
  publics: ['debutants'],
  langues: ['fr'],
  tarifSeance: 4500,
  dureeSeance: 60,
  lieux: ['exterieur', 'visio'],
  codeCommune: '93048',
  disponibilites: [
    { jour: 1, debut: '18:00', fin: '20:00' },
    { jour: 6, debut: '09:00', fin: '12:00' },
  ],
  politiqueAnnulation: 'moderee',
})

/** Un coach au dossier complet, envoyé en vérification. */
async function coachEnAttente(nom: string) {
  const utilisateur = await nouvelUtilisateur(nom)
  const profil = await enregistrerProfilCoach(utilisateur, profilComplet())
  if (!profil.ok) throw new Error(profil.message)
  for (const type of ['diplome', 'carte_professionnelle'] as const) {
    const depot = await ajouterJustificatif(utilisateur, { type, fichier: fichierPdf() })
    if (!depot.ok) throw new Error(depot.message)
  }
  const envoi = await soumettrePourVerification(utilisateur)
  if (!envoi.ok) throw new Error(envoi.message)
  return { utilisateur, coach: envoi.coach }
}

/** Ce que fait un administrateur dans /admin : valider les pièces, puis vérifier le coach. */
async function verifierParAdmin(coachId: string) {
  const { docs } = await payload.find({ collection: 'justificatifs', where: { coach: { equals: coachId } } })
  for (const piece of docs) {
    await payload.update({
      collection: 'justificatifs',
      id: piece.id,
      data: { statut: 'valide' },
      overrideAccess: false,
      user: admin,
    })
  }
  return payload.update({
    collection: 'coachs',
    id: coachId,
    data: { statut: 'verifie' },
    overrideAccess: false,
    user: admin,
  })
}

const lecturePublique = (slug: string) =>
  payload.find({ collection: 'coachs', where: { slug: { equals: slug } }, overrideAccess: false, depth: 0 })

beforeAll(async () => {
  payload = await payloadDeTest()
  admin = await creerAdminDeTest(payload)
  await initialiserSports()
  const { docs } = await payload.find({ collection: 'sports', where: { slug: { equals: 'musculation' } } })
  sportId = docs[0]!.id
})

afterAll(async () => {
  // `verifiePar` pointe vers l'administrateur de test : les coachs partent avant lui.
  await supprimerComptesDeTest(payload, suffixe)
  await supprimerAdminDeTest(payload, admin)
})

describe('catalogue des sports', () => {
  it('crée le jeu initial une seule fois, sans discipline eSport', async () => {
    const seconde = await initialiserSports()
    expect(seconde).toEqual({ crees: 0, dejaPresents: SPORTS_INITIAUX.length })
    expect(SPORTS_INITIAUX.length).toBeGreaterThanOrEqual(30)
    expect(new Set(SPORTS_INITIAUX.map((sport) => sport.slug)).size).toBe(SPORTS_INITIAUX.length)

    const esport = await payload.count({ collection: 'sports', where: { univers: { equals: 'esport' } } })
    expect(esport.totalDocs).toBe(0)
  })

  it('est lisible par tous, sauf les disciplines désactivées, et modifiable par un administrateur seulement', async () => {
    const slug = `sport-inactif-${unique()}`
    const inactif = await payload.create({
      collection: 'sports',
      data: { nom: 'Sport inactif de test', slug, categorie: 'forme', univers: 'sport', actif: false },
    })
    const publics = await payload.find({ collection: 'sports', overrideAccess: false, limit: 200 })
    expect(publics.docs.length).toBeGreaterThanOrEqual(SPORTS_INITIAUX.length)
    expect(publics.docs.some((sport) => sport.slug === slug)).toBe(false)

    await expect(
      payload.update({ collection: 'sports', id: inactif.id, data: { actif: true }, overrideAccess: false }),
    ).rejects.toThrow()
    await payload.delete({ collection: 'sports', id: inactif.id, overrideAccess: false, user: admin })
  })
})

describe('profil coach', () => {
  it('crée le profil, ajoute le rôle coach et remplit les coordonnées depuis la commune', async () => {
    const utilisateur = await nouvelUtilisateur('creation')
    expect(await lireMonProfilCoach(utilisateur)).toBeNull()

    const resultat = await enregistrerProfilCoach(utilisateur, { ...profilComplet(), nomAffiche: 'Léa Créatïon' })
    expect(resultat.ok).toBe(true)
    if (!resultat.ok) return

    expect(resultat.coach).toMatchObject({
      statut: 'brouillon',
      nomAffiche: 'Léa Créatïon',
      ville: 'Montreuil',
      codePostal: '93100',
      codeCommune: '93048',
      tarifSeance: 4500,
      paiementsActifs: false,
      nombreAvis: 0,
    })
    expect(resultat.coach.slug).toMatch(/^lea-creation(-\d+)?$/)
    expect(resultat.coach.latitude).toBeCloseTo(48.86, 1)
    expect(resultat.coach.longitude).toBeCloseTo(2.44, 1)
    expect(resultat.coach.noteMoyenne ?? null).toBeNull()

    const compte = await payload.findByID({ collection: 'utilisateurs', id: utilisateur.id })
    expect(compte.roles.sort()).toEqual(['coach', 'eleve'])
    expect((await lireMonProfilCoach(utilisateur))?.id).toBe(resultat.coach.id)
  })

  it('met à jour sans toucher aux champs absents, et garde la même adresse après un changement de nom', async () => {
    const utilisateur = await nouvelUtilisateur('maj')
    const creation = await enregistrerProfilCoach(utilisateur, { ...profilComplet(), nomAffiche: 'Nom Initial' })
    if (!creation.ok) throw new Error(creation.message)

    const maj = await enregistrerProfilCoach(utilisateur, { nomAffiche: 'Nom Changé', tarifSeance: 6000 })
    expect(maj.ok).toBe(true)
    if (!maj.ok) return
    expect(maj.coach.id).toBe(creation.coach.id)
    expect(maj.coach.slug).toBe(creation.coach.slug)
    expect(maj.coach).toMatchObject({ nomAffiche: 'Nom Changé', tarifSeance: 6000, ville: 'Montreuil', statut: 'brouillon' })
    expect(maj.coach.disponibilites).toHaveLength(2)
  })

  it('donne une adresse différente à deux coachs du même nom', async () => {
    const a = await enregistrerProfilCoach(await nouvelUtilisateur('homonyme-a'), { nomAffiche: `Homonyme ${suffixe}` })
    const b = await enregistrerProfilCoach(await nouvelUtilisateur('homonyme-b'), { nomAffiche: `Homonyme ${suffixe}` })
    expect(a.ok && b.ok).toBe(true)
    if (a.ok && b.ok) {
      expect(a.coach.slug).toBe(`homonyme-${suffixe}`)
      expect(b.coach.slug).toBe(`homonyme-${suffixe}-2`)
    }
  })

  it('exige un nom affiché à la création et renvoie un message par champ', async () => {
    const utilisateur = await nouvelUtilisateur('invalide')
    const sansNom = await enregistrerProfilCoach(utilisateur, { accroche: 'Sans nom' })
    expect(sansNom.ok).toBe(false)
    if (!sansNom.ok) expect(sansNom.erreurs?.nomAffiche).toBeDefined()

    const invalide = await enregistrerProfilCoach(utilisateur, {
      nomAffiche: 'Coach Invalide',
      accroche: 'a'.repeat(141),
      tarifSeance: 3,
      codeCommune: '00000',
      sports: ['00000000-0000-4000-8000-000000000000'],
      disponibilites: [
        { jour: 2, debut: '10:00', fin: '12:00' },
        { jour: 2, debut: '11:00', fin: '13:00' },
      ],
    })
    expect(invalide.ok).toBe(false)
    if (!invalide.ok) {
      expect(Object.keys(invalide.erreurs ?? {}).sort()).toEqual(['accroche', 'disponibilites', 'tarifSeance'])
    }
    const referentiels = await enregistrerProfilCoach(utilisateur, {
      nomAffiche: 'Coach Invalide',
      codeCommune: '00000',
      sports: ['00000000-0000-4000-8000-000000000000'],
    })
    expect(referentiels.ok).toBe(false)
    if (!referentiels.ok) expect(Object.keys(referentiels.erreurs ?? {}).sort()).toEqual(['codeCommune', 'sports'])
    expect(await lireMonProfilCoach(utilisateur)).toBeNull()
  })

  it('refuse des heures mal formées ou une fin avant le début', async () => {
    const utilisateur = await nouvelUtilisateur('heures')
    for (const creneau of [
      { jour: 1, debut: '9h', fin: '10:00' },
      { jour: 1, debut: '25:00', fin: '26:00' },
      { jour: 1, debut: '10:00', fin: '10:00' },
      { jour: 8, debut: '10:00', fin: '11:00' },
    ]) {
      const resultat = await enregistrerProfilCoach(utilisateur, { nomAffiche: 'Heures', disponibilites: [creneau] })
      expect(resultat.ok, JSON.stringify(creneau)).toBe(false)
    }
    // La collection refuse aussi, même sans passer par src/lib.
    const compte = await nouvelUtilisateur('heures-direct')
    await expect(
      payload.create({
        collection: 'coachs',
        data: {
          utilisateur: compte.id,
          nomAffiche: 'Direct',
          metier: 'coach_sportif',
          slug: '',
          statut: 'brouillon',
          disponibilites: [{ jour: 1, debut: '18:00', fin: '17:00' }],
        },
      }),
    ).rejects.toThrow()
  })

  it('exige les précisions sur la salle quand « salle du client » est coché', async () => {
    const utilisateur = await nouvelUtilisateur('salle')
    const sans = await enregistrerProfilCoach(utilisateur, { nomAffiche: 'Salle', lieux: ['salle_client'] })
    expect(sans.ok).toBe(false)
    if (!sans.ok) expect(sans.erreurs?.precisionsSalle).toBeDefined()

    const avec = await enregistrerProfilCoach(utilisateur, {
      nomAffiche: 'Salle',
      lieux: ['salle_client'],
      precisionsSalle: 'Salle fictive de test, avec accord écrit.',
    })
    expect(avec.ok).toBe(true)

    // Retirer les précisions en gardant le lieu est refusé, y compris directement sur la collection.
    const retrait = await enregistrerProfilCoach(utilisateur, { precisionsSalle: '' })
    expect(retrait.ok).toBe(false)
    const compte = await nouvelUtilisateur('salle-direct')
    await expect(
      payload.create({
        collection: 'coachs',
        data: {
          utilisateur: compte.id,
          nomAffiche: 'Direct',
          metier: 'coach_sportif',
          slug: '',
          statut: 'brouillon',
          lieux: ['salle_client'],
        },
      }),
    ).rejects.toThrow()
  })

  it('ne donne à un utilisateur que son propre profil et ses propres pièces', async () => {
    const { utilisateur } = await coachEnAttente('proprietaire')
    const autre = await nouvelUtilisateur('autre')
    expect(await lireMonProfilCoach(autre)).toBeNull()
    expect(await listerMesJustificatifs(autre)).toEqual([])
    expect(await listerMesJustificatifs(utilisateur)).toHaveLength(2)
    expect((await soumettrePourVerification(autre)).ok).toBe(false)
    const depot = await ajouterJustificatif(autre, { type: 'diplome', fichier: fichierPdf() })
    expect(depot.ok).toBe(false)
  })
})

describe('règle centrale : un coach n’est visible qu’après vérification par un administrateur', () => {
  it('reste invisible en brouillon et en attente, puis devient visible une fois vérifié', async () => {
    const utilisateur = await nouvelUtilisateur('visibilite')
    const profil = await enregistrerProfilCoach(utilisateur, {
      ...profilComplet(),
      lieux: ['salle_client'],
      precisionsSalle: 'Salle fictive de test.',
    })
    if (!profil.ok) throw new Error(profil.message)
    const { id, slug } = profil.coach

    expect((await lecturePublique(slug)).docs).toHaveLength(0)
    await expect(payload.findByID({ collection: 'coachs', id, overrideAccess: false })).rejects.toThrow()

    await ajouterJustificatif(utilisateur, { type: 'diplome', fichier: fichierPdf() })
    await ajouterJustificatif(utilisateur, { type: 'carte_professionnelle', fichier: fichierPdf() })
    const envoi = await soumettrePourVerification(utilisateur)
    expect(envoi.ok && envoi.coach.statut).toBe('en_attente')
    expect((await lecturePublique(slug)).docs).toHaveLength(0)

    const verifie = await verifierParAdmin(id)
    expect(verifie.statut).toBe('verifie')
    expect(verifie.verifieLe).toBeTruthy()
    expect(typeof verifie.verifiePar === 'object' ? verifie.verifiePar?.id : verifie.verifiePar).toBe(admin.id)

    const visibles = (await lecturePublique(slug)).docs
    expect(visibles).toHaveLength(1)
    const fiche = visibles[0] as unknown as Record<string, unknown>
    expect(fiche.nomAffiche).toBe('Coach De Test')
    expect(fiche.tarifSeance).toBe(4500)
    for (const champ of ['utilisateur', 'motifRefus', 'stripeCompteId', 'precisionsSalle', 'verifiePar']) {
      expect(fiche[champ], champ).toBeUndefined()
    }

    // Suspendu par un administrateur : la fiche disparaît à nouveau.
    await payload.update({
      collection: 'coachs',
      id,
      data: { statut: 'suspendu', motifRefus: 'Motif de test' },
      overrideAccess: false,
      user: admin,
    })
    expect((await lecturePublique(slug)).docs).toHaveLength(0)
    expect((await enregistrerProfilCoach(utilisateur, { tarifSeance: 5000 })).ok).toBe(false)
  })

  it('une liste publique ne contient que des coachs vérifiés', async () => {
    const { coach } = await coachEnAttente('liste')
    await verifierParAdmin(coach.id)
    await coachEnAttente('liste-en-attente')
    const { docs } = await payload.find({ collection: 'coachs', overrideAccess: false, limit: 100, depth: 0 })
    expect(docs.length).toBeGreaterThanOrEqual(1)
    expect(docs.every((fiche) => fiche.statut === 'verifie')).toBe(true)
  })

  it('le code applicatif ne peut pas se vérifier lui-même', async () => {
    const { utilisateur, coach } = await coachEnAttente('auto')
    for (const statut of ['verifie', 'refuse', 'suspendu', 'brouillon'] as const) {
      await expect(payload.update({ collection: 'coachs', id: coach.id, data: { statut } }), statut).rejects.toThrow(
        /administrateur/,
      )
    }
    const compte = await nouvelUtilisateur('auto-creation')
    await expect(
      payload.create({
        collection: 'coachs',
        data: { utilisateur: compte.id, nomAffiche: 'Auto', metier: 'coach_sportif', slug: '', statut: 'verifie' },
      }),
    ).rejects.toThrow(/administrateur/)

    // Ni valider ses propres pièces.
    const { docs } = await payload.find({ collection: 'justificatifs', where: { coach: { equals: coach.id } } })
    await expect(
      payload.update({ collection: 'justificatifs', id: docs[0]!.id, data: { statut: 'valide' } }),
    ).rejects.toThrow(/administrateur/)

    // Et enregistrer son profil ne change jamais le statut.
    const maj = await enregistrerProfilCoach(utilisateur, { accroche: 'Nouvelle accroche' })
    expect(maj.ok && maj.coach.statut).toBe('en_attente')
    expect((await payload.findByID({ collection: 'coachs', id: coach.id })).statut).toBe('en_attente')
  })

  it('un visiteur ne peut ni créer, ni modifier, ni supprimer un coach par l’API', async () => {
    const { coach } = await coachEnAttente('visiteur')
    const compte = await nouvelUtilisateur('visiteur-creation')
    await expect(
      payload.create({
        collection: 'coachs',
        overrideAccess: false,
        data: { utilisateur: compte.id, nomAffiche: 'Intrus', metier: 'coach_sportif', slug: '', statut: 'brouillon' },
      }),
    ).rejects.toThrow()
    await expect(
      payload.update({ collection: 'coachs', id: coach.id, overrideAccess: false, data: { statut: 'verifie' } }),
    ).rejects.toThrow()
    await expect(payload.delete({ collection: 'coachs', id: coach.id, overrideAccess: false })).rejects.toThrow()
  })

  it('même un administrateur ne peut pas vérifier un coach dont les pièces ne sont pas validées', async () => {
    const { coach } = await coachEnAttente('pieces-non-validees')
    await expect(
      payload.update({ collection: 'coachs', id: coach.id, data: { statut: 'verifie' }, overrideAccess: false, user: admin }),
    ).rejects.toThrow(/diplôme/)

    // Un administrateur peut refuser, et le coach peut alors renvoyer son dossier.
    const refuse = await payload.update({
      collection: 'coachs',
      id: coach.id,
      data: { statut: 'refuse', motifRefus: 'Pièce illisible (test)' },
      overrideAccess: false,
      user: admin,
    })
    expect(refuse.statut).toBe('refuse')
  })
})

describe('envoi en vérification', () => {
  it('refuse tant qu’une pièce manque, et dit laquelle', async () => {
    const utilisateur = await nouvelUtilisateur('piece-manquante')
    await enregistrerProfilCoach(utilisateur, profilComplet())

    const sansPiece = await soumettrePourVerification(utilisateur)
    expect(sansPiece.ok).toBe(false)
    if (!sansPiece.ok) expect(sansPiece.manquants?.map((m) => m.cle)).toEqual(['diplome', 'carte_professionnelle'])

    await ajouterJustificatif(utilisateur, { type: 'diplome', fichier: fichierPdf() })
    await ajouterJustificatif(utilisateur, { type: 'assurance', fichier: fichierPdf() })
    const sansCarte = await soumettrePourVerification(utilisateur)
    expect(sansCarte.ok).toBe(false)
    if (!sansCarte.ok) expect(sansCarte.manquants?.map((m) => m.cle)).toEqual(['carte_professionnelle'])
    expect((await lireMonProfilCoach(utilisateur))?.statut).toBe('brouillon')

    await ajouterJustificatif(utilisateur, { type: 'carte_professionnelle', fichier: fichierPdf() })
    const complet = await soumettrePourVerification(utilisateur)
    expect(complet.ok && complet.coach.statut).toBe('en_attente')

    const deuxieme = await soumettrePourVerification(utilisateur)
    expect(deuxieme.ok).toBe(false)
  })

  it('refuse un profil incomplet et liste ce qui manque', async () => {
    const utilisateur = await nouvelUtilisateur('incomplet')
    await enregistrerProfilCoach(utilisateur, { nomAffiche: 'Incomplet', lieux: ['domicile'] })
    const resultat = await soumettrePourVerification(utilisateur)
    expect(resultat.ok).toBe(false)
    if (!resultat.ok) {
      expect(resultat.manquants?.map((m) => m.cle)).toEqual([
        'accroche',
        'presentation',
        'sports',
        'ville',
        'rayonKm',
        'disponibilites',
        'tarifSeance',
        'diplome',
        'carte_professionnelle',
      ])
    }
  })

  it('sans profil coach : rien à envoyer', async () => {
    const resultat = await soumettrePourVerification(await nouvelUtilisateur('sans-profil'))
    expect(resultat.ok).toBe(false)
  })

  it('une pièce refusée ne compte pas ; après un refus, le dossier peut repartir', async () => {
    const { utilisateur, coach } = await coachEnAttente('refus')
    const pieces = await payload.find({
      collection: 'justificatifs',
      where: { and: [{ coach: { equals: coach.id } }, { type: { equals: 'diplome' } }] },
    })
    await payload.update({
      collection: 'justificatifs',
      id: pieces.docs[0]!.id,
      data: { statut: 'refuse', commentaire: 'Document illisible (test)' },
      overrideAccess: false,
      user: admin,
    })
    await payload.update({
      collection: 'coachs',
      id: coach.id,
      data: { statut: 'refuse', motifRefus: 'Diplôme illisible (test)' },
      overrideAccess: false,
      user: admin,
    })

    const liste = await listerMesJustificatifs(utilisateur)
    expect(liste.find((piece) => piece.type === 'diplome')).toMatchObject({
      statut: 'refuse',
      commentaire: 'Document illisible (test)',
    })

    const sansNouveauDiplome = await soumettrePourVerification(utilisateur)
    expect(sansNouveauDiplome.ok).toBe(false)
    if (!sansNouveauDiplome.ok) expect(sansNouveauDiplome.manquants?.map((m) => m.cle)).toEqual(['diplome'])

    await ajouterJustificatif(utilisateur, { type: 'diplome', fichier: fichierPdf() })
    const renvoi = await soumettrePourVerification(utilisateur)
    expect(renvoi.ok && renvoi.coach.statut).toBe('en_attente')
  })
})

describe('justificatifs : collection privée', () => {
  it('dépose une pièce sans garder le nom du fichier, et ne montre au coach ni fichier ni adresse', async () => {
    const utilisateur = await nouvelUtilisateur('depot')
    await enregistrerProfilCoach(utilisateur, { nomAffiche: 'Dépôt' })
    const depot = await ajouterJustificatif(utilisateur, {
      type: 'diplome',
      fichier: fichierPdf('diplome-de-jean-dupont.pdf'),
    })
    expect(depot.ok).toBe(true)
    if (!depot.ok) return
    expect(Object.keys(depot.justificatif).sort()).toEqual(['ajouteLe', 'commentaire', 'id', 'statut', 'tailleOctets', 'type'])
    expect(depot.justificatif.statut).toBe('a_verifier')

    const piece = await payload.findByID({ collection: 'justificatifs', id: depot.justificatif.id })
    expect(piece.filename).toMatch(/^[0-9a-f-]{36}\.pdf$/)
    expect(JSON.stringify(piece)).not.toContain('dupont')
    expect(piece.mimeType).toBe('application/pdf')
    expect(existsSync(path.resolve('justificatifs', piece.filename!))).toBe(true)
    expect(existsSync(path.resolve('public', 'justificatifs'))).toBe(false)
  })

  it('refuse un type de fichier interdit, un contenu déguisé, un fichier vide ou trop lourd', async () => {
    const utilisateur = await nouvelUtilisateur('fichiers')
    await enregistrerProfilCoach(utilisateur, { nomAffiche: 'Fichiers' })
    const essais: File[] = [
      new File(['<html></html>'], 'page.html', { type: 'text/html' }),
      new File(['ceci est du texte, pas un PDF'], 'faux.pdf', { type: 'application/pdf' }),
      new File([], 'vide.pdf', { type: 'application/pdf' }),
      new File([new Uint8Array(8 * 1024 * 1024 + 1)], 'lourd.pdf', { type: 'application/pdf' }),
    ]
    for (const fichier of essais) {
      const resultat = await ajouterJustificatif(utilisateur, { type: 'diplome', fichier })
      expect(resultat.ok, fichier.name).toBe(false)
      if (!resultat.ok) expect(resultat.erreurs?.fichier, fichier.name).toBeDefined()
    }
    expect(await listerMesJustificatifs(utilisateur)).toEqual([])
  })

  it('est illisible sans administrateur, par l’API locale sous contrôle d’accès', async () => {
    const { coach } = await coachEnAttente('prive')
    await expect(payload.find({ collection: 'justificatifs', overrideAccess: false })).rejects.toThrow()
    const { docs } = await payload.find({ collection: 'justificatifs', where: { coach: { equals: coach.id } } })
    await expect(
      payload.findByID({ collection: 'justificatifs', id: docs[0]!.id, overrideAccess: false }),
    ).rejects.toThrow()
    await expect(
      payload.create({
        collection: 'justificatifs',
        overrideAccess: false,
        data: { coach: coach.id, type: 'diplome', statut: 'a_verifier' },
        file: { data: Buffer.from('%PDF-1.4\n%%EOF\n'), mimetype: 'application/pdf', name: 'intrus.pdf', size: 15 },
      }),
    ).rejects.toThrow()

    const pourAdmin = await payload.find({ collection: 'justificatifs', overrideAccess: false, user: admin })
    expect(pourAdmin.docs.length).toBeGreaterThanOrEqual(2)
  })

  it('l’API REST refuse le document ET le fichier à un visiteur', async () => {
    const { REST_GET } = await import('@payloadcms/next/routes')
    const { coach } = await coachEnAttente('rest')
    const { docs } = await payload.find({ collection: 'justificatifs', where: { coach: { equals: coach.id } } })
    const piece = docs[0]!
    const appeler = (chemin: string[]) =>
      REST_GET(config)(new Request(`http://localhost:3000/api/${chemin.join('/')}`), {
        params: Promise.resolve({ slug: chemin }),
      })

    const fichier = await appeler(['justificatifs', 'file', piece.filename!])
    expect(fichier.status).toBe(403)
    expect(fichier.headers.get('content-type') ?? '').not.toContain('pdf')

    expect((await appeler(['justificatifs'])).status).toBe(403)
    expect((await appeler(['justificatifs', piece.id])).status).toBe(403)
    expect((await appeler(['liste-attente'])).status).toBe(403)
    expect((await appeler(['utilisateurs'])).status).toBe(403)

    // Un coach non vérifié est introuvable par l'API REST, la liste publique ne montre que les vérifiés.
    expect((await appeler(['coachs', coach.id])).status).toBe(404)
    const liste = await appeler(['coachs'])
    expect(liste.status).toBe(200)
    const corps = (await liste.json()) as { docs: { statut: string }[] }
    expect(corps.docs.every((fiche) => fiche.statut === 'verifie')).toBe(true)
  })
})
