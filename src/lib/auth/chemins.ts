/** Adresses de l'authentification. Les pages `/connexion` et `/deconnexion` sont créées par l'interface. */
export const CHEMINS_AUTH = {
  connexion: '/connexion',
  deconnexion: '/deconnexion',
  /** Où envoyer une personne connectée qui n'a pas encore de profil coach. */
  devenirCoach: '/devenir-coach',
  /** Routes montées par le SDK Auth0 (middleware), actives seulement quand Auth0 est configuré. */
  auth0Connexion: '/auth/login',
  auth0Deconnexion: '/auth/logout',
} as const

/**
 * Ne garde qu'un chemin interne (« /compte », « /coachs/x?y=1 »). Tout le reste devient « / » :
 * une adresse externe dans `retour` ne doit jamais servir de redirection.
 */
export function cheminRetourSur(retour: string | null | undefined): string {
  if (!retour || !retour.startsWith('/') || retour.startsWith('//') || retour.includes('\\')) return '/'
  if (/[\u0000-\u001f]/.test(retour)) return '/'
  return retour
}

export function lienConnexion(retour?: string | null): string {
  const chemin = cheminRetourSur(retour)
  return chemin === '/'
    ? CHEMINS_AUTH.connexion
    : `${CHEMINS_AUTH.connexion}?retour=${encodeURIComponent(chemin)}`
}
