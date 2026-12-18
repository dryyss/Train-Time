import type { Reglage } from '@/payload-types'

import { obtenirPayload } from './payload'

/** Réglages de la plateforme : taux de commission, délais, règles d'annulation. */
export type ReglagesTrainTime = Omit<Reglage, 'id' | 'createdAt' | 'updatedAt'>

export type PolitiqueAnnulation = keyof ReglagesTrainTime['annulation']

export type RegleAnnulation = ReglagesTrainTime['annulation'][PolitiqueAnnulation]

/**
 * Lit les réglages par l'API locale (côté serveur). Tant qu'aucun administrateur ne les a modifiés,
 * Payload renvoie les valeurs par défaut du global `reglages` : aucune valeur n'est recopiée ici.
 */
export async function lireReglages(): Promise<ReglagesTrainTime> {
  const payload = await obtenirPayload()
  const reglages = await payload.findGlobal({ slug: 'reglages' })
  return {
    tauxCommissionStandard: reglages.tauxCommissionStandard,
    tauxCommissionClientApporte: reglages.tauxCommissionClientApporte,
    tauxCommissionSpecialiste: reglages.tauxCommissionSpecialiste,
    delaiValidationAutoHeures: reglages.delaiValidationAutoHeures,
    reservationDelaiMinHeures: reglages.reservationDelaiMinHeures,
    reservationHorizonJours: reglages.reservationHorizonJours,
    annulation: reglages.annulation,
  }
}
