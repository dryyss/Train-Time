/**
 * Notifications par e-mail. Côté serveur uniquement.
 *
 * `envoyerNotification` passe par `payload.sendEmail`. Aucun adaptateur d'e-mail n'est configuré :
 * Payload écrit alors une ligne dans la console (destinataire et objet) et rien ne part. C'est voulu :
 * aucun envoi réel tant que le propriétaire ne l'a pas décidé.
 *
 * Une notification qui échoue ne fait jamais échouer l'opération qui l'a déclenchée :
 * `envoyerNotification` ne lève pas, elle renvoie `false`.
 */
import { urlDuSite } from '@/lib/env'
import { obtenirPayload } from '@/lib/payload'

import { construireMessage, type DonneesNotification, type TypeNotification } from './modeles'

export { echapperHtml, formaterEuros } from './format'
export {
  TYPES_NOTIFICATION,
  construireMessage,
  type Destinataire,
  type DonneesNotification,
  type LieuNotifie,
  type MessageNotification,
  type RoleNotifie,
  type SeanceNotifiee,
  type TypeNotification,
} from './modeles'

/** Envoie une notification. Renvoie `true` si le message a été remis à Payload, `false` sinon. Ne lève jamais. */
export async function envoyerNotification<T extends TypeNotification>(
  type: T,
  donnees: DonneesNotification[T],
): Promise<boolean> {
  try {
    const email = donnees.destinataire.email?.trim()
    if (!email) return false
    const message = construireMessage(type, donnees)
    const payload = await obtenirPayload()
    try {
      await payload.sendEmail({ to: email, subject: message.sujet, text: message.texte, html: message.html })
      return true
    } catch (erreur) {
      // Ni l'adresse ni le contenu dans le journal : seulement le type de message.
      payload.logger.error(
        `Notification « ${type} » non envoyée (${erreur instanceof Error ? erreur.name : 'erreur inconnue'})`,
      )
      return false
    }
  } catch {
    return false
  }
}

/**
 * Information du professionnel après une décision de l'administration sur son dossier.
 * Même forme que `EnvoiDecision` de `src/lib/admin/notifications.ts` : à brancher avec
 * `brancherInformationDecision(informerDecisionDossier)`.
 */
export async function informerDecisionDossier(information: {
  payload: Awaited<ReturnType<typeof obtenirPayload>>
  coach: { id: string; utilisateur: string | { id: string } }
  decision: 'verifie' | 'refuse' | 'suspendu'
  motif: string | null
}): Promise<void> {
  try {
    const { payload, coach, decision, motif } = information
    const utilisateurId = typeof coach.utilisateur === 'string' ? coach.utilisateur : coach.utilisateur.id
    const utilisateur = await payload.findByID({
      collection: 'utilisateurs',
      id: utilisateurId,
      depth: 0,
      disableErrors: true,
    })
    if (!utilisateur) return
    const destinataire = { email: utilisateur.email, prenom: utilisateur.prenom }
    if (decision === 'verifie') {
      await envoyerNotification('dossier_verifie', { destinataire, lien: `${urlDuSite()}/espace/pro` })
    } else if (decision === 'refuse') {
      await envoyerNotification('dossier_refuse', { destinataire, motif, lien: `${urlDuSite()}/espace/coach` })
    } else {
      await envoyerNotification('dossier_suspendu', { destinataire, motif, lien: `${urlDuSite()}/espace/coach` })
    }
  } catch {
    // Une notification ne fait jamais échouer la décision de l'administrateur.
  }
}
