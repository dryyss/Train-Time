import type { Payload } from 'payload'

import type { Coach } from '@/payload-types'

/**
 * Information du professionnel après une décision de l'administration (dossier validé, refusé, suspendu).
 *
 * Par défaut, l'envoi passe par `informerDecisionDossier` de `@/lib/notifications`, chargé à la demande
 * (ce module charge la configuration de Payload, qui charge ce fichier à travers les endpoints).
 * Aucun adaptateur d'e-mail n'est configuré : rien ne part réellement tant que le propriétaire ne l'a pas décidé.
 *
 * Une information qui échoue ne fait jamais échouer la décision : l'appelant (`verification.ts`) l'attrape.
 */
export type DecisionDossier = 'verifie' | 'refuse' | 'suspendu'

export type InformationDecision = {
  payload: Payload
  coach: Pick<Coach, 'id' | 'statut' | 'utilisateur'>
  decision: DecisionDossier
  motif: string | null
}

export type EnvoiDecision = (information: InformationDecision) => Promise<void>

/** `undefined` : envoi par défaut (`@/lib/notifications`). `null` : rien n'est envoyé. Une fonction : elle remplace l'envoi. */
let remplacement: EnvoiDecision | null | undefined

/** Remplace l'envoi (témoin dans les tests), le coupe (`null`) ou rétablit l'envoi par défaut (`undefined`). */
export function brancherInformationDecision(fonction: EnvoiDecision | null | undefined): void {
  remplacement = fonction
}

export async function prevenirDecisionDossier(information: InformationDecision): Promise<void> {
  if (remplacement === null) return
  if (remplacement) {
    await remplacement(information)
    return
  }
  const { informerDecisionDossier } = await import('@/lib/notifications')
  await informerDecisionDossier(information)
}
