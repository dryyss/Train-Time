import type { Payload } from 'payload'

import type { Coach, Litige, Paiement, Reservation, Utilisateur } from '@/payload-types'

import { chargerAdmin } from './acces'
import { chargerApplicationLitige } from './branchement-litige'
import { MOTIF_MIN, payloadAdmin, type EchecAdmin, type OptionsAdmin, type ResultatAdmin } from './verification'

/**
 * Traitement d'un litige par un administrateur : rappel de la réservation et décision.
 * La décision elle-même (remboursement, versement, statuts) est appliquée par `appliquerDecisionLitige`
 * de `@/lib/parcours` : ce fichier contrôle l'administrateur, le commentaire et l'état du litige,
 * puis transmet. Il ne déplace jamais d'argent lui-même.
 */

export const DECISIONS_LITIGE = ['rembourser', 'verser', 'rejeter'] as const
export type DecisionLitige = (typeof DECISIONS_LITIGE)[number]

export const COMMENTAIRE_LITIGE_MAX = 2000

export type DemandeDecisionLitige = { litigeId: string; decision: DecisionLitige; commentaire: string }

/** Signature attendue de `appliquerDecisionLitige` (`@/lib/parcours`). */
export type AppliquerDecisionLitige = (demande: DemandeDecisionLitige) => Promise<unknown>

const echec = (code: EchecAdmin['code'], message: string): EchecAdmin => ({ ok: false, code, message })

const LITIGE_INTROUVABLE = 'Ce litige est introuvable.'

/** Codes de refus de `@/lib/parcours` traduits en codes de l'administration (donc en statuts HTTP). */
const CODES_PARCOURS: Record<string, EchecAdmin['code']> = {
  introuvable: 'introuvable',
  statut: 'statut',
  indisponible: 'indisponible',
  paiement_indisponible: 'indisponible',
  remboursement_impossible: 'indisponible',
}

async function lireLitige(payload: Payload, litigeId: string): Promise<Litige | null> {
  if (!litigeId || typeof litigeId !== 'string') return null
  try {
    return await payload.findByID({ collection: 'litiges', id: litigeId, depth: 0, disableErrors: true })
  } catch {
    return null
  }
}

const estOuvert = (litige: Pick<Litige, 'statut'>): boolean => litige.statut === 'ouvert' || litige.statut === 'en_cours'

/**
 * Décision d'un administrateur sur un litige encore ouvert. Le commentaire est obligatoire :
 * il est communiqué aux deux personnes.
 *
 * `options.appliquer` remplace la fonction de `@/lib/parcours` (tests). Avec `null`, rien n'est modifié
 * et la réponse porte le code `non_branche`.
 */
export async function deciderLitige(
  { litigeId, decision, commentaire, adminId }: DemandeDecisionLitige & { adminId: string },
  options?: OptionsAdmin & { appliquer?: AppliquerDecisionLitige | null },
): Promise<ResultatAdmin<{ litige: Litige }>> {
  const payload = await payloadAdmin(options)
  const admin = await chargerAdmin(payload, adminId)
  if (!admin) return echec('interdit', 'Cette action est réservée à un administrateur connecté.')

  if (!DECISIONS_LITIGE.includes(decision)) {
    return echec('invalide', 'Choisis une décision : rembourser l’élève, verser au professionnel ou rejeter.')
  }
  const texte = typeof commentaire === 'string' ? commentaire.trim() : ''
  if (texte.length < MOTIF_MIN) {
    return echec(
      'invalide',
      `Explique ta décision (${MOTIF_MIN} caractères au minimum) : elle est communiquée aux deux personnes.`,
    )
  }
  if (texte.length > COMMENTAIRE_LITIGE_MAX) {
    return echec('invalide', `Le commentaire peut faire ${COMMENTAIRE_LITIGE_MAX} caractères au maximum.`)
  }

  const litige = await lireLitige(payload, litigeId)
  if (!litige) return echec('introuvable', LITIGE_INTROUVABLE)
  if (!estOuvert(litige)) return echec('statut', 'Ce litige est déjà traité : la décision ne se rejoue pas.')

  const appliquer = options?.appliquer === undefined ? await chargerApplicationLitige() : options.appliquer
  if (!appliquer) {
    return echec(
      'non_branche',
      'Le traitement des litiges n’est pas encore branché sur le paiement : aucune décision n’a été appliquée.',
    )
  }

  let resultat: unknown
  try {
    resultat = await appliquer({ litigeId: litige.id, decision, commentaire: texte })
  } catch (erreur) {
    payload.logger.error(
      `Administration : décision de litige non appliquée (${erreur instanceof Error ? erreur.name : 'erreur inconnue'})`,
    )
    return echec('indisponible', 'La décision n’a pas pu être appliquée. Vérifie le journal des paiements avant de réessayer.')
  }
  if (resultat && typeof resultat === 'object' && 'ok' in resultat && resultat.ok === false) {
    const message = 'message' in resultat && typeof resultat.message === 'string' ? resultat.message : null
    const code = 'code' in resultat && typeof resultat.code === 'string' ? resultat.code : ''
    return echec(
      CODES_PARCOURS[code] ?? 'invalide',
      message ?? 'La décision a été refusée. Vérifie l’état de la réservation.',
    )
  }

  return { ok: true, litige: (await lireLitige(payload, litige.id)) ?? litige }
}

