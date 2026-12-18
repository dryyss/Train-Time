/**
 * Ce que partagent les fichiers du parcours : lecture des fiches, journal des paiements, et les deux
 * opérations d'argent (rendre à l'élève, verser au professionnel).
 *
 * RÈGLE D'OR : le prestataire n'est jamais rappelé pour une opération déjà journalisée comme réussie.
 * Chaque opération a une clé stable, écrite dans `paiements.evenementId` (champ unique) :
 *   - `versement:<réservation>` : la part du professionnel ;
 *   - `remboursement:<réservation>:<motif>` : une somme rendue à l'élève ;
 *   - `demande:<référence>` : la page de paiement ouverte.
 * Une opération que le prestataire n'a pas pu faire laisse une ligne `en_attente` de clé `<clé>:en_attente`,
 * que la tâche planifiée rejoue. Le journal ne se modifie pas : la ligne `reussi` s'ajoute, elle ne remplace rien.
 */
import type { Payload } from 'payload'

import { STATUTS_RESERVATION_PAYEE } from '@/collections/Reservations'
import { ErreurPaiement, nomPrestataire, prestatairePaiement, type PrestatairePaiement } from '@/lib/paiement'
import { calculerCommission } from '@/lib/paiement/commission'
import { enregistrerMouvement, type MouvementAEnregistrer } from '@/lib/reservations'
import type { Coach, Paiement, Reservation, Utilisateur } from '@/payload-types'

import type { EchecParcours, EtatRemboursement, EtatVersement, OptionsParcours } from './types'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const estUuid = (valeur: unknown): valeur is string => typeof valeur === 'string' && UUID.test(valeur)
export const idDe = (valeur: string | { id: string }): string => (typeof valeur === 'string' ? valeur : valeur.id)
export const nomErreur = (erreur: unknown): string => (erreur instanceof Error ? erreur.name : 'erreur inconnue')
export const horloge = (options?: OptionsParcours): Date => options?.maintenant ?? new Date()

export const echec = (message: string, code?: string): EchecParcours => ({
  ok: false,
  message,
  ...(code ? { code } : {}),
})

export const INTROUVABLE = echec('Cette réservation est introuvable.', 'introuvable')
export const INDISPONIBLE = echec("L'opération n'a pas abouti pour le moment. Réessaie dans quelques minutes.", 'indisponible')
export const SUSPENDU = echec('Ton compte est suspendu. Écris-nous pour en savoir plus.', 'compte_suspendu')
export const SANS_PROFIL = echec("Tu n'as pas encore de profil professionnel.", 'introuvable')
export const PAIEMENT_INDISPONIBLE = echec(
  "Le paiement en ligne n'est pas disponible pour le moment. Réessaie plus tard.",
  'paiement_indisponible',
)

/** Le prestataire actif, ou `null` si la configuration le refuse (clé réelle, simulation en production). */
export function prestataireActif(options?: OptionsParcours): PrestatairePaiement | null {
  if (options?.prestataire) return options.prestataire
  try {
    return prestatairePaiement()
  } catch {
    return null
  }
}

/** Vrai si le prestataire actif est la simulation. Faux aussi quand la configuration est refusée. */
export function simulationActive(): boolean {
  try {
    return nomPrestataire() === 'simulation'
  } catch {
    return false
  }
}

export const estPayee = (reservation: Pick<Reservation, 'statut'>): boolean =>
  (STATUTS_RESERVATION_PAYEE as readonly string[]).includes(reservation.statut)

export async function lireReservationBrute(payload: Payload, reservationId: unknown): Promise<Reservation | null> {
  if (!estUuid(reservationId)) return null
  return payload.findByID({ collection: 'reservations', id: reservationId, depth: 0, disableErrors: true })
}

export async function lireCoach(payload: Payload, coachId: string): Promise<Coach | null> {
  if (!estUuid(coachId)) return null
  return payload.findByID({ collection: 'coachs', id: coachId, depth: 0, disableErrors: true })
}

export async function lireUtilisateur(payload: Payload, utilisateurId: string): Promise<Utilisateur | null> {
  if (!estUuid(utilisateurId)) return null
  return payload.findByID({ collection: 'utilisateurs', id: utilisateurId, depth: 0, disableErrors: true })
}

export async function coachDeLUtilisateur(payload: Payload, utilisateurId: string): Promise<Coach | null> {
  if (!estUuid(utilisateurId)) return null
  const { docs } = await payload.find({
    collection: 'coachs',
    where: { utilisateur: { equals: utilisateurId } },
    limit: 1,
    depth: 0,
  })
  return docs[0] ?? null
}

