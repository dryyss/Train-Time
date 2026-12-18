import { redirect } from 'next/navigation'

import { vocabulaire, type Vocabulaire } from '@/components/pro/vocabulaire'
import { exigerCoach, utilisateurCourant } from '@/lib/auth'
import { lireMonProfilCoach } from '@/lib/coachs'
import { CHEMIN_BIENVENUE, compteAConfirmer } from '@/lib/comptes'
import type { Coach, Utilisateur } from '@/payload-types'

/** Où se trouve le dossier du professionnel (parcours d'inscription et de vérification). */
export const CHEMIN_DOSSIER = '/espace/coach'
export const CHEMIN_PRO = '/espace/pro'

export type Professionnel = {
  utilisateur: Utilisateur
  coach: Coach
  mots: Vocabulaire
  /** Seul un professionnel vérifié a une activité : séances, revenus, compte de paiement, avis, lien. */
  verifie: boolean
}

/**
 * Pour chaque page de `/espace/pro` : exige une personne connectée, au compte confirmé, qui a le rôle
 * `coach` et un profil de professionnel. Sinon, redirection (connexion, bienvenue, ou dossier à créer).
 * Le statut de vérification est renvoyé : une page n'affiche l'activité que si `verifie` est vrai.
 */
export async function exigerPro(retour: string = CHEMIN_PRO): Promise<Professionnel> {
  const utilisateur = await exigerCoach(retour)
  if (compteAConfirmer(utilisateur)) redirect(CHEMIN_BIENVENUE)
  const coach = await lireMonProfilCoach(utilisateur)
  if (!coach) redirect(CHEMIN_DOSSIER)
  return { utilisateur, coach, mots: vocabulaire(coach.metier), verifie: coach.statut === 'verifie' }
}

/**
 * Pour une action serveur : le professionnel vérifié qui envoie le formulaire, ou `null`.
 * Ne redirige jamais : l'action répond par un message.
 */
export async function proPourAction(): Promise<Professionnel | null> {
  const utilisateur = await utilisateurCourant()
  if (!utilisateur || !utilisateur.roles.includes('coach') || compteAConfirmer(utilisateur)) return null
  const coach = await lireMonProfilCoach(utilisateur)
  if (!coach || coach.statut !== 'verifie') return null
  return { utilisateur, coach, mots: vocabulaire(coach.metier), verifie: true }
}
