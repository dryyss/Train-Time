import { randomUUID } from 'node:crypto'

import {
  TAILLE_MAX_JUSTIFICATIF,
  TYPES_FICHIER_JUSTIFICATIF,
  TYPES_JUSTIFICATIF,
  type TypeJustificatif,
} from '@/collections/Justificatifs'
import { trouverCommune } from '@/lib/communes'
import { obtenirPayload } from '@/lib/payload'
import type { Coach, Justificatif, Utilisateur } from '@/payload-types'

import { dossierModifiable, exigeRpps, piecesExigees, type MetierCoach } from './regles'
import type {
  DonneesProfilCoach,
  ElementManquant,
  ErreursProfilCoach,
  JustificatifCoach,
  ResultatJustificatif,
  ResultatProfilCoach,
  ResultatSoumission,
} from './types'
import { erreursParChamp, schemaProfilCoach } from './validation'

export { badgesDuCoach, JOURS_NOUVEAU_PAR_DEFAUT, type BadgeCoach, type CleBadge, type CoachPourBadges } from './badges'
export { LIBELLES_METIER, METIERS_COACH, type MetierCoach } from './regles'
export type {
  ChampProfilCoach,
  Disponibilite,
  DonneesProfilCoach,
  ElementManquant,
  ErreursProfilCoach,
  JustificatifCoach,
  ResultatJustificatif,
  ResultatProfilCoach,
  ResultatSoumission,
} from './types'

/**
 * Espace coach : toutes les fonctions prennent l'utilisateur connecté (`utilisateurCourant()`)
 * et ne touchent qu'à SON profil et à SES pièces. Aucune ne peut vérifier un coach :
 * la collection `coachs` le refuse à tout ce qui n'est pas un administrateur.
 */

const MESSAGE_A_REVOIR = 'Quelques champs sont à revoir. Corrige-les, puis enregistre à nouveau.'
const MESSAGE_INDISPONIBLE = "L'enregistrement n'a pas abouti pour le moment. Réessaie dans quelques minutes."
const MESSAGE_SUSPENDU = 'Ton compte est suspendu : ton profil ne peut pas être modifié. Écris-nous pour en savoir plus.'
const MESSAGE_SANS_PROFIL = "Enregistre d'abord ton profil de coach, puis reviens ici."

const NOMBRE_MAX_JUSTIFICATIFS = 20

const EXTENSIONS: Record<(typeof TYPES_FICHIER_JUSTIFICATIF)[number], string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
}

const nomErreur = (erreur: unknown) => (erreur instanceof Error ? erreur.name : 'erreur inconnue')

/** Profil coach de l'utilisateur, ou `null` s'il n'en a pas encore. Les relations sont des identifiants. */
export async function lireMonProfilCoach(utilisateur: Utilisateur): Promise<Coach | null> {
  const payload = await obtenirPayload()
  const { docs } = await payload.find({
    collection: 'coachs',
    where: { utilisateur: { equals: utilisateur.id } },
    limit: 1,
    depth: 0,
  })
  return docs[0] ?? null
}

/**
 * Crée ou met à jour le profil du professionnel (coach sportif ou spécialiste), et lui ajoute le rôle `coach`.
 * La ville, le code postal et les coordonnées viennent du référentiel des communes.
 * Le statut n'est jamais modifié ici.
 */