/**
 * Compte de paiement du professionnel utilisable avec ce prestataire. Un compte créé par la
 * simulation (`sim_...`) ne vaut rien chez Stripe : il compte alors comme absent.
 */
export function compteUtilisable(coach: Pick<Coach, 'stripeCompteId'>, prestataire: PrestatairePaiement): string | null {
  const compte = coach.stripeCompteId?.trim() || null
  if (!compte) return null
  if (prestataire.nom !== 'simulation' && compte.startsWith('sim_')) return null
  return compte
}

// ---------------------------------------------------------------------------------------------
// Journal des paiements
// ---------------------------------------------------------------------------------------------

export const cleVersement = (reservationId: string): string => `versement:${reservationId}`
export const cleRemboursement = (reservationId: string, motif: string): string =>
  `remboursement:${reservationId}:${motif}`
export const cleDemande = (reference: string): string => `demande:${reference}`
const cleAttente = (cle: string): string => `${cle}:en_attente`

export function detailsDe(mouvement: Pick<Paiement, 'details'>): Record<string, unknown> {
  const details = mouvement.details
  return details && typeof details === 'object' && !Array.isArray(details) ? details : {}
}

export async function mouvementParCle(payload: Payload, cle: string): Promise<Paiement | null> {
  const { docs } = await payload.find({
    collection: 'paiements',
    where: { evenementId: { equals: cle } },
    limit: 1,
    depth: 0,
  })
  return docs[0] ?? null
}

/** Vrai si l'opération de cette clé est journalisée comme réussie. */
export async function dejaReussi(payload: Payload, cle: string): Promise<boolean> {
  return (await mouvementParCle(payload, cle))?.statut === 'reussi'
}

/** Tous les mouvements de ces réservations, du plus ancien au plus récent. */
export async function mouvementsDe(payload: Payload, reservationIds: string[]): Promise<Paiement[]> {
  if (reservationIds.length === 0) return []
  const { docs } = await payload.find({
    collection: 'paiements',
    where: { reservation: { in: reservationIds } },
    sort: 'createdAt',
    pagination: false,
    depth: 0,
  })
  return docs
}

/** Somme rendue à l'élève d'après le journal (remboursements réussis). */
export const totalRembourse = (mouvements: Paiement[]): number =>
  mouvements.reduce(
    (total, mouvement) =>
      mouvement.type === 'remboursement' && mouvement.statut === 'reussi' ? total + mouvement.montant : total,
    0,
  )

/** Écrit une ligne du journal par `enregistrerMouvement`. Renvoie `false` (et le note) si l'écriture échoue. */
export async function journaliser(payload: Payload, mouvement: MouvementAEnregistrer): Promise<boolean> {
  try {
    const resultat = await enregistrerMouvement(mouvement)
    if (!resultat.ok) {
      payload.logger.error(`Journal des paiements : ligne « ${mouvement.type} » non écrite (${resultat.code})`)
    }
    return resultat.ok
  } catch (erreur) {
    payload.logger.error(`Journal des paiements : ligne « ${mouvement.type} » non écrite (${nomErreur(erreur)})`)
    return false
  }
}

const raisonDe = (erreur: unknown): string => (erreur instanceof ErreurPaiement ? erreur.code : 'erreur_inattendue')

// ---------------------------------------------------------------------------------------------
// Rendre à l'élève
// ---------------------------------------------------------------------------------------------

export type DemandeRemboursement = {
  reservationId: string
  /** En centimes. */
  montant: number
  /** Ce qui justifie le remboursement : `annulation`, `non_confirme:<événement>`, `litige:<litige>`. */
  motif: string
  /** Référence du paiement à rembourser chez le prestataire. */
  referencePaiement: string | null | undefined
  /**
   * Faux pour ne PAS laisser de ligne `en_attente` en cas d'échec (décision de litige : l'administrateur
   * réessaie lui-même, la tâche planifiée ne doit pas rembourser dans son dos).
   */
  rejouable?: boolean
}

/**
 * Rend une somme à l'élève chez le prestataire, puis l'écrit au journal.
 * Idempotente : si la clé est déjà journalisée comme réussie, le prestataire n'est pas rappelé.
 */
