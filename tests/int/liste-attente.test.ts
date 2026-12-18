import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'

import {
  VERSION_CONSENTEMENT,
  inscrireSurListeAttente,
  purgerEmpreintesIp,
} from '@/lib/liste-attente'
import { empreinteIp } from '@/lib/liste-attente/empreinte'

import { creerAdminDeTest, supprimerAdminDeTest, unique, type AdminConnecte } from './aides'
import { payloadDeTest } from './payload'

let payload: Payload
let admin: AdminConnecte

const formulaire = (surcharge: Record<string, unknown> = {}) => ({
  role: 'eleve',
  prenom: 'Camille',
  email: `camille-${unique()}@exemple.test`,
  consentement: 'on',
  siteWeb: '',
  ...surcharge,
})

const ipDeTest = () => `203.0.113.${Math.floor(Math.random() * 250)}-${unique()}`

async function trouver(email: string) {
  const { docs } = await payload.find({ collection: 'liste-attente', where: { email: { equals: email } } })
  return docs
}

beforeAll(async () => {
  payload = await payloadDeTest()
  admin = await creerAdminDeTest(payload)
})

beforeEach(async () => {
  await payload.delete({ collection: 'liste-attente', where: { id: { exists: true } } })
})

afterAll(async () => {
  await payload.delete({ collection: 'liste-attente', where: { id: { exists: true } } })
  await supprimerAdminDeTest(payload, admin)
})