export async function enregistrerProfilCoach(
  utilisateur: Utilisateur,
  donnees: DonneesProfilCoach,
): Promise<ResultatProfilCoach> {
  if (utilisateur.suspendu) return { ok: false, message: MESSAGE_SUSPENDU }

  const validation = schemaProfilCoach.safeParse(donnees)
  if (!validation.success) {
    return { ok: false, message: MESSAGE_A_REVOIR, erreurs: erreursParChamp(validation.error) }
  }
  const { codeCommune, ...champs } = validation.data
  const erreurs: ErreursProfilCoach = {}

  const payload = await obtenirPayload()
  const existant = await lireMonProfilCoach(utilisateur)
  if (existant?.statut === 'suspendu') return { ok: false, message: MESSAGE_SUSPENDU }

  if (!existant && !champs.nomAffiche) erreurs.nomAffiche = 'Indique le nom à afficher sur ta fiche.'

  let lieu: Pick<Coach, 'ville' | 'codePostal' | 'codeCommune' | 'latitude' | 'longitude'> | undefined
  if (codeCommune !== undefined) {
    const commune = trouverCommune(codeCommune)
    if (codeCommune && !commune) {
      erreurs.codeCommune = 'Choisis ta ville dans la liste proposée.'
    } else {
      lieu = {
        ville: commune?.nom ?? null,
        codePostal: commune?.cp ?? null,
        codeCommune: commune?.code ?? null,
        latitude: commune?.lat ?? null,
        longitude: commune?.lng ?? null,
      }
    }
  }

  const metier: MetierCoach = champs.metier ?? existant?.metier ?? 'coach_sportif'
  const rpps = champs.numeroRpps === undefined ? (existant?.numeroRpps ?? null) : champs.numeroRpps

  // Une fois le dossier envoyé, le métier et le numéro RPPS (ce qui est contrôlé) ne changent plus.
  if (existant && !dossierModifiable(existant.statut)) {
    if (champs.metier !== undefined && champs.metier !== existant.metier) {
      erreurs.metier = 'Ton métier ne se modifie plus une fois ton dossier envoyé. Écris-nous pour le changer.'
    }
    if (champs.numeroRpps !== undefined && rpps !== (existant.numeroRpps ?? null)) {
      erreurs.numeroRpps = 'Ton numéro RPPS ne se modifie plus une fois ton dossier envoyé. Écris-nous pour le corriger.'
    }
  }

  const lieux = champs.lieux ?? existant?.lieux ?? []
  if (lieux.includes('salle_client') && metier !== 'coach_sportif') {
    erreurs.lieux = 'La salle de l’élève est réservée aux coachs sportifs. Retire ce lieu ou choisis-en un autre.'
  }
  const adresseCabinet = champs.adresseCabinet === undefined ? existant?.adresseCabinet : champs.adresseCabinet
  if (lieux.includes('cabinet') && !adresseCabinet?.trim()) {
    erreurs.adresseCabinet =
      'Indique l’adresse de ton cabinet. Elle n’est transmise à l’élève qu’après le paiement.'
  }
  const precisions = champs.precisionsSalle === undefined ? existant?.precisionsSalle : champs.precisionsSalle
  if (lieux.includes('salle_client') && metier === 'coach_sportif' && !precisions?.trim()) {
    erreurs.precisionsSalle =
      'Précise dans quelles salles tu as le droit d’exercer : c’est nécessaire pour proposer la salle de l’élève.'
  }

  if (champs.sports && champs.sports.length > 0) {
    const { totalDocs } = await payload.count({
      collection: 'sports',
      where: {
        and: [{ id: { in: champs.sports } }, { actif: { equals: true } }, { univers: { equals: 'sport' } }],
      },
    })
    if (totalDocs !== new Set(champs.sports).size) {
      erreurs.sports = 'Un des sports choisis n’est plus proposé. Choisis-les dans la liste.'
    }
  }

  if (Object.keys(erreurs).length > 0) return { ok: false, message: MESSAGE_A_REVOIR, erreurs }

  try {
    // Le numéro RPPS n'a de sens que pour un titre protégé : il n'est pas gardé pour les autres métiers.
    const sansRpps = !exigeRpps(metier) && (rpps !== null || champs.numeroRpps !== undefined)
    const data = { ...champs, ...lieu, ...(sansRpps ? { numeroRpps: null } : {}) }
    const coach = existant
      ? await payload.update({ collection: 'coachs', id: existant.id, data, depth: 0 })
      : await payload.create({
          collection: 'coachs',
          // L'adresse (slug) est calculée par la collection à partir du nom affiché.
          data: {
            ...data,
            nomAffiche: champs.nomAffiche ?? '',
            metier,
            slug: '',
            statut: 'brouillon',
            utilisateur: utilisateur.id,
          },
          depth: 0,
        })

    if (!utilisateur.roles.includes('coach')) {
      await payload.update({
        collection: 'utilisateurs',
        id: utilisateur.id,
        data: { roles: [...utilisateur.roles, 'coach'] },
      })
    }
    return { ok: true, coach }
  } catch (erreur) {
    payload.logger.error(`Profil coach : enregistrement impossible (${nomErreur(erreur)})`)
    return { ok: false, message: MESSAGE_INDISPONIBLE }
  }
}

const versJustificatifCoach = (piece: Justificatif): JustificatifCoach => ({
  id: piece.id,
  type: piece.type,
  statut: piece.statut,
  commentaire: piece.commentaire ?? null,
  ajouteLe: piece.createdAt,
  tailleOctets: piece.filesize ?? null,
})

