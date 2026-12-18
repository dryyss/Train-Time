import { repondreTaches } from '@/lib/parcours/taches'

/**
 * Tâches planifiées, groupe « quotidien » (voir `src/lib/parcours/taches.ts`).
 * Protégée par l'en-tête `Authorization: Bearer <CRON_SECRET>`, que Vercel envoie tout seul à ses
 * tâches planifiées. Sans `CRON_SECRET`, la route répond 503 et ne fait rien.
 */
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

export function GET(request: Request): Promise<Response> {
  return repondreTaches(request, 'quotidien')
}
