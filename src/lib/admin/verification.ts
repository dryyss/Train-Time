import type { Payload } from 'payload'

import {
  FORMAT_RPPS,
  LIBELLES_METIER,
  exigeRpps,
  piecesExigees,
  type MetierCoach,
  type TypePiece,
} from '@/lib/coachs/regles'
import type { Coach, Justificatif } from '@/payload-types'

import { chargerAdmin, type AdminAgissant } from './acces'
import { prevenirDecisionDossier } from './notifications'

/**
 * Vérification d'un professionnel par un administrateur : valider, refuser, suspendre son dossier,
 * et contrôler ses pièces une par une.
 *
 * Aucune validation automatique : chaque fonction exige l'identifiant d'un administrateur, relu en base,
 * et écrit avec SON identité (`overrideAccess: false`). Les règles de la collection `coachs` s'appliquent
 * donc en dernier ressort : pièces exigées validées, numéro RPPS, date et auteur de la vérification.
 *
 * Ce fichier n'importe pas la configuration de Payload (il est chargé par `payload.config.ts` à travers
 * les endpoints) : l'instance de Payload est passée en option, ou chargée à la demande.
 */

export const MOTIF_MIN = 10
export const MOTIF_MAX = 1000
export const COMMENTAIRE_PIECE_MAX = 500

/** Métiers de santé à titre protégé : le cadre juridique n'est pas validé (BLOCAGES.md, B10). */
export const AVERTISSEMENT_SANTE =
  'Cadre juridique en attente de validation par l’avocat (voir BLOCAGES.md, B10).'
export const RAPPEL_RPPS = 'À contrôler sur l’Annuaire Santé avant de valider.'

export const LIBELLES_PIECE: Record<TypePiece, string> = {
  diplome: 'Diplôme ou justificatif de formation',
  carte_professionnelle: 'Carte professionnelle',
  assurance: 'Attestation d’assurance',
}

export type CodeRefusAdmin =
  | 'interdit'
  | 'introuvable'
  | 'invalide'
  | 'statut'
  | 'pieces_manquantes'
  | 'confirmation_requise'
  | 'non_branche'
  | 'indisponible'

export type EchecAdmin = { ok: false; code: CodeRefusAdmin; message: string; manquants?: string[] }
export type ResultatAdmin<T = unknown> = ({ ok: true } & T) | EchecAdmin

const echec = (code: CodeRefusAdmin, message: string, manquants?: string[]): EchecAdmin => ({
  ok: false,
  code,
  message,
  ...(manquants ? { manquants } : {}),
})

export type OptionsAdmin = { payload?: Payload }

export async function payloadAdmin(options?: OptionsAdmin): Promise<Payload> {
  if (options?.payload) return options.payload
  // Import à la demande : `@/lib/payload` charge la configuration, qui charge ce fichier.
  const { obtenirPayload } = await import('@/lib/payload')
  return obtenirPayload()
}

const metierDe = (coach: Pick<Coach, 'metier'>): MetierCoach => coach.metier ?? 'coach_sportif'

export const estMetierSante = (metier: MetierCoach): boolean => exigeRpps(metier)

export type EtatPiece = 'valide' | 'a_verifier' | 'refuse' | 'absente'

export type EtatDossier = {
  metier: MetierCoach
  /** Une ligne par pièce exigée pour le métier, avec son meilleur état. */
  pieces: { type: TypePiece; libelle: string; etat: EtatPiece }[]
  rppsExige: boolean
  rppsValide: boolean
  /** Ce qui empêche de valider, en clair. Liste vide : le dossier peut être validé. */
  manquants: string[]
  validable: boolean
}

/**
 * État d'un dossier au regard des règles de `src/lib/coachs/regles` : chaque pièce exigée pour le métier
 * doit exister ET être à l'état `valide`, et un titre protégé doit porter un numéro RPPS de 11 chiffres.
 */
