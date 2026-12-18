import { adresseAbsolue, siteIndexable } from '../_contenu/site'

/**
 * robots.txt en route simple : la convention `robots.ts` de Next.js n'est servie à /robots.txt
 * que depuis la racine de `app/`, pas depuis un groupe de routes comme `(frontend)`.
 */
export const dynamic = 'force-static'

export function GET(): Response {
  // Décision P08 : tant que SITE_INDEXABLE ne vaut pas `true`, l'exploration est fermée.
  const lignes = siteIndexable()
    ? ['User-Agent: *', 'Allow: /', 'Disallow: /admin', 'Disallow: /api', '', `Sitemap: ${adresseAbsolue('/sitemap.xml')}`]
    : ['User-Agent: *', 'Disallow: /']
  return new Response(`${lignes.join('\n')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
