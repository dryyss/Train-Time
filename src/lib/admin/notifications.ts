import type { Payload } from 'payload'

import type { Coach } from '@/payload-types'

/**
 * POINT D'INTÉGRATION : information du professionnel après une décision de l'administration.
 *
 * `src/lib/notifications` n'existe pas encore. Quand il existera, appeler ici sa fonction d'envoi
 * (dossier validé, refusé avec le motif, suspendu avec le motif). Rappel des règles du projet :
 * aucun e-mail ne part sans décision du propriétaire, et un journal ne contient ni e-mail ni pièce.
 *
 * En attendant, rien n'est envoyé : la décision est enregistrée sur le profil (champs `statut` et `motifRefus`),
 * à l'espace du professionnel de l'afficher.
 */
export type DecisionDossier = 'verifie' | 'refuse' | 'suspendu'

export type InformationDecision = {
  payload: Payload
  coach: Pick<Coach, 'id' | 'statut' | 'utilisateur'>
  decision: DecisionDossier
  motif: string | null
}

export type EnvoiDecision = (information: InformationDecision) => Promise<void>

let envoi: EnvoiDecision | null = null

/** Branche l'envoi réel (ou un témoin dans les tests). `null` : rien n'est envoyé. */
export function brancherInformationDecision(fonction: EnvoiDecision | null): void {
  envoi = fonction
}

export async function prevenirDecisionDossier(information: InformationDecision): Promise<void> {
  if (!envoi) return
  await envoi(information)
}
