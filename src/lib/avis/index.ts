import { COMMENTAIRE_AVIS_MAX, NOTE_MAX, NOTE_MIN, REPONSE_AVIS_MAX } from '@/collections/Avis'
import { obtenirPayload } from '@/lib/payload'
import type { Avis } from '@/payload-types'

import type { Echec, Resultat, UtilisateurRef } from '../reservations/types'

export { COMMENTAIRE_AVIS_MAX, NOTE_MAX, NOTE_MIN, REPONSE_AVIS_MAX } from '@/collections/Avis'
export { recalculerNoteCoach } from './note'

/**
 * Avis après une séance. Règles vérifiées ici, côté serveur :
 * seul l'élève de la réservation peut en laisser un, seulement si la séance est `terminee`
 * (donc payée et réalisée), et une seule fois par séance. Le professionnel peut répondre publiquement.
 * Train Time ne crée ni ne réécrit aucun avis.
 */

export type DemandeAvis = {
  reservationId: string
  /** Entier de 1 à 5. */
  note: number
  /** 1 000 caractères au plus. Facultatif. */
  commentaire?: string | null
}

/** Un avis reçu, vu par le professionnel : jamais le nom ni le compte de l'élève. */
export type AvisRecu = {
  id: string
  note: number
  commentaire: string | null
  /** Date de l'avis (texte ISO). */
  publieLe: string
  /** Date de la séance (texte ISO). */
  dateSeance: string
  /** Prénom de l'élève, s'il l'a renseigné. */
  prenom: string | null
  reponseCoach: string | null
  reponduLe: string | null
  /** `masque` : l'avis a été retiré par un administrateur, il ne compte plus dans la note. */
  statut: Avis['statut']
}

