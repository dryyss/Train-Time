'use server'

import { redirect } from 'next/navigation'

import { cheminRetourSur, ouvrirSessionDemo } from '@/lib/auth'

/** Où aller après la connexion : le chemin interne demandé, sinon l'espace. Jamais une adresse externe. */
function destinationApresConnexion(retour: FormDataEntryValue | null): string {
  const chemin = cheminRetourSur(typeof retour === 'string' ? retour : null)
  return chemin === '/' ? '/espace' : chemin
}

/**
 * Connexion de démonstration (développement et tests seulement). `ouvrirSessionDemo` refuse
 * dès qu'Auth0 est configuré ou en production : dans ce cas, retour à la page de connexion.
 */
export async function connecterEnDemonstration(formulaire: FormData): Promise<void> {
  const cle = formulaire.get('identite')
  const resultat = await ouvrirSessionDemo(typeof cle === 'string' ? cle : '')
  if (!resultat.ok) redirect('/connexion?erreur=demo')
  redirect(destinationApresConnexion(formulaire.get('retour')))
}
