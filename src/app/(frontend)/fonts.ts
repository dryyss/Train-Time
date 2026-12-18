import localFont from 'next/font/local'

/**
 * Polices hébergées avec le site (aucun appel à un service extérieur).
 * Archivo italique variable (graisse 100 à 900, largeur 62 % à 125 %) pour les titres.
 * Inter variable pour le texte. Licences OFL dans src/fonts/.
 */
export const archivo = localFont({
  src: '../../fonts/archivo-italic-variable.woff2',
  style: 'italic',
  weight: '100 900',
  variable: '--font-archivo',
  display: 'swap',
  declarations: [{ prop: 'font-stretch', value: '62% 125%' }],
  fallback: ['Arial Black', 'Arial', 'sans-serif'],
})

export const inter = localFont({
  src: '../../fonts/inter-variable.woff2',
  style: 'normal',
  weight: '100 900',
  variable: '--font-inter',
  display: 'swap',
  fallback: ['system-ui', 'Segoe UI', 'Arial', 'sans-serif'],
})
