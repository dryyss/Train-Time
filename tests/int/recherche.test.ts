import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { trouverCommune } from '@/lib/communes'
import { lireCoachPublic, rechercherCoachs, type CriteresRecherche } from '@/lib/recherche'
import type { Coach, Sport } from '@/payload-types'

import { payloadDeTest } from './payload'
import { Monde, REGLAGES_DE_TEST } from './reservations-aides'

/**
 * Le sport de test est unique à ce fichier : filtrer dessus isole ces professionnels fictifs
 * de tout ce que la base de test peut contenir d'autre.
 */
let payload: Payload
let monde: Monde
let sport: Sport
let autreSport: Sport

const PARIS_15 = '75115'
const PARIS_20 = '75120'

const lieuDe = (code: string) => {
  const commune = trouverCommune(code)
  if (!commune) throw new Error(`Commune de test inconnue : ${code}`)
  return {
    ville: commune.nom,
    codePostal: commune.cp,
    codeCommune: commune.code,
    latitude: commune.lat,
    longitude: commune.lng,
  }
}
const BOULOGNE = lieuDe('92012')
const VERSAILLES = lieuDe('78646')
const MEAUX = lieuDe('77284')

/** Même formule que la requête SQL, pour comparer. */
function haversineKm(a: { latitude: number; longitude: number }, b: { lat: number; lng: number }): number {
  const rad = (degres: number) => (degres * Math.PI) / 180
  const dLat = rad(a.latitude - b.lat)
  const dLng = rad(a.longitude - b.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(b.lat)) * Math.cos(rad(a.latitude)) * Math.sin(dLng / 2) ** 2
  return 2 * 6371 * Math.asin(Math.sqrt(h))
}

let proche: Coach // Paris 15e, domicile (rayon 10 km), extérieur, pas de visio
let boulogne: Coach // Boulogne-Billancourt, domicile (rayon 5 km), visio
let versailles: Coach // Versailles, extérieur seulement
let meauxVisio: Coach // Meaux, visio et extérieur
let meauxSansVisio: Coach // Meaux, extérieur seulement
let autreDiscipline: Coach // Paris 15e, autre sport
let psychologue: Coach // Paris 15e, cabinet et visio
let dieteticienne: Coach // Meaux, cabinet seulement
let nonVerifies: Coach[]

const RPPS_FICTIF = '10000000001'
const ADRESSE_CABINET = '9 rue du Cabinet Inventé, Paris'

beforeAll(async () => {
  payload = await payloadDeTest()
  monde = new Monde(payload)
  await payload.updateGlobal({ slug: 'reglages', data: REGLAGES_DE_TEST })
  sport = await monde.sport('Escrime de test')
  autreSport = await monde.sport('Aviron de test')
  const sports = [sport.id]

  proche = (await monde.coach({ sports, nomAffiche: `Proche ${monde.marque}`, lieux: ['domicile', 'exterieur'], rayonKm: 10 }))
    .coach
  boulogne = (
    await monde.coach({ sports, nomAffiche: `Boulogne ${monde.marque}`, ...BOULOGNE, lieux: ['domicile', 'visio'], rayonKm: 5 })
  ).coach
  versailles = (
    await monde.coach({ sports, nomAffiche: `Versailles ${monde.marque}`, ...VERSAILLES, lieux: ['exterieur'], rayonKm: null })
  ).coach
  meauxVisio = (
    await monde.coach({ sports, nomAffiche: `Meaux visio ${monde.marque}`, ...MEAUX, lieux: ['visio', 'exterieur'], rayonKm: null })
  ).coach
  meauxSansVisio = (
    await monde.coach({ sports, nomAffiche: `Meaux sans visio ${monde.marque}`, ...MEAUX, lieux: ['exterieur'], rayonKm: null })
  ).coach
  autreDiscipline = (await monde.coach({ sports: [autreSport.id], nomAffiche: `Autre discipline ${monde.marque}` })).coach
  psychologue = (
    await monde.coach({
      sports,
      metier: 'psychologue',
      numeroRpps: RPPS_FICTIF,
      nomAffiche: `Psychologue ${monde.marque}`,
      lieux: ['cabinet', 'visio'],
      adresseCabinet: ADRESSE_CABINET,
      rayonKm: null,
    })
  ).coach
  dieteticienne = (
    await monde.coach({
      sports,
      metier: 'dieteticien',
      numeroRpps: '10000000002',
      nomAffiche: `Diététicienne ${monde.marque}`,
      ...MEAUX,
      lieux: ['cabinet'],
      adresseCabinet: '2 place du Test, Meaux',
      rayonKm: null,
    })
  ).coach

  nonVerifies = []
  for (const statut of ['brouillon', 'en_attente', 'refuse', 'suspendu'] as const) {
    nonVerifies.push((await monde.coach({ sports, nomAffiche: `Non vérifié ${statut} ${monde.marque}`, lieux: ['visio', 'domicile'] }, statut)).coach)
  }
})

