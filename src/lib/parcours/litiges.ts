/**
 * Application de la décision d'un administrateur sur un litige : c'est ici que l'argent bouge.
 * L'appelant (administration) a déjà vérifié qu'un administrateur est connecté.
 */
import { STATUTS_LITIGE_OUVERTS } from '@/collections/Litiges'
import { envoyerNotification } from '@/lib/notifications'
import { obtenirPayload } from '@/lib/payload'
import type { UtilisateurRef } from '@/lib/reservations'
import { avecVerrouCoach } from '@/lib/reservations/sql'
import type { Litige, Reservation } from '@/payload-types'

import {
  INDISPONIBLE,
  INTROUVABLE,
  PAIEMENT_INDISPONIBLE,
  coachDeLUtilisateur,
  echec,
  estUuid,
  horloge,
  idDe,
  lireReservationBrute,
  mouvementsDe,
  nomErreur,
  prestataireActif,
  rembourserEleve,
  totalRembourse,
  verserAuProfessionnel,
} from './commun'
import { notifierSeance } from './notifier'
import type { EtatVersement, OptionsParcours, ResultatParcours } from './types'

export const DECISIONS_LITIGE = ['rembourser', 'verser', 'rejeter'] as const
export type DecisionLitige = (typeof DECISIONS_LITIGE)[number]

export const COMMENTAIRE_DECISION_MAX = 2000

export type DemandeDecisionLitige = {
  litigeId: string
  decision: DecisionLitige
  /** Explication de la décision, communiquée aux deux personnes. Obligatoire. */
  commentaire: string
}

const STATUT_FINAL: Record<DecisionLitige, Litige['statut']> = {
  rembourser: 'rembourse',
  verser: 'verse_au_coach',
  rejeter: 'rejete',
}

const LITIGE_INTROUVABLE = echec('Ce litige est introuvable.', 'introuvable')
const estOuvert = (litige: Pick<Litige, 'statut'>): boolean =>
  (STATUTS_LITIGE_OUVERTS as readonly string[]).includes(litige.statut)

export type DecisionAppliquee = {
  litige: Litige
  reservation: Reservation
  /** Vrai si cette décision avait déjà été appliquée : rien n'a été refait. */
  dejaAppliquee: boolean
  /** Somme rendue à l'élève par cette décision, en centimes. */
  montantRembourse: number
  /** Où en est le versement au professionnel, quand la décision en déclenche un. */
  versement: EtatVersement | null
}

/**
 * Applique la décision d'un administrateur sur un litige ouvert. Idempotente : la même décision
 * rejouée ne rembourse ni ne verse une seconde fois.
 *
 * - `rembourser` : l'élève récupère tout ce qui ne lui a pas encore été rendu. Le remboursement est fait
 *   AVANT de clore le litige : si le prestataire refuse, le litige reste ouvert et rien n'est changé.
 *   La réservation garde le statut `litige` (aucun avis possible, aucun versement), avec
 *   `montantRembourse` égal au prix ; c'est le litige, passé à `rembourse`, qui dit l'issue.
 * - `verser` : la réservation passe à `terminee` et la part du professionnel est versée
 *   (ou mise en attente si les fonds ne sont pas disponibles : la tâche planifiée rejouera).
 * - `rejeter` : la réservation retrouve son statut d'avant le litige (`confirmee` ou `terminee`).
 *
 * Les deux personnes sont prévenues, avec le commentaire.
 */
