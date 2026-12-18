'use server'

import { redirect } from 'next/navigation'

import { DESCRIPTION_LITIGE_MAX, DESCRIPTION_LITIGE_MIN, MOTIFS_LITIGE, type MotifLitige } from '@/collections/Litiges'
import { valeursDuFormulaire, type EtatFormulaire } from '@/components/espace/etat'
import type { EtatAction } from '@/components/reservation/FormulaireAction'
import { lienConnexion, utilisateurCourant } from '@/lib/auth'
import { COMMENTAIRE_AVIS_MAX, NOTE_MAX, NOTE_MIN, laisserAvis } from '@/lib/avis'
import { calculerRemboursement } from '@/lib/paiement/annulation'
import {
  annulerEtRembourser,
  confirmerSeanceEtLibererVersement,
  demarrerPaiement,
  ouvrirLitigeEtNotifier,
} from '@/lib/parcours'
import { lireReservation } from '@/lib/reservations'
import type { Utilisateur } from '@/payload-types'

/**
 * Actions de l'élève sur ses réservations. L'identifiant de la réservation vient du formulaire, mais chaque
 * fonction appelée vérifie côté serveur que la réservation appartient bien à la personne connectée.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const INDISPONIBLE = "L'opération n'a pas abouti pour le moment. Réessaie dans quelques minutes."
const LISTE = '/espace/reservations'

const motifs = new Set<string>(MOTIFS_LITIGE.map((motif) => motif.value))
const page = (reservationId: string): string => `${LISTE}/${reservationId}`

function erreur(message: string, valeurs: Record<string, string[]>, erreurs: Record<string, string> = {}): EtatFormulaire {
  return { statut: 'erreur', message, erreurs, valeurs }
}

/** Personne connectée et identifiant bien formé, sinon retour à la connexion ou à la liste. */
async function contexte(formulaire: FormData): Promise<{ utilisateur: Utilisateur; reservationId: string }> {
  const valeur = formulaire.get('reservationId')
  const reservationId = typeof valeur === 'string' && UUID.test(valeur) ? valeur : null
  if (!reservationId) redirect(LISTE)
  const utilisateur = await utilisateurCourant()
  if (!utilisateur) redirect(lienConnexion(page(reservationId)))
  return { utilisateur, reservationId }
}

/** Bouton « Payer » d'une réservation en attente : ouvre le paiement et y envoie l'élève. */
export async function payerMaReservation(_precedent: EtatAction, formulaire: FormData): Promise<EtatAction> {
  const { utilisateur, reservationId } = await contexte(formulaire)
  let adresse: string
  try {
    const paiement = await demarrerPaiement(utilisateur, reservationId)
    if (!paiement.ok) return { message: paiement.message }
    adresse = paiement.url
  } catch {
    return { message: INDISPONIBLE }
  }
  redirect(adresse)
}

/**
 * Annulation confirmée par l'élève. Le montant annoncé sur l'écran de confirmation est recalculé ici :
 * s'il a baissé entre-temps (un seuil de la règle vient d'être franchi), rien n'est annulé et l'écran
 * de confirmation est affiché à nouveau avec le montant à jour.
 */
export async function annulerMaSeance(_precedent: EtatAction, formulaire: FormData): Promise<EtatAction> {
  const { utilisateur, reservationId } = await contexte(formulaire)
  const annonce = Number(formulaire.get('montantAnnonce'))
  let montantChange = false
  try {
    const lue = await lireReservation(utilisateur, reservationId)
    if (!lue.ok) return { message: lue.message }
    if (lue.role !== 'eleve') return { message: 'Cette réservation est introuvable.' }
    const { reservation } = lue
    if (reservation.statut === 'confirmee') {
      const regle = reservation.regleAnnulation
      const prevu = calculerRemboursement({
        prix: reservation.prix,
        debut: reservation.debut,
        maintenant: new Date(),
        politique: reservation.politiqueAnnulation,
        regles: { souple: regle, moderee: regle, stricte: regle },
        annulePar: 'eleve',
      }).montantRembourse
      montantChange = !Number.isFinite(annonce) || prevu < annonce
    }
    if (!montantChange) {
      const resultat = await annulerEtRembourser(utilisateur, reservationId)
      if (!resultat.ok) return { message: resultat.message }
    }
  } catch {
    return { message: INDISPONIBLE }
  }
  redirect(montantChange ? `${page(reservationId)}?action=annuler&montant=change` : `${page(reservationId)}?annulation=ok`)
}

