import { obtenirPayload } from '@/lib/payload'

import { SPORTS_INITIAUX } from './catalogue'

export { SPORTS_INITIAUX } from './catalogue'

/**
 * Crée les disciplines du jeu initial qui n'existent pas encore (repérées par leur adresse).
 * Idempotent : relancer ne crée rien de plus et ne réécrit pas ce qu'un administrateur a modifié.
 */
export async function initialiserSports(): Promise<{ crees: number; dejaPresents: number }> {
  const payload = await obtenirPayload()
  const { docs } = await payload.find({
    collection: 'sports',
    where: { slug: { in: SPORTS_INITIAUX.map((sport) => sport.slug) } },
    limit: SPORTS_INITIAUX.length,
    depth: 0,
    select: { slug: true },
  })
  const presents = new Set(docs.map((sport) => sport.slug))

  let crees = 0
  for (const sport of SPORTS_INITIAUX) {
    if (presents.has(sport.slug)) continue
    await payload.create({ collection: 'sports', data: { ...sport, univers: 'sport', actif: true } })
    crees += 1
  }
  return { crees, dejaPresents: presents.size }
}