export type MouvementDuLitige = {
  id: string
  type: Paiement['type']
  montant: number
  statut: Paiement['statut']
  prestataire: Paiement['prestataire']
  reference: string | null
  date: string
}

export type ResumeLitige = {
  litige: Litige
  ouvert: boolean
  reservation: {
    id: string
    statut: Reservation['statut']
    debut: string
    fin: string
    prix: number
    commission: number
    montantCoach: number
    montantRembourse: number | null
    eleve: { id: string; nom: string; email: string | null } | null
    coach: { id: string; nom: string } | null
  } | null
  mouvements: MouvementDuLitige[]
}

const identifiant = (valeur: unknown): string | null => {
  if (typeof valeur === 'string') return valeur
  if (valeur && typeof valeur === 'object' && 'id' in valeur && typeof valeur.id === 'string') return valeur.id
  return null
}

/** Rappel de la réservation d'un litige : date, parties, montants, état, mouvements du journal. */
export async function resumeLitige(litigeId: string, options?: OptionsAdmin): Promise<ResumeLitige | null> {
  const payload = await payloadAdmin(options)
  const litige = await lireLitige(payload, litigeId)
  if (!litige) return null

  const reservationId = identifiant(litige.reservation)
  let reservation: Reservation | null = null
  if (reservationId) {
    try {
      reservation = await payload.findByID({
        collection: 'reservations',
        id: reservationId,
        depth: 1,
        disableErrors: true,
      })
    } catch {
      reservation = null
    }
  }

  const mouvements = reservationId
    ? (
        await payload.find({
          collection: 'paiements',
          where: { reservation: { equals: reservationId } },
          sort: 'createdAt',
          limit: 100,
          depth: 0,
        })
      ).docs
    : []

  const eleve = reservation && typeof reservation.eleve === 'object' ? (reservation.eleve as Utilisateur) : null
  const coach = reservation && typeof reservation.coach === 'object' ? (reservation.coach as Coach) : null

  return {
    litige,
    ouvert: estOuvert(litige),
    reservation: reservation
      ? {
          id: reservation.id,
          statut: reservation.statut,
          debut: reservation.debut,
          fin: reservation.fin,
          prix: reservation.prix,
          commission: reservation.commission,
          montantCoach: reservation.montantCoach,
          montantRembourse: reservation.montantRembourse ?? null,
          eleve: eleve
            ? {
                id: eleve.id,
                nom: [eleve.prenom, eleve.nom].filter(Boolean).join(' ') || 'Élève',
                email: eleve.email ?? null,
              }
            : null,
          coach: coach ? { id: coach.id, nom: coach.nomAffiche } : null,
        }
      : null,
    mouvements: mouvements.map((mouvement) => ({
      id: mouvement.id,
      type: mouvement.type,
      montant: mouvement.montant,
      statut: mouvement.statut,
      prestataire: mouvement.prestataire,
      reference: mouvement.reference ?? null,
      date: mouvement.createdAt,
    })),
  }
}
