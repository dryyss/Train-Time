import { cleJourParis, formaterHeure } from '@/lib/creneaux'

import { formaterJourCourt } from '../recherche/libelles'

/** Un créneau prêt à afficher : les heures sont écrites côté serveur, en heure de Paris. */
export type CreneauAffiche = {
  /** Début exact, en texte ISO (UTC) : c'est la valeur envoyée à la réservation. */
  debut: string
  /** « 09:30 » */
  heure: string
  /** « 10:30 » */
  heureFin: string
}

export type JourDeCreneaux = {
  /** `AAAA-MM-JJ`, à Paris. */
  cle: string
  /** « lundi 29 mars » */
  libelle: string
  creneaux: CreneauAffiche[]
}

/** Regroupe des créneaux triés par jour de Paris. */
export function grouperParJour(creneaux: ReadonlyArray<{ debut: Date; fin: Date }>): JourDeCreneaux[] {
  const jours: JourDeCreneaux[] = []
  for (const creneau of creneaux) {
    const cle = cleJourParis(creneau.debut)
    let jour = jours[jours.length - 1]
    if (!jour || jour.cle !== cle) {
      jour = { cle, libelle: formaterJourCourt(creneau.debut), creneaux: [] }
      jours.push(jour)
    }
    jour.creneaux.push({
      debut: creneau.debut.toISOString(),
      heure: formaterHeure(creneau.debut),
      heureFin: formaterHeure(creneau.fin),
    })
  }
  return jours
}
