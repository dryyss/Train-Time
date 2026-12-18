/**
 * Quel fournisseur de connexion est actif ? Ce fichier ne dépend de rien :
 * il est importé par le middleware (environnement Edge) comme par les pages.
 */

export type FournisseurAuth = 'auth0' | 'demo' | 'aucun'

/** Vrai quand TOUTES les variables Auth0 sont présentes (voir .env.example). */
export function auth0EstConfigure(): boolean {
  return Boolean(
    process.env.AUTH0_DOMAIN &&
      process.env.AUTH0_CLIENT_ID &&
      process.env.AUTH0_CLIENT_SECRET &&
      process.env.AUTH0_SECRET &&
      process.env.APP_BASE_URL,
  )
}

/**
 * - `auth0` : les clés sont là.
 * - `demo`  : clés absentes, hors production seulement (connexion de démonstration).
 * - `aucun` : production sans clés. Personne ne peut se connecter, jamais de démonstration.
 */
export function fournisseurAuth(): FournisseurAuth {
  if (auth0EstConfigure()) return 'auth0'
  if (process.env.NODE_ENV !== 'production') return 'demo'
  return 'aucun'
}