export function etatDossier(
  coach: Pick<Coach, 'metier' | 'numeroRpps'>,
  pieces: readonly Pick<Justificatif, 'type' | 'statut'>[],
): EtatDossier {
  const metier = metierDe(coach)
  const etatDe = (type: TypePiece): EtatPiece => {
    const duType = pieces.filter((piece) => piece.type === type)
    if (duType.some((piece) => piece.statut === 'valide')) return 'valide'
    if (duType.some((piece) => piece.statut === 'a_verifier')) return 'a_verifier'
    if (duType.some((piece) => piece.statut === 'refuse')) return 'refuse'
    return 'absente'
  }
  const lignes = piecesExigees(metier).map((type) => ({ type, libelle: LIBELLES_PIECE[type], etat: etatDe(type) }))
  const rppsExige = exigeRpps(metier)
  const rppsValide = Boolean(coach.numeroRpps && FORMAT_RPPS.test(coach.numeroRpps))

  const manquants: string[] = []
  for (const ligne of lignes) {
    if (ligne.etat === 'absente') manquants.push(`${ligne.libelle} : aucune pièce déposée.`)
    if (ligne.etat === 'a_verifier') manquants.push(`${ligne.libelle} : pièce déposée, pas encore contrôlée.`)
    if (ligne.etat === 'refuse') manquants.push(`${ligne.libelle} : pièce refusée, une nouvelle pièce est attendue.`)
  }
  if (rppsExige && !rppsValide) manquants.push('Numéro RPPS : absent ou mal formé (11 chiffres).')

  return { metier, pieces: lignes, rppsExige, rppsValide, manquants, validable: manquants.length === 0 }
}

async function lireCoach(payload: Payload, coachId: string): Promise<Coach | null> {
  if (!coachId || typeof coachId !== 'string') return null
  try {
    return await payload.findByID({ collection: 'coachs', id: coachId, depth: 0, disableErrors: true })
  } catch {
    return null
  }
}

async function piecesDuCoach(payload: Payload, coachId: string): Promise<Justificatif[]> {
  const { docs } = await payload.find({
    collection: 'justificatifs',
    where: { coach: { equals: coachId } },
    sort: '-createdAt',
    limit: 100,
    depth: 0,
  })
  return docs
}

/** Message d'une erreur de règle levée par une collection (APIError), sinon `null`. */
function messageDeRegle(erreur: unknown): string | null {
  if (!erreur || typeof erreur !== 'object') return null
  const { status, message, name } = erreur as { status?: unknown; message?: unknown; name?: unknown }
  const regle = name === 'APIError' || name === 'ValidationError' || name === 'Forbidden'
  if (regle && typeof status === 'number' && status >= 400 && status < 500 && typeof message === 'string') {
    return message
  }
  return null
}

function nettoyerMotif(motif: unknown): string {
  return typeof motif === 'string' ? motif.trim() : ''
}

const MESSAGE_INDISPONIBLE = 'L’enregistrement n’a pas abouti. Réessaie dans un instant.'
const MESSAGE_INTERDIT = 'Cette action est réservée à un administrateur connecté.'
const MESSAGE_COACH_INTROUVABLE = 'Ce professionnel est introuvable.'

async function ecrireDecision(
  payload: Payload,
  admin: AdminAgissant,
  coach: Coach,
  data: Pick<Coach, 'statut'> & { motifRefus: string | null },
  decision: 'verifie' | 'refuse' | 'suspendu',
): Promise<ResultatAdmin<{ coach: Coach }>> {
  let misAJour: Coach
  try {
    misAJour = await payload.update({
      collection: 'coachs',
      id: coach.id,
      data,
      depth: 0,
      user: admin,
      overrideAccess: false,
    })
  } catch (erreur) {
    const message = messageDeRegle(erreur)
    if (message) return echec('pieces_manquantes', message)
    payload.logger.error(`Administration : décision « ${decision} » non enregistrée (${nomErreur(erreur)})`)
    return echec('indisponible', MESSAGE_INDISPONIBLE)
  }
  // La décision est enregistrée : un incident d'information ne doit pas la faire paraître en échec.
  try {
    await prevenirDecisionDossier({ payload, coach: misAJour, decision, motif: data.motifRefus })
  } catch (erreur) {
    payload.logger.error(`Administration : information du professionnel impossible (${nomErreur(erreur)})`)
  }
  return { ok: true, coach: misAJour }
}

const nomErreur = (erreur: unknown) => (erreur instanceof Error ? erreur.name : 'erreur inconnue')

