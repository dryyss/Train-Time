import { cookies } from 'next/headers'

import { CHEMINS_AUTH, cheminRetourSur } from './chemins'
import {
  COOKIE_SESSION_DEMO,
  DUREE_SESSION_DEMO_S,
  IDENTITES_DEMO,
  signerSessionDemo,
  trouverIdentiteDemo,
  verifierSessionDemo,
  type IdentiteDemo,
} from './demo'
import { fournisseurAuth } from './fournisseur'
import type { SessionTrainTime } from './types'

/**
 * Session de la personne connectée, ou `null`.
 * - Auth0 configuré : session du SDK.
 * - Sinon, hors production : cookie de démonstration signé.
 * - Production sans clés : toujours `null`. Un cookie de démonstration n'y est jamais lu.
 */
export async function lireSession(): Promise<SessionTrainTime | null> {
  const fournisseur = fournisseurAuth()

  if (fournisseur === 'auth0') {
    const { clientAuth0 } = await import('./auth0')
    const session = await clientAuth0()?.getSession()
    const utilisateur = session?.user
    // Sans e-mail, le profil ne peut pas être créé : on considère la personne comme non connectée.
    if (!utilisateur?.sub || !utilisateur.email) return null
    return {
      identifiant: utilisateur.sub,
      email: utilisateur.email.trim().toLowerCase(),
      ...(utilisateur.name ? { nom: utilisateur.name } : {}),
    }
  }

  if (fournisseur === 'demo') {
    const magasin = await cookies()
    return verifierSessionDemo(magasin.get(COOKIE_SESSION_DEMO)?.value)
  }

  return null
}

export type ResultatSessionDemo = { ok: true } | { ok: false; message: string }

/**
 * Ouvre une session de démonstration pour l'une des identités de `IDENTITES_DEMO` (par sa clé).
 * À appeler depuis une action serveur. Refusé dès qu'Auth0 est configuré ou en production.
 */
export async function ouvrirSessionDemo(identite: IdentiteDemo | string): Promise<ResultatSessionDemo> {
  if (fournisseurAuth() !== 'demo') {
    return { ok: false, message: "La connexion de démonstration n'est pas disponible ici." }
  }
  const choisie = trouverIdentiteDemo(typeof identite === 'string' ? identite : identite.cle)
  if (!choisie) {
    return { ok: false, message: 'Choisis une des identités de démonstration proposées.' }
  }
  const magasin = await cookies()
  magasin.set(COOKIE_SESSION_DEMO, signerSessionDemo(choisie), {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    path: '/',
    maxAge: DUREE_SESSION_DEMO_S,
  })
  return { ok: true }
}

/** Ferme la session de démonstration. À appeler depuis une action serveur. */
export async function fermerSessionDemo(): Promise<void> {
  const magasin = await cookies()
  magasin.delete(COOKIE_SESSION_DEMO)
}

/** Ce que la page `/connexion` doit afficher. */
export type InfosConnexion =
  | {
      fournisseur: 'auth0'
      /** Lien vers la connexion Auth0, avec le retour déjà encodé. */
      lienConnexion: string
      /** Lien vers la création de compte Auth0. */
      lienInscription: string
      /** Lien de déconnexion Auth0 (à utiliser avec une balise `<a>`, pas `<Link>`). */
      lienDeconnexion: string
    }
  | { fournisseur: 'demo'; identites: readonly IdentiteDemo[] }
  | { fournisseur: 'aucun' }

export function infosConnexion(retour?: string | null): InfosConnexion {
  const fournisseur = fournisseurAuth()
  if (fournisseur === 'auth0') {
    const returnTo = encodeURIComponent(cheminRetourSur(retour))
    return {
      fournisseur,
      lienConnexion: `${CHEMINS_AUTH.auth0Connexion}?returnTo=${returnTo}`,
      lienInscription: `${CHEMINS_AUTH.auth0Connexion}?screen_hint=signup&returnTo=${returnTo}`,
      lienDeconnexion: CHEMINS_AUTH.auth0Deconnexion,
    }
  }
  if (fournisseur === 'demo') return { fournisseur, identites: IDENTITES_DEMO }
  return { fournisseur }
}