/** L'élève confirme que la séance a eu lieu : elle est validée et la part du professionnel est versée. */
export async function confirmerMaSeance(_precedent: EtatAction, formulaire: FormData): Promise<EtatAction> {
  const { utilisateur, reservationId } = await contexte(formulaire)
  try {
    const resultat = await confirmerSeanceEtLibererVersement(utilisateur, reservationId)
    if (!resultat.ok) return { message: resultat.message }
  } catch {
    return { message: INDISPONIBLE }
  }
  redirect(`${page(reservationId)}?seance=validee`)
}

/** L'élève publie son avis sur une séance terminée. Les règles (séance terminée, un seul avis) sont vérifiées par `laisserAvis`. */
export async function laisserMonAvis(_precedent: EtatFormulaire, formulaire: FormData): Promise<EtatFormulaire> {
  const valeurs = valeursDuFormulaire(formulaire)
  const { utilisateur, reservationId } = await contexte(formulaire)

  const note = Number(valeurs.note?.[0])
  if (!Number.isInteger(note) || note < NOTE_MIN || note > NOTE_MAX) {
    return erreur('Il manque ta note.', valeurs, { note: `Choisis une note de ${NOTE_MIN} à ${NOTE_MAX}.` })
  }
  const commentaire = valeurs.commentaire?.[0]?.trim() ?? ''
  if (commentaire.length > COMMENTAIRE_AVIS_MAX) {
    return erreur('Ton commentaire est trop long.', valeurs, {
      commentaire: `Raccourcis ton commentaire : ${COMMENTAIRE_AVIS_MAX} caractères au maximum.`,
    })
  }

  try {
    const resultat = await laisserAvis(utilisateur, { reservationId, note, commentaire: commentaire || null })
    if (!resultat.ok) return erreur(resultat.message, valeurs)
  } catch {
    return erreur(INDISPONIBLE, valeurs)
  }
  redirect(`${page(reservationId)}?avis=ok`)
}

/** L'élève signale un problème sur une séance payée : un litige est ouvert. */
export async function signalerUnProbleme(_precedent: EtatFormulaire, formulaire: FormData): Promise<EtatFormulaire> {
  const valeurs = valeursDuFormulaire(formulaire)
  const { utilisateur, reservationId } = await contexte(formulaire)

  const motif = valeurs.motif?.[0] ?? ''
  const description = valeurs.description?.[0]?.trim() ?? ''
  const erreursChamps: Record<string, string> = {}
  if (!motifs.has(motif)) erreursChamps.motif = 'Choisis le motif dans la liste.'
  if (description.length < DESCRIPTION_LITIGE_MIN) {
    erreursChamps.description = 'Décris ce qui s’est passé en quelques phrases.'
  } else if (description.length > DESCRIPTION_LITIGE_MAX) {
    erreursChamps.description = `Raccourcis ta description : ${DESCRIPTION_LITIGE_MAX} caractères au maximum.`
  }
  if (Object.keys(erreursChamps).length > 0) {
    return erreur('Quelques champs sont à revoir. Corrige-les, puis envoie à nouveau.', valeurs, erreursChamps)
  }

  try {
    const resultat = await ouvrirLitigeEtNotifier(utilisateur, reservationId, { motif: motif as MotifLitige, description })
    if (!resultat.ok) return erreur(resultat.message, valeurs)
  } catch {
    return erreur(INDISPONIBLE, valeurs)
  }
  redirect(`${page(reservationId)}?litige=ok`)
}
