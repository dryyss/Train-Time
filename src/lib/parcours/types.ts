import type { PrestatairePaiement } from '@/lib/paiement/types'
import type { OptionsHorloge } from '@/lib/reservations/types'

/** Refus d'une fonction du parcours. `message` est en français, prêt à afficher. */
export type EchecParcours = {
  ok: false
  message: string
  /** Code du refus quand il vient de `src/lib/reservations` (voir `CodeRefus`), sinon un code du parcours. */
  code?: string
}

export type ResultatParcours<T = unknown> = ({ ok: true } & T) | EchecParcours

/**
 * Options communes. En production, rien n'est passé : l'heure est celle du serveur et le prestataire
 * est celui de `prestatairePaiement()`. Les tests fixent l'heure et remplacent le prestataire.
 */
export type OptionsParcours = OptionsHorloge & {
  prestataire?: PrestatairePaiement
}

/** Où en est le versement de la part du professionnel. */
export type EtatVersement =
  /** Versé à l'instant. */
  | 'verse'
  /** Déjà journalisé comme réussi : le prestataire n'a pas été rappelé. */
  | 'deja_verse'
  /** Le prestataire n'a pas pu verser (fonds pas encore disponibles, panne) : rejoué par la tâche planifiée. */
  | 'en_attente'
  /** Rien à verser (part du professionnel nulle). */
  | 'sans_objet'

/** Où en est un remboursement à l'élève. */
export type EtatRemboursement = 'fait' | 'deja_fait' | 'en_attente'