afterAll(async () => {
  await monde.nettoyer()
})

const chercher = (criteres: CriteresRecherche = {}) => rechercherCoachs({ sport: sport.slug, parPage: 48, ...criteres })
const ids = async (criteres: CriteresRecherche = {}) => (await chercher(criteres)).coachs.map((coach) => coach.id)

describe('rechercherCoachs', () => {
  it('ne renvoie jamais un professionnel non vérifié, quels que soient les filtres', async () => {
    const interdits = nonVerifies.map((coach) => coach.id)
    const recherches: CriteresRecherche[] = [
      {},
      { lieu: 'visio' },
      { lieu: 'domicile' },
      { codeCommune: PARIS_15 },
      { codeCommune: PARIS_15, lieu: 'visio' },
      { codeCommune: PARIS_15, lieu: 'domicile' },
      { metier: 'coach_sportif' },
      { sport: null },
    ]
    for (const criteres of recherches) {
      const trouves = await ids(criteres)
      for (const interdit of interdits) expect(trouves, JSON.stringify(criteres)).not.toContain(interdit)
    }
    for (const coach of nonVerifies) expect(await lireCoachPublic(coach.slug)).toBeNull()
  })

  it('sans commune : tous les professionnels vérifiés du sport, sans distance', async () => {
    const resultat = await chercher()
    expect(resultat.coachs.map((coach) => coach.id).sort()).toEqual(
      [proche, boulogne, versailles, meauxVisio, meauxSansVisio, psychologue, dieteticienne].map((coach) => coach.id).sort(),
    )
    expect(resultat.total).toBe(7)
    expect(resultat.commune).toBeNull()
    expect(resultat.coachs.every((coach) => coach.distanceKm === null)).toBe(true)
    expect(resultat.coachs.map((coach) => coach.id)).not.toContain(autreDiscipline.id)
  })

  it('filtre par sport', async () => {
    expect(await ids({ sport: autreSport.slug })).toEqual([autreDiscipline.id])
    expect(await ids({ sport: `inconnu-${monde.marque}` })).toEqual([])
  })

  it('calcule la distance en SQL et trie du plus proche au plus loin', async () => {
    const resultat = await chercher({ codeCommune: PARIS_15, lieu: 'exterieur', rayonMaxKm: 100 })
    expect(resultat.commune).toEqual({ code: PARIS_15, nom: 'Paris 15e Arrondissement' })
    expect(resultat.coachs.map((coach) => coach.id)).toEqual([
      proche.id,
      versailles.id,
      // Les deux professionnels de Meaux sont à la même distance : départagés par le nom.
      meauxSansVisio.id,
      meauxVisio.id,
    ])
    const paris15 = trouverCommune(PARIS_15)!
    for (const coach of resultat.coachs) {
      const source = [proche, versailles, meauxSansVisio, meauxVisio].find((un) => un.id === coach.id)!
      const attendu = haversineKm({ latitude: source.latitude!, longitude: source.longitude! }, paris15)
      expect(coach.distanceKm).not.toBeNull()
      expect(Math.abs(coach.distanceKm! - attendu)).toBeLessThanOrEqual(0.06)
    }
    expect(resultat.coachs[0]?.distanceKm).toBe(0)
    // Ordres de grandeur réels : Versailles à une quinzaine de kilomètres, Meaux à plus de quarante.
    expect(resultat.coachs[1]?.distanceKm).toBeGreaterThan(10)
    expect(resultat.coachs[1]?.distanceKm).toBeLessThan(20)
    expect(resultat.coachs[2]?.distanceKm).toBeGreaterThan(40)
  })

  it('à domicile : la commune de l’élève doit être dans le rayon de déplacement du coach', async () => {
    // Depuis Paris 15e : le coach du 15e (rayon 10 km) et celui de Boulogne (à 4 km, rayon 5 km).
    expect(await ids({ codeCommune: PARIS_15, lieu: 'domicile' })).toEqual([proche.id, boulogne.id])
    // Depuis Paris 20e : le 15e est à 8 km (dans les 10 km), Boulogne à 11 km (hors de ses 5 km).
    expect(await ids({ codeCommune: PARIS_20, lieu: 'domicile' })).toEqual([proche.id])
    // Depuis Meaux : personne ne se déplace aussi loin.
    expect(await ids({ codeCommune: MEAUX.codeCommune, lieu: 'domicile' })).toEqual([])
    // Le rayon de recherche ne remplace pas le rayon du coach.
    expect(await ids({ codeCommune: PARIS_20, lieu: 'domicile', rayonMaxKm: 500 })).toEqual([proche.id])
  })

  it('en visio : la distance ne filtre pas', async () => {
    const resultat = await chercher({ codeCommune: PARIS_15, lieu: 'visio' })
    expect(resultat.coachs.map((coach) => coach.id)).toEqual([psychologue.id, boulogne.id, meauxVisio.id])
    expect(resultat.coachs.at(-1)?.distanceKm).toBeGreaterThan(40)
  })

  it('sans lieu : la visio, ou moins de 30 km', async () => {
    const trouves = await ids({ codeCommune: PARIS_15 })
    expect(trouves).toContain(proche.id)
    expect(trouves).toContain(boulogne.id)
    expect(trouves).toContain(versailles.id)
    expect(trouves).toContain(psychologue.id)
    // À Meaux (plus de 40 km) : celui qui propose la visio ressort, pas les autres.
    expect(trouves).toContain(meauxVisio.id)
    expect(trouves).not.toContain(meauxSansVisio.id)
    expect(trouves).not.toContain(dieteticienne.id)
    // Le rayon de recherche est un paramètre.
    expect(await ids({ codeCommune: PARIS_15, rayonMaxKm: 60 })).toContain(meauxSansVisio.id)
    expect(await ids({ codeCommune: PARIS_15, rayonMaxKm: 2 })).not.toContain(versailles.id)
  })

  it('en extérieur et au cabinet : moins de 30 km', async () => {
    expect(await ids({ codeCommune: PARIS_15, lieu: 'exterieur' })).toEqual([proche.id, versailles.id])
    expect(await ids({ codeCommune: PARIS_15, lieu: 'cabinet' })).toEqual([psychologue.id])
    expect(await ids({ codeCommune: PARIS_15, lieu: 'cabinet', rayonMaxKm: 60 })).toEqual([psychologue.id, dieteticienne.id])
    expect(await ids({ codeCommune: MEAUX.codeCommune, lieu: 'cabinet' })).toEqual([dieteticienne.id])
    // Sans commune : tous ceux qui déclarent le lieu.
    expect((await ids({ lieu: 'cabinet' })).sort()).toEqual([psychologue.id, dieteticienne.id].sort())
    expect(await ids({ lieu: 'salle_client' })).toEqual([])
  })

  it('filtre par métier : coachs sportifs d’un côté, spécialistes de l’autre', async () => {
    const sportifs = await chercher({ metier: 'coach_sportif' })
    expect(sportifs.coachs).toHaveLength(5)
    expect(sportifs.coachs.every((coach) => coach.metier === 'coach_sportif')).toBe(true)

    const specialistes = await chercher({ metier: ['dieteticien', 'psychologue', 'preparateur_mental'] })
    expect(specialistes.coachs.map((coach) => coach.id).sort()).toEqual([psychologue.id, dieteticienne.id].sort())
    expect(specialistes.total).toBe(2)

    expect(await ids({ metier: 'psychologue' })).toEqual([psychologue.id])
    expect(await ids({ metier: ['psychologue'], codeCommune: PARIS_15, lieu: 'visio' })).toEqual([psychologue.id])
    // Sans valeur : tous les métiers. Métier inconnu : rien.
    expect((await chercher({ metier: null })).total).toBe(7)
    expect((await chercher({ metier: [] })).total).toBe(7)
    expect(await ids({ metier: 'astrologue' })).toEqual([])
  })

  it('le sport est facultatif : un spécialiste se trouve par son seul métier', async () => {
    const resultat = await rechercherCoachs({ metier: 'psychologue', parPage: 48 })
    expect(resultat.coachs.map((coach) => coach.id)).toContain(psychologue.id)
    expect(resultat.coachs.every((coach) => coach.metier === 'psychologue')).toBe(true)
  })

  it('ne renvoie que des champs publics, avec le métier et les badges', async () => {
    const resultat = await chercher({ codeCommune: PARIS_15 })
    const fiche = resultat.coachs.find((coach) => coach.id === psychologue.id)
    expect(fiche).toMatchObject({
      slug: psychologue.slug,
      nomAffiche: psychologue.nomAffiche,
      metier: 'psychologue',
      statut: 'verifie',
      coachFondateur: false,
      assuranceControlee: false,
      tarifSeance: 5000,
      dureeSeance: 60,
      lieux: ['cabinet', 'visio'],
      ville: 'Paris 15e Arrondissement',
      noteMoyenne: null,
      nombreAvis: 0,
      sports: [{ id: sport.id, nom: sport.nom, slug: sport.slug }],
    })
    expect(fiche?.badges.map((badge) => badge.cle)).toContain('controle')

    const brut = JSON.stringify(resultat)
    for (const interdit of [
      'utilisateur',
      'stripeCompteId',
      'motifRefus',
      'precisionsSalle',
      'numeroRpps',
      'adresseCabinet',
      'verifiePar',
      'latitude',
      RPPS_FICTIF,
      'Cabinet Inventé',
    ]) {
      expect(brut, interdit).not.toContain(interdit)
    }
  })

  it('pagine les résultats', async () => {
    const premiere = await rechercherCoachs({ sport: sport.slug, codeCommune: PARIS_15, rayonMaxKm: 100, parPage: 3 })
    expect(premiere).toMatchObject({ total: 7, page: 1, parPage: 3, pages: 3 })
    expect(premiere.coachs).toHaveLength(3)
    const troisieme = await rechercherCoachs({ sport: sport.slug, codeCommune: PARIS_15, rayonMaxKm: 100, parPage: 3, page: 3 })
    expect(troisieme.coachs).toHaveLength(1)
    const toutes = [
      ...premiere.coachs,
      ...(await rechercherCoachs({ sport: sport.slug, codeCommune: PARIS_15, rayonMaxKm: 100, parPage: 3, page: 2 })).coachs,
      ...troisieme.coachs,
    ].map((coach) => coach.id)
    expect(new Set(toutes).size).toBe(7)
    const auDela = await rechercherCoachs({ sport: sport.slug, codeCommune: PARIS_15, rayonMaxKm: 100, parPage: 3, page: 9 })
    expect(auDela).toMatchObject({ coachs: [], total: 7, pages: 3, page: 9 })
  })

  it('ne renvoie rien pour une commune inconnue ou un lieu inconnu', async () => {
    expect(await chercher({ codeCommune: '99999' })).toMatchObject({ coachs: [], total: 0, communeInconnue: true })
    expect(await chercher({ lieu: 'gymnase' as 'visio' })).toMatchObject({ coachs: [], total: 0 })
  })
})

