import type { Coach, Litige, Paiement, Reservation, Utilisateur } from '@/payload-types'

import type { Creneau } from '../creneaux'

/** La personne connectée : le profil renvoyé par `utilisateurCourant()` convient tel quel. */
export type UtilisateurRef = Pick<Utilisateur, 'id'> & { suspendu?: boolean | null }

export type CodeRefus =
  /** Donnée absente ou mal formée. */
  | 'invalide'
  | 'compte_suspendu'
  /** Réservation, coach, avis ou litige inexistant, ou qui n'appartient pas à la personne. */
  | 'introuvable'
  /** Coach non vérifié, sans tarif ou sans disponibilité. */
  | 'coach_indisponible'
  | 'propre_coach'
  | 'sport_non_propose'
  /** Lieu non déclaré par le professionnel, ou salle de l'élève demandée à un spécialiste. */
  | 'lieu_non_propose'
  | 'adresse_obligatoire'
  | 'creneau_indisponible'
  | 'trop_de_reservations_en_attente'
  /** L'action n'est pas possible dans l'état actuel de la réservation. */
  | 'statut'
  | 'trop_tot'
  | 'trop_tard'
  | 'montant_incorrect'
  | 'deja_payee'
  | 'deja_fait'
  /** Erreur technique : réessayer plus tard. */
  | 'indisponible'

export type Echec = {
  ok: false
  /** Message en français, prêt à afficher. */
  message: string
  code: CodeRefus
  /**
   * Seulement pour `marquerPayee` : de l'argent a été encaissé mais la réservation ne peut pas être
   * confirmée. L'appelant doit rendre ce montant (en centimes) à l'élève par le prestataire.
   */
  montantARembourser?: number
}

export type Resultat<T = unknown> = ({ ok: true } & T) | Echec

export type LieuSeance = Reservation['lieu']
export type OrigineSeance = Reservation['origine']
export type StatutSeance = Reservation['statut']

export type DemandeReservation = {
  coachId: string
  /** Obligatoire pour un coach sportif. Facultatif pour un spécialiste (diététicien, psychologue, préparateur mental). */
  sportId?: string | null
  /** Début exact d'un créneau renvoyé par `creneauxDisponibles`. */
  debut: Date | string
  lieu: LieuSeance
  /**
   * Obligatoire pour `domicile` et `exterieur`. Ignorée pour `visio` et pour `cabinet`
   * (l'adresse du cabinet est celle que le professionnel a déclarée).
   */
  adresse?: string | null
  /** 500 caractères au plus. Aucune information de santé : affiche `AIDE_MESSAGE_RESERVATION` sous le champ. */
  message?: string | null
  /**
   * `coach` quand l'élève a été apporté par le coach (taux réduit). À ne jamais lire dans un champ de
   * formulaire : c'est le serveur qui le décide (lien d'invitation du coach). Par défaut : `plateforme`.
   */
  origine?: OrigineSeance
}

export type OptionsHorloge = {
  /** Heure courante, pour les tests. Par défaut : maintenant. */
  maintenant?: Date
}

export type OptionsReservation = OptionsHorloge & {
  /** Durée pendant laquelle une réservation non payée garde le créneau. Par défaut : 30 minutes. */
  dureeBlocageMinutes?: number
  /** Nombre de réservations non payées qu'un élève peut avoir en même temps. Par défaut : 3. */
  maxEnAttente?: number
}

export type CreneauxDuCoach = {
  creneaux: Creneau[]
  dureeMinutes: number
  /** Prix de la séance, en centimes. */
  tarifSeance: number
}

export type PaiementRecu = {
  /** Référence du paiement chez le prestataire. */
  reference: string
  /** Identifiant stable de l'événement : le même événement livré deux fois n'est traité qu'une fois. */
  evenementId: string
  prestataire: Paiement['prestataire']
  /** Montant encaissé, en centimes. `null` si le prestataire ne le donne pas. */
  montant: number | null
}

export type MouvementAEnregistrer = {
  reservationId: string
  type: Paiement['type']
  /** En centimes. */
  montant: number
  statut: Paiement['statut']
  prestataire: Paiement['prestataire']
  reference?: string | null
  evenementId?: string | null
  /** Jamais de numéro de carte ni d'IBAN. */
  details?: Record<string, unknown> | null
}

export type DemandeLitige = {
  motif: Litige['motif']
  /** 10 à 2 000 caractères. */
  description: string
}

type SportDeSeance = { id: string; nom: string; slug: string }

/** Ce qui est commun aux deux vues d'une réservation. Les dates sont des textes ISO (UTC). */
type ReservationCommune = {
  id: string
  statut: StatutSeance
  debut: string
  fin: string
  lieu: LieuSeance
  sport: SportDeSeance | null
  /** Prix payé par l'élève, en centimes. */
  prix: number
  politiqueAnnulation: Reservation['politiqueAnnulation']
  regleAnnulation: Reservation['regleAnnulation']
  creeLe: string
  /** Fin de la garde du créneau tant que la réservation n'est pas payée. */
  expireLe: string | null
  payeeLe: string | null
  termineeLe: string | null
  annuleeLe: string | null
  montantRembourse: number | null
}

/** Une réservation vue par l'élève qui l'a faite. L'adresse d'un cabinet n'apparaît qu'une fois la séance payée. */
export type ReservationEleve = ReservationCommune & {
  adresse: string | null
  message: string | null
  coach: {
    id: string
    slug: string
    nomAffiche: string
    metier: Coach['metier']
    ville: string | null
    photo: { url: string; alt: string } | null
  } | null
  /** L'avis déjà laissé sur cette séance, s'il existe. */
  avis: { id: string; note: number } | null
}

/**
 * Une réservation vue par le professionnel. L'adresse donnée par l'élève, son message et son nom
 * n'apparaissent qu'une fois la séance payée.
 */
export type ReservationCoach = ReservationCommune & {
  adresse: string | null
  message: string | null
  eleve: { prenom: string | null; nom: string | null }
  origine: OrigineSeance
  tauxCommission: number
  /** Part de la plateforme, en centimes. */
  commission: number
  /** Part du coach, en centimes. */
  montantCoach: number
}

export type ReservationLue =
  | { role: 'eleve'; reservation: ReservationEleve }
  | { role: 'coach'; reservation: ReservationCoach }
