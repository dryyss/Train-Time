import type { EtatFormulaire } from '@/components/espace/etat'

import type { JourDeCreneaux } from './creneaux'

/** État du formulaire de réservation. `jours` : créneaux relus quand celui qui était choisi vient d'être pris. */
export type EtatReservation = EtatFormulaire & { jours?: JourDeCreneaux[] }
