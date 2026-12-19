import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('variables d’environnement', () => {
  it('retire la barre finale de l’adresse du site', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://exemple.test/')
    const { urlDuSite } = await import('@/lib/env')
    expect(urlDuSite()).toBe('https://exemple.test')
  })

  it('sur Vercel, sans adresse déclarée, prend celle de la branche (aperçu) ou du projet (production)', async () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', '')
    vi.stubEnv('VERCEL_ENV', 'preview')
    vi.stubEnv('VERCEL_BRANCH_URL', 'train-time-git-dev-exemple.vercel.app')
    vi.stubEnv('VERCEL_URL', 'train-time-abc123-exemple.vercel.app')
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'train-time.exemple.app')
    const { urlDuSite } = await import('@/lib/env')
    expect(urlDuSite()).toBe('https://train-time-git-dev-exemple.vercel.app')

    vi.stubEnv('VERCEL_ENV', 'production')
    expect(urlDuSite()).toBe('https://train-time.exemple.app')

    // Une adresse déclarée l'emporte toujours.
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://exemple.test')
    expect(urlDuSite()).toBe('https://exemple.test')
  })

  it('hors de Vercel, sans adresse déclarée, reste sur l’adresse locale', async () => {
    for (const nom of ['NEXT_PUBLIC_SITE_URL', 'VERCEL_ENV', 'VERCEL_BRANCH_URL', 'VERCEL_URL', 'VERCEL_PROJECT_PRODUCTION_URL']) {
      vi.stubEnv(nom, '')
    }
    const { urlDuSite } = await import('@/lib/env')
    expect(urlDuSite()).toBe('http://localhost:3000')
  })

  it('utilise la base Docker locale quand DATABASE_URL manque en développement', async () => {
    vi.stubEnv('NODE_ENV', 'development')
    vi.stubEnv('DATABASE_URL', '')
    const { urlBaseDeDonnees } = await import('@/lib/env')
    expect(urlBaseDeDonnees()).toContain('127.0.0.1:54329')
  })

  it('refuse de démarrer en production sans DATABASE_URL ni PAYLOAD_SECRET', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('DATABASE_URL', '')
    vi.stubEnv('PAYLOAD_SECRET', '')
    const { urlBaseDeDonnees, secretPayload } = await import('@/lib/env')
    expect(() => urlBaseDeDonnees()).toThrow(/DATABASE_URL/)
    expect(() => secretPayload()).toThrow(/PAYLOAD_SECRET/)
  })
})
