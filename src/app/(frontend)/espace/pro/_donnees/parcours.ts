import { lireMonProfilCoach } from '@/lib/coachs'
import { urlDuSite } from '@/lib/env'
import { prestatairePaiement } from '@/lib/paiement'
import { obtenirPayload } from '@/lib/payload'
import { annulerReservation, reservationsDuCoach, type UtilisateurRef } from '@/lib/reservations'
import type { Coach, Utilisateur } from '@/payload-types'

import { CHEMIN_PRO } from './acces'

const INDISPONIBLE = "L'opération n'a pas abouti pour le moment. Réessaie dans quelques minutes."

type Echec = { ok: false; message: string }

function echec(message: string): Echec {
  return { ok: false, message }
}

/** Totaux du tableau de bord, en centimes : séances payées pas encore faites, et séances terminées. */
export async function lireRevenus(
  utilisateur: UtilisateurRef,
): Promise<{ ok: true; totaux: { aVenir: number; verses: number } } | Echec> {
  const lues = await reservationsDuCoach(utilisateur)
  if (!lues.ok) return echec(lues.message)
  const totaux = { aVenir: 0, verses: 0 }
  for (const reservation of lues.reservations) {
    if (reservation.statut === 'confirmee') totaux.aVenir += reservation.montantCoach
    if (reservation.statut === 'terminee') totaux.verses += reservation.montantCoach
  }
  return { ok: true, totaux }
}

/** Où en est le compte de paiement du professionnel. */
export async function lireCompteDePaiement(
  utilisateur: Utilisateur,
): Promise<{ ok: true; etat: 'absent' | 'incomplet' | 'actif' } | Echec> {
  const coach = await lireMonProfilCoach(utilisateur)
  if (!coach) return echec("Tu n'as pas encore de profil professionnel.")
  if (!coach.stripeCompteId) return { ok: true, etat: 'absent' }
  try {
    const etat = await prestatairePaiement().etatCompte(coach.stripeCompteId)
    return { ok: true, etat: etat.paiementsActifs && etat.versementsActifs ? 'actif' : 'incomplet' }
  } catch {
    return echec(INDISPONIBLE)
  }
}

/** Adresse à envoyer aux clients. `null` si le profil n'a pas encore d'adresse. */
export function lienPersonnel(coach: Pick<Coach, 'slug'>): string | null {
  const slug = coach.slug?.trim()
  if (!slug) return null
  return `${urlDuSite()}/coachs/${slug}`
}

/**
 * Annule la séance puis rend à l'élève le montant calculé par la réservation.
 * Si l'annulation passe et que le remboursement échoue, le message le dit : la séance reste annulée.
 */
export async function annulerSeanceEtRembourser(
  utilisateur: UtilisateurRef,
  reservationId: string,
): Promise<{ ok: true } | Echec> {
  const annulation = await annulerReservation(utilisateur, reservationId)
  if (!annulation.ok) return echec(annulation.message)
  if (annulation.montantARembourser <= 0) return { ok: true }

  const reference = annulation.reservation.referencePaiement
  if (!reference) {
    return echec("La séance est annulée, mais aucun paiement n'est rattaché : le remboursement n'a pas pu partir.")
  }
  try {
    await prestatairePaiement().rembourser({
      referencePaiement: reference,
      montant: annulation.montantARembourser,
      reservationId: annulation.reservation.id,
    })
  } catch {
    return echec("La séance est annulée, mais le remboursement n'a pas abouti. Réessaie dans quelques minutes.")
  }
  return { ok: true }
}

/** Crée le compte de paiement s'il manque, puis renvoie le lien du formulaire du prestataire. */
export async function ouvrirCompteDePaiement(utilisateur: Utilisateur): Promise<{ ok: true; url: string } | Echec> {
  const coach = await lireMonProfilCoach(utilisateur)
  if (!coach) return echec("Tu n'as pas encore de profil professionnel.")
  try {
    const prestataire = prestatairePaiement()
    let compteId = coach.stripeCompteId
    if (!compteId) {
      const ouvert = await prestataire.ouvrirCompteCoach({ coachId: coach.id, email: utilisateur.email })
      compteId = ouvert.compteId
      const payload = await obtenirPayload()
      await payload.update({
        collection: 'coachs',
        id: coach.id,
        data: { stripeCompteId: compteId },
      })
    }
    const retour = `${urlDuSite()}${CHEMIN_PRO}`
    const lien = await prestataire.lienInscriptionCompte({
      compteId,
      urlRetour: retour,
      urlReprise: retour,
    })
    return { ok: true, url: lien.url }
  } catch {
    return echec(INDISPONIBLE)
  }
}
