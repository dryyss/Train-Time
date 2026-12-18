'use server'

import { headers } from 'next/headers'

import type { EtatListeAttente } from './liste-attente-etat'

const MESSAGE_INDISPONIBLE =
  "L'inscription n'a pas pu être enregistrée pour le moment. Réessaie dans quelques minutes."

function texte(formulaire: FormData, nom: string): string {
  const valeur = formulaire.get(nom)
  return typeof valeur === 'string' ? valeur : ''
}

/** Action du formulaire de liste d'attente. Ne lève jamais : toute panne devient un message poli. */
export async function rejoindreListeAttente(
  _precedent: EtatListeAttente,
  formulaire: FormData,
): Promise<EtatListeAttente> {
  const valeurs: EtatListeAttente['valeurs'] = {
    role: texte(formulaire, 'role'),
    prenom: texte(formulaire, 'prenom'),
    email: texte(formulaire, 'email'),
    ville: texte(formulaire, 'ville'),
    sport: texte(formulaire, 'sport'),
    coachGaming: formulaire.get('coachGaming') === 'on',
    consentement: formulaire.get('consentement') === 'on',
  }

  try {
    const entetes = await headers()
    // Derrière un mandataire, la première valeur est l'adresse du visiteur.
    const ip = entetes.get('x-forwarded-for')?.split(',')[0]?.trim() || null
    // Import à la demande : si le module du serveur (Payload, base) ne se charge pas,
    // la panne est attrapée ici et le visiteur lit un message poli au lieu d'une page d'erreur.
    const { inscrireSurListeAttente } = await import('@/lib/liste-attente')
    const resultat = await inscrireSurListeAttente(formulaire, { ip })
    if (resultat.ok) return { statut: 'succes', erreurs: {}, valeurs }
    return { statut: 'erreur', message: resultat.message, erreurs: resultat.erreurs ?? {}, valeurs }
  } catch {
    return { statut: 'erreur', message: MESSAGE_INDISPONIBLE, erreurs: {}, valeurs }
  }
}