async function piecesDuCoach(coachId: string): Promise<Justificatif[]> {
  const payload = await obtenirPayload()
  const { docs } = await payload.find({
    collection: 'justificatifs',
    where: { coach: { equals: coachId } },
    sort: '-createdAt',
    limit: 100,
    depth: 0,
  })
  return docs
}

/** Pièces déposées par l'utilisateur (sans le fichier ni son nom), de la plus récente à la plus ancienne. */
export async function listerMesJustificatifs(utilisateur: Utilisateur): Promise<JustificatifCoach[]> {
  const coach = await lireMonProfilCoach(utilisateur)
  if (!coach) return []
  return (await piecesDuCoach(coach.id)).map(versJustificatifCoach)
}

/**
 * Dépose une pièce (PDF, JPEG, PNG ou WebP, 8 Mo au maximum) dans l'espace privé.
 * Le nom d'origine du fichier n'est pas gardé. La pièce attend le contrôle d'un administrateur.
 */
export async function ajouterJustificatif(
  utilisateur: Utilisateur,
  { type, fichier }: { type: TypeJustificatif; fichier: File },
): Promise<ResultatJustificatif> {
  if (utilisateur.suspendu) return { ok: false, message: MESSAGE_SUSPENDU }

  const coach = await lireMonProfilCoach(utilisateur)
  if (!coach) return { ok: false, message: MESSAGE_SANS_PROFIL }
  if (coach.statut === 'suspendu') return { ok: false, message: MESSAGE_SUSPENDU }

  if (!TYPES_JUSTIFICATIF.includes(type)) {
    return {
      ok: false,
      message: MESSAGE_A_REVOIR,
      erreurs: { type: 'Choisis le type de pièce : diplôme, carte professionnelle ou assurance.' },
    }
  }

  const extension = fichier instanceof File ? EXTENSIONS[fichier.type as keyof typeof EXTENSIONS] : undefined
  if (!(fichier instanceof File) || fichier.size === 0) {
    return { ok: false, message: MESSAGE_A_REVOIR, erreurs: { fichier: 'Choisis le fichier à envoyer.' } }
  }
  if (!extension) {
    return {
      ok: false,
      message: MESSAGE_A_REVOIR,
      erreurs: { fichier: 'Envoie un PDF ou une image JPEG, PNG ou WebP.' },
    }
  }
  if (fichier.size > TAILLE_MAX_JUSTIFICATIF) {
    return {
      ok: false,
      message: MESSAGE_A_REVOIR,
      erreurs: { fichier: 'Ce fichier dépasse 8 Mo. Envoie une version plus légère.' },
    }
  }

  const payload = await obtenirPayload()
  const { totalDocs } = await payload.count({ collection: 'justificatifs', where: { coach: { equals: coach.id } } })
  if (totalDocs >= NOMBRE_MAX_JUSTIFICATIFS) {
    return {
      ok: false,
      message: `Tu as déjà déposé ${NOMBRE_MAX_JUSTIFICATIFS} pièces, le maximum. Écris-nous si tu dois en remplacer une.`,
    }
  }

  try {
    const piece = await payload.create({
      collection: 'justificatifs',
      data: { coach: coach.id, type, statut: 'a_verifier' },
      file: {
        data: Buffer.from(await fichier.arrayBuffer()),
        mimetype: fichier.type,
        name: `${randomUUID()}.${extension}`,
        size: fichier.size,
      },
      depth: 0,
    })
    return { ok: true, justificatif: versJustificatifCoach(piece) }
  } catch (erreur) {
    // Le contenu ne correspond pas au type annoncé, ou le fichier est illisible.
    payload.logger.error(`Justificatif : dépôt impossible (${nomErreur(erreur)})`)
    return {
      ok: false,
      message: MESSAGE_A_REVOIR,
      erreurs: { fichier: 'Ce fichier n’a pas pu être lu. Envoie un PDF ou une image JPEG, PNG ou WebP.' },
    }
  }
}

