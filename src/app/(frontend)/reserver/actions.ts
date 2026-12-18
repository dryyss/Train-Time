'use server'

import { redirect } from 'next/navigation'

import { valeursDuFormulaire } from '@/components/espace/etat'
import { grouperParJour } from '@/components/reservation/creneaux'
import type { EtatReservation } from '@/components/reservation/etat'
import { lienConnexion, utilisateurCourant } from '@/lib/auth'
import { compteAConfirmer, CHEMIN_BIENVENUE } from '@/lib/comptes'
import { demarrerPaiement, origineDepuisCode } from '@/lib/parcours'
import { lireCoachPublic } from '@/lib/recherche'
import { creneauxDisponibles, reserver, type LieuSeance } from '@/lib/reservations'

const LIEUX: readonly LieuSeance[] = ['domicile', 'exterieur', 'salle_client', 'cabinet', 'visio']
const LIEUX_AVEC_ADRESSE: readonly LieuSeance[] = ['domicile', 'exterieur', 'salle_client']
const A_REVOIR = 'Quelques champs sont à revoir. Corrige-les, puis valide à nouveau.'
const INDISPONIBLE = "La réservation n'a pas abouti pour le moment. Réessaie dans quelques minutes."

const texte = (formulaire: FormData, nom: string): string => {
  const valeur = formulaire.get(nom)
  return typeof valeur === 'string' ? valeur.trim() : ''
}

/**
 * Réserve le créneau, ouvre le paiement, puis envoie l'élève sur la page de paiement.
 * L'origine de la réservation n'est jamais lue dans le formulaire : elle est calculée ici à partir du code
 * du lien personnel du coach.
 */
export async function reserverEtPayer(_precedent: EtatReservation, formulaire: FormData): Promise<EtatReservation> {
  const slug = texte(formulaire, 'slug')
  const code = texte(formulaire, 'code')
  const retour = `/reserver/${encodeURIComponent(slug)}${code ? `?code=${encodeURIComponent(code)}` : ''}`

  const utilisateur = await utilisateurCourant()
  if (!utilisateur) redirect(lienConnexion(retour))
  if (compteAConfirmer(utilisateur)) redirect(CHEMIN_BIENVENUE)

  const valeurs = valeursDuFormulaire(formulaire)
  const erreur = (message: string, erreurs: Record<string, string> = {}): EtatReservation => ({
    statut: 'erreur',
    message,
    erreurs,
    valeurs,
  })

  let reservationId: string
  try {
    const coach = await lireCoachPublic(slug)
    if (!coach) return erreur("Ce professionnel n'est plus disponible à la réservation. Reviens à la recherche pour en choisir un autre.")
    const sportif = coach.metier === 'coach_sportif'

    const sportId = texte(formulaire, 'sportId')
    const debut = texte(formulaire, 'debut')
    const lieu = LIEUX.find((connu) => connu === texte(formulaire, 'lieu'))
    const adresse = texte(formulaire, 'adresse')
    const message = texte(formulaire, 'message')

    const erreurs: Record<string, string> = {}
    if (sportif && !sportId) erreurs.sportId = 'Choisis le sport de la séance.'
    if (!debut) erreurs.debut = 'Choisis un jour, puis une heure de début.'
    if (!lieu) erreurs.lieu = 'Choisis le lieu de la séance.'
    else if (LIEUX_AVEC_ADRESSE.includes(lieu) && !adresse) {
      erreurs.adresse =
        lieu === 'domicile'
          ? "Indique l'adresse où le coach doit venir."
          : lieu === 'exterieur'
            ? 'Indique le lieu de rendez-vous.'
            : 'Indique le nom et l’adresse de ta salle.'
    }
    if (Object.keys(erreurs).length > 0 || !lieu) return erreur(A_REVOIR, erreurs)

    const resultat = await reserver(utilisateur, {
      coachId: coach.id,
      sportId: sportif ? sportId : null,
      debut,
      lieu,
      adresse: LIEUX_AVEC_ADRESSE.includes(lieu) ? adresse : null,
      message: message || null,
      origine: code ? await origineDepuisCode(coach.id, code) : 'plateforme',
    })

    if (!resultat.ok) {
      switch (resultat.code) {
        case 'creneau_indisponible': {
          // Quelqu'un a pris le créneau entre-temps : la liste est relue, les autres choix sont gardés.
          const creneaux = await creneauxDisponibles(coach.id)
          return {
            ...erreur(A_REVOIR, { debut: "Ce créneau vient d'être pris. Choisis-en un autre dans la liste mise à jour." }),
            valeurs: { ...valeurs, debut: [] },
            ...(creneaux.ok ? { jours: grouperParJour(creneaux.creneaux) } : {}),
          }
        }
        case 'sport_non_propose':
          return erreur(A_REVOIR, { sportId: resultat.message })
        case 'lieu_non_propose':
          return erreur(A_REVOIR, { lieu: resultat.message })
        case 'adresse_obligatoire':
          return erreur(A_REVOIR, { adresse: resultat.message })
        case 'invalide':
          return erreur(resultat.message)
        default:
          return erreur(resultat.message)
      }
    }
    reservationId = resultat.reservation.id
  } catch {
    return erreur(INDISPONIBLE)
  }

  // La réservation existe et garde le créneau. Si le paiement ne s'ouvre pas, l'élève le reprend depuis sa réservation.
  let adressePaiement = `/espace/reservations/${reservationId}?paiement=a-reprendre`
  try {
    const paiement = await demarrerPaiement(utilisateur, reservationId)
    if (paiement.ok) adressePaiement = paiement.url
  } catch {
    // Même repli : la page de la réservation propose de payer.
  }
  redirect(adressePaiement)
}
