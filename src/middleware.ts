import { NextResponse, type NextRequest } from 'next/server'

import { clientAuth0 } from '@/lib/auth/auth0'
import { EN_TETE_CHEMIN } from '@/lib/auth/chemins'

/**
 * Deux rôles :
 * - transmettre aux pages l'adresse demandée (en-tête `x-tt-chemin`), pour y revenir après la connexion.
 *   La valeur reçue du navigateur est toujours écrasée ;
 * - monter les routes Auth0 (/auth/login, /auth/logout, /auth/callback) et prolonger la session,
 *   UNIQUEMENT si Auth0 est configuré. Sans clés, rien d'autre n'est fait.
 */
export async function middleware(request: NextRequest) {
  const entetes = new Headers(request.headers)
  entetes.set(EN_TETE_CHEMIN, `${request.nextUrl.pathname}${request.nextUrl.search}`)
  const suite = NextResponse.next({ request: { headers: entetes } })

  const auth0 = clientAuth0()
  if (!auth0) return suite

  const reponseAuth0 = await auth0.middleware(request)
  // Routes du SDK et redirections : la réponse d'Auth0 part telle quelle.
  if (reponseAuth0.headers.get('x-middleware-next') !== '1') return reponseAuth0

  // La requête continue vers la page : on garde les en-têtes et les cookies posés par Auth0 (session prolongée).
  reponseAuth0.headers.forEach((valeur, nom) => {
    if (nom.toLowerCase() !== 'set-cookie') suite.headers.set(nom, valeur)
  })
  for (const cookie of reponseAuth0.headers.getSetCookie()) suite.headers.append('set-cookie', cookie)
  return suite
}

export const config = {
  // Jamais sur /admin ni /api (Payload), ni sur /_next, ni sur un fichier statique (adresse avec une extension).
  matcher: ['/((?!admin(?:/|$)|api(?:/|$)|_next(?:/|$)|.*\\.[^/]+$).*)'],
}
