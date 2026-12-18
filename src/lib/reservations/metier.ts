import { METIER_COACH_SPORTIF } from '@/lib/paiement/commission'
import type { Coach } from '@/payload-types'

/**
 * Coach sportif ou spécialiste (diététicien, psychologue, préparateur mental) : même fiche, même réservation.
 * Ce qui change : le sport n'est obligatoire que pour un coach sportif, la salle de l'élève lui est
 * réservée, et la commission d'un spécialiste vient d'un réglage à part (`tauxPourReservation`).
 */
export { METIER_COACH_SPORTIF }

export type MetierDuCoach = Coach['metier']

export function metierDuCoach(coach: Pick<Coach, 'metier'>): MetierDuCoach {
  return coach.metier || METIER_COACH_SPORTIF
}

export function estCoachSportif(coach: Pick<Coach, 'metier'>): boolean {
  return metierDuCoach(coach) === METIER_COACH_SPORTIF
}

/** Adresse du cabinet déclarée par le professionnel. Jamais publique : transmise à l'élève après le paiement. */
export function adresseDuCabinet(coach: Pick<Coach, 'adresseCabinet'>): string | null {
  return coach.adresseCabinet?.trim() || null
}
