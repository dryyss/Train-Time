/**
 * Notifications du parcours. Aucune de ces fonctions ne lève : une notification qui échoue
 * (lecture impossible, envoi refusé) ne fait jamais échouer l'opération qui l'a déclenchée.
 *
 * L'adresse d'une séance n'est transmise aux modèles que si la réservation est payée.
 * Le message de l'élève et le métier du professionnel ne sont jamais transmis.
 */
import type { Payload } from 'payload'

import { envoyerNotification, type Destinataire, type SeanceNotifiee } from '@/lib/notifications'
import type { Reservation } from '@/payload-types'

import { CHEMINS_PARCOURS, absolue } from './chemins'
import { estPayee, idDe, lireCoach, lireUtilisateur, nomErreur } from './commun'

export type ContexteSeance = {
  eleve: Destinataire
  /** `null` si le compte du professionnel est introuvable. */
  pro: Destinataire | null
  seance: SeanceNotifiee
  lienEleve: string
  lienPro: string
}

export async function contexteSeance(payload: Payload, reservation: Reservation): Promise<ContexteSeance | null> {
  const [eleve, coach] = await Promise.all([
    lireUtilisateur(payload, idDe(reservation.eleve)),
    lireCoach(payload, idDe(reservation.coach)),
  ])
  if (!eleve || !coach) return null
  const comptePro = await lireUtilisateur(payload, idDe(coach.utilisateur))
  const sport = reservation.sport
    ? await payload.findByID({
        collection: 'sports',
        id: idDe(reservation.sport),
        depth: 0,
        disableErrors: true,
        select: { nom: true },
      })
    : null
  const payee = estPayee(reservation)
  return {
    eleve: { email: eleve.email, prenom: eleve.prenom },
    pro: comptePro ? { email: comptePro.email, prenom: comptePro.prenom } : null,
    seance: {
      professionnel: coach.nomAffiche,
      prenomEleve: eleve.prenom,
      sport: sport?.nom ?? null,
      debut: reservation.debut,
      fin: reservation.fin,
      lieu: reservation.lieu,
      adresse: payee ? reservation.adresse : null,
      payee,
    },
    lienEleve: absolue(CHEMINS_PARCOURS.reservationEleve(reservation.id)),
    lienPro: absolue(CHEMINS_PARCOURS.seancePro(reservation.id)),
  }
}

/** Exécute `envoi` avec le contexte de la séance, sans jamais lever. */
export async function notifierSeance(
  payload: Payload,
  reservation: Reservation,
  envoi: (contexte: ContexteSeance) => Promise<unknown>,
): Promise<void> {
  try {
    const contexte = await contexteSeance(payload, reservation)
    if (contexte) await envoi(contexte)
  } catch (erreur) {
    try {
      payload.logger.error(`Notification : préparation impossible (${nomErreur(erreur)})`)
    } catch {
      // Rien à faire de plus.
    }
  }
}

export function notifierConfirmation(payload: Payload, reservation: Reservation): Promise<void> {
  return notifierSeance(payload, reservation, async ({ eleve, pro, seance, lienEleve, lienPro }) => {
    await envoyerNotification('reservation_confirmee_eleve', {
      destinataire: eleve,
      seance,
      montant: reservation.prix,
      lien: lienEleve,
    })
    if (pro) {
      await envoyerNotification('reservation_confirmee_pro', {
        destinataire: pro,
        seance,
        montantPro: reservation.montantCoach,
        lien: lienPro,
      })
    }
  })
}

export function notifierPaiementNonAbouti(
  payload: Payload,
  reservation: Reservation,
  montantRembourse: number | null,
): Promise<void> {
  return notifierSeance(payload, reservation, ({ eleve, seance, lienEleve }) =>
    envoyerNotification('paiement_non_abouti', {
      destinataire: eleve,
      // Jamais d'adresse dans ce message, même si la réservation a été payée par ailleurs.
      seance: { ...seance, adresse: null },
      montantRembourse,
      lien: lienEleve,
    }),
  )
}

export function notifierAnnulation(
  payload: Payload,
  reservation: Reservation,
  annulePar: 'eleve' | 'coach',
  montantRembourse: number,
): Promise<void> {
  const etaitPayee = Boolean(reservation.payeeLe)
  return notifierSeance(payload, reservation, async ({ eleve, pro, seance, lienEleve, lienPro }) => {
    const sansAdresse = { ...seance, adresse: null }
    await envoyerNotification('reservation_annulee', {
      destinataire: eleve,
      role: 'eleve',
      annulePar,
      seance: sansAdresse,
      montantRembourse,
      etaitPayee,
      lien: lienEleve,
    })
    // Le professionnel n'a jamais entendu parler d'une réservation restée impayée, sauf s'il l'annule lui-même.
    if (pro && (etaitPayee || annulePar === 'coach')) {
      await envoyerNotification('reservation_annulee', {
        destinataire: pro,
        role: 'pro',
        annulePar,
        seance: sansAdresse,
        montantRembourse,
        etaitPayee,
        lien: lienPro,
      })
    }
  })
}

export function notifierInvitationAvis(payload: Payload, reservation: Reservation): Promise<void> {
  return notifierSeance(payload, reservation, ({ eleve, seance, lienEleve }) =>
    envoyerNotification('invitation_avis', { destinataire: eleve, seance: { ...seance, adresse: null }, lien: lienEleve }),
  )
}