export async function appliquerDecisionLitige(
  demande: DemandeDecisionLitige,
  options?: OptionsParcours,
): Promise<ResultatParcours<DecisionAppliquee>> {
  const { litigeId, decision } = demande
  if (!DECISIONS_LITIGE.includes(decision)) {
    return echec('Choisis une décision : rembourser, verser ou rejeter.', 'invalide')
  }
  const commentaire = typeof demande.commentaire === 'string' ? demande.commentaire.trim() : ''
  if (!commentaire) return echec('Explique la décision : elle est communiquée aux deux personnes.', 'invalide')
  if (commentaire.length > COMMENTAIRE_DECISION_MAX) {
    return echec(`Le commentaire peut faire ${COMMENTAIRE_DECISION_MAX} caractères au maximum.`, 'invalide')
  }
  if (!estUuid(litigeId)) return LITIGE_INTROUVABLE

  const maintenant = horloge(options)
  const payload = await obtenirPayload()
  try {
    const litige = await payload.findByID({ collection: 'litiges', id: litigeId, depth: 0, disableErrors: true })
    if (!litige) return LITIGE_INTROUVABLE
    const reservation = await lireReservationBrute(payload, idDe(litige.reservation))
    if (!reservation) return INTROUVABLE

    if (litige.statut === STATUT_FINAL[decision]) {
      return { ok: true, litige, reservation, dejaAppliquee: true, montantRembourse: 0, versement: null }
    }
    if (!estOuvert(litige)) {
      return echec('Ce litige est déjà traité : sa décision ne peut plus être changée.', 'statut')
    }
    if (reservation.statut !== 'litige') {
      return echec("Cette réservation n'est plus en litige : vérifie son état avant de décider.", 'statut')
    }

    const prestataire = prestataireActif(options)
    if (!prestataire) return PAIEMENT_INDISPONIBLE

    // 1. Rembourser d'abord : si le prestataire refuse, rien n'a changé et l'administrateur réessaie.
    let montantRembourse = 0
    if (decision === 'rembourser') {
      const du = reservation.prix - totalRembourse(await mouvementsDe(payload, [reservation.id]))
      if (du > 0) {
        const etat = await rembourserEleve(payload, prestataire, {
          reservationId: reservation.id,
          montant: du,
          motif: `litige:${litige.id}`,
          referencePaiement: reservation.referencePaiement,
          rejouable: false,
        })
        if (etat === 'en_attente') {
          return echec(
            "Le remboursement n'a pas abouti chez le prestataire de paiement. Le litige reste ouvert : réessaie dans quelques minutes.",
            'remboursement_impossible',
          )
        }
        montantRembourse = du
      }
    }

    // 2. Clore le litige et mettre la réservation à jour, sous le verrou du coach.
    const cloture = await avecVerrouCoach(payload, idDe(reservation.coach), async (req) => {
      // L'une après l'autre : une transaction n'exécute qu'une requête à la fois.
      const litigeRelu = await payload.findByID({ collection: 'litiges', id: litige.id, depth: 0, disableErrors: true, req })
      const reservationRelue = await payload.findByID({
        collection: 'reservations',
        id: reservation.id,
        depth: 0,
        disableErrors: true,
        req,
      })
      if (!litigeRelu || !reservationRelue) return null
      if (litigeRelu.statut === STATUT_FINAL[decision]) {
        return { litige: litigeRelu, reservation: reservationRelue, dejaAppliquee: true }
      }
      if (!estOuvert(litigeRelu) || reservationRelue.statut !== 'litige') return null

      const litigeClos = await payload.update({
        collection: 'litiges',
        id: litige.id,
        data: { statut: STATUT_FINAL[decision], decision: commentaire },
        depth: 0,
        req,
      })
      const reservationAJour = await payload.update({
        collection: 'reservations',
        id: reservation.id,
        data:
          decision === 'rembourser'
            ? { montantRembourse: reservationRelue.prix }
            : decision === 'verser' || litigeRelu.statutReservationAvant === 'terminee'
              ? { statut: 'terminee', termineeLe: reservationRelue.termineeLe ?? maintenant.toISOString() }
              : { statut: 'confirmee' },
        depth: 0,
        req,
      })
      return { litige: litigeClos, reservation: reservationAJour, dejaAppliquee: false }
    })
    if (!cloture) {
      return echec('Ce litige vient d’être traité par ailleurs : recharge la page.', 'statut')
    }

    // 3. Verser, si la séance est maintenant validée. Idempotent : jamais deux fois.
    let versement: EtatVersement | null = null
    if (cloture.reservation.statut === 'terminee') {
      versement = await verserAuProfessionnel(payload, prestataire, cloture.reservation)
    }

    if (!cloture.dejaAppliquee) {
      await notifierSeance(payload, cloture.reservation, async ({ eleve, pro, seance, lienEleve, lienPro }) => {
        const sansAdresse = { ...seance, adresse: null }
        await envoyerNotification('decision_litige', {
          destinataire: eleve,
          role: 'eleve',
          decision,
          commentaire,
          montantRembourse: decision === 'rembourser' ? cloture.reservation.prix : null,
          seance: sansAdresse,
          lien: lienEleve,
        })
        if (pro) {
          await envoyerNotification('decision_litige', {
            destinataire: pro,
            role: 'pro',
            decision,
            commentaire,
            seance: sansAdresse,
            lien: lienPro,
          })
        }
      })
    }
    return { ok: true, ...cloture, montantRembourse, versement }
  } catch (erreur) {
    payload.logger.error(`Litige : décision non appliquée (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}

export type LitigeVu = {
  id: string
  motif: Litige['motif']
  statut: Litige['statut']
  /** Explication de l'administrateur, une fois le litige traité. */
  decision: string | null
  ouvertLe: string
  traiteLe: string | null
  ouvertParMoi: boolean
}

/**
 * Le dernier litige d'une réservation, vu par l'élève ou le professionnel à qui elle appartient.
 * `null` s'il n'y en a pas. La description écrite par l'autre personne n'est pas renvoyée.
 */
export async function litigeDeReservation(
  utilisateur: UtilisateurRef,
  reservationId: string,
): Promise<ResultatParcours<{ litige: LitigeVu | null }>> {
  const payload = await obtenirPayload()
  try {
    const reservation = await lireReservationBrute(payload, reservationId)
    if (!reservation) return INTROUVABLE
    if (idDe(reservation.eleve) !== utilisateur.id) {
      const monProfil = await coachDeLUtilisateur(payload, utilisateur.id)
      if (monProfil?.id !== idDe(reservation.coach)) return INTROUVABLE
    }
    const { docs } = await payload.find({
      collection: 'litiges',
      where: { reservation: { equals: reservation.id } },
      sort: '-createdAt',
      limit: 1,
      depth: 0,
    })
    const litige = docs[0]
    if (!litige) return { ok: true, litige: null }
    return {
      ok: true,
      litige: {
        id: litige.id,
        motif: litige.motif,
        statut: litige.statut,
        decision: estOuvert(litige) ? null : litige.decision?.trim() || null,
        ouvertLe: litige.createdAt,
        traiteLe: litige.traiteLe ?? null,
        ouvertParMoi: idDe(litige.ouvertPar) === utilisateur.id,
      },
    }
  } catch (erreur) {
    payload.logger.error(`Litige : lecture impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}
