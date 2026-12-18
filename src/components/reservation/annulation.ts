/**
 * Explication d'une règle d'annulation, en phrases. Les seuils viennent des réglages
 * (ou de la règle figée sur la réservation), jamais d'une constante.
 * Fichier pur : importable côté serveur comme côté client.
 */
export type Regle = { totalJusquaHeures: number; partielJusquaHeures: number; partielPourcentage: number }

const heures = (nombre: number): string => `${nombre} ${nombre > 1 ? 'heures' : 'heure'}`

/** Phrases à afficher en liste. `professionnel` : « le coach », « le professionnel ». */
export function expliquerAnnulation(regle: Regle, professionnel: string = 'le coach'): string[] {
  const phrases: string[] = []
  const partiel = regle.partielPourcentage > 0 && regle.partielJusquaHeures < regle.totalJusquaHeures

  phrases.push(
    regle.totalJusquaHeures <= 0
      ? 'Tu es remboursé en totalité si tu annules avant le début de la séance.'
      : `Tu es remboursé en totalité si tu annules au moins ${heures(regle.totalJusquaHeures)} avant la séance.`,
  )
  if (partiel) {
    phrases.push(
      regle.partielJusquaHeures <= 0
        ? `Ensuite, et jusqu'au début de la séance, tu es remboursé à ${regle.partielPourcentage} %.`
        : `Ensuite, et jusqu'à ${heures(regle.partielJusquaHeures)} avant la séance, tu es remboursé à ${regle.partielPourcentage} %.`,
    )
  }
  const limite = partiel ? regle.partielJusquaHeures : regle.totalJusquaHeures
  if (limite > 0) phrases.push(`À moins de ${heures(limite)} de la séance, il n'y a pas de remboursement.`)
  phrases.push(`Si ${professionnel} annule, tu es remboursé en totalité.`)
  return phrases
}
