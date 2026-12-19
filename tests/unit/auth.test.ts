import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Les fichiers de `src/lib/auth` sont importés un par un : l'index tire Payload, inutile pour ces tests.
/** Faux magasin de cookies de Next.js : `cookies()` n'existe pas hors d'une requête. */
type OptionsCookie = { httpOnly?: boolean; sameSite?: string; secure?: boolean; path?: string; maxAge?: number }
const magasin = new Map<string, { value: string; options?: OptionsCookie }>()

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (nom: string) => {
      const cookie = magasin.get(nom)
      return cookie ? { name: nom, value: cookie.value } : undefined
    },
    set: (nom: string, value: string, options?: OptionsCookie) => {
      magasin.set(nom, { value, options })
    },
    delete: (nom: string) => {
      magasin.delete(nom)
    },
  }),
}))

const VARIABLES_AUTH0 = {
  AUTH0_DOMAIN: 'exemple.eu.auth0.com',
  AUTH0_CLIENT_ID: 'identifiant-de-test',
  AUTH0_CLIENT_SECRET: 'secret-client-de-test',
  AUTH0_SECRET: 'a'.repeat(64),
  APP_BASE_URL: 'http://localhost:3000',
}

function sansAuth0() {
  for (const nom of Object.keys(VARIABLES_AUTH0)) vi.stubEnv(nom, '')
}

