import type { AppliquerDecisionLitige } from './litiges'

/**
 * POINT D'INTÉGRATION : `appliquerDecisionLitige` de `@/lib/parcours`.
 *
 * Le module `@/lib/parcours` n'existait pas quand l'administration a été écrite. Dès qu'il existe,
 * remplacer le corps de cette fonction par :
 *
 *   const { appliquerDecisionLitige } = await import('@/lib/parcours')
 *   return appliquerDecisionLitige
 *
 * (import à la demande : `@/lib/parcours` charge la configuration de Payload, qui charge ce fichier).
 * Tant que `null` est renvoyé, l'endpoint répond 501 et ne modifie rien.
 */
export async function chargerApplicationLitige(): Promise<AppliquerDecisionLitige | null> {
  return null
}
