/** Compte de paiement du professionnel chez le prestataire (Stripe, ou la simulation en local). */
import type { NomPrestataire } from '@/lib/paiement'
import { obtenirPayload } from '@/lib/payload'
import type { UtilisateurRef } from '@/lib/reservations'

import { CHEMINS_PARCOURS, absolue } from './chemins'
import {
  INDISPONIBLE,
  PAIEMENT_INDISPONIBLE,
  SANS_PROFIL,
  SUSPENDU,
  coachDeLUtilisateur,
  compteUtilisable,
  echec,
  lireUtilisateur,
  nomErreur,
  prestataireActif,
} from './commun'
import type { OptionsParcours, ResultatParcours } from './types'

export type EtatComptePaiement = 'absent' | 'a_completer' | 'actif'

/**
 * Crée le compte de paiement du professionnel s'il n'existe pas, enregistre son identifiant, et renvoie
 * le lien du formulaire d'inscription du prestataire (à usage unique : à redemander à chaque visite).
 * Le professionnel revient ensuite sur `/espace/pro/paiements`.
 */
export async function ouvrirComptePaiement(
  coachUtilisateur: UtilisateurRef,
  options?: Pick<OptionsParcours, 'prestataire'>,
): Promise<ResultatParcours<{ url: string }>> {
  if (coachUtilisateur.suspendu) return SUSPENDU
  const payload = await obtenirPayload()
  try {
    const coach = await coachDeLUtilisateur(payload, coachUtilisateur.id)
    if (!coach) return SANS_PROFIL
    if (coach.statut === 'suspendu') {
      return echec('Ta fiche est suspendue : le compte de paiement ne peut pas être ouvert. Écris-nous.', 'compte_suspendu')
    }
    const prestataire = prestataireActif(options)
    if (!prestataire) return PAIEMENT_INDISPONIBLE

    let compteId = compteUtilisable(coach, prestataire)
    if (!compteId) {
      const compte = await lireUtilisateur(payload, coachUtilisateur.id)
      if (!compte) return SANS_PROFIL
      ;({ compteId } = await prestataire.ouvrirCompteCoach({ coachId: coach.id, email: compte.email }))
      await payload.update({
        collection: 'coachs',
        id: coach.id,
        data: { stripeCompteId: compteId, paiementsActifs: false },
        depth: 0,
      })
    }

    const retour = absolue(CHEMINS_PARCOURS.paiementsPro)
    const { url } = await prestataire.lienInscriptionCompte({
      compteId,
      urlRetour: retour,
      // Lien expiré : la page redemande un lien.
      urlReprise: `${retour}?reprise=1`,
    })
    return { ok: true, url }
  } catch (erreur) {
    payload.logger.error(`Compte de paiement : ouverture impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}

/**
 * Où en est le compte de paiement du professionnel. Interroge le prestataire et met à jour
 * `paiementsActifs` sur la fiche : c'est ce champ qui autorise le paiement d'une réservation.
 */
export async function etatComptePaiement(
  coachUtilisateur: UtilisateurRef,
  options?: Pick<OptionsParcours, 'prestataire'>,
): Promise<
  ResultatParcours<{
    etat: EtatComptePaiement
    prestataire: NomPrestataire
    /** L'argent peut être versé sur le compte bancaire du professionnel. */
    versementsActifs: boolean
    /** Le prestataire attend encore des informations ou des justificatifs. */
    informationsManquantes: boolean
  }>
> {
  const payload = await obtenirPayload()
  try {
    const coach = await coachDeLUtilisateur(payload, coachUtilisateur.id)
    if (!coach) return SANS_PROFIL
    const prestataire = prestataireActif(options)
    if (!prestataire) return PAIEMENT_INDISPONIBLE

    const compteId = compteUtilisable(coach, prestataire)
    if (!compteId) {
      if (coach.paiementsActifs) {
        await payload.update({ collection: 'coachs', id: coach.id, data: { paiementsActifs: false }, depth: 0 })
      }
      return { ok: true, etat: 'absent', prestataire: prestataire.nom, versementsActifs: false, informationsManquantes: true }
    }

    const etat = await prestataire.etatCompte(compteId)
    if (Boolean(coach.paiementsActifs) !== etat.paiementsActifs) {
      await payload.update({
        collection: 'coachs',
        id: coach.id,
        data: { paiementsActifs: etat.paiementsActifs },
        depth: 0,
      })
    }
    return {
      ok: true,
      etat: etat.paiementsActifs ? 'actif' : 'a_completer',
      prestataire: prestataire.nom,
      versementsActifs: etat.versementsActifs,
      informationsManquantes: etat.informationsManquantes,
    }
  } catch (erreur) {
    payload.logger.error(`Compte de paiement : lecture impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}
