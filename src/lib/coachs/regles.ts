/**
 * Règles communes aux collections `coachs` et `justificatifs` et à `src/lib/coachs`.
 * Fichier pur (aucun import du serveur) : importable partout, y compris côté client.
 */

/** Une seule collection `coachs` pour tous les professionnels, distingués par leur métier. */
export const METIERS_COACH = ['coach_sportif', 'dieteticien', 'psychologue', 'preparateur_mental'] as const
export type MetierCoach = (typeof METIERS_COACH)[number]

export const LIBELLES_METIER: Record<MetierCoach, string> = {
  coach_sportif: 'Coach sportif',
  dieteticien: 'Diététicien ou diététicienne',
  psychologue: 'Psychologue',
  preparateur_mental: 'Préparateur mental',
}

/** Titres protégés : le numéro RPPS est exigé avant l'envoi en vérification. */
export const METIERS_AVEC_RPPS: readonly MetierCoach[] = ['dieteticien', 'psychologue']

export const exigeRpps = (metier: MetierCoach): boolean => METIERS_AVEC_RPPS.includes(metier)

/** Numéro RPPS : 11 chiffres. */
export const FORMAT_RPPS = /^\d{11}$/

export type TypePiece = 'diplome' | 'carte_professionnelle' | 'assurance'

/**
 * Pièces à déposer, puis à faire valider par un administrateur, selon le métier.
 * Pour un préparateur mental, la pièce de type `diplome` est son justificatif de formation.
 */
export function piecesExigees(metier: MetierCoach): readonly TypePiece[] {
  return metier === 'coach_sportif' ? ['diplome', 'carte_professionnelle'] : ['diplome']
}

/** Statuts où le coach peut encore changer de métier ou de numéro RPPS (avant l'envoi, ou après un refus). */
export const dossierModifiable = (statut: string | null | undefined): boolean =>
  statut === undefined || statut === null || statut === 'brouillon' || statut === 'refuse'

/** Marqueur posé par la collection `justificatifs` quand elle recalcule `assuranceControlee`. */
export const CONTEXTE_RECALCUL_ASSURANCE = 'recalculAssurance'
