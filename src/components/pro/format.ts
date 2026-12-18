import { cleJourParis, enHeureDeParis, instantDeParis, jourDeSemaine } from '@/lib/creneaux'
import type { LieuSeance, ReservationCoach } from '@/lib/reservations/types'

import type { Vocabulaire } from './vocabulaire'

/**
 * Mise en forme de l'espace professionnel : montants, états, lieux, regroupement par jour.
 * Fichier pur : importable côté serveur comme côté client.
 */

const EUROS = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
const TAUX = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })

/** Centimes vers « 45,00 € ». */
export function formaterEuros(centimes: number): string {
  return EUROS.format(centimes / 100)
}

/** « 15 % », « 12,5 % ». */
export function formaterTaux(pourcent: number): string {
  return `${TAUX.format(pourcent)} %`
}

const LIEUX: Record<LieuSeance, string> = {
  domicile: 'Au domicile du client',
  exterieur: 'En extérieur',
  salle_client: 'Dans la salle du client',
  cabinet: 'À ton cabinet',
  visio: 'En visio',
}

export function libelleLieu(lieu: LieuSeance): string {
  return LIEUX[lieu]
}

/** Prénom du client, ou un mot neutre s'il ne l'a pas renseigné. */
export function prenomClient(reservation: Pick<ReservationCoach, 'eleve'>): string {
  return reservation.eleve.prenom ?? 'Client'
}

/**
 * État d'une réservation tel qu'il est montré au professionnel. Il dépend aussi de l'heure :
 * une réservation payée dont l'heure est passée attend la confirmation du client.
 */
export type EtatAffiche =
  | 'en_attente_paiement'
  | 'a_venir'
  | 'a_confirmer'
  | 'terminee'
  | 'non_payee'
  | 'annulee_client'
  | 'annulee_pro'
  | 'litige'

type PourEtat = Pick<ReservationCoach, 'statut' | 'fin' | 'expireLe'>

export function etatAffiche(reservation: PourEtat, maintenant: Date): EtatAffiche {
  switch (reservation.statut) {
    case 'en_attente_paiement':
      return reservation.expireLe && new Date(reservation.expireLe).getTime() <= maintenant.getTime()
        ? 'non_payee'
        : 'en_attente_paiement'
    case 'confirmee':
      return new Date(reservation.fin).getTime() > maintenant.getTime() ? 'a_venir' : 'a_confirmer'
    case 'terminee':
      return 'terminee'
    case 'expiree':
      return 'non_payee'
    case 'annulee_eleve':
      return 'annulee_client'
    case 'annulee_coach':
      return 'annulee_pro'
    case 'litige':
      return 'litige'
  }
}

const LIBELLES_ETAT: Record<EtatAffiche, string> = {
  en_attente_paiement: 'En attente de paiement',
  a_venir: 'Payée, à venir',
  a_confirmer: 'En attente de confirmation',
  terminee: 'Terminée',
  non_payee: 'Jamais payée',
  annulee_client: 'Annulée par le client',
  annulee_pro: 'Annulée par toi',
  litige: 'Litige en cours',
}

export function libelleEtat(etat: EtatAffiche): string {
  return LIBELLES_ETAT[etat]
}

/** Où en est l'argent de cette réservation, en une phrase. Aucun montant inventé. */
export function phraseVersement(reservation: ReservationCoach, maintenant: Date, mots: Vocabulaire): string {
  switch (etatAffiche(reservation, maintenant)) {
    case 'en_attente_paiement':
      return "Le client n'a pas encore payé. Le créneau lui est gardé un court moment, puis il se libère tout seul."
    case 'a_venir':
      return `Le client a payé. Ta part te sera versée après la ${mots.seance}, une fois qu'elle est confirmée.`
    case 'a_confirmer':
      return `La ${mots.seance} a eu lieu. Ta part sera versée dès que le client la confirme, ou automatiquement après le délai de validation.`
    case 'terminee':
      return `La ${mots.seance} est confirmée : ta part t'est versée par le prestataire de paiement dès que les fonds sont disponibles.`
    case 'non_payee':
      return "Le client n'a jamais payé : le créneau a été libéré et rien ne t'est dû."
    case 'annulee_client':
      return reservation.montantRembourse !== null && reservation.montantRembourse > 0
        ? `Le client a annulé et a été remboursé de ${formaterEuros(reservation.montantRembourse)}, selon ta politique d'annulation.`
        : "Le client a annulé. Aucun remboursement n'a été fait sur cette réservation."
    case 'annulee_pro':
      return reservation.montantRembourse !== null && reservation.montantRembourse > 0
        ? `Tu as annulé : le client a été remboursé en totalité, soit ${formaterEuros(reservation.montantRembourse)}.`
        : "Tu as annulé avant le paiement : rien n'a été prélevé au client."
    case 'litige':
      return 'Un litige est ouvert. Le versement dépend de la décision de Train Time.'
  }
}

/** Peut encore être annulée par le professionnel : pas commencée, et payée ou en attente de paiement. */
export function annulable(reservation: Pick<ReservationCoach, 'statut' | 'debut' | 'expireLe' | 'fin'>, maintenant: Date): boolean {
  if (new Date(reservation.debut).getTime() <= maintenant.getTime()) return false
  const etat = etatAffiche(reservation, maintenant)
  return etat === 'a_venir' || etat === 'en_attente_paiement'
}

export type JourDeSeances<T> = { cle: string; premierDebut: string; seances: T[] }

/** Regroupe par jour de Paris, en gardant l'ordre reçu. */
export function grouperParJour<T extends { debut: string }>(seances: readonly T[]): JourDeSeances<T>[] {
  const jours: JourDeSeances<T>[] = []
  for (const seance of seances) {
    const cle = cleJourParis(new Date(seance.debut))
    const dernier = jours[jours.length - 1]
    if (dernier && dernier.cle === cle) dernier.seances.push(seance)
    else jours.push({ cle, premierDebut: seance.debut, seances: [seance] })
  }
  return jours
}

/** Semaine en cours à Paris : du lundi 00:00 au lundi suivant 00:00. */
export function bornesDeLaSemaine(maintenant: Date): { debut: Date; fin: Date } {
  const { annee, mois, jour } = enHeureDeParis(maintenant)
  const lundi = jour - (jourDeSemaine(annee, mois, jour) - 1)
  return { debut: instantDeParis(annee, mois, lundi), fin: instantDeParis(annee, mois, lundi + 7) }
}

/** « aujourd'hui », « demain », ou rien : pour situer une date proche. */
export function jourRelatif(date: Date | string, maintenant: Date): 'aujourd’hui' | 'demain' | null {
  const cle = cleJourParis(new Date(date))
  if (cle === cleJourParis(maintenant)) return 'aujourd’hui'
  const { annee, mois, jour } = enHeureDeParis(maintenant)
  if (cle === cleJourParis(instantDeParis(annee, mois, jour + 1, 12))) return 'demain'
  return null
}
