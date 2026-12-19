import localFont from 'next/font/local'

/**
 * Polices hébergées avec le site (aucun appel à un service extérieur).
 * Anton pour les grands titres de Studio.
 * Inter variable pour le texte. Licences OFL dans src/fonts/.
 */
export const anton = localFont({
  src: '../../fonts/anton-latin.woff2',
  weight: '400',
  variable: '--font-anton',
  display: 'swap',
  fallback: ['Impact', 'Arial Narrow', 'sans-serif'],
})

export const inter = localFont({
  src: '../../fonts/inter-variable.woff2',
  style: 'normal',
  weight: '100 900',
  variable: '--font-inter',
  display: 'swap',
  fallback: ['system-ui', 'Segoe UI', 'Arial', 'sans-serif'],
})