describe("inscription à la liste d'attente", () => {
  it("enregistre l'inscription avec la trace de l'accord, sans adresse IP en clair", async () => {
    const ip = '203.0.113.7'
    const donnees = formulaire({
      role: 'coach',
      email: ` Coach-${unique()}@Exemple.TEST `,
      ville: 'Montreuil',
      sport: 'Boxe',
      coachGaming: 'on',
    })
    const avant = Date.now()

    expect(await inscrireSurListeAttente(donnees, { ip })).toEqual({ ok: true })

    const [inscription] = await trouver(donnees.email.trim().toLowerCase())
    expect(inscription).toMatchObject({
      role: 'coach',
      prenom: 'Camille',
      ville: 'Montreuil',
      sport: 'Boxe',
      coachGaming: true,
      consentement: true,
      consentementVersion: VERSION_CONSENTEMENT,
      empreinteIp: empreinteIp(ip),
    })
    expect(new Date(inscription!.consentementLe).getTime()).toBeGreaterThanOrEqual(avant - 1000)
    expect(JSON.stringify(inscription)).not.toContain(ip)
    expect(inscription!.empreinteIp).toMatch(/^[0-9a-f]{64}$/)
  })

  it('accepte un FormData', async () => {
    const donnees = new FormData()
    const email = `formdata-${unique()}@exemple.test`
    donnees.set('role', 'eleve')
    donnees.set('prenom', 'Sacha')
    donnees.set('email', email)
    donnees.set('consentement', 'on')
    donnees.set('siteWeb', '')
    donnees.set('afficheA', String(Date.now() - 10_000))

    expect(await inscrireSurListeAttente(donnees, { ip: ipDeTest() })).toEqual({ ok: true })
    expect(await trouver(email)).toHaveLength(1)
  })

  it("refuse sans accord et n'enregistre rien", async () => {
    const donnees = formulaire({ consentement: undefined })
    const resultat = await inscrireSurListeAttente(donnees, { ip: ipDeTest() })
    expect(resultat.ok).toBe(false)
    if (!resultat.ok) expect(resultat.erreurs?.consentement).toBeDefined()
    expect(await trouver(donnees.email)).toHaveLength(0)
  })

  it('répond ok à un robot (champ caché rempli) sans rien enregistrer', async () => {
    const donnees = formulaire({ siteWeb: 'https://spam.test' })
    expect(await inscrireSurListeAttente(donnees, { ip: ipDeTest() })).toEqual({ ok: true })
    expect(await trouver(donnees.email)).toHaveLength(0)
  })

  it('répond ok à un envoi trop rapide sans rien enregistrer', async () => {
    const donnees = formulaire({ afficheA: String(Date.now() - 300) })
    expect(await inscrireSurListeAttente(donnees, { ip: ipDeTest() })).toEqual({ ok: true })
    expect(await trouver(donnees.email)).toHaveLength(0)
  })

  it("ne crée pas de doublon et ne révèle pas que l'adresse existe", async () => {
    const donnees = formulaire()
    const premiere = await inscrireSurListeAttente(donnees, { ip: ipDeTest() })
    const seconde = await inscrireSurListeAttente(
      { ...donnees, email: donnees.email.toUpperCase(), prenom: 'Autre' },
      { ip: ipDeTest() },
    )
    expect(seconde).toEqual(premiere)
    const inscriptions = await trouver(donnees.email)
    expect(inscriptions).toHaveLength(1)
    expect(inscriptions[0]!.prenom).toBe('Camille')
  })

  it('traite deux envois simultanés du même e-mail comme un doublon', async () => {
    const donnees = formulaire()
    const resultats = await Promise.all([
      inscrireSurListeAttente(donnees, { ip: ipDeTest() }),
      inscrireSurListeAttente(donnees, { ip: ipDeTest() }),
    ])
    expect(resultats).toEqual([{ ok: true }, { ok: true }])
    expect(await trouver(donnees.email)).toHaveLength(1)
  })

  it('limite à 5 inscriptions par heure pour une même adresse IP', async () => {
    const ip = ipDeTest()
    for (let i = 0; i < 5; i += 1) {
      expect(await inscrireSurListeAttente(formulaire(), { ip })).toEqual({ ok: true })
    }
    const sixieme = formulaire()
    const resultat = await inscrireSurListeAttente(sixieme, { ip })
    expect(resultat.ok).toBe(false)
    if (!resultat.ok) expect(resultat.message).toMatch(/Réessaie/)
    expect(await trouver(sixieme.email)).toHaveLength(0)

    // Une autre adresse IP n'est pas touchée.
    expect(await inscrireSurListeAttente(formulaire(), { ip: ipDeTest() })).toEqual({ ok: true })
  })

  it("au-delà de la limite, la réponse est la même que l'e-mail soit déjà inscrit ou non", async () => {
    const ip = ipDeTest()
    const connu = formulaire()
    expect(await inscrireSurListeAttente(connu, { ip })).toEqual({ ok: true })
    for (let i = 0; i < 4; i += 1) await inscrireSurListeAttente(formulaire(), { ip })

    const avecEmailConnu = await inscrireSurListeAttente(connu, { ip })
    const avecEmailInconnu = await inscrireSurListeAttente(formulaire(), { ip })
    expect(avecEmailConnu.ok).toBe(false)
    expect(avecEmailConnu).toEqual(avecEmailInconnu)
  })

  it('ne compte pas les inscriptions de plus d’une heure', async () => {
    const ip = ipDeTest()
    const ilYADeuxHeures = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    for (let i = 0; i < 5; i += 1) {
      await payload.create({
        collection: 'liste-attente',
        data: {
          role: 'eleve',
          prenom: 'Ancien',
          email: `ancien-${unique()}@exemple.test`,
          consentement: true,
          consentementVersion: VERSION_CONSENTEMENT,
          consentementLe: ilYADeuxHeures,
          empreinteIp: empreinteIp(ip),
        },
      })
    }
    expect(await inscrireSurListeAttente(formulaire(), { ip })).toEqual({ ok: true })
  })

  it('applique une limite commune quand l’adresse IP est inconnue', async () => {
    for (let i = 0; i < 5; i += 1) {
      expect(await inscrireSurListeAttente(formulaire(), { ip: null })).toEqual({ ok: true })
    }
    expect((await inscrireSurListeAttente(formulaire(), { ip: null })).ok).toBe(false)
    expect((await inscrireSurListeAttente(formulaire(), { ip: '' })).ok).toBe(false)
  })
})

