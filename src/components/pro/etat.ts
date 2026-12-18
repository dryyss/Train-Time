/**
 * État d'un formulaire de l'espace professionnel, échangé entre une action serveur et un composant
 * client (`useActionState`). Fichier pur : importable côté serveur comme côté client.
 */
export type EtatActionPro = {
  statut: 'initial' | 'erreur' | 'succes'
  /** Message général, prêt à afficher. */
  message?: string
  /** Erreurs par champ. La clé est le nom du champ. */
  erreurs: Record<string, string>
  /** Texte saisi, renvoyé pour être conservé après une erreur. */
  valeur?: string
}

export const ETAT_INITIAL_PRO: EtatActionPro = { statut: 'initial', erreurs: {} }
