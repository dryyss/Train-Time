/**
 * Lecture centralisée des variables d'environnement.
 * Chaque service externe a un remplaçant local quand sa clé manque (voir ARCHITECTURE.md).
 */

export const estEnProduction = process.env.NODE_ENV === 'production'

/** Base Docker locale (docker-compose.yml). Identifiants de développement, sans valeur. */
const BASE_LOCALE = 'postgresql://traintime:traintime@127.0.0.1:54329/traintime'

export function urlBaseDeDonnees(): string {
  const url = process.env.DATABASE_URL
  if (url) return url
  if (estEnProduction) {
    throw new Error(
      'DATABASE_URL est obligatoire en production. En local, lance `pnpm db:up` et renseigne .env.local.',
    )
  }
  return BASE_LOCALE
}

export function secretPayload(): string {
  const secret = process.env.PAYLOAD_SECRET
  if (secret) return secret
  if (estEnProduction) {
    throw new Error('PAYLOAD_SECRET est obligatoire en production.')
  }
  return 'secret-de-developpement-sans-valeur'
}

/**
 * Adresse publique du site, sans barre finale.
 * `NEXT_PUBLIC_SITE_URL` l'emporte toujours. Sans elle, sur Vercel, on prend l'adresse stable fournie par
 * la plateforme : celle du projet en production, celle de la branche pour un aperçu.
 */
export function urlDuSite(): string {
  const declaree = process.env.NEXT_PUBLIC_SITE_URL
  const vercel =
    process.env.VERCEL_ENV === 'production'
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL
      : process.env.VERCEL_BRANCH_URL || process.env.VERCEL_URL
  return (declaree || (vercel ? `https://${vercel}` : 'http://localhost:3000')).replace(/\/+$/, '')
}