export async function rembourserEleve(
  payload: Payload,
  prestataire: PrestatairePaiement,
  demande: DemandeRemboursement,
): Promise<EtatRemboursement> {
  const cle = cleRemboursement(demande.reservationId, demande.motif)
  if (await dejaReussi(payload, cle)) return 'deja_fait'

  const enAttente = async (raison: string): Promise<EtatRemboursement> => {
    if (demande.rejouable !== false) {
      await journaliser(payload, {
        reservationId: demande.reservationId,
        type: 'remboursement',
        montant: demande.montant,
        statut: 'en_attente',
        prestataire: prestataire.nom,
        reference: demande.referencePaiement ?? null,
        evenementId: cleAttente(cle),
        details: { raison, cle, motif: demande.motif },
      })
    }
    return 'en_attente'
  }

  if (!demande.referencePaiement) return enAttente('reference_du_paiement_absente')

  let reference: string
  try {
    ;({ reference } = await prestataire.rembourser({
      referencePaiement: demande.referencePaiement,
      montant: demande.montant,
      reservationId: demande.reservationId,
    }))
  } catch (erreur) {
    payload.logger.error(`Remboursement : refusé par le prestataire (${raisonDe(erreur)})`)
    return enAttente(raisonDe(erreur))
  }

  await journaliser(payload, {
    reservationId: demande.reservationId,
    type: 'remboursement',
    montant: demande.montant,
    statut: 'reussi',
    prestataire: prestataire.nom,
    reference,
    evenementId: cle,
    details: { motif: demande.motif, paiementRembourse: demande.referencePaiement },
  })
  return 'fait'
}

// ---------------------------------------------------------------------------------------------
// Verser au professionnel
// ---------------------------------------------------------------------------------------------

/**
 * Part due au professionnel, en centimes.
 * - Séance validée (`terminee`) : la part figée à la réservation.
 * - Séance annulée par l'élève avec un remboursement partiel (ou nul) : sa part de la somme gardée,
 *   au taux de commission figé sur la réservation.
 * - Tout autre état : rien.
 */
export function partDuProfessionnel(
  reservation: Pick<Reservation, 'statut' | 'prix' | 'montantCoach' | 'tauxCommission' | 'montantRembourse' | 'payeeLe'>,
): number {
  if (reservation.statut === 'terminee') return reservation.montantCoach
  if (reservation.statut === 'annulee_eleve' && reservation.payeeLe) {
    const garde = reservation.prix - (reservation.montantRembourse ?? 0)
    if (garde <= 0) return 0
    return calculerCommission({ prix: garde, tauxPourcent: reservation.tauxCommission }).montantCoach
  }
  return 0
}

/**
 * Verse sa part au professionnel, puis l'écrit au journal.
 * Idempotente : un versement déjà journalisé comme réussi n'est jamais refait.
 * Si le prestataire ne peut pas verser (fonds pas encore disponibles, compte incomplet, panne),
 * une ligne `en_attente` est écrite et la tâche planifiée rejouera.
 */
export async function verserAuProfessionnel(
  payload: Payload,
  prestataire: PrestatairePaiement,
  reservation: Reservation,
): Promise<EtatVersement> {
  const montant = partDuProfessionnel(reservation)
  if (montant <= 0) return 'sans_objet'

  const cle = cleVersement(reservation.id)
  if (await dejaReussi(payload, cle)) return 'deja_verse'

  const enAttente = async (raison: string): Promise<EtatVersement> => {
    await journaliser(payload, {
      reservationId: reservation.id,
      type: 'versement',
      montant,
      statut: 'en_attente',
      prestataire: prestataire.nom,
      evenementId: cleAttente(cle),
      details: { raison },
    })
    return 'en_attente'
  }

  const coach = await lireCoach(payload, idDe(reservation.coach))
  const compte = coach ? compteUtilisable(coach, prestataire) : null
  if (!compte) return enAttente('compte_de_paiement_absent')
  if (!reservation.referencePaiement) return enAttente('reference_du_paiement_absente')

  let reference: string
  try {
    ;({ reference } = await prestataire.libererVersement({
      reservationId: reservation.id,
      compteCoachId: compte,
      montant,
      referencePaiement: reservation.referencePaiement,
    }))
  } catch (erreur) {
    if (raisonDe(erreur) !== 'fonds_indisponibles') {
      payload.logger.error(`Versement : refusé par le prestataire (${raisonDe(erreur)})`)
    }
    return enAttente(raisonDe(erreur))
  }

  await journaliser(payload, {
    reservationId: reservation.id,
    type: 'versement',
    montant,
    statut: 'reussi',
    prestataire: prestataire.nom,
    reference,
    evenementId: cle,
  })
  return 'verse'
}
