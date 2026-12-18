import { Auth0Client } from '@auth0/nextjs-auth0/server'

import { auth0EstConfigure } from './fournisseur'

let client: Auth0Client | undefined

/**
 * Client Auth0 (SDK @auth0/nextjs-auth0 v4). Il lit AUTH0_DOMAIN, AUTH0_CLIENT_ID, AUTH0_CLIENT_SECRET,
 * AUTH0_SECRET et APP_BASE_URL dans l'environnement. Il n'est construit que si Auth0 est configuré.
 * Les routes /auth/login, /auth/logout et /auth/callback sont montées par `src/middleware.ts`.
 */
export function clientAuth0(): Auth0Client | null {
  if (!auth0EstConfigure()) return null
  client ??= new Auth0Client()
  return client
}