describe("purge de l'empreinte de l'adresse IP", () => {
  it('efface les empreintes de plus de 30 jours et garde les autres', async () => {
    const jours = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString()
    const creer = (consentementLe: string) =>
      payload.create({
        collection: 'liste-attente',
        data: {
          role: 'eleve',
          prenom: 'Purge',
          email: `purge-${unique()}@exemple.test`,
          consentement: true,
          consentementVersion: VERSION_CONSENTEMENT,
          consentementLe,
          empreinteIp: empreinteIp('198.51.100.1'),
        },
      })
    const ancienne = await creer(jours(31))
    const recente = await creer(jours(29))

    expect(await purgerEmpreintesIp()).toBe(1)

    const apresAncienne = await payload.findByID({ collection: 'liste-attente', id: ancienne.id })
    const apresRecente = await payload.findByID({ collection: 'liste-attente', id: recente.id })
    expect(apresAncienne.empreinteIp ?? null).toBeNull()
    expect(apresAncienne.email).toBe(ancienne.email)
    expect(apresAncienne.consentementLe).toBe(ancienne.consentementLe)
    expect(apresRecente.empreinteIp).toBe(empreinteIp('198.51.100.1'))

    // Une seconde purge ne trouve plus rien.
    expect(await purgerEmpreintesIp()).toBe(0)
  })
})

describe("contrôle d'accès de la liste d'attente", () => {
  it('refuse la lecture anonyme', async () => {
    await inscrireSurListeAttente(formulaire(), { ip: ipDeTest() })
    await expect(payload.find({ collection: 'liste-attente', overrideAccess: false })).rejects.toThrow()
  })

  it('refuse la création anonyme', async () => {
    await expect(
      payload.create({
        collection: 'liste-attente',
        overrideAccess: false,
        data: {
          role: 'eleve',
          prenom: 'Intrus',
          email: `intrus-${unique()}@exemple.test`,
          consentement: true,
          consentementVersion: VERSION_CONSENTEMENT,
          consentementLe: new Date().toISOString(),
        },
      }),
    ).rejects.toThrow()
  })

  it('refuse la modification et la suppression anonymes', async () => {
    const donnees = formulaire()
    await inscrireSurListeAttente(donnees, { ip: ipDeTest() })
    const [inscription] = await trouver(donnees.email)
    await expect(
      payload.update({
        collection: 'liste-attente',
        id: inscription!.id,
        overrideAccess: false,
        data: { prenom: 'Modifié' },
      }),
    ).rejects.toThrow()
    await expect(
      payload.delete({ collection: 'liste-attente', id: inscription!.id, overrideAccess: false }),
    ).rejects.toThrow()
  })

  it('laisse un administrateur lire et supprimer, mais pas créer ni réécrire la trace de l’accord', async () => {
    const donnees = formulaire()
    await inscrireSurListeAttente(donnees, { ip: ipDeTest() })

    const lecture = await payload.find({ collection: 'liste-attente', overrideAccess: false, user: admin })
    expect(lecture.docs).toHaveLength(1)

    await expect(
      payload.create({
        collection: 'liste-attente',
        overrideAccess: false,
        user: admin,
        data: {
          role: 'eleve',
          prenom: 'Admin',
          email: `admin-${unique()}@exemple.test`,
          consentement: true,
          consentementVersion: VERSION_CONSENTEMENT,
          consentementLe: new Date().toISOString(),
        },
      }),
    ).rejects.toThrow()

    const modifie = await payload.update({
      collection: 'liste-attente',
      id: lecture.docs[0]!.id,
      overrideAccess: false,
      user: admin,
      data: { ville: 'Paris', consentementVersion: 'autre-version' },
    })
    expect(modifie.ville).toBe('Paris')
    expect(modifie.consentementVersion).toBe(VERSION_CONSENTEMENT)

    await payload.delete({
      collection: 'liste-attente',
      id: lecture.docs[0]!.id,
      overrideAccess: false,
      user: admin,
    })
    expect(await trouver(donnees.email)).toHaveLength(0)
  })
})
