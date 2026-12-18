/**
 * Commission de la plateforme. Fonctions pures, montants en centimes entiers.
 * Les taux ne sont jamais écrits ici : ils viennent des réglages (`lireReglages()`),
 * puis ils sont figés sur la réservation.
 */
import { partDuMontant } from './montants'

/** D'où vient l'élève : trouvé par la plateforme, ou apporté par le coach. */
export type OrigineReservation = 'plateforme' | 'coach'

/** La partie des réglages utile au choix du taux (compatible avec `ReglagesTrainTime`). */
export type ReglagesCommission = {
  tauxCommissionStandard: number
  tauxCommissionClientApporte: number
}

export type Commission = {
  /** Part de la plateforme, en centimes. */
  commission: number
  /** Part du coach, en centimes. */
  montantCoach: number
}

/**
 * Partage un prix entre la plateforme et le coach.
 *
 * Arrondi : la commission est arrondie au centime le plus proche, un demi-centime exact allant au
 * centime supérieur. La part du coach est le reste (`prix - commission`) : la somme des deux fait
 * donc toujours exactement le prix, sans centime perdu ni créé.
 */
export function calculerCommission({ prix, tauxPourcent }: { prix: number; tauxPourcent: number }): Commission {
  const commission = partDuMontant(prix, tauxPourcent)
  return { commission, montantCoach: prix - commission }
}

/** Métier du coach sportif : le seul dont le taux dépend de l'origine de l'élève. */
export const METIER_COACH_SPORTIF = 'coach_sportif'

/**
 * Métier du professionnel réservé. Tout ce qui n'est pas `coach_sportif` est un spécialiste
 * (diététicien, psychologue, préparateur mental...) : la liste des métiers vit ailleurs.
 */
export type MetierProfessionnel = typeof METIER_COACH_SPORTIF | (string & {})

/** Réglages utiles au choix du taux d'une réservation (compatible avec `ReglagesTrainTime`). */
export type ReglagesCommissionReservation = ReglagesCommission & {
  /** Taux des spécialistes. Obligatoire dès qu'une réservation concerne un autre métier que coach sportif. */
  tauxCommissionSpecialiste?: number | null
}

/**
 * Taux de commission (en %) d'une réservation.
 *
 * - Coach sportif (ou métier absent) : le taux dépend de l'origine de l'élève, standard s'il vient
 *   de la plateforme, réduit s'il a été apporté par le coach.
 * - Tout autre métier : `reglages.tauxCommissionSpecialiste`, quelle que soit l'origine.
 *
 * Aucune valeur par défaut ici : si le taux des spécialistes manque dans les réglages, la fonction
 * lève une erreur plutôt que d'inventer un taux.
 */
export function tauxPourReservation(
  { origine, metier }: { origine: OrigineReservation; metier?: MetierProfessionnel | null },
  reglages: ReglagesCommissionReservation,
): number {
  if (metier === undefined || metier === null || metier === METIER_COACH_SPORTIF) {
    return origine === 'coach' ? reglages.tauxCommissionClientApporte : reglages.tauxCommissionStandard
  }
  const taux = reglages.tauxCommissionSpecialiste
  if (typeof taux !== 'number' || !Number.isFinite(taux)) {
    throw new RangeError(
      `Le taux de commission des spécialistes (tauxCommissionSpecialiste) manque dans les réglages : impossible de calculer la commission pour le métier « ${metier} ».`,
    )
  }
  return taux
}

/** Taux de commission (en %) d'un coach sportif selon l'origine de la réservation. */
export function tauxPourOrigine(origine: OrigineReservation, reglages: ReglagesCommission): number {
  return tauxPourReservation({ origine }, reglages)
}
