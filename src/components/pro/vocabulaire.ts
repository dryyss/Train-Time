import type { Coach } from '@/payload-types'

/**
 * Vocabulaire de l'espace professionnel selon le métier : un coach sportif et un préparateur mental
 * parlent de « séance », un diététicien et un psychologue de « consultation ».
 * Fichier pur : importable côté serveur comme côté client.
 */
export type Vocabulaire = {
  /** « séance » ou « consultation ». Les deux mots sont féminins : les accords ne changent pas. */
  seance: string
  seances: string
  /** Avec la majuscule, pour un titre ou un début de phrase. */
  Seance: string
  Seances: string
  /** Vrai pour un coach sportif : le sport est choisi à la réservation, et le lien personnel réduit la commission. */
  coachSportif: boolean
}

const SEANCE = { seance: 'séance', seances: 'séances', Seance: 'Séance', Seances: 'Séances' } as const
const CONSULTATION = {
  seance: 'consultation',
  seances: 'consultations',
  Seance: 'Consultation',
  Seances: 'Consultations',
} as const

export function vocabulaire(metier: Coach['metier'] | null | undefined): Vocabulaire {
  const mots = metier === 'dieteticien' || metier === 'psychologue' ? CONSULTATION : SEANCE
  return { ...mots, coachSportif: !metier || metier === 'coach_sportif' }
}
