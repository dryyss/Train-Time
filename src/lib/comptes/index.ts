import { redirect } from 'next/navigation'

import { cheminRetourSur, exigerUtilisateur } from '@/lib/auth'
import { obtenirPayload } from '@/lib/payload'
import type { Utilisateur } from '@/payload-types'

import {
  erreursDeConfirmation,
  schemaConfirmationCompte,
  type DestinationCompte,
  type ErreursConfirmation,
} from './validation'

export {
  DESTINATIONS_COMPTE,
  type ChampConfirmation,
  type DestinationCompte,
  type ErreursConfirmation,
} from './validation'

/**
 * Première connexion : la personne confirme qu'elle est majeure et accepte les conditions.
 * Tant que ce n'est pas fait, tout `/espace` renvoie vers l'écran de bienvenue.
 */

/** Écran de bienvenue (hors de `/espace`, pour que la mise en page de l'espace puisse y rediriger). */
export const CHEMIN_BIENVENUE = '/connexion/bienvenue'

/**
 * Adresse de l'écran de bienvenue, avec la page à rouvrir une fois le compte confirmé.
 * Seul un chemin interne est gardé ; le tableau de bord, destination par défaut, n'est pas répété.
 */
export function lienBienvenue(retour?: string | null): string {
  const chemin = cheminRetourSur(retour)
  if (chemin === '/' || chemin === '/espace' || chemin.startsWith(CHEMIN_BIENVENUE)) return CHEMIN_BIENVENUE
  return `${CHEMIN_BIENVENUE}?retour=${encodeURIComponent(chemin)}`
}

/** Où aller après la bienvenue : la page demandée si elle est sûre, sinon le tableau de bord. */
export function destinationApresBienvenue(retour?: string | null): string {
  const chemin = cheminRetourSur(retour)
  return chemin === '/' || chemin.startsWith(CHEMIN_BIENVENUE) ? '/espace' : chemin
}

/**
 * Version des conditions d'utilisation acceptées. Les conditions sont un brouillon à valider par un avocat :
 * à la publication du texte définitif, changer cette valeur et redemander l'accord.
 */
export const VERSION_CONDITIONS = '2026-12-brouillon'

const MESSAGE_A_REVOIR = 'Quelques champs sont à revoir. Corrige-les, puis valide à nouveau.'
const MESSAGE_INDISPONIBLE = "L'enregistrement n'a pas abouti pour le moment. Réessaie dans quelques minutes."
const MESSAGE_SUSPENDU = 'Ton compte est suspendu : il ne peut pas être modifié. Écris-nous pour en savoir plus.'

/** Vrai tant que la majorité ou l'acceptation des conditions manque sur le profil. */
export function compteAConfirmer(
  utilisateur: Pick<Utilisateur, 'majeurConfirmeLe' | 'conditionsAccepteesLe'>,
): boolean {
  return !utilisateur.majeurConfirmeLe || !utilisateur.conditionsAccepteesLe
}

/**
 * Pour une page de l'espace : renvoie l'utilisateur connecté dont le compte est confirmé.
 * Sans session : redirection vers la connexion. Compte non confirmé : redirection vers l'écran de bienvenue.
 */
export async function exigerCompteConfirme(retour: string = '/espace'): Promise<Utilisateur> {
  const utilisateur = await exigerUtilisateur(retour)
  if (compteAConfirmer(utilisateur)) redirect(lienBienvenue(retour))
  return utilisateur
}

export type ResultatConfirmation =
  | { ok: true; utilisateur: Utilisateur; profil: DestinationCompte }
  | { ok: false; message: string; erreurs?: ErreursConfirmation }

/**
 * Enregistre le prénom, le nom, la confirmation de majorité et l'acceptation des conditions
 * sur le profil de l'utilisateur connecté, et sur aucun autre : l'identifiant vient de la session
 * (`utilisateurCourant()`), jamais du formulaire. Les dates déjà enregistrées ne sont pas réécrites.
 * `profil` (« je cherche un coach » ou « je suis coach ») n'est pas enregistré : il sert à orienter
 * la suite. Le rôle `coach` n'est donné qu'à l'enregistrement d'un profil de professionnel.
 */
export async function confirmerCompte(utilisateur: Utilisateur, donnees: unknown): Promise<ResultatConfirmation> {
  const validation = schemaConfirmationCompte.safeParse(donnees)
  if (!validation.success) {
    return { ok: false, message: MESSAGE_A_REVOIR, erreurs: erreursDeConfirmation(validation.error) }
  }
  const { prenom, nom, profil } = validation.data

  const payload = await obtenirPayload()
  try {
    // Relu en base : l'état à jour du compte fait foi, pas l'objet reçu.
    const actuel = await payload.findByID({
      collection: 'utilisateurs',
      id: utilisateur.id,
      depth: 0,
      disableErrors: true,
    })
    if (!actuel) return { ok: false, message: MESSAGE_INDISPONIBLE }
    if (actuel.suspendu) return { ok: false, message: MESSAGE_SUSPENDU }

    const maintenant = new Date().toISOString()
    const conditionsAJour = Boolean(actuel.conditionsAccepteesLe) && actuel.conditionsVersion === VERSION_CONDITIONS
    const misAJour = await payload.update({
      collection: 'utilisateurs',
      id: actuel.id,
      data: {
        prenom,
        nom,
        majeurConfirmeLe: actuel.majeurConfirmeLe ?? maintenant,
        ...(conditionsAJour ? {} : { conditionsAccepteesLe: maintenant, conditionsVersion: VERSION_CONDITIONS }),
      },
      depth: 0,
    })
    return { ok: true, utilisateur: misAJour, profil }
  } catch (erreur) {
    payload.logger.error(
      `Compte : confirmation impossible (${erreur instanceof Error ? erreur.name : 'erreur inconnue'})`,
    )
    return { ok: false, message: MESSAGE_INDISPONIBLE }
  }
}
