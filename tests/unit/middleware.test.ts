import { NextRequest, NextResponse } from 'next/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { clientAuth0 } from '@/lib/auth/auth0'
import { config, middleware } from '@/middleware'

vi.mock('@/lib/auth/auth0', () => ({ clientAuth0: vi.fn(() => null) }))

const auth0Simule = vi.mocked(clientAuth0)
/** Fait répondre le SDK Auth0 simulé par `reponse`. */
const avecAuth0 = (reponse: () => NextResponse): void => {
  auth0Simule.mockReturnValue({ middleware: async () => reponse() } as unknown as ReturnType<typeof clientAuth0>)
}

/** En-tête de requête transmis à la page, tel que Next.js le code dans la réponse du middleware. */
const cheminTransmis = (reponse: Response): string | null => reponse.headers.get('x-middleware-request-x-tt-chemin')

afterEach(() => {
  vi.unstubAllEnvs()
  auth0Simule.mockReset()
  auth0Simule.mockReturnValue(null)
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

  it('transmet aux pages l’adresse demandée, et écrase celle que le navigateur prétend', async () => {
    const reponse = await middleware(
      new NextRequest('http://localhost:3000/espace/reservations/abc?action=annuler', {
        headers: { 'x-tt-chemin': 'https://exemple.test/piege' },
      }),
    )
    expect(reponse.headers.get('x-middleware-next')).toBe('1')
    expect(cheminTransmis(reponse)).toBe('/espace/reservations/abc?action=annuler')
  })

  it('avec Auth0 : garde tous les cookies de session et transmet quand même l’adresse demandée', async () => {
    avecAuth0(() => {
      const reponse = NextResponse.next()
      reponse.cookies.set('__session', 'un')
      reponse.cookies.set('__session.1', 'deux')
      reponse.headers.set('cache-control', 'private, no-store')
      return reponse
    })
    const reponse = await middleware(new NextRequest('http://localhost:3000/espace/pro/revenus'))
    expect(reponse.headers.get('x-middleware-next')).toBe('1')
    expect(cheminTransmis(reponse)).toBe('/espace/pro/revenus')
    expect(reponse.headers.getSetCookie().map((cookie) => cookie.split(';')[0])).toEqual([
      '__session=un',
      '__session.1=deux',
    ])
    expect(reponse.headers.get('cache-control')).toBe('private, no-store')
  })

  it('avec Auth0 : une route du SDK ou une redirection part telle quelle', async () => {
    avecAuth0(() => NextResponse.redirect('https://exemple.eu.auth0.com/authorize'))
    const reponse = await middleware(new NextRequest('http://localhost:3000/auth/login'))
    expect(reponse.status).toBe(307)
    expect(reponse.headers.get('location')).toBe('https://exemple.eu.auth0.com/authorize')
    expect(cheminTransmis(reponse)).toBeNull()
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
