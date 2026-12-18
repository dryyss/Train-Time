/**
 * État d'un formulaire de l'espace, échangé entre une action serveur et un composant client (`useActionState`).
 * Fichier pur : importable côté serveur comme côté client.
 */
export type EtatFormulaire = {
  statut: 'initial' | 'erreur' | 'succes'
  message?: string
  /** Erreurs par champ. La clé est le nom du champ. */
  erreurs: Record<string, string>
  /** Valeurs saisies, renvoyées pour être conservées après une erreur. Une liste par nom de champ. */
  valeurs: Record<string, string[]>
}

export function etatInitial(valeurs: Record<string, string[]> = {}): EtatFormulaire {
  return { statut: 'initial', erreurs: {}, valeurs }
}

/** Toutes les valeurs texte d'un formulaire, par nom de champ. Les fichiers et les champs internes de Next sont ignorés. */
export function valeursDuFormulaire(formulaire: FormData): Record<string, string[]> {
  const valeurs: Record<string, string[]> = {}
  for (const [nom, valeur] of formulaire.entries()) {
    if (typeof valeur !== 'string' || nom.startsWith('$')) continue
    ;(valeurs[nom] ??= []).push(valeur)
  }
  return valeurs
}

/** Première valeur d'un champ, ou une chaîne vide. */
export function valeur(etat: EtatFormulaire, nom: string): string {
  return etat.valeurs[nom]?.[0] ?? ''
}

/** Vrai si la case `nom` de valeur `choix` est cochée. */
export function estCoche(etat: EtatFormulaire, nom: string, choix: string): boolean {
  return etat.valeurs[nom]?.includes(choix) ?? false
}