export type AvisDuCoach = {
  /** Du plus récent au plus ancien (200 au plus). */
  avis: AvisRecu[]
  /** Note moyenne des avis publiés, ou `null` s'il n'y en a pas. */
  noteMoyenne: number | null
  /** Nombre d'avis publiés. */
  nombreAvis: number
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const idDe = (valeur: string | { id: string }): string => (typeof valeur === 'string' ? valeur : valeur.id)
const nomErreur = (erreur: unknown) => (erreur instanceof Error ? erreur.name : 'erreur inconnue')
const echec = (code: Echec['code'], message: string): Echec => ({ ok: false, code, message })

const SEANCE_INTROUVABLE = echec('introuvable', 'Cette séance est introuvable.')
const AVIS_INTROUVABLE = echec('introuvable', 'Cet avis est introuvable.')
const DEJA_LAISSE = echec('deja_fait', 'Tu as déjà laissé un avis sur cette séance.')
const INDISPONIBLE = echec('indisponible', "L'enregistrement n'a pas abouti pour le moment. Réessaie dans quelques minutes.")
const SUSPENDU = echec('compte_suspendu', 'Ton compte est suspendu. Écris-nous pour en savoir plus.')

/** L'élève laisse un avis sur une séance terminée. L'avis est publié tout de suite. */
export async function laisserAvis(eleve: UtilisateurRef, demande: DemandeAvis): Promise<Resultat<{ avis: Avis }>> {
  if (eleve.suspendu) return SUSPENDU
  if (typeof demande.note !== 'number' || !Number.isInteger(demande.note) || demande.note < NOTE_MIN || demande.note > NOTE_MAX) {
    return echec('invalide', `Choisis une note de ${NOTE_MIN} à ${NOTE_MAX}.`)
  }
  const commentaire = demande.commentaire?.trim() || null
  if (commentaire && commentaire.length > COMMENTAIRE_AVIS_MAX) {
    return echec('invalide', `Ton commentaire peut faire ${COMMENTAIRE_AVIS_MAX} caractères au maximum.`)
  }
  if (typeof demande.reservationId !== 'string' || !UUID.test(demande.reservationId)) return SEANCE_INTROUVABLE

  const payload = await obtenirPayload()
  try {
    const reservation = await payload.findByID({
      collection: 'reservations',
      id: demande.reservationId,
      depth: 0,
      disableErrors: true,
    })
    if (!reservation || idDe(reservation.eleve) !== eleve.id) return SEANCE_INTROUVABLE
    if (reservation.statut !== 'terminee') {
      return echec('statut', 'Tu pourras laisser un avis une fois la séance payée, réalisée et validée.')
    }

    const { totalDocs } = await payload.count({
      collection: 'avis',
      where: { reservation: { equals: reservation.id } },
    })
    if (totalDocs > 0) return DEJA_LAISSE

    try {
      const avis = await payload.create({
        collection: 'avis',
        data: {
          reservation: reservation.id,
          eleve: eleve.id,
          coach: idDe(reservation.coach),
          dateSeance: reservation.debut,
          note: demande.note,
          commentaire,
          statut: 'publie',
        },
        depth: 0,
      })
      return { ok: true, avis }
    } catch (erreur) {
      // Deux envois en même temps : la contrainte d'unicité sur la réservation refuse le second.
      const { totalDocs: existe } = await payload.count({
        collection: 'avis',
        where: { reservation: { equals: reservation.id } },
      })
      if (existe > 0) return DEJA_LAISSE
      throw erreur
    }
  } catch (erreur) {
    payload.logger.error(`Avis : enregistrement impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}

/**
 * Le professionnel répond publiquement à un avis reçu. Une nouvelle réponse remplace la précédente.
 * Il ne peut répondre qu'aux avis de sa propre fiche, et ne modifie ni la note ni le commentaire.
 */
export async function repondreAvis(
  coachUtilisateur: UtilisateurRef,
  avisId: string,
  reponse: string,
): Promise<Resultat<{ avis: Avis }>> {
  if (coachUtilisateur.suspendu) return SUSPENDU
  const texte = typeof reponse === 'string' ? reponse.trim() : ''
  if (!texte) return echec('invalide', 'Écris ta réponse avant de l’envoyer.')
  if (texte.length > REPONSE_AVIS_MAX) {
    return echec('invalide', `Ta réponse peut faire ${REPONSE_AVIS_MAX} caractères au maximum.`)
  }
  if (typeof avisId !== 'string' || !UUID.test(avisId)) return AVIS_INTROUVABLE

  const payload = await obtenirPayload()
  try {
    const avis = await payload.findByID({ collection: 'avis', id: avisId, depth: 0, disableErrors: true })
    if (!avis) return AVIS_INTROUVABLE
    const { docs } = await payload.find({
      collection: 'coachs',
      where: { utilisateur: { equals: coachUtilisateur.id } },
      limit: 1,
      depth: 0,
      select: {},
    })
    if (docs[0]?.id !== idDe(avis.coach)) return AVIS_INTROUVABLE
    if (avis.statut !== 'publie') return echec('statut', 'Cet avis n’est plus publié : tu ne peux pas y répondre.')

    const misAJour = await payload.update({
      collection: 'avis',
      id: avis.id,
      data: { reponseCoach: texte, reponduLe: new Date().toISOString() },
      depth: 0,
    })
    return { ok: true, avis: misAJour }
  } catch (erreur) {
    payload.logger.error(`Avis : réponse impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}

/** Les avis reçus par le professionnel connecté, du plus récent au plus ancien, avec sa note moyenne. */
export async function avisDuCoach(coachUtilisateur: UtilisateurRef): Promise<Resultat<AvisDuCoach>> {
  const payload = await obtenirPayload()
  try {
    const { docs: coachs } = await payload.find({
      collection: 'coachs',
      where: { utilisateur: { equals: coachUtilisateur.id } },
      limit: 1,
      depth: 0,
      select: { noteMoyenne: true, nombreAvis: true },
    })
    const coach = coachs[0]
    if (!coach) return echec('introuvable', "Tu n'as pas encore de profil professionnel.")

    const { docs } = await payload.find({
      collection: 'avis',
      where: { coach: { equals: coach.id } },
      sort: '-createdAt',
      limit: 200,
      depth: 0,
    })
    const idsEleves = [...new Set(docs.map((avis) => idDe(avis.eleve)))]
    const prenoms = new Map<string, string | null>()
    if (idsEleves.length > 0) {
      const { docs: eleves } = await payload.find({
        collection: 'utilisateurs',
        where: { id: { in: idsEleves } },
        pagination: false,
        depth: 0,
        select: { prenom: true },
      })
      for (const eleve of eleves) prenoms.set(eleve.id, eleve.prenom?.trim() || null)
    }

    return {
      ok: true,
      noteMoyenne: typeof coach.noteMoyenne === 'number' ? coach.noteMoyenne : null,
      nombreAvis: coach.nombreAvis ?? 0,
      avis: docs.map((avis) => ({
        id: avis.id,
        note: avis.note,
        commentaire: avis.commentaire?.trim() || null,
        publieLe: avis.createdAt,
        dateSeance: avis.dateSeance,
        prenom: prenoms.get(idDe(avis.eleve)) ?? null,
        reponseCoach: avis.reponseCoach?.trim() || null,
        reponduLe: avis.reponduLe ?? null,
        statut: avis.statut,
      })),
    }
  } catch (erreur) {
    payload.logger.error(`Avis : lecture impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}
