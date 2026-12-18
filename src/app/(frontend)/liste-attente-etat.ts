import type { ChampInscription } from '@/lib/liste-attente/consentement'

/** État du formulaire de liste d'attente, échangé entre l'action serveur et le composant client. */
export type EtatListeAttente = {
  statut: 'initial' | 'erreur' | 'succes'
  message?: string
  erreurs: Partial<Record<ChampInscription, string>>
  /** Valeurs saisies, renvoyées pour être conservées après une erreur. */
  valeurs: {
    role: string
    prenom: string
    email: string
    ville: string
    sport: string
    coachGaming: boolean
    consentement: boolean
  }
}

export const ETAT_INITIAL: EtatListeAttente = {
  statut: 'initial',
  erreurs: {},
  valeurs: { role: '', prenom: '', email: '', ville: '', sport: '', coachGaming: false, consentement: false },
}
