/**
 * Outils de calcul sur les montants. Tout est en centimes entiers : aucun calcul en virgule flottante
 * sur de l'argent.
 */

/** Un taux est lu avec quatre décimales au plus (12,5 % ou 7,25 % passent sans perte). */
const PRECISION_TAUX = 10_000

export function verifierMontant(valeur: number, nom: string): void {
  if (!Number.isSafeInteger(valeur) || valeur < 0) {
    throw new RangeError(`${nom} doit être un nombre entier de centimes, positif ou nul (reçu : ${valeur}).`)
  }
}

export function verifierPourcentage(valeur: number, nom: string): void {
  if (!Number.isFinite(valeur) || valeur < 0 || valeur > 100) {
    throw new RangeError(`${nom} doit être compris entre 0 et 100 (reçu : ${valeur}).`)
  }
}

/**
 * Part d'un montant, arrondie au centime le plus proche. Un demi-centime exact est arrondi au centime
 * supérieur. Le calcul se fait sur des entiers : 15 % de 3 333 centimes donne 500, sans erreur de virgule.
 */
export function partDuMontant(montant: number, pourcent: number): number {
  verifierMontant(montant, 'Le montant')
  verifierPourcentage(pourcent, 'Le pourcentage')
  const taux = Math.round(pourcent * PRECISION_TAUX)
  const diviseur = 100 * PRECISION_TAUX
  return Math.floor((montant * taux + diviseur / 2) / diviseur)
}
