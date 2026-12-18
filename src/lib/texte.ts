/** Minuscules, sans accents, tirets et apostrophes remplacés par des espaces : pour comparer deux textes. */
export function normaliser(texte: string): string {
  return texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/** Adresse lisible : « Léa Martin » devient « lea-martin ». */
export function slugifier(texte: string): string {
  return normaliser(texte).replace(/ /g, '-')
}
