import { urlDuSite } from '@/lib/env'
import { etatComptePaiement, ouvrirComptePaiement } from '@/lib/parcours/compte'
import { codeInvitation } from '@/lib/parcours/invitation'
import { revenusDuCoach, type EtatRevenu, type MouvementRevenu } from '@/lib/parcours/revenus'
import { annulerEtRembourser } from '@/lib/parcours/seance'
import { reservationsDuCoach } from '@/lib/reservations'
import type { Coach, Utilisateur } from '@/payload-types'

/**
 * Seul endroit de l'espace professionnel qui parle au parcours de paiement (`@/lib/parcours`).
 * Les écrans n'importent que ce fichier : si une signature du backend change, c'est ici que ça se règle.
 * Aucune règle d'argent n'est écrite ici : annulation, remboursement, compte et revenus viennent du backend.
 */

export type Echec = { ok: false; message: string }

// ---------------------------------------------------------------------------------------------
// Annulation par le professionnel
// ---------------------------------------------------------------------------------------------

/**
 * Le professionnel annule une de ses séances : le client est remboursé en totalité.
 * `remboursement` vaut `en_attente` si le prestataire n'a pas pu rendre l'argent tout de suite
 * (le backend le rejoue) : la séance est quand même annulée.
 */
export async function annulerSeanceEtRembourser(
  utilisateur: Utilisateur,
  reservationId: string,
): Promise<{ ok: true; montantRembourse: number; remboursement: 'aucun' | 'fait' | 'en_attente' } | Echec> {
  const resultat = await annulerEtRembourser(utilisateur, reservationId)
  if (!resultat.ok) return { ok: false, message: resultat.message }
  return { ok: true, montantRembourse: resultat.montantRembourse, remboursement: resultat.remboursement }
}

// ---------------------------------------------------------------------------------------------
// Compte de paiement
// ---------------------------------------------------------------------------------------------

/** Où en est le compte de paiement du professionnel chez le prestataire. */
export async function lireCompteDePaiement(utilisateur: Utilisateur) {
  return etatComptePaiement(utilisateur)
}

/** Crée le compte de paiement s'il manque, puis renvoie l'adresse du formulaire du prestataire. */
export async function ouvrirCompteDePaiement(utilisateur: Utilisateur) {
  return ouvrirComptePaiement(utilisateur)
}

// ---------------------------------------------------------------------------------------------
// Revenus
// ---------------------------------------------------------------------------------------------

export type { EtatRevenu }

/** Une ligne de revenus, avec le prénom du client et le sport pour la reconnaître à l'écran. */
export type LigneRevenu = MouvementRevenu & { client: string | null; sport: string | null }

/**
 * Totaux et mouvements du backend (`revenusDuCoach`). Le prénom du client et le sport sont ajoutés
 * à partir des réservations du professionnel : aucun montant n'est recalculé ici.
 */
export async function lireRevenus(utilisateur: Utilisateur) {
  const [revenus, lues] = await Promise.all([revenusDuCoach(utilisateur), reservationsDuCoach(utilisateur)])
  if (!revenus.ok) return revenus

  const reservations = new Map((lues.ok ? lues.reservations : []).map((reservation) => [reservation.id, reservation]))
  const mouvements: LigneRevenu[] = revenus.mouvements.map((mouvement) => {
    const reservation = reservations.get(mouvement.reservationId)
    return { ...mouvement, client: reservation?.eleve.prenom ?? null, sport: reservation?.sport?.nom ?? null }
  })
  return { ok: true as const, totaux: revenus.totaux, mouvements }
}

// ---------------------------------------------------------------------------------------------
// Lien de réservation personnel
// ---------------------------------------------------------------------------------------------

/**
 * Adresse à envoyer aux clients : `/reserver/[slug]?code=...`. Le code est le jeton d'invitation du
 * professionnel : le serveur le reconnaît à la réservation, rien n'est lu dans un formulaire.
 * `null` si la fiche n'a pas encore d'adresse ou si le code ne peut pas être calculé.
 */
export function lienPersonnel(coach: Pick<Coach, 'id' | 'slug'>): string | null {
  const slug = coach.slug?.trim()
  if (!slug) return null
  try {
    return `${urlDuSite()}/reserver/${slug}?code=${encodeURIComponent(codeInvitation(coach.id))}`
  } catch {
    return null
  }
}
