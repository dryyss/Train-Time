/** Reçu de paiement d'une réservation. Ce n'est pas une facture (décision P06). */
import { LIBELLES_METIER } from '@/lib/coachs/regles'
import { obtenirPayload } from '@/lib/payload'
import type { UtilisateurRef } from '@/lib/reservations'
import type { Reservation } from '@/payload-types'

import {
  INDISPONIBLE,
  INTROUVABLE,
  coachDeLUtilisateur,
  echec,
  idDe,
  lireCoach,
  lireReservationBrute,
  lireUtilisateur,
  mouvementsDe,
  nomErreur,
  totalRembourse,
} from './commun'
import type { ResultatParcours } from './types'

export const MENTION_RECU = 'Reçu de paiement, ne vaut pas facture'

export type Recu = {
  /** Dérivé de la réservation : toujours le même pour une réservation donnée. */
  numero: string
  /** Date du paiement (texte ISO, UTC). */
  date: string
  eleve: { prenom: string | null; nom: string | null }
  professionnel: { nom: string; metier: string }
  prestation: {
    libelle: string
    debut: string
    fin: string
    lieu: Reservation['lieu']
  }
  /** En centimes. */
  montantPaye: number
  /** En centimes, `null` si rien n'a été rendu. */
  montantRembourse: number | null
  mention: typeof MENTION_RECU
}

/** `TT-2027-1A2B3C4D` : l'année du paiement et le début de l'identifiant de la réservation. */
export function numeroDeRecu(reservation: Pick<Reservation, 'id' | 'payeeLe' | 'createdAt'>): string {
  const annee = new Date(reservation.payeeLe ?? reservation.createdAt).getUTCFullYear()
  return `TT-${annee}-${reservation.id.replace(/-/g, '').slice(0, 8).toUpperCase()}`
}

/**
 * Données du reçu d'une réservation payée, pour l'élève qui l'a payée ou le professionnel qui l'a reçue.
 * Le montant remboursé vient du journal des paiements.
 */
export async function recuDeReservation(
  utilisateur: UtilisateurRef,
  reservationId: string,
): Promise<ResultatParcours<{ recu: Recu }>> {
  const payload = await obtenirPayload()
  try {
    const reservation = await lireReservationBrute(payload, reservationId)
    if (!reservation) return INTROUVABLE
    const coach = await lireCoach(payload, idDe(reservation.coach))
    if (!coach) return INTROUVABLE
    if (idDe(reservation.eleve) !== utilisateur.id) {
      const monProfil = await coachDeLUtilisateur(payload, utilisateur.id)
      if (monProfil?.id !== coach.id) return INTROUVABLE
    }
    if (!reservation.payeeLe) {
      return echec("Cette réservation n'a pas été payée : il n'y a pas de reçu.", 'statut')
    }

    const eleve = await lireUtilisateur(payload, idDe(reservation.eleve))
    const sport = reservation.sport
      ? await payload.findByID({
          collection: 'sports',
          id: idDe(reservation.sport),
          depth: 0,
          disableErrors: true,
          select: { nom: true },
        })
      : null
    const rembourse = totalRembourse(await mouvementsDe(payload, [reservation.id]))
    const metier = LIBELLES_METIER[coach.metier ?? 'coach_sportif']

    return {
      ok: true,
      recu: {
        numero: numeroDeRecu(reservation),
        date: reservation.payeeLe,
        eleve: { prenom: eleve?.prenom?.trim() || null, nom: eleve?.nom?.trim() || null },
        professionnel: { nom: coach.nomAffiche, metier },
        prestation: {
          libelle: sport?.nom ? `Séance de ${sport.nom}` : 'Séance',
          debut: reservation.debut,
          fin: reservation.fin,
          lieu: reservation.lieu,
        },
        montantPaye: reservation.prix,
        montantRembourse: rembourse > 0 ? rembourse : null,
        mention: MENTION_RECU,
      },
    }
  } catch (erreur) {
    payload.logger.error(`Reçu : lecture impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}
