/**
 * Créneaux d'un coach : calcul pur (sans base) et affichage en heure de Paris.
 * Les créneaux réels d'un coach (avec ses réservations) sont dans `@/lib/reservations`.
 */
export { formaterCreneau, formaterHeure, formaterJour, formaterPlage } from './affichage'
export { FUSEAU, cleJourParis, enHeureDeParis, instantDeParis, jourDeSemaine, type DateLocale } from './fuseau'
export {
  genererCreneaux,
  minutesDepuisMinuit,
  type Creneau,
  type Disponibilite,
  type OptionsCreneaux,
  type PeriodeOccupee,
} from './generer'