/**
 * Valide le dossier : le professionnel passe à `verifie` et devient visible publiquement.
 * Possible depuis `en_attente`, ou depuis `suspendu` (levée de la suspension).
 *
 * Refusé tant qu'une pièce exigée pour le métier manque ou n'est pas à l'état `valide`, ou que le numéro RPPS
 * d'un titre protégé manque. Pour un métier de santé (diététicien, psychologue), l'administrateur doit en plus
 * confirmer que le cadre juridique a été validé : voir BLOCAGES.md, B10.
 */
export async function verifierCoach(
  { coachId, adminId, cadreSanteConfirme = false }: { coachId: string; adminId: string; cadreSanteConfirme?: boolean },
  options?: OptionsAdmin,
): Promise<ResultatAdmin<{ coach: Coach }>> {
  const payload = await payloadAdmin(options)
  const admin = await chargerAdmin(payload, adminId)
  if (!admin) return echec('interdit', MESSAGE_INTERDIT)

  const coach = await lireCoach(payload, coachId)
  if (!coach) return echec('introuvable', MESSAGE_COACH_INTROUVABLE)

  if (coach.statut === 'verifie') return echec('statut', 'Ce dossier est déjà validé.')
  if (coach.statut === 'brouillon') {
    return echec('statut', 'Ce dossier est un brouillon : le professionnel ne l’a pas encore envoyé en vérification.')
  }
  if (coach.statut === 'refuse') {
    return echec('statut', 'Ce dossier a été refusé : le professionnel doit le corriger et le renvoyer en vérification.')
  }

  const etat = etatDossier(coach, await piecesDuCoach(payload, coach.id))
  if (!etat.validable) {
    return echec(
      'pieces_manquantes',
      'Ce dossier ne peut pas être validé : contrôle d’abord chaque pièce exigée pour ce métier.',
      etat.manquants,
    )
  }
  if (estMetierSante(etat.metier) && cadreSanteConfirme !== true) {
    return echec(
      'confirmation_requise',
      `${LIBELLES_METIER[etat.metier]} : ${AVERTISSEMENT_SANTE} Coche la confirmation pour valider quand même.`,
    )
  }

  return ecrireDecision(payload, admin, coach, { statut: 'verifie', motifRefus: null }, 'verifie')
}

function motifInvalide(motif: string): EchecAdmin | null {
  if (motif.length < MOTIF_MIN) {
    return echec('invalide', `Indique le motif (${MOTIF_MIN} caractères au minimum) : il est communiqué au professionnel.`)
  }
  if (motif.length > MOTIF_MAX) return echec('invalide', `Le motif peut faire ${MOTIF_MAX} caractères au maximum.`)
  return null
}

/** Refuse un dossier en attente de vérification. Le motif est obligatoire : il est communiqué au professionnel. */
export async function refuserCoach(
  { coachId, motif, adminId }: { coachId: string; motif: string; adminId: string },
  options?: OptionsAdmin,
): Promise<ResultatAdmin<{ coach: Coach }>> {
  const payload = await payloadAdmin(options)
  const admin = await chargerAdmin(payload, adminId)
  if (!admin) return echec('interdit', MESSAGE_INTERDIT)

  const texte = nettoyerMotif(motif)
  const invalide = motifInvalide(texte)
  if (invalide) return invalide

  const coach = await lireCoach(payload, coachId)
  if (!coach) return echec('introuvable', MESSAGE_COACH_INTROUVABLE)
  if (coach.statut !== 'en_attente') {
    return echec(
      'statut',
      coach.statut === 'verifie'
        ? 'Ce dossier est déjà validé : pour le retirer du site, suspends-le.'
        : 'Seul un dossier en attente de vérification peut être refusé.',
    )
  }

  return ecrireDecision(payload, admin, coach, { statut: 'refuse', motifRefus: texte }, 'refuse')
}

/** Suspend un professionnel vérifié : il n'est plus visible publiquement. Le motif est obligatoire. */
export async function suspendreCoach(
  { coachId, motif, adminId }: { coachId: string; motif: string; adminId: string },
  options?: OptionsAdmin,
): Promise<ResultatAdmin<{ coach: Coach }>> {
  const payload = await payloadAdmin(options)
  const admin = await chargerAdmin(payload, adminId)
  if (!admin) return echec('interdit', MESSAGE_INTERDIT)

  const texte = nettoyerMotif(motif)
  const invalide = motifInvalide(texte)
  if (invalide) return invalide

  const coach = await lireCoach(payload, coachId)
  if (!coach) return echec('introuvable', MESSAGE_COACH_INTROUVABLE)
  if (coach.statut !== 'verifie') return echec('statut', 'Seul un professionnel vérifié peut être suspendu.')

  return ecrireDecision(payload, admin, coach, { statut: 'suspendu', motifRefus: texte }, 'suspendu')
}

