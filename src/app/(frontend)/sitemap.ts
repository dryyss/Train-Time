import type { MetadataRoute } from 'next'

import { adresseAbsolue, siteIndexable } from './_contenu/site'

/**
 * Pages fixes indexables. Les pages légales en sont exclues tant qu'elles sont des brouillons (décision P09).
 * Pas de date de modification inventée, pas de priorité.
 */
const PAGES = ['/', '/questions-frequentes'] as const

export default function sitemap(): MetadataRoute.Sitemap {
  if (!siteIndexable()) return []
  return PAGES.map((chemin) => ({ url: adresseAbsolue(chemin) }))
}
