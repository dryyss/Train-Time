/** Session d'un élève ou d'un coach, quel que soit le fournisseur. */
export type SessionTrainTime = {
  /** Identifiant stable du compte (`sub` Auth0, ou identifiant de démonstration). */
  identifiant: string
  email: string
  nom?: string
}
