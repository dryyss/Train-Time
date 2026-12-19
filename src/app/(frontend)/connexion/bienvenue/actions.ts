'use server'

import { redirect } from 'next/navigation'

import { valeursDuFormulaire, type EtatFormulaire } from '@/components/espace/etat'
import { lienConnexion, utilisateurCourant } from '@/lib/auth'
import { CHEMIN_BIENVENUE, confirmerCompte, destinationApresBienvenue } from '@/lib/comptes'

const texte = (formulaire: FormData, nom: string): string => {
  const valeur = formulaire.get(nom)
  return typeof valeur === 'string' ? valeur : ''
}

/**
 * Première connexion : majorité, conditions, puis orientation.
 * Un professionnel commence par son dossier. Sinon on rouvre la page demandée avant la connexion
 * (une réservation en cours, par exemple), ou le tableau de bord. Le champ `retour` n'est suivi que s'il
 * désigne un chemin interne.
 */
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
  redirect(resultat.profil === 'coach' ? '/espace/coach/profil' : destinationApresBienvenue(texte(formulaire, 'retour')))
}
