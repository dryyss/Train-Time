import type { MetadataRoute } from 'next'

import { adresseAbsolue, siteIndexable } from './_contenu/site'

/**
 * Plan du site (docs/seo/reglages-techniques.md).
 * - Vide tant que SITE_INDEXABLE ne vaut pas `true` (décision P08).
 * - Pages fixes indexables. Exclues : pages légales en brouillon (décision P09), connexion, espace personnel.
 * - Les pages de recherche n'y entrent que s'il y a au moins un professionnel vérifié à afficher.
 * - Pas de date de modification inventée, pas de priorité.
 */
const PAGES_FIXES = [
  '/',
  '/comment-ca-marche',
  '/sports',
  '/devenir-coach',
  '/programme-duo',
  '/bientot',
  '/a-propos',
  '/questions-frequentes',
] as const

/** Pages de recherche qui ont au moins un résultat. Une panne de la base ne casse pas le plan du site. */
async function pagesDeRecherche(): Promise<string[]> {
  try {
    const [{ rechercherCoachs }, { METIERS_SPECIALISTES }] = await Promise.all([
      import('@/lib/recherche'),
      import('@/components/recherche/libelles'),
    ])
    const [coachs, specialistes] = await Promise.all([
      rechercherCoachs({ metier: 'coach_sportif', parPage: 1 }),
      rechercherCoachs({ metier: [...METIERS_SPECIALISTES], parPage: 1 }),
    ])
    return [...(coachs.total > 0 ? ['/coachs'] : []), ...(specialistes.total > 0 ? ['/specialistes'] : [])]
  } catch {
    return []
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!siteIndexable()) return []
  const pages = [...PAGES_FIXES, ...(await pagesDeRecherche())]
  return pages.map((chemin) => ({ url: adresseAbsolue(chemin) }))
}
