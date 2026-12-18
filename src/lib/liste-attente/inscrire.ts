import { ValidationError } from 'payload'

import { obtenirPayload } from '@/lib/payload'

import {
  VERSION_CONSENTEMENT,
  type ContexteInscription,
  type ResultatInscription,
} from './consentement'
import { empreinteIp } from './empreinte'
import { estUnRobot, lireChamps, validerInscription } from './validation'

/** Limite d'envois : 5 inscriptions enregistrées par empreinte d'adresse IP et par heure. */
export const LIMITE_INSCRIPTIONS = 5
export const FENETRE_LIMITE_MS = 60 * 60 * 1000

/** Durée de vie de l'empreinte de l'adresse IP (décision P07). */
export const DUREE_EMPREINTE_JOURS = 30

const MESSAGE_LIMITE =
  "Plusieurs inscriptions viennent d'être envoyées depuis cette connexion. Réessaie dans une heure."

const MESSAGE_A_REVOIR = 'Quelques champs sont à revoir. Corrige-les, puis renvoie le formulaire.'

const MESSAGE_EMAIL_REFUSE =
  "Cette adresse e-mail n'a pas pu être enregistrée. Vérifie qu'elle ressemble à prenom@exemple.fr."

const MESSAGE_INDISPONIBLE =
  "L'inscription n'a pas pu être enregistrée pour le moment. Réessaie dans quelques minutes."

/**
 * Enregistre une inscription à la liste d'attente.
 * - Robot détecté : répond `ok` sans rien enregistrer.
 * - Limite d'envois vérifiée AVANT le doublon : la réponse ne dépend jamais de l'existence de l'e-mail.
 * - E-mail déjà inscrit : répond `ok` sans second enregistrement.
 */
export async function inscrireSurListeAttente(
  donnees: unknown,
  contexte: ContexteInscription,
): Promise<ResultatInscription> {
  const champs = lireChamps(donnees)
  const maintenant = new Date()

  if (estUnRobot(champs, maintenant.getTime())) return { ok: true }

  const validation = validerInscription(champs)
  if (!validation.ok) return validation

  const payload = await obtenirPayload()
  try {
    const empreinte = empreinteIp(contexte.ip)
    const recentes = await payload.count({
      collection: 'liste-attente',
      where: {
        and: [
          { empreinteIp: { equals: empreinte } },
          {
            consentementLe: {
              greater_than: new Date(maintenant.getTime() - FENETRE_LIMITE_MS).toISOString(),
            },
          },
        ],
      },
    })
    if (recentes.totalDocs >= LIMITE_INSCRIPTIONS) return { ok: false, message: MESSAGE_LIMITE }

    const dejaInscrit = await payload.count({
      collection: 'liste-attente',
      where: { email: { equals: validation.donnees.email } },
    })
    if (dejaInscrit.totalDocs > 0) return { ok: true }

    await payload.create({
      collection: 'liste-attente',
      data: {
        ...validation.donnees,
        consentement: true,
        consentementVersion: VERSION_CONSENTEMENT,
        consentementLe: maintenant.toISOString(),
        empreinteIp: empreinte,
      },
    })
    return { ok: true }
  } catch (erreur) {
    if (erreur instanceof ValidationError) {
      // Deux envois simultanés du même e-mail : la contrainte d'unicité refuse le second. Même réponse qu'un doublon.
      const inscrit = await payload
        .count({ collection: 'liste-attente', where: { email: { equals: validation.donnees.email } } })
        .catch(() => null)
      if (inscrit && inscrit.totalDocs > 0) return { ok: true }
      // Sinon la base a refusé une valeur que le formulaire avait acceptée : on le dit, on ne perd pas l'inscription en silence.
      return {
        ok: false,
        message: MESSAGE_A_REVOIR,
        erreurs: { email: MESSAGE_EMAIL_REFUSE },
      }
    }
    // Le détail de l'erreur peut contenir l'e-mail : seul son type est journalisé.
    payload.logger.error(
      `Liste d'attente : enregistrement impossible (${erreur instanceof Error ? erreur.name : 'erreur inconnue'})`,
    )
    return { ok: false, message: MESSAGE_INDISPONIBLE }
  }
}

/**
 * Efface l'empreinte de l'adresse IP des inscriptions de plus de 30 jours.
 * À appeler par une tâche planifiée. Renvoie le nombre d'inscriptions nettoyées.
 */
export async function purgerEmpreintesIp(maintenant: Date = new Date()): Promise<number> {
  const payload = await obtenirPayload()
  const limite = new Date(maintenant.getTime() - DUREE_EMPREINTE_JOURS * 24 * 60 * 60 * 1000)
  const resultat = await payload.update({
    collection: 'liste-attente',
    where: {
      and: [{ empreinteIp: { exists: true } }, { consentementLe: { less_than: limite.toISOString() } }],
    },
    data: { empreinteIp: null },
  })
  return resultat.docs.length
}