/**
 * Contrôle d'une pièce : `valide` ou `refuse`. Un refus exige un commentaire, visible par le professionnel.
 * Le badge « assurance contrôlée » est recalculé par la collection `justificatifs`.
 */
export async function controlerJustificatif(
  {
    justificatifId,
    statut,
    commentaire,
    adminId,
  }: { justificatifId: string; statut: 'valide' | 'refuse'; commentaire?: string | null; adminId: string },
  options?: OptionsAdmin,
): Promise<ResultatAdmin<{ justificatif: Justificatif }>> {
  const payload = await payloadAdmin(options)
  const admin = await chargerAdmin(payload, adminId)
  if (!admin) return echec('interdit', MESSAGE_INTERDIT)

  if (statut !== 'valide' && statut !== 'refuse') return echec('invalide', 'Choisis « valider » ou « refuser ».')
  const texte = nettoyerMotif(commentaire)
  if (statut === 'refuse' && texte.length < MOTIF_MIN) {
    return echec(
      'invalide',
      `Explique le refus (${MOTIF_MIN} caractères au minimum) : le professionnel le lit dans son espace.`,
    )
  }
  if (texte.length > COMMENTAIRE_PIECE_MAX) {
    return echec('invalide', `Le commentaire peut faire ${COMMENTAIRE_PIECE_MAX} caractères au maximum.`)
  }

  if (!justificatifId || typeof justificatifId !== 'string') return echec('introuvable', 'Cette pièce est introuvable.')
  let piece: Justificatif | null
  try {
    piece = await payload.findByID({ collection: 'justificatifs', id: justificatifId, depth: 0, disableErrors: true })
  } catch {
    piece = null
  }
  if (!piece) return echec('introuvable', 'Cette pièce est introuvable.')

  try {
    const justificatif = await payload.update({
      collection: 'justificatifs',
      id: piece.id,
      data: { statut, commentaire: texte || null },
      depth: 0,
      user: admin,
      overrideAccess: false,
    })
    return { ok: true, justificatif }
  } catch (erreur) {
    const message = messageDeRegle(erreur)
    if (message) return echec('invalide', message)
    payload.logger.error(`Administration : contrôle d’une pièce non enregistré (${nomErreur(erreur)})`)
    return echec('indisponible', MESSAGE_INDISPONIBLE)
  }
}

export type PieceDuDossier = {
  id: string
  type: TypePiece
  libelle: string
  statut: Justificatif['statut']
  commentaire: string | null
  deposeeLe: string
  /** Adresse du fichier, servie par Payload aux seuls administrateurs connectés. */
  adresseFichier: string | null
  typeFichier: string | null
}

export type DossierCoach = {
  coach: Coach
  etat: EtatDossier
  pieces: PieceDuDossier[]
  /** Vrai pour un diététicien ou un psychologue : afficher l'avertissement B10 et le rappel RPPS. */
  metierSante: boolean
}

/** Tout ce qu'il faut pour instruire un dossier sur un seul écran. `null` si le professionnel est introuvable. */
export async function lireDossierCoach(coachId: string, options?: OptionsAdmin): Promise<DossierCoach | null> {
  const payload = await payloadAdmin(options)
  const coach = await lireCoach(payload, coachId)
  if (!coach) return null
  const pieces = await piecesDuCoach(payload, coach.id)
  const etat = etatDossier(coach, pieces)
  return {
    coach,
    etat,
    metierSante: estMetierSante(etat.metier),
    pieces: pieces.map((piece) => ({
      id: piece.id,
      type: piece.type,
      libelle: LIBELLES_PIECE[piece.type],
      statut: piece.statut,
      commentaire: piece.commentaire ?? null,
      deposeeLe: piece.createdAt,
      adresseFichier: piece.url ?? null,
      typeFichier: piece.mimeType ?? null,
    })),
  }
}
