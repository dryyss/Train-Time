/**
 * Remboursement en cas d'annulation. Fonction pure, montants en centimes entiers.
 * Les règles viennent des réglages (`reglages.annulation`), jamais d'une constante.
 */
import { partDuMontant, verifierMontant } from './montants'

/** Une politique : remboursement total, puis partiel, puis rien (voir `src/globals/Reglages.ts`). */
export type RegleAnnulation = {
  /** Remboursement total tant qu'il reste au moins ce nombre d'heures avant la séance. */
  totalJusquaHeures: number
  /** Ensuite, remboursement partiel tant qu'il reste au moins ce nombre d'heures. */
  partielJusquaHeures: number
  /** Part remboursée pendant la période partielle, en %. */
  partielPourcentage: number
}

export type PolitiqueAnnulation = 'souple' | 'moderee' | 'stricte'

/** Même forme que `reglages.annulation`. */
export type ReglesAnnulation = Record<PolitiqueAnnulation, RegleAnnulation>

export type AuteurAnnulation = 'eleve' | 'coach'

export type Remboursement = {
  /** Part du prix rendue à l'élève, en %. */
  pourcentage: number
  /** Montant rendu à l'élève, en centimes. */
  montantRembourse: number
}

const MS_PAR_HEURE = 3_600_000

function enDate(valeur: Date | string, nom: string): Date {
  const date = valeur instanceof Date ? valeur : new Date(valeur)
  if (Number.isNaN(date.getTime())) throw new RangeError(`${nom} n'est pas une date valide.`)
  return date
}

/**
 * Calcule ce qui est rendu à l'élève.
 *
 * - Le coach annule : 100 %, quel que soit le moment.
 * - L'élève annule après le début de la séance (ou à l'heure exacte) : 0 %.
 * - L'élève annule avant : 100 % s'il reste au moins `totalJusquaHeures`, sinon `partielPourcentage` %
 *   s'il reste au moins `partielJusquaHeures`, sinon 0 %. Les bornes sont incluses : annuler pile
 *   24 h avant avec une règle à 24 h donne le remboursement.
 *
 * Arrondi du montant : au centime le plus proche, un demi-centime exact allant à l'élève.
 */
export function calculerRemboursement({
  prix,
  debut,
  maintenant,
  politique,
  regles,
  annulePar,
}: {
  prix: number
  debut: Date | string
  maintenant: Date | string
  politique: PolitiqueAnnulation
  regles: ReglesAnnulation
  annulePar: AuteurAnnulation
}): Remboursement {
  verifierMontant(prix, 'Le prix')
  const pourcentage = pourcentageRembourse({ debut, maintenant, politique, regles, annulePar })
  return { pourcentage, montantRembourse: partDuMontant(prix, pourcentage) }
}

function pourcentageRembourse({
  debut,
  maintenant,
  politique,
  regles,
  annulePar,
}: {
  debut: Date | string
  maintenant: Date | string
  politique: PolitiqueAnnulation
  regles: ReglesAnnulation
  annulePar: AuteurAnnulation
}): number {
  if (annulePar === 'coach') return 100

  const heuresRestantes =
    (enDate(debut, 'Le début de la séance').getTime() - enDate(maintenant, 'La date du jour').getTime()) /
    MS_PAR_HEURE
  if (heuresRestantes <= 0) return 0

  const regle: RegleAnnulation | undefined = regles[politique]
  if (!regle) throw new RangeError(`Politique d'annulation inconnue : ${String(politique)}.`)

  if (heuresRestantes >= regle.totalJusquaHeures) return 100
  if (heuresRestantes >= regle.partielJusquaHeures) return regle.partielPourcentage
  return 0
}
