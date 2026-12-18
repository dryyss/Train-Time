/**
 * Annulation et validation d'une séance : la règle métier vit dans `src/lib/reservations`,
 * ce fichier y ajoute l'argent (remboursement, versement), le journal et les notifications.
 */
import { obtenirPayload } from '@/lib/payload'
import { annulerReservation, confirmerSeance, ouvrirLitige, type DemandeLitige, type UtilisateurRef } from '@/lib/reservations'
import type { Litige } from '@/payload-types'

import { envoyerNotification } from '@/lib/notifications'

import {
  PAIEMENT_INDISPONIBLE,
  echec,
  idDe,
  nomErreur,
  partDuProfessionnel,
  prestataireActif,
  rembourserEleve,
  verserAuProfessionnel,
} from './commun'
import { notifierAnnulation, notifierInvitationAvis, notifierSeance } from './notifier'
import type { EtatVersement, OptionsParcours, ResultatParcours } from './types'

/**
 * Annule une réservation (élève ou professionnel), rend à l'élève ce que la règle figée sur la
 * réservation prévoit, journalise et prévient les deux personnes.
 *
 * L'annulation est acquise même si le prestataire ne peut pas rembourser tout de suite :
 * `remboursement` vaut alors `en_attente` et la tâche planifiée rejouera.
 * Si l'élève annule tard et qu'une partie du prix est gardée, la part du professionnel sur cette
 * somme est versée (ou mise en attente) de la même façon qu'après une séance.
 */
export async function annulerEtRembourser(
  utilisateur: UtilisateurRef,
  reservationId: string,
  options?: OptionsParcours,
): Promise<
  ResultatParcours<{
    /** Somme due à l'élève, en centimes (0 si rien n'avait été payé ou si rien n'est dû). */
    montantRembourse: number
    annulePar: 'eleve' | 'coach'
    remboursement: 'aucun' | 'fait' | 'en_attente'
  }>
> {
  const prestataire = prestataireActif(options)
  if (!prestataire) return PAIEMENT_INDISPONIBLE

  const annulation = await annulerReservation(utilisateur, reservationId, options)
  if (!annulation.ok) return echec(annulation.message, annulation.code)

  const { reservation, annulePar, montantARembourser } = annulation
  const payload = await obtenirPayload()
  let remboursement: 'aucun' | 'fait' | 'en_attente' = 'aucun'
  try {
    if (montantARembourser > 0) {
      const etat = await rembourserEleve(payload, prestataire, {
        reservationId: reservation.id,
        montant: montantARembourser,
        motif: 'annulation',
        referencePaiement: reservation.referencePaiement,
      })
      remboursement = etat === 'en_attente' ? 'en_attente' : 'fait'
    }
    if (partDuProfessionnel(reservation) > 0) await verserAuProfessionnel(payload, prestataire, reservation)
  } catch (erreur) {
    // L'annulation est faite : la tâche planifiée rattrapera l'argent (rapprochement avec le journal).
    payload.logger.error(`Annulation : argent non traité tout de suite (${nomErreur(erreur)})`)
    if (montantARembourser > 0 && remboursement === 'aucun') remboursement = 'en_attente'
  }
  await notifierAnnulation(payload, reservation, annulePar, montantARembourser)
  return { ok: true, montantRembourse: montantARembourser, annulePar, remboursement }
}

/**
 * L'élève confirme que la séance a eu lieu : la réservation passe à `terminee`, puis la part du
 * professionnel est versée. Si le prestataire répond que les fonds ne sont pas encore disponibles
 * (ou tombe en panne), la séance reste `terminee` et le versement est journalisé `en_attente` :
 * la tâche planifiée le rejouera.
 */
export async function confirmerSeanceEtLibererVersement(
  eleve: UtilisateurRef,
  reservationId: string,
  options?: OptionsParcours,
): Promise<ResultatParcours<{ versement: EtatVersement }>> {
  const prestataire = prestataireActif(options)
  if (!prestataire) return PAIEMENT_INDISPONIBLE

  const confirmation = await confirmerSeance(eleve, reservationId, options)
  if (!confirmation.ok) return echec(confirmation.message, confirmation.code)

  const payload = await obtenirPayload()
  let versement: EtatVersement = 'sans_objet'
  for (const reservation of confirmation.versementsALiberer) {
    try {
      const etat = await verserAuProfessionnel(payload, prestataire, reservation)
      if (reservation.id === confirmation.reservation.id) versement = etat
    } catch (erreur) {
      payload.logger.error(`Validation : versement non traité tout de suite (${nomErreur(erreur)})`)
      if (reservation.id === confirmation.reservation.id) versement = 'en_attente'
    }
  }
  await notifierInvitationAvis(payload, confirmation.reservation)
  return { ok: true, versement }
}

/** Ouvre un litige (`ouvrirLitige`) puis prévient les deux personnes. */
export async function ouvrirLitigeEtNotifier(
  utilisateur: UtilisateurRef,
  reservationId: string,
  demande: DemandeLitige,
  options?: Pick<OptionsParcours, 'maintenant'>,
): Promise<ResultatParcours<{ litige: Litige; versementDejaLibere: boolean }>> {
  const ouverture = await ouvrirLitige(utilisateur, reservationId, demande, options)
  if (!ouverture.ok) return echec(ouverture.message, ouverture.code)
  try {
    const payload = await obtenirPayload()
    const auteurEstEleve = idDe(ouverture.reservation.eleve) === utilisateur.id
    await notifierSeance(payload, ouverture.reservation, async ({ eleve, pro, seance, lienEleve, lienPro }) => {
      const sansAdresse = { ...seance, adresse: null }
      await envoyerNotification('litige_ouvert', {
        destinataire: eleve,
        role: auteurEstEleve ? 'auteur' : 'autre_partie',
        seance: sansAdresse,
        lien: lienEleve,
      })
      if (pro) {
        await envoyerNotification('litige_ouvert', {
          destinataire: pro,
          role: auteurEstEleve ? 'autre_partie' : 'auteur',
          seance: sansAdresse,
          lien: lienPro,
        })
      }
    })
  } catch {
    return { ok: true, litige: ouverture.litige, versementDejaLibere: ouverture.versementDejaLibere }
  }
  return { ok: true, litige: ouverture.litige, versementDejaLibere: ouverture.versementDejaLibere }
}

