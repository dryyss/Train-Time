import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Payload } from 'payload'

import { exigerCoach, exigerUtilisateur, ouvrirSessionDemo, profilPourSession, utilisateurCourant } from '@/lib/auth'

import { supprimerComptesDeTest, unique } from './aides'
import { payloadDeTest } from './payload'

const magasin = new Map<string, string>()

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (nom: string) => (magasin.has(nom) ? { name: nom, value: magasin.get(nom) } : undefined),
    set: (nom: string, valeur: string) => void magasin.set(nom, valeur),
    delete: (nom: string) => void magasin.delete(nom),
  }),
}))

let payload: Payload
const suffixe = unique()
const session = (nom: string) => ({
  identifiant: `test|${nom}-${suffixe}`,
  email: `${nom}-${suffixe}@test.traintime.test`,
})

// Les profils de démonstration peuvent servir à d'autres tests : ils ne sont pas supprimés ici.
const nettoyer = () => supprimerComptesDeTest(payload, suffixe)

/** `redirect()` de Next.js lève une erreur qui porte l'adresse dans `digest`. */
async function redirection(action: () => Promise<unknown>): Promise<string> {
  try {
    await action()
  } catch (erreur) {
    const digest = (erreur as { digest?: unknown }).digest
    if (typeof digest === 'string' && digest.startsWith('NEXT_REDIRECT')) return digest
    throw erreur
  }
  return ''
}

beforeAll(async () => {
  payload = await payloadDeTest()
  await nettoyer()
})

beforeEach(() => {
  magasin.clear()
})

afterAll(async () => {
  await nettoyer()
})

describe('profil créé à la première connexion', () => {
  it('crée le profil avec le rôle élève, puis le retrouve sans le dupliquer', async () => {
    const premiere = await profilPourSession(session('premiere'))
    expect(premiere).toMatchObject({
      auth0Id: session('premiere').identifiant,
      email: session('premiere').email,
      roles: ['eleve'],
      suspendu: false,
    })

    const seconde = await profilPourSession(session('premiere'))
    expect(seconde?.id).toBe(premiere?.id)

    const { totalDocs } = await payload.count({
      collection: 'utilisateurs',
      where: { auth0Id: { equals: session('premiere').identifiant } },
    })
    expect(totalDocs).toBe(1)
  })

  it('ne crée qu’un profil quand deux requêtes arrivent en même temps', async () => {
    const [a, b] = await Promise.all([
      profilPourSession(session('simultane')),
      profilPourSession(session('simultane')),
    ])
    expect(a?.id).toBeDefined()
    expect(b?.id).toBe(a?.id)
  })

  it('renvoie null pour un compte suspendu', async () => {
    const profil = await profilPourSession(session('suspendu'))
    await payload.update({ collection: 'utilisateurs', id: profil!.id, data: { suspendu: true } })
    expect(await profilPourSession(session('suspendu'))).toBeNull()
  })

  it('ne fusionne pas deux identifiants qui partagent le même e-mail', async () => {
    const premier = await profilPourSession(session('partage'))
    const autre = await profilPourSession({
      identifiant: `test|autre-${suffixe}`,
      email: session('partage').email,
    })
    expect(premier).not.toBeNull()
    expect(autre).toBeNull()
  })

  it('garde le profil fermé à toute lecture sans administrateur', async () => {
    await profilPourSession(session('ferme'))
    await expect(payload.find({ collection: 'utilisateurs', overrideAccess: false })).rejects.toThrow()
  })
})

describe('utilisateur courant et pages protégées', () => {
  it('sans session : null, et redirection vers la connexion avec le retour', async () => {
    expect(await utilisateurCourant()).toBeNull()
    const digest = await redirection(() => exigerUtilisateur('/espace-coach/profil'))
    expect(digest).toContain('/connexion?retour=%2Fespace-coach%2Fprofil')
  })

  it('avec une session de démonstration : crée le profil et le renvoie', async () => {
    await ouvrirSessionDemo('eleve')
    const utilisateur = await utilisateurCourant()
    expect(utilisateur).toMatchObject({ auth0Id: 'demo|eleve', email: 'eleve@demo.traintime.test' })
    expect(utilisateur!.roles).toContain('eleve')
    expect((await exigerUtilisateur('/compte')).id).toBe(utilisateur!.id)
  })

  it('exigerCoach renvoie une personne sans rôle coach vers la création du profil coach', async () => {
    await ouvrirSessionDemo('eleve-bis')
    const utilisateur = await utilisateurCourant()
    const rolesInitiaux = utilisateur!.roles
    try {
      await payload.update({ collection: 'utilisateurs', id: utilisateur!.id, data: { roles: ['eleve'] } })
      const digest = await redirection(() => exigerCoach('/espace-coach'))
      expect(digest).toContain('/devenir-coach')

      await payload.update({ collection: 'utilisateurs', id: utilisateur!.id, data: { roles: ['eleve', 'coach'] } })
      expect((await exigerCoach('/espace-coach')).roles).toContain('coach')
    } finally {
      await payload.update({ collection: 'utilisateurs', id: utilisateur!.id, data: { roles: rolesInitiaux } })
    }
  })
})
