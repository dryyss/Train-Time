import { NextResponse, type NextRequest } from 'next/server'

import { clientAuth0 } from '@/lib/auth/auth0'

/**
 * Monte les routes Auth0 (/auth/login, /auth/logout, /auth/callback) et prolonge la session,
 * UNIQUEMENT si Auth0 est configuré. Sans clés, ce middleware ne fait rien.
 */
export async function middleware(request: NextRequest) {
  const auth0 = clientAuth0()
  if (!auth0) return NextResponse.next()
  return auth0.middleware(request)
}

export const config = {
  // Jamais sur /admin ni /api (Payload), ni sur /_next, ni sur un fichier statique (adresse avec une extension).
  matcher: ['/((?!admin(?:/|$)|api(?:/|$)|_next(?:/|$)|.*\\.[^/]+$).*)'],
}