beforeEach(() => {
  magasin.clear()
  sansAuth0()
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAYLOAD_SECRET', 'secret-de-test-sans-valeur')
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('choix du fournisseur de connexion', () => {
  it('choisit Auth0 quand toutes les variables sont présentes', async () => {
    const { fournisseurAuth } = await import('@/lib/auth/fournisseur')
    for (const [nom, valeur] of Object.entries(VARIABLES_AUTH0)) vi.stubEnv(nom, valeur)
    expect(fournisseurAuth()).toBe('auth0')
    vi.stubEnv('NODE_ENV', 'production')
    expect(fournisseurAuth()).toBe('auth0')
  })

  it('retombe sur la démonstration dès qu’une seule variable manque, hors production', async () => {
    const { fournisseurAuth } = await import('@/lib/auth/fournisseur')
    for (const manquante of Object.keys(VARIABLES_AUTH0)) {
      for (const [nom, valeur] of Object.entries(VARIABLES_AUTH0)) vi.stubEnv(nom, valeur)
      vi.stubEnv(manquante, '')
      expect(fournisseurAuth()).toBe('demo')
    }
  })

  it('ne propose rien en production sans clés', async () => {
    const { fournisseurAuth } = await import('@/lib/auth/fournisseur')
    vi.stubEnv('NODE_ENV', 'production')
    expect(fournisseurAuth()).toBe('aucun')
  })
})

describe('session de démonstration', () => {
  it('propose six identités clairement fictives', async () => {
    const { IDENTITES_DEMO } = await import('@/lib/auth/demo')
    expect(IDENTITES_DEMO.map((identite) => identite.cle)).toEqual([
      'eleve',
      'eleve-bis',
      'coach',
      'coach-bis',
      'nouveau-coach',
      'nouveau-coach-bis',
    ])
    for (const identite of IDENTITES_DEMO) {
      expect(identite.email).toMatch(/@demo\.traintime\.test$/)
      expect(identite.nom).toMatch(/démonstration/)
      expect(identite.identifiant).toMatch(/^demo\|/)
    }
  })

  it('ouvre, lit puis ferme une session par un cookie httpOnly signé', async () => {
    const { fermerSessionDemo, lireSession, ouvrirSessionDemo } = await import('@/lib/auth/session')
    expect(await lireSession()).toBeNull()

    expect(await ouvrirSessionDemo('coach')).toEqual({ ok: true })
    const cookie = magasin.get('tt_session_demo')
    expect(cookie?.options).toMatchObject({ httpOnly: true, sameSite: 'lax', path: '/' })
    expect(cookie?.value).not.toContain('coach@demo.traintime.test')

    expect(await lireSession()).toEqual({
      identifiant: 'demo|coach',
      email: 'coach@demo.traintime.test',
      nom: 'Coach de démonstration',
    })

    await fermerSessionDemo()
    expect(await lireSession()).toBeNull()
  })

  it('refuse une identité qui n’est pas dans la liste', async () => {
    const { ouvrirSessionDemo } = await import('@/lib/auth/session')
    const resultat = await ouvrirSessionDemo('admin')
    expect(resultat.ok).toBe(false)
    expect(magasin.size).toBe(0)
  })

  it('rejette un cookie modifié, mal signé, expiré ou signé avec un autre secret', async () => {
    const { IDENTITES_DEMO, signerSessionDemo, verifierSessionDemo, DUREE_SESSION_DEMO_S } = await import(
      '@/lib/auth/demo'
    )
    const eleve = IDENTITES_DEMO[0]!
    const maintenant = new Date('2026-12-18T10:00:00Z')
    const valeur = signerSessionDemo(eleve, maintenant)
    expect(verifierSessionDemo(valeur, maintenant)?.identifiant).toBe('demo|eleve')

    const [contenu, signature] = valeur.split('.') as [string, string]
    const autreContenu = Buffer.from(JSON.stringify({ cle: 'coach', exp: 9_999_999_999 })).toString('base64url')
    expect(verifierSessionDemo(`${autreContenu}.${signature}`, maintenant)).toBeNull()
    expect(verifierSessionDemo(`${contenu}.${signature.slice(0, -2)}xx`, maintenant)).toBeNull()
    expect(verifierSessionDemo(contenu, maintenant)).toBeNull()
    expect(verifierSessionDemo('', maintenant)).toBeNull()
    expect(verifierSessionDemo(undefined, maintenant)).toBeNull()

    const apresExpiration = new Date(maintenant.getTime() + (DUREE_SESSION_DEMO_S + 1) * 1000)
    expect(verifierSessionDemo(valeur, apresExpiration)).toBeNull()

    vi.stubEnv('PAYLOAD_SECRET', 'un-autre-secret')
    expect(verifierSessionDemo(valeur, maintenant)).toBeNull()
  })
})

describe('garde-fou de production', () => {
  it('en production sans clés : aucune session, même avec un cookie de démonstration valide', async () => {
    const { lireSession, ouvrirSessionDemo, infosConnexion } = await import('@/lib/auth/session')
    expect(await ouvrirSessionDemo('eleve')).toEqual({ ok: true })
    expect(await lireSession()).not.toBeNull()

    vi.stubEnv('NODE_ENV', 'production')
    expect(await lireSession()).toBeNull()
    expect(infosConnexion()).toEqual({ fournisseur: 'aucun' })
  })

  it('en production : impossible d’ouvrir une session de démonstration', async () => {
    const { ouvrirSessionDemo } = await import('@/lib/auth/session')
    vi.stubEnv('NODE_ENV', 'production')
    const resultat = await ouvrirSessionDemo('eleve')
    expect(resultat.ok).toBe(false)
    expect(magasin.size).toBe(0)
  })

  it('avec Auth0 configuré : la démonstration est refusée et son cookie ignoré', async () => {
    const { ouvrirSessionDemo, infosConnexion } = await import('@/lib/auth/session')
    for (const [nom, valeur] of Object.entries(VARIABLES_AUTH0)) vi.stubEnv(nom, valeur)
    expect((await ouvrirSessionDemo('eleve')).ok).toBe(false)
    expect(infosConnexion('/compte')).toEqual({
      fournisseur: 'auth0',
      lienConnexion: '/auth/login?returnTo=%2Fcompte',
      lienInscription: '/auth/login?screen_hint=signup&returnTo=%2Fcompte',
      lienDeconnexion: '/auth/logout',
    })
  })
})

describe('ce que la page de connexion doit afficher', () => {
  it('en démonstration : la liste des identités', async () => {
    const { infosConnexion } = await import('@/lib/auth/session')
    const { IDENTITES_DEMO } = await import('@/lib/auth/demo')
    expect(infosConnexion()).toEqual({ fournisseur: 'demo', identites: IDENTITES_DEMO })
  })

  it('ne garde qu’un chemin interne comme adresse de retour', async () => {
    const { cheminRetourSur, lienConnexion } = await import('@/lib/auth/chemins')
    expect(cheminRetourSur('/compte?onglet=1')).toBe('/compte?onglet=1')
    for (const dangereux of ['https://exemple.test', '//exemple.test', '/\\exemple.test', 'compte', '', null, undefined]) {
      expect(cheminRetourSur(dangereux)).toBe('/')
    }
    expect(lienConnexion('/espace-coach/profil')).toBe('/connexion?retour=%2Fespace-coach%2Fprofil')
    expect(lienConnexion('https://exemple.test')).toBe('/connexion')
  })
})