describe('lireCoachPublic', () => {
  it('renvoie la fiche publique avec ses sports, sans rien de privé', async () => {
    const fiche = await lireCoachPublic(psychologue.slug)
    expect(fiche).toMatchObject({
      id: psychologue.id,
      metier: 'psychologue',
      statut: 'verifie',
      sports: [{ slug: sport.slug }],
      avis: [],
      noteMoyenne: null,
      nombreAvis: 0,
    })
    const brut = JSON.stringify(fiche)
    for (const interdit of ['utilisateur', 'stripeCompteId', 'numeroRpps', 'adresseCabinet', RPPS_FICTIF, 'Cabinet Inventé']) {
      expect(brut, interdit).not.toContain(interdit)
    }
    expect(await lireCoachPublic(`inconnu-${monde.marque}`)).toBeNull()
    expect(await lireCoachPublic('')).toBeNull()
  })

  it("la collection elle-même ne montre au public que les professionnels vérifiés, sans champ privé", async () => {
    const { docs } = await payload.find({
      collection: 'coachs',
      overrideAccess: false,
      where: { id: { in: [psychologue.id, ...nonVerifies.map((coach) => coach.id)] } },
      depth: 0,
    })
    expect(docs.map((coach) => coach.id)).toEqual([psychologue.id])
    const brut = JSON.stringify(docs)
    expect(brut).not.toContain(RPPS_FICTIF)
    expect(brut).not.toContain('Cabinet Inventé')
  })
})
