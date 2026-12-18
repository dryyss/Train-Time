'use server'

import { redirect } from 'next/navigation'

import { CHEMINS_AUTH, fermerSessionDemo, fournisseurAuth } from '@/lib/auth'

/**
 * Ferme la session, puis revient à l'accueil. Toujours appelée par un formulaire (POST), jamais par un lien.
 * Auth0 : la route de déconnexion du SDK efface la session puis revient sur le site.
 */
export async function seDeconnecter(): Promise<void> {
  const fournisseur = fournisseurAuth()
  if (fournisseur === 'auth0') redirect(CHEMINS_AUTH.auth0Deconnexion)
  if (fournisseur === 'demo') await fermerSessionDemo()
  redirect('/')
}
