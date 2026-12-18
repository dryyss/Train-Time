'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import type { EtatActionPro } from '@/components/pro/etat'
import { repondreAvis } from '@/lib/avis'
import { lireReservation } from '@/lib/reservations'

import { CHEMIN_PRO, proPourAction } from './_donnees/acces'
import { annulerSeanceEtRembourser, ouvrirCompteDePaiement } from './_donnees/parcours'

/**
 * Actions de l'espace professionnel. Chacune relit la session et le profil : rien ne vient du formulaire
 * à part l'identifiant de la séance ou de l'avis, et le backend vérifie qu'il appartient au professionnel.
 * Aucune ne lève : toute panne devient un message qui dit quoi faire.
 */

const SESSION = "Ta session n'est plus active, ou ton dossier n'est plus vérifié. Recharge la page, puis réessaie."
const INDISPONIBLE = "L'opération n'a pas abouti pour le moment. Réessaie dans quelques minutes."

const erreur = (message: string, complement: Partial<EtatActionPro> = {}): EtatActionPro => ({
  statut: 'erreur',
  message,
  erreurs: {},
  ...complement,
})

function texte(formulaire: FormData, nom: string): string {
  const valeur = formulaire.get(nom)
  return typeof valeur === 'string' ? valeur : ''
}

/** Le professionnel annule une de ses séances : le client est remboursé en totalité. */
export async function annulerSeance(_precedent: EtatActionPro, formulaire: FormData): Promise<EtatActionPro> {
  const reservationId = texte(formulaire, 'reservationId')
  let remboursementEnAttente = false
  try {
    const pro = await proPourAction()
    if (!pro) return erreur(SESSION)

    // Seulement une séance reçue en tant que professionnel : jamais une réservation faite comme client.
    const lue = await lireReservation(pro.utilisateur, reservationId)
    if (!lue.ok) return erreur(lue.code === 'introuvable' ? `Cette ${pro.mots.seance} est introuvable.` : lue.message)
    if (lue.role !== 'coach') return erreur(`Cette ${pro.mots.seance} est introuvable.`)

    const resultat = await annulerSeanceEtRembourser(pro.utilisateur, lue.reservation.id)
    if (!resultat.ok) return erreur(resultat.message)
    remboursementEnAttente = resultat.remboursement === 'en_attente'
  } catch {
    return erreur(INDISPONIBLE)
  }

  revalidatePath(CHEMIN_PRO, 'layout')
  redirect(`${CHEMIN_PRO}/seances/${reservationId}?annulee=${remboursementEnAttente ? 'attente' : '1'}`)
}

/** Ouvre (ou reprend) le compte de paiement chez le prestataire, puis y envoie le professionnel. */
export async function ouvrirMonCompteDePaiement(
  _precedent: EtatActionPro,
  _formulaire: FormData,
): Promise<EtatActionPro> {
  let destination: string
  try {
    const pro = await proPourAction()
    if (!pro) return erreur(SESSION)
    const resultat = await ouvrirCompteDePaiement(pro.utilisateur)
    if (!resultat.ok) return erreur(resultat.message)
    destination = resultat.url
  } catch {
    return erreur(INDISPONIBLE)
  }

  revalidatePath(CHEMIN_PRO, 'layout')
  redirect(destination)
}

/** Réponse publique à un avis reçu. Une nouvelle réponse remplace la précédente. */
export async function repondreAUnAvis(_precedent: EtatActionPro, formulaire: FormData): Promise<EtatActionPro> {
  const reponse = texte(formulaire, 'reponse')
  try {
    const pro = await proPourAction()
    if (!pro) return erreur(SESSION, { valeur: reponse })

    const resultat = await repondreAvis(pro.utilisateur, texte(formulaire, 'avisId'), reponse)
    if (!resultat.ok) {
      // Texte vide ou trop long : l'erreur est rattachée au champ.
      return resultat.code === 'invalide'
        ? erreur('Ta réponse est à revoir.', { erreurs: { reponse: resultat.message }, valeur: reponse })
        : erreur(resultat.message, { valeur: reponse })
    }
  } catch {
    return erreur(INDISPONIBLE, { valeur: reponse })
  }

  revalidatePath(`${CHEMIN_PRO}/avis`)
  return { statut: 'succes', message: 'Ta réponse est publiée sous cet avis.', erreurs: {} }
}
