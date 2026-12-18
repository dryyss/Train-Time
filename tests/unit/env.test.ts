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
