'use server'

import { redirect } from 'next/navigation'

import { valeursDuFormulaire, type EtatFormulaire } from '@/components/espace/etat'
import { lienConnexion, utilisateurCourant } from '@/lib/auth'
import { CHEMIN_BIENVENUE, confirmerCompte } from '@/lib/comptes'

const texte = (formulaire: FormData, nom: string): string => {
  const valeur = formulaire.get(nom)
  return typeof valeur === 'string' ? valeur : ''
}

/** Première connexion : majorité, conditions, puis orientation vers l'espace élève ou le dossier professionnel. */
export async function confirmerMonCompte(_precedent: EtatFormulaire, formulaire: FormData): Promise<EtatFormulaire> {
  const utilisateur = await utilisateurCourant()
  if (!utilisateur) redirect(lienConnexion(CHEMIN_BIENVENUE))

  const valeurs = valeursDuFormulaire(formulaire)
  const resultat = await confirmerCompte(utilisateur, {
    prenom: texte(formulaire, 'prenom'),
    nom: texte(formulaire, 'nom'),
    majeur: formulaire.get('majeur') === 'on',
    conditions: formulaire.get('conditions') === 'on',
    profil: texte(formulaire, 'profil'),
  })
  if (!resultat.ok) {
    return { statut: 'erreur', message: resultat.message, erreurs: resultat.erreurs ?? {}, valeurs }
  }
  redirect(resultat.profil === 'coach' ? '/espace/coach/profil' : '/espace')
}