/** Ce qu'il manque au profil pour être envoyé en vérification. Liste vide : le dossier est complet. */
export function elementsManquants(coach: Coach, pieces: Pick<Justificatif, 'type' | 'statut'>[]): ElementManquant[] {
  const manquants: ElementManquant[] = []
  const ajouter = (cle: ElementManquant['cle'], libelle: string) => manquants.push({ cle, libelle })
  const lieux = coach.lieux ?? []
  const metier: MetierCoach = coach.metier ?? 'coach_sportif'
  const deposee = (type: Justificatif['type']) =>
    pieces.some((piece) => piece.type === type && piece.statut !== 'refuse')

  if (!coach.accroche?.trim()) ajouter('accroche', 'Ajoute une accroche.')
  if (!coach.presentation?.trim()) ajouter('presentation', 'Écris ta présentation.')
  // Un sport est exigé pour un coach sportif, facultatif pour les autres métiers.
  if (metier === 'coach_sportif' && !coach.sports?.length) ajouter('sports', 'Choisis au moins un sport.')
  if (!coach.codeCommune || coach.latitude == null || coach.longitude == null) ajouter('ville', 'Indique ta ville.')
  if (lieux.length === 0) ajouter('lieux', 'Choisis au moins un lieu de séance.')
  if (lieux.includes('domicile') && !coach.rayonKm) {
    ajouter('rayonKm', 'Indique ton rayon de déplacement pour les séances à domicile.')
  }
  if (lieux.includes('salle_client') && !coach.precisionsSalle?.trim()) {
    ajouter('precisionsSalle', 'Précise dans quelles salles tu as le droit d’exercer.')
  }
  if (lieux.includes('cabinet') && !coach.adresseCabinet?.trim()) {
    ajouter('adresseCabinet', 'Indique l’adresse de ton cabinet.')
  }
  if (!coach.disponibilites?.length) ajouter('disponibilites', 'Ajoute au moins un créneau de disponibilité.')
  if (!coach.tarifSeance) ajouter('tarifSeance', 'Fixe le tarif de ta séance.')
  if (exigeRpps(metier) && !coach.numeroRpps) {
    ajouter('numeroRpps', 'Indique ton numéro RPPS (11 chiffres) : il est exigé pour ton métier.')
  }
  const exigees = piecesExigees(metier)
  if (exigees.includes('diplome') && !deposee('diplome')) {
    ajouter('diplome', metier === 'preparateur_mental' ? 'Dépose ton justificatif de formation.' : 'Dépose ton diplôme.')
  }
  if (exigees.includes('carte_professionnelle') && !deposee('carte_professionnelle')) {
    ajouter('carte_professionnelle', 'Dépose ta carte professionnelle.')
  }
  return manquants
}

/**
 * Envoie le profil en vérification : `brouillon` ou `refuse` devient `en_attente`.
 * Refusé tant qu'il manque un élément du profil ou une pièce exigée pour le métier :
 * coach sportif, diplôme ET carte professionnelle ; diététicien et psychologue, diplôme ET numéro RPPS ;
 * préparateur mental, justificatif de formation (pièce de type `diplome`).
 * La vérification elle-même est faite par un administrateur, jamais par le code.
 */
export async function soumettrePourVerification(utilisateur: Utilisateur): Promise<ResultatSoumission> {
  if (utilisateur.suspendu) return { ok: false, message: MESSAGE_SUSPENDU }

  const coach = await lireMonProfilCoach(utilisateur)
  if (!coach) return { ok: false, message: MESSAGE_SANS_PROFIL }

  if (coach.statut === 'suspendu') return { ok: false, message: MESSAGE_SUSPENDU }
  if (coach.statut === 'en_attente') {
    return { ok: false, message: 'Ton profil est déjà en cours de vérification. On te prévient dès que c’est fait.' }
  }
  if (coach.statut === 'verifie') {
    return { ok: false, message: 'Ton profil est déjà vérifié : il n’y a rien à renvoyer.' }
  }

  const manquants = elementsManquants(coach, await piecesDuCoach(coach.id))
  if (manquants.length > 0) {
    return {
      ok: false,
      message: 'Ton profil n’est pas encore complet. Ajoute les éléments ci-dessous, puis renvoie-le.',
      manquants,
    }
  }

  const payload = await obtenirPayload()
  try {
    const misAJour = await payload.update({
      collection: 'coachs',
      id: coach.id,
      data: { statut: 'en_attente' },
      depth: 0,
    })
    return { ok: true, coach: misAJour }
  } catch (erreur) {
    payload.logger.error(`Profil coach : envoi en vérification impossible (${nomErreur(erreur)})`)
    return { ok: false, message: MESSAGE_INDISPONIBLE }
  }
}
