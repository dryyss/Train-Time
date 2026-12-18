import { NextRequest } from 'next/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { config, middleware } from '@/middleware'

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('middleware', () => {
  it('ne fait rien quand Auth0 n’est pas configuré', async () => {
    for (const nom of ['AUTH0_DOMAIN', 'AUTH0_CLIENT_ID', 'AUTH0_CLIENT_SECRET', 'AUTH0_SECRET', 'APP_BASE_URL']) {
      vi.stubEnv(nom, '')
    }
    const reponse = await middleware(new NextRequest('http://localhost:3000/auth/login'))
    expect(reponse.headers.get('x-middleware-next')).toBe('1')
    expect(reponse.headers.get('location')).toBeNull()
  })

  it('n’intercepte jamais /admin, /api, /_next ni les fichiers statiques', async () => {
    // Même analyseur que Next.js pour le champ `matcher`.
    // @ts-expect-error module compilé de Next.js, livré sans types
    const { pathToRegexp } = (await import('next/dist/compiled/path-to-regexp')) as {
      pathToRegexp: (motif: string) => RegExp
    }
    const motif = pathToRegexp(config.matcher[0]!)

    for (const chemin of ['/', '/connexion', '/auth/login', '/auth/callback', '/coachs/une-fiche', '/administration']) {
      expect(motif.test(chemin), chemin).toBe(true)
    }
    for (const chemin of [
      '/admin',
      '/admin/collections/coachs',
      '/api',
      '/api/justificatifs/file/piece.pdf',
      '/api/graphql',
      '/_next/static/chunks/main.js',
      '/_next/image',
      '/logo/train-time.svg',
      '/favicon.ico',
      '/robots.txt',
      '/sitemap.xml',
      '/llms.txt',
    ]) {
      expect(motif.test(chemin), chemin).toBe(false)
    }
  })
})
