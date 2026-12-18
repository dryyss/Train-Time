import type { AppliquerDecisionLitige } from './litiges'

/**
 * Branchement sur `appliquerDecisionLitige` (`@/lib/parcours`), qui fait bouger l'argent :
 * remboursement de l'élève, versement au professionnel, statuts du litige et de la réservation.
 *
 * Import à la demande : ce module charge la configuration de Payload, qui charge les endpoints de
 * l'administration. Un import en tête de fichier ferait une boucle.
 */
export async function chargerApplicationLitige(): Promise<AppliquerDecisionLitige | null> {
  const { appliquerDecisionLitige } = await import('@/lib/parcours/litiges')
  return (demande) => appliquerDecisionLitige(demande)
}
