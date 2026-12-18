/** Outils de mise en forme des e-mails. Fonctions pures : aucun accès au serveur. */

const ESPACE_INSECABLE = '\u00a0'

/** 4500 donne « 45 € », 4550 donne « 45,50 € ». Les montants sont des centimes entiers. */
export function formaterEuros(centimes: number): string {
  if (!Number.isSafeInteger(centimes) || centimes < 0) {
    throw new RangeError(`Un montant est un nombre entier de centimes, positif ou nul (reçu : ${centimes}).`)
  }
  const euros = Math.floor(centimes / 100)
  const reste = centimes % 100
  const entier = String(euros).replace(/\B(?=(\d{3})+(?!\d))/g, ESPACE_INSECABLE)
  return `${entier}${reste === 0 ? '' : `,${String(reste).padStart(2, '0')}`}${ESPACE_INSECABLE}€`
}

export function echapperHtml(texte: string): string {
  return texte
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
