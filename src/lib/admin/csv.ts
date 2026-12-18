/**
 * Écriture d'un fichier CSV lisible par un tableur. Fichier pur : aucune dépendance.
 *
 * Un tableur exécute une cellule qui commence par `=`, `+`, `-` ou `@` comme une formule
 * (« injection de formule »). Ces cellules, ainsi que celles qui commencent par une tabulation
 * ou un retour chariot, sont préfixées d'une apostrophe : le tableur les lit alors comme du texte.
 */

const DEBUT_DANGEREUX = /^[=+\-@\t\r]/

export function neutraliserCellule(valeur: string): string {
  // Les espaces de tête ne protègent pas : certains tableurs les ignorent avant d'évaluer la formule.
  return DEBUT_DANGEREUX.test(valeur.trimStart()) ? `'${valeur}` : valeur
}

export type CelluleCsv = string | number | boolean | null | undefined

export function celluleCsv(valeur: CelluleCsv): string {
  if (valeur === null || valeur === undefined) return ''
  const texte = neutraliserCellule(typeof valeur === 'string' ? valeur : String(valeur))
  return /[";\n\r]/.test(texte) ? `"${texte.replaceAll('"', '""')}"` : texte
}

/** Séparateur point-virgule (tableurs en français), fins de ligne CRLF, marque d'ordre des octets pour les accents. */
export function versCsv(entetes: readonly string[], lignes: readonly (readonly CelluleCsv[])[]): string {
  const contenu = [entetes, ...lignes].map((ligne) => ligne.map(celluleCsv).join(';')).join('\r\n')
  return `\uFEFF${contenu}\r\n`
}
