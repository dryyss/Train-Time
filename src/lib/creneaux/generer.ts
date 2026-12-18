import { enHeureDeParis, instantDeParis, jourDeSemaine } from './fuseau'

/** Une plage hebdomadaire déclarée par le coach, en heure de Paris. */
export type Disponibilite = {
  /** 1 = lundi, 7 = dimanche. */
  jour: number
  /** `HH:MM` */
  debut: string
  /** `HH:MM` (`24:00` accepté pour minuit). */
  fin: string
}

/** Un créneau réservable. Les deux dates sont des instants UTC. */
export type Creneau = { debut: Date; fin: Date }

/** Une période déjà prise (réservation active). */
export type PeriodeOccupee = { debut: Date | string; fin: Date | string }

export type OptionsCreneaux = {
  disponibilites: readonly Disponibilite[]
  /** Durée d'une séance, en minutes. */
  dureeMinutes: number
  /** Réservations qui bloquent encore le créneau (payées, ou en attente de paiement non expirées). */
  reservationsExistantes?: readonly PeriodeOccupee[]
  maintenant: Date
  /** Délai minimal entre maintenant et le début d'une séance, en heures (réglages). */
  delaiMinHeures: number
  /** On peut réserver jusqu'à ce nombre de jours à l'avance (réglages). */
  horizonJours: number
}

const MINUTE = 60_000
const HEURE = 60 * MINUTE
const JOUR = 24 * HEURE

/** Lit `HH:MM` et renvoie le nombre de minutes depuis minuit, ou `null` si le texte est invalide. */
export function minutesDepuisMinuit(texte: string): number | null {
  const trouve = /^(\d{1,2}):(\d{2})$/.exec(texte.trim())
  if (!trouve) return null
  const heures = Number(trouve[1])
  const minutes = Number(trouve[2])
  if (minutes > 59 || heures > 24 || (heures === 24 && minutes !== 0)) return null
  return heures * 60 + minutes
}

function instant(valeur: Date | string): number {
  return valeur instanceof Date ? valeur.getTime() : new Date(valeur).getTime()
}

/**
 * Créneaux réservables d'un coach, triés par date.
 *
 * Chaque plage est lue en heure de Paris (les changements d'heure sont gérés). Un créneau commence au début
 * de la plage puis toutes les `dureeMinutes`, ne dépasse pas la fin de la plage, n'est ni dans le passé
 * ni avant le délai minimal, ne commence pas après l'horizon et ne chevauche aucune réservation active.
 * Fonction pure : aucune lecture en base, l'heure courante est un paramètre.
 */
export function genererCreneaux(options: OptionsCreneaux): Creneau[] {
  const { disponibilites, dureeMinutes, maintenant, delaiMinHeures, horizonJours } = options
  if (!Number.isFinite(dureeMinutes) || dureeMinutes <= 0) return []
  if (!Number.isFinite(horizonJours) || horizonJours <= 0) return []

  const duree = Math.round(dureeMinutes) * MINUTE
  const auPlusTot = maintenant.getTime() + Math.max(0, delaiMinHeures) * HEURE
  const auPlusTard = maintenant.getTime() + horizonJours * JOUR

  const occupees = (options.reservationsExistantes ?? [])
    .map((periode) => ({ debut: instant(periode.debut), fin: instant(periode.fin) }))
    .filter((periode) => Number.isFinite(periode.debut) && Number.isFinite(periode.fin))

  const plages = disponibilites
    .map((plage) => ({
      jour: plage.jour,
      debut: minutesDepuisMinuit(plage.debut),
      fin: minutesDepuisMinuit(plage.fin),
    }))
    .filter(
      (plage): plage is { jour: number; debut: number; fin: number } =>
        plage.debut !== null && plage.fin !== null && plage.fin > plage.debut,
    )
  if (plages.length === 0) return []

  const depart = enHeureDeParis(maintenant)
  const trouves = new Map<number, Creneau>()

  // Un jour de plus que l'horizon : la date de Paris peut être en avance d'un jour sur la date UTC.
  for (let decalageJours = 0; decalageJours <= Math.ceil(horizonJours) + 1; decalageJours++) {
    // `Date.UTC` normalise le débordement du jour (32 janvier = 1er février).
    const jourCivil = new Date(Date.UTC(depart.annee, depart.mois - 1, depart.jour + decalageJours))
    const annee = jourCivil.getUTCFullYear()
    const mois = jourCivil.getUTCMonth() + 1
    const jour = jourCivil.getUTCDate()
    const semaine = jourDeSemaine(annee, mois, jour)

    for (const plage of plages) {
      if (plage.jour !== semaine) continue
      const debutPlage = instantDeParis(annee, mois, jour, 0, plage.debut).getTime()
      const finPlage = instantDeParis(annee, mois, jour, 0, plage.fin).getTime()

      for (let debut = debutPlage; debut + duree <= finPlage; debut += duree) {
        const fin = debut + duree
        if (debut < auPlusTot || debut > auPlusTard) continue
        if (occupees.some((periode) => debut < periode.fin && fin > periode.debut)) continue
        if (!trouves.has(debut)) trouves.set(debut, { debut: new Date(debut), fin: new Date(fin) })
      }
    }
  }

  return [...trouves.values()].sort((a, b) => a.debut.getTime() - b.debut.getTime())
}
