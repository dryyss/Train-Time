import { cache } from 'react'

import { lireSession } from '@/lib/auth'

/** Liens du site public, partagés par l'en-tête et le pied de page. Uniquement des pages qui existent. */
export type LienSite = { href: string; libelle: string }

export const LIENS_EN_TETE: readonly LienSite[] = [
  { href: '/coachs', libelle: 'Trouver un coach' },
  { href: '/specialistes', libelle: 'Spécialistes' },
  { href: '/comment-ca-marche', libelle: 'Comment ça marche' },
  { href: '/sports', libelle: 'Sports' },
  { href: '/devenir-coach', libelle: 'Devenir coach' },
]

export const GROUPES_PIED_DE_PAGE: ReadonlyArray<{ titre: string; liens: readonly LienSite[] }> = [
  {
    titre: 'Trouver',
    liens: [
      { href: '/coachs', libelle: 'Trouver un coach' },
      { href: '/specialistes', libelle: 'Trouver un spécialiste' },
      { href: '/sports', libelle: 'Tous les sports' },
    ],
  },
  {
    titre: 'Découvrir',
    liens: [
      { href: '/comment-ca-marche', libelle: 'Comment ça marche' },
      { href: '/programme-duo', libelle: 'Programme Duo' },
      { href: '/bientot', libelle: 'Bientôt' },
      { href: '/a-propos', libelle: 'À propos' },
      { href: '/questions-frequentes', libelle: 'Questions fréquentes' },
    ],
  },
  {
    titre: 'Professionnels',
    liens: [{ href: '/devenir-coach', libelle: 'Devenir coach' }],
  },
  {
    titre: 'Informations',
    liens: [
      { href: '/mentions-legales', libelle: 'Mentions légales' },
      { href: '/confidentialite', libelle: 'Confidentialité' },
    ],
  },
]

/**
 * Lien vers le compte : « Mon espace » avec une session, « Connexion » sinon.
 * Lu une seule fois par requête. Si la lecture de la session échoue, on affiche « Connexion ».
 */
export const lienCompte = cache(async (): Promise<LienSite> => {
  try {
    if (await lireSession()) return { href: '/espace', libelle: 'Mon espace' }
  } catch {
    // Session illisible : la page de connexion saura quoi afficher.
  }
  return { href: '/connexion', libelle: 'Connexion' }
})
