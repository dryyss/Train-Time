'use server'

import { redirect } from 'next/navigation'

import { lienConnexion, utilisateurCourant } from '@/lib/auth'
import { refuserPaiementSimule, validerPaiementSimule } from '@/lib/parcours'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** L'identifiant vient du formulaire, mais chaque fonction vérifie que la réservation appartient à l'élève connecté. */
async function contexte(formulaire: FormData) {
  const valeur = formulaire.get('reservationId')
  const reservationId = typeof valeur === 'string' && UUID.test(valeur) ? valeur : null
  if (!reservationId) redirect('/espace/reservations')
  const utilisateur = await utilisateurCourant()
  if (!utilisateur) redirect(lienConnexion('/espace/reservations'))
  return { utilisateur, reservationId }
}

/**
 * Bouton « Payer (simulation) ». La destination est toujours la page de la réservation, construite ici :
 * aucune adresse reçue en paramètre ne sert de redirection.
 */
export async function payerEnSimulation(formulaire: FormData): Promise<void> {
  const { utilisateur, reservationId } = await contexte(formulaire)
  let issue = 'echec'
  try {
    const resultat = await validerPaiementSimule(utilisateur, reservationId)
    if (resultat.ok) issue = 'ok'
  } catch {
    issue = 'echec'
  }
  redirect(`/espace/reservations/${reservationId}?paiement=${issue}`)
}

/** Bouton « Refuser le paiement » : rien n'est débité. */
export async function refuserEnSimulation(formulaire: FormData): Promise<void> {
  const { utilisateur, reservationId } = await contexte(formulaire)
  try {
    await refuserPaiementSimule(utilisateur, reservationId)
  } catch {
    // Rien n'a été payé : la page de la réservation dit où elle en est.
  }
  redirect(`/espace/reservations/${reservationId}?paiement=annule`)
}
