/** Revenus du professionnel, calculés à partir de ses réservations et du journal des paiements. */
import { obtenirPayload } from '@/lib/payload'
import type { UtilisateurRef } from '@/lib/reservations'
import type { Paiement, Reservation } from '@/payload-types'

import {
  INDISPONIBLE,
  SANS_PROFIL,
  cleVersement,
  coachDeLUtilisateur,
  idDe,
  mouvementsDe,
  nomErreur,
  partDuProfessionnel,
  totalRembourse,
} from './commun'
import type { ResultatParcours } from './types'

export type EtatRevenu =
  /** Séance payée, pas encore validée. */
  | 'a_venir'
  /** Séance validée (ou annulée tard), versement pas encore parti. */
  | 'en_attente_de_versement'
  | 'verse'
  /** Litige ouvert : rien n'est versé tant qu'il n'est pas tranché. */
  | 'en_litige'
  /** L'élève a été remboursé en totalité : rien n'est dû. */
  | 'rembourse'

export type MouvementRevenu = {
  reservationId: string
  /** Début de la séance (texte ISO, UTC). */
  debut: string
  statut: Reservation['statut']
  origine: Reservation['origine']
  /** Prix payé par l'élève, en centimes. */
  prix: number
  tauxCommission: number
  /** Part de la plateforme sur ce qui a été gardé, en centimes. */
  commission: number
  /** Part du professionnel, en centimes (ce qui lui revient ou lui a été versé). */
  montantCoach: number
  /** Somme rendue à l'élève, en centimes. */
  montantRembourse: number
  etat: EtatRevenu
  verseLe: string | null
}

export type TotauxRevenus = {
  /** Séances payées, pas encore validées. */
  aVenir: number
  enAttenteDeVersement: number
  verses: number
  /** Commissions de la plateforme sur les séances validées ou gardées après une annulation tardive. */
  commissions: number
  /** Séances dont le litige n'est pas tranché. */
  enLitige: number
}

const LIMITE = 500

function mouvementDe(reservation: Reservation, journal: Paiement[]): MouvementRevenu {
  const versement = journal.find(
    (ligne) => ligne.type === 'versement' && ligne.statut === 'reussi' && ligne.evenementId === cleVersement(reservation.id),
  )
  const rembourse = Math.max(totalRembourse(journal), reservation.montantRembourse ?? 0)
  const commun = {
    reservationId: reservation.id,
    debut: reservation.debut,
    statut: reservation.statut,
    origine: reservation.origine,
    prix: reservation.prix,
    tauxCommission: reservation.tauxCommission,
    montantRembourse: rembourse,
    verseLe: versement?.createdAt ?? null,
  }

  if (reservation.statut === 'confirmee') {
    return { ...commun, commission: reservation.commission, montantCoach: reservation.montantCoach, etat: 'a_venir' }
  }
  if (reservation.statut === 'litige') {
    const tranche = rembourse >= reservation.prix
    return {
      ...commun,
      commission: tranche ? 0 : reservation.commission,
      montantCoach: tranche ? 0 : reservation.montantCoach,
      etat: tranche ? 'rembourse' : 'en_litige',
    }
  }
  const part = partDuProfessionnel(reservation)
  if (part <= 0) return { ...commun, commission: 0, montantCoach: 0, etat: 'rembourse' }
  const garde = reservation.statut === 'terminee' ? reservation.prix : reservation.prix - (reservation.montantRembourse ?? 0)
  return {
    ...commun,
    commission: garde - part,
    montantCoach: versement?.montant ?? part,
    etat: versement ? 'verse' : 'en_attente_de_versement',
  }
}

/**
 * Totaux en centimes et détail par réservation payée, de la séance la plus récente à la plus ancienne
 * (500 au plus). `verses` ne compte que les versements journalisés comme réussis.
 */
export async function revenusDuCoach(
  coachUtilisateur: UtilisateurRef,
): Promise<ResultatParcours<{ totaux: TotauxRevenus; mouvements: MouvementRevenu[] }>> {
  const payload = await obtenirPayload()
  try {
    const coach = await coachDeLUtilisateur(payload, coachUtilisateur.id)
    if (!coach) return SANS_PROFIL
    const { docs: reservations } = await payload.find({
      collection: 'reservations',
      where: { and: [{ coach: { equals: coach.id } }, { payeeLe: { exists: true } }] },
      sort: '-debut',
      limit: LIMITE,
      depth: 0,
    })
    const journal = await mouvementsDe(
      payload,
      reservations.map((reservation) => reservation.id),
    )
    const parReservation = new Map<string, Paiement[]>()
    for (const ligne of journal) {
      const id = idDe(ligne.reservation)
      parReservation.set(id, [...(parReservation.get(id) ?? []), ligne])
    }

    const totaux: TotauxRevenus = { aVenir: 0, enAttenteDeVersement: 0, verses: 0, commissions: 0, enLitige: 0 }
    const mouvements = reservations.map((reservation) => {
      const mouvement = mouvementDe(reservation, parReservation.get(reservation.id) ?? [])
      if (mouvement.etat === 'a_venir') totaux.aVenir += mouvement.montantCoach
      if (mouvement.etat === 'en_litige') totaux.enLitige += mouvement.montantCoach
      if (mouvement.etat === 'en_attente_de_versement') totaux.enAttenteDeVersement += mouvement.montantCoach
      if (mouvement.etat === 'verse') totaux.verses += mouvement.montantCoach
      if (mouvement.etat === 'verse' || mouvement.etat === 'en_attente_de_versement') {
        totaux.commissions += mouvement.commission
      }
      return mouvement
    })
    return { ok: true, totaux, mouvements }
  } catch (erreur) {
    payload.logger.error(`Revenus : lecture impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}
