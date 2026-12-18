import { redirect } from 'next/navigation'

import { obtenirPayload } from '@/lib/payload'
import type { Utilisateur } from '@/payload-types'

import { CHEMINS_AUTH, lienConnexion } from './chemins'
import { lireSession } from './session'
import type { SessionTrainTime } from './types'

async function trouverParIdentifiant(identifiant: string): Promise<Utilisateur | null> {
  const payload = await obtenirPayload()
  const { docs } = await payload.find({
    collection: 'utilisateurs',
    where: { auth0Id: { equals: identifiant } },
    limit: 1,
    depth: 0,
  })
  return docs[0] ?? null
}

/**
 * Profil `utilisateurs` d'une session : trouvé par son identifiant de connexion, créé à la première
 * connexion avec le rôle `eleve`. Renvoie `null` si le compte est suspendu, ou si l'e-mail appartient
 * déjà à un autre identifiant (deux comptes ne sont jamais fusionnés automatiquement).
 */
export async function profilPourSession(session: SessionTrainTime): Promise<Utilisateur | null> {
  let utilisateur = await trouverParIdentifiant(session.identifiant)

  if (!utilisateur) {
    const payload = await obtenirPayload()
    try {
      utilisateur = await payload.create({
        collection: 'utilisateurs',
        data: { auth0Id: session.identifiant, email: session.email, roles: ['eleve'] },
        depth: 0,
      })
    } catch (erreur) {
      // Deux requêtes de la même première connexion : la seconde retrouve le profil créé par la première.
      utilisateur = await trouverParIdentifiant(session.identifiant)
      if (!utilisateur) {
        payload.logger.error(
          `Connexion : profil impossible à créer (${erreur instanceof Error ? erreur.name : 'erreur inconnue'})`,
        )
        return null
      }
    }
  }

  return utilisateur.suspendu ? null : utilisateur
}

/** Utilisateur connecté, ou `null` (pas de session, compte suspendu). */
export async function utilisateurCourant(): Promise<Utilisateur | null> {
  const session = await lireSession()
  if (!session) return null
  return profilPourSession(session)
}

/** Pour une page protégée : renvoie l'utilisateur, ou redirige vers `/connexion?retour=...`. */
export async function exigerUtilisateur(retour: string = '/'): Promise<Utilisateur> {
  const utilisateur = await utilisateurCourant()
  if (!utilisateur) redirect(lienConnexion(retour))
  return utilisateur
}

/**
 * Pour une page de l'espace coach : exige une personne connectée qui a le rôle `coach`.
 * Une personne connectée sans ce rôle est envoyée vers `sinon` (création du profil coach).
 */
export async function exigerCoach(
  retour: string = '/',
  sinon: string = CHEMINS_AUTH.devenirCoach,
): Promise<Utilisateur> {
  const utilisateur = await exigerUtilisateur(retour)
  if (!utilisateur.roles.includes('coach')) redirect(sinon)
  return utilisateur
}
