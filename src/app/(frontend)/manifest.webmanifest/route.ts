import type { MetadataRoute } from 'next'

import { NOM_DU_SITE } from '../_contenu/site'

/**
 * Manifeste d'installation en route simple : comme robots.txt, la convention `manifest.ts`
 * n'est servie à la bonne adresse que depuis la racine de `app/`. Le lien est déclaré dans layout.tsx.
 */
export const dynamic = 'force-static'

const MANIFESTE: MetadataRoute.Manifest = {
  name: NOM_DU_SITE,
  short_name: NOM_DU_SITE,
  description: 'Trouve un coach sportif vérifié, réserve ton créneau et paie en ligne. Service en préparation.',
  lang: 'fr',
  start_url: '/',
  display: 'standalone',
  // Couleurs du thème (globals.css) : fond clair et noir.
  background_color: '#f4f3ef',
  theme_color: '#101010',
  icons: [
    { src: '/logo/studio-icon.svg', sizes: 'any', type: 'image/svg+xml' },
    { src: '/logo/studio-icon.png', sizes: '192x192', type: 'image/png' },
  ],
}

export function GET(): Response {
  return new Response(JSON.stringify(MANIFESTE), {
    headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' },
  })
}
