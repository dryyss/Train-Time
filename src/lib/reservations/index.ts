import type { Payload, Where } from 'payload'

import {
  DESCRIPTION_LITIGE_MAX,
  DESCRIPTION_LITIGE_MIN,
  MOTIFS_LITIGE,
  STATUTS_LITIGE_OUVERTS,
} from '@/collections/Litiges'
import {
  ADRESSE_RESERVATION_MAX,
  LIEUX_RESERVATION,
  MESSAGE_RESERVATION_MAX,
  ORIGINES_RESERVATION,
  STATUTS_RESERVATION_PAYEE,
} from '@/collections/Reservations'
import { genererCreneaux, type Creneau } from '@/lib/creneaux'
import { calculerRemboursement, type AuteurAnnulation, type RegleAnnulation } from '@/lib/paiement/annulation'
import { calculerCommission, tauxPourReservation } from '@/lib/paiement/commission'
import { obtenirPayload } from '@/lib/payload'
import { lireReglages, type ReglagesTrainTime } from '@/lib/reglages'
import type { Coach, Litige, Media, Paiement, Reservation, Sport, Utilisateur } from '@/payload-types'

import { adresseDuCabinet, estCoachSportif, metierDuCoach } from './metier'
import { avecVerrouCoach, lignes, sql, type RequeteTransaction } from './sql'
import type {
  CodeRefus,
  CreneauxDuCoach,
  DemandeLitige,
  DemandeReservation,
  Echec,
  MouvementAEnregistrer,
  OptionsHorloge,
  OptionsReservation,
  PaiementRecu,
  ReservationCoach,
  ReservationEleve,
  ReservationLue,
  Resultat,
  UtilisateurRef,
} from './types'

export { AIDE_MESSAGE_RESERVATION, MESSAGE_RESERVATION_MAX, ADRESSE_RESERVATION_MAX } from '@/collections/Reservations'
export { MOTIFS_LITIGE, type MotifLitige } from '@/collections/Litiges'
export { METIER_COACH_SPORTIF, estCoachSportif, metierDuCoach, type MetierDuCoach } from './metier'
export type {
  CodeRefus,
  CreneauxDuCoach,
  DemandeLitige,
  DemandeReservation,
  Echec,
  LieuSeance,
  MouvementAEnregistrer,
  OptionsHorloge,
  OptionsReservation,
  OrigineSeance,
  PaiementRecu,
  ReservationCoach,
  ReservationEleve,
  ReservationLue,
  Resultat,
  StatutSeance,
  UtilisateurRef,
} from './types'

/**
 * Réservation d'une séance, du choix du créneau jusqu'à la validation.
 *
 * Toutes les fonctions qui agissent pour quelqu'un prennent l'utilisateur connecté et vérifient que la
 * réservation lui appartient. Elles renvoient `{ ok: true, ... }` ou `{ ok: false, message, code }`.
 * Aucune n'appelle le prestataire de paiement : elles disent ce qu'il faut encaisser, rendre ou verser,
 * et l'appelant s'en charge (`src/lib/paiement`).
 *
 * Chaque changement d'état se fait dans une transaction qui tient un verrou par coach
 * (`avecVerrouCoach`) : deux réservations du même créneau, ou un paiement et une annulation
 * en même temps, passent l'un après l'autre.
 *
 * « Coach » désigne ici tout professionnel de la collection `coachs` : coach sportif ou spécialiste.
 */

/** Durée pendant laquelle une réservation non payée garde le créneau (paramètre de `reserver`). */
export const DUREE_BLOCAGE_MINUTES_DEFAUT = 30
/** Nombre de réservations non payées qu'un élève peut avoir en même temps (paramètre de `reserver`). */
export const MAX_RESERVATIONS_EN_ATTENTE_DEFAUT = 3

const MINUTE = 60_000
const HEURE = 60 * MINUTE
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const echec = (code: CodeRefus, message: string, montantARembourser?: number): Echec => ({
  ok: false,
  code,
  message,
  ...(montantARembourser === undefined ? {} : { montantARembourser }),
})

const INTROUVABLE = echec('introuvable', 'Cette réservation est introuvable.')
const INDISPONIBLE = echec(
  'indisponible',
  "L'opération n'a pas abouti pour le moment. Réessaie dans quelques minutes.",
)
const SUSPENDU = echec('compte_suspendu', 'Ton compte est suspendu. Écris-nous pour en savoir plus.')
const COACH_INDISPONIBLE = echec(
  'coach_indisponible',
  "Ce professionnel n'est pas disponible à la réservation pour le moment.",
)

const nomErreur = (erreur: unknown) => (erreur instanceof Error ? erreur.name : 'erreur inconnue')
const idDe = (valeur: string | { id: string }): string => (typeof valeur === 'string' ? valeur : valeur.id)
const objet = <T extends { id: string }>(valeur: string | T | null | undefined): T | null =>
  valeur && typeof valeur === 'object' ? valeur : null
const horloge = (options?: OptionsHorloge): Date => options?.maintenant ?? new Date()
const estUuid = (valeur: unknown): valeur is string => typeof valeur === 'string' && UUID.test(valeur)
const estPayee = (reservation: Pick<Reservation, 'statut'>): boolean =>
  (STATUTS_RESERVATION_PAYEE as readonly string[]).includes(reservation.statut)

function enDate(valeur: unknown): Date | null {
  const date = valeur instanceof Date ? valeur : typeof valeur === 'string' ? new Date(valeur) : null
  return date && !Number.isNaN(date.getTime()) ? date : null
}

async function lire(
  payload: Payload,
  reservationId: string,
  req?: RequeteTransaction,
): Promise<Reservation | null> {
  if (!estUuid(reservationId)) return null
  return payload.findByID({ collection: 'reservations', id: reservationId, depth: 0, disableErrors: true, req })
}

async function coachDe(payload: Payload, utilisateur: UtilisateurRef): Promise<Coach | null> {
  const { docs } = await payload.find({
    collection: 'coachs',
    where: { utilisateur: { equals: utilisateur.id } },
    limit: 1,
    depth: 0,
  })
  return docs[0] ?? null
}

/** Rôle de la personne sur cette réservation, ou `null` si elle ne lui appartient pas. */
async function roleSur(
  payload: Payload,
  utilisateur: UtilisateurRef,
  reservation: Reservation,
): Promise<AuteurAnnulation | null> {
  if (idDe(reservation.eleve) === utilisateur.id) return 'eleve'
  const coach = await coachDe(payload, utilisateur)
  return coach && coach.id === idDe(reservation.coach) ? 'coach' : null
}

/** Les réservations qui gardent encore leur créneau : payées, ou en attente de paiement non expirées. */
function clauseActives(maintenant: Date): Where {
  return {
    or: [
      { statut: { in: [...STATUTS_RESERVATION_PAYEE] } },
      {
        and: [
          { statut: { equals: 'en_attente_paiement' } },
          { expireLe: { greater_than: maintenant.toISOString() } },
        ],
      },
    ],
  }
}

async function creneauxDe(
  payload: Payload,
  coach: Coach,
  reglages: ReglagesTrainTime,
  maintenant: Date,
  req?: RequeteTransaction,
): Promise<Creneau[]> {
  const { docs } = await payload.find({
    collection: 'reservations',
    where: {
      and: [
        { coach: { equals: coach.id } },
        { fin: { greater_than: maintenant.toISOString() } },
        clauseActives(maintenant),
      ],
    },
    pagination: false,
    depth: 0,
    select: { debut: true, fin: true },
    req,
  })
  return genererCreneaux({
    disponibilites: coach.disponibilites ?? [],
    dureeMinutes: coach.dureeSeance ?? 0,
    reservationsExistantes: docs,
    maintenant,
    delaiMinHeures: reglages.reservationDelaiMinHeures,
    horizonJours: reglages.reservationHorizonJours,
  })
}

/** Le professionnel peut être réservé : vérifié, avec un tarif et une durée. */
function reservable(coach: Coach | null): coach is Coach & { tarifSeance: number; dureeSeance: number } {
  return (
    coach?.statut === 'verifie' &&
    typeof coach.tarifSeance === 'number' &&
    Number.isInteger(coach.tarifSeance) &&
    coach.tarifSeance > 0 &&
    typeof coach.dureeSeance === 'number' &&
    coach.dureeSeance > 0
  )
}

async function lireCoach(payload: Payload, coachId: string): Promise<Coach | null> {
  if (!estUuid(coachId)) return null
  return payload.findByID({ collection: 'coachs', id: coachId, depth: 0, disableErrors: true })
}

/**
 * Créneaux réellement réservables d'un professionnel vérifié : ses disponibilités, moins ses réservations
 * payées ou en attente de paiement, dans les délais des réglages.
 */
export async function creneauxDisponibles(
  coachId: string,
  options?: OptionsHorloge,
): Promise<Resultat<CreneauxDuCoach>> {
  const payload = await obtenirPayload()
  try {
    const coach = await lireCoach(payload, coachId)
    if (!reservable(coach)) return COACH_INDISPONIBLE
    const creneaux = await creneauxDe(payload, coach, await lireReglages(), horloge(options))
    return { ok: true, creneaux, dureeMinutes: coach.dureeSeance, tarifSeance: coach.tarifSeance }
  } catch (erreur) {
    payload.logger.error(`Créneaux : lecture impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}

/**
 * Réserve un créneau. La réservation est créée en `en_attente_paiement` : elle garde le créneau
 * pendant `dureeBlocageMinutes`, le temps de payer.
 *
 * Sont figés sur la réservation : le prix du professionnel, le taux de commission des réglages (selon
 * le métier et l'origine), la commission, la part du professionnel et la règle d'annulation.
 * Le lieu est toujours un lieu que le professionnel a déclaré : jamais de salle de l'élève sans sa
 * déclaration, et jamais pour un spécialiste.
 */
export async function reserver(
  eleve: UtilisateurRef,
  demande: DemandeReservation,
  options?: OptionsReservation,
): Promise<Resultat<{ reservation: Reservation }>> {
  if (eleve.suspendu) return SUSPENDU

  const maintenant = horloge(options)
  const debut = enDate(demande.debut)
  if (!debut) return echec('invalide', 'Choisis un créneau dans la liste proposée.')
  if (!LIEUX_RESERVATION.includes(demande.lieu)) return echec('invalide', 'Choisis le lieu de la séance.')
  const origine = demande.origine ?? 'plateforme'
  if (!ORIGINES_RESERVATION.includes(origine)) {
    return echec('invalide', 'Cette réservation ne peut pas être enregistrée.')
  }

  const message = demande.message?.trim() || null
  if (message && message.length > MESSAGE_RESERVATION_MAX) {
    return echec('invalide', `Ton message peut faire ${MESSAGE_RESERVATION_MAX} caractères au maximum.`)
  }
  const adresseSaisie = demande.adresse?.trim() || null
  if (adresseSaisie && adresseSaisie.length > ADRESSE_RESERVATION_MAX) {
    return echec('invalide', `L'adresse peut faire ${ADRESSE_RESERVATION_MAX} caractères au maximum.`)
  }

  const blocage = options?.dureeBlocageMinutes ?? DUREE_BLOCAGE_MINUTES_DEFAUT
  const maxEnAttente = options?.maxEnAttente ?? MAX_RESERVATIONS_EN_ATTENTE_DEFAUT
  const payload = await obtenirPayload()

  try {
    const coach = await lireCoach(payload, demande.coachId)
    if (!reservable(coach)) return COACH_INDISPONIBLE
    if (idDe(coach.utilisateur) === eleve.id) {
      return echec('propre_coach', 'Tu ne peux pas réserver une séance avec toi-même.')
    }

    // Le sport n'est obligatoire que pour un coach sportif. S'il est donné, il doit être sur la fiche.
    const sportif = estCoachSportif(coach)
    const sportId = demande.sportId || null
    if (sportif && !sportId) return echec('sport_non_propose', 'Choisis un sport proposé par ce coach.')
    if (sportId && !(estUuid(sportId) && (coach.sports ?? []).some((sport) => idDe(sport) === sportId))) {
      return echec('sport_non_propose', 'Ce sport n’est pas proposé sur cette fiche. Choisis-en un dans la liste.')
    }

    if (demande.lieu === 'salle_client' && !sportif) {
      return echec('lieu_non_propose', 'La salle de l’élève est réservée aux séances avec un coach sportif.')
    }
    if (!(coach.lieux ?? []).some((lieu) => lieu === demande.lieu)) {
      return echec(
        'lieu_non_propose',
        demande.lieu === 'salle_client'
          ? "Ce coach n'a pas déclaré pouvoir exercer dans la salle de l'élève. Choisis un des lieux de sa fiche."
          : demande.lieu === 'cabinet'
            ? 'Ce professionnel ne reçoit pas en cabinet. Choisis un des lieux de sa fiche.'
            : 'Ce lieu n’est pas proposé sur cette fiche. Choisis un des lieux de la liste.',
      )
    }

    let adresse: string | null = adresseSaisie
    if (demande.lieu === 'visio') adresse = null
    if (demande.lieu === 'cabinet') {
      // L'adresse du cabinet vient de la fiche du professionnel, jamais de l'élève.
      adresse = adresseDuCabinet(coach)
      if (!adresse) {
        return echec('lieu_non_propose', "Ce professionnel n'a pas encore indiqué l'adresse de son cabinet.")
      }
    }
    if ((demande.lieu === 'domicile' || demande.lieu === 'exterieur') && !adresse) {
      return echec(
        'adresse_obligatoire',
        demande.lieu === 'domicile'
          ? "Indique l'adresse où le coach doit venir."
          : "Indique l'adresse du lieu de rendez-vous.",
      )
    }

    const reglages = await lireReglages()
    // Coach sportif : taux selon l'origine. Spécialiste : `tauxCommissionSpecialiste`. Toujours lu dans les réglages.
    const tauxCommission = tauxPourReservation({ origine, metier: metierDuCoach(coach) }, reglages)
    const prix = coach.tarifSeance
    const { commission, montantCoach } = calculerCommission({ prix, tauxPourcent: tauxCommission })
    const politiqueAnnulation = coach.politiqueAnnulation ?? 'moderee'
    const regleAnnulation = reglages.annulation[politiqueAnnulation]

    const { totalDocs: enAttente } = await payload.count({
      collection: 'reservations',
      where: {
        and: [
          { eleve: { equals: eleve.id } },
          { statut: { equals: 'en_attente_paiement' } },
          { expireLe: { greater_than: maintenant.toISOString() } },
        ],
      },
    })
    if (enAttente >= maxEnAttente) {
      return echec(
        'trop_de_reservations_en_attente',
        `Tu as déjà ${enAttente} réservations en attente de paiement. Paie-les ou annule-les avant d'en faire une autre.`,
      )
    }

    return await avecVerrouCoach(payload, coach.id, async (req) => {
      // Sous le verrou : les créneaux tiennent compte de toutes les réservations déjà validées en base.
      const creneaux = await creneauxDe(payload, coach, reglages, maintenant, req)
      const creneau = creneaux.find((propose) => propose.debut.getTime() === debut.getTime())
      if (!creneau) {
        return echec('creneau_indisponible', "Ce créneau n'est plus disponible. Choisis-en un autre.")
      }
      const reservation = await payload.create({
        collection: 'reservations',
        data: {
          statut: 'en_attente_paiement',
          eleve: eleve.id,
          coach: coach.id,
          sport: sportId,
          debut: creneau.debut.toISOString(),
          fin: creneau.fin.toISOString(),
          lieu: demande.lieu,
          adresse,
          message,
          prix,
          origine,
          tauxCommission,
          commission,
          montantCoach,
          politiqueAnnulation,
          regleAnnulation: {
            totalJusquaHeures: regleAnnulation.totalJusquaHeures,
            partielJusquaHeures: regleAnnulation.partielJusquaHeures,
            partielPourcentage: regleAnnulation.partielPourcentage,
          },
          expireLe: new Date(maintenant.getTime() + blocage * MINUTE).toISOString(),
        },
        depth: 0,
        req,
      })
      return { ok: true as const, reservation }
    })
  } catch (erreur) {
    payload.logger.error(`Réservation : création impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}

/**
 * Passe à `expiree` les réservations jamais payées dont la garde du créneau est finie.
 * À lancer régulièrement (tâche planifiée). Une seule instruction SQL : un paiement confirmé au même
 * moment n'est jamais écrasé.
 */
export async function expirerReservationsNonPayees(
  options?: OptionsHorloge,
): Promise<Resultat<{ expirees: string[] }>> {
  const payload = await obtenirPayload()
  try {
    const expirees = await lignes<{ id: string }>(
      payload,
      sql`
        update reservations
        set statut = 'expiree', updated_at = now()
        where statut = 'en_attente_paiement' and expire_le <= ${horloge(options).toISOString()}::timestamptz
        returning id
      `,
    )
    return { ok: true, expirees: expirees.map((ligne) => ligne.id) }
  } catch (erreur) {
    payload.logger.error(`Réservations : expiration impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}

/** Lit la réservation, prend le verrou de son coach, la relit, puis exécute `action` dans la transaction. */
async function sousVerrou<T>(
  reservationId: string,
  action: (contexte: { payload: Payload; reservation: Reservation; req: RequeteTransaction }) => Promise<Resultat<T>>,
): Promise<Resultat<T>> {
  const payload = await obtenirPayload()
  try {
    const apercu = await lire(payload, reservationId)
    if (!apercu) return INTROUVABLE
    return await avecVerrouCoach(payload, idDe(apercu.coach), async (req) => {
      const reservation = await lire(payload, reservationId, req)
      if (!reservation) return INTROUVABLE
      return action({ payload, reservation, req })
    })
  } catch (erreur) {
    payload.logger.error(`Réservation : opération impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}

async function mouvementDeLEvenement(
  payload: Payload,
  evenementId: string,
  req?: RequeteTransaction,
): Promise<Paiement | null> {
  const { docs } = await payload.find({
    collection: 'paiements',
    where: { evenementId: { equals: evenementId } },
    limit: 1,
    depth: 0,
    req,
  })
  return docs[0] ?? null
}

async function ecrireMouvement(
  payload: Payload,
  req: RequeteTransaction,
  mouvement: MouvementAEnregistrer,
): Promise<Paiement> {
  return payload.create({
    collection: 'paiements',
    data: {
      reservation: mouvement.reservationId,
      type: mouvement.type,
      montant: mouvement.montant,
      statut: mouvement.statut,
      prestataire: mouvement.prestataire,
      reference: mouvement.reference ?? null,
      evenementId: mouvement.evenementId ?? null,
      details: mouvement.details ?? null,
    },
    depth: 0,
    req,
  })
}

/**
 * Écrit une ligne dans le journal des paiements (versement libéré, remboursement fait, échec).
 * Idempotent quand `evenementId` est donné : le même événement ne produit qu'une ligne.
 * À appeler par le code qui vient de parler au prestataire de paiement.
 */
export async function enregistrerMouvement(
  mouvement: MouvementAEnregistrer,
): Promise<Resultat<{ paiement: Paiement; dejaEnregistre: boolean }>> {
  if (!Number.isInteger(mouvement.montant) || mouvement.montant < 0) {
    return echec('invalide', 'Un montant est un nombre entier de centimes, positif ou nul.')
  }
  return sousVerrou<{ paiement: Paiement; dejaEnregistre: boolean }>(mouvement.reservationId, async ({ payload, req }) => {
    if (mouvement.evenementId) {
      const existant = await mouvementDeLEvenement(payload, mouvement.evenementId, req)
      if (existant) return { ok: true, paiement: existant, dejaEnregistre: true }
    }
    return { ok: true, paiement: await ecrireMouvement(payload, req, mouvement), dejaEnregistre: false }
  })
}

/**
 * Le paiement de l'élève est arrivé (webhook du prestataire) : la réservation passe à `confirmee`.
 *
 * Idempotente : un même `evenementId` ne produit qu'une ligne dans `paiements`, et un second appel
 * renvoie `dejaTraite: true` sans rien refaire.
 *
 * Si l'argent est arrivé mais que la réservation ne peut pas être confirmée (montant différent du prix,
 * créneau repris après l'expiration, réservation annulée ou déjà payée), le mouvement est quand même
 * journalisé et la réponse porte `montantARembourser` : l'appelant rend cette somme à l'élève.
 */
export async function marquerPayee(
  reservationId: string,
  paiement: PaiementRecu,
  options?: OptionsHorloge,
): Promise<Resultat<{ reservation: Reservation; dejaTraite: boolean }>> {
  if (!paiement.evenementId || !paiement.reference) {
    return echec('invalide', 'Le paiement reçu est incomplet : il manque sa référence ou son événement.')
  }
  if (paiement.montant !== null && (!Number.isInteger(paiement.montant) || paiement.montant < 0)) {
    return echec('invalide', 'Le montant reçu est invalide.')
  }
  const maintenant = horloge(options)

  return sousVerrou(reservationId, async ({ payload, reservation, req }) => {
    if (await mouvementDeLEvenement(payload, paiement.evenementId, req)) {
      return { ok: true, reservation, dejaTraite: true }
    }

    const encaisse = paiement.montant ?? reservation.prix
    const journaliser = (anomalie?: string) =>
      ecrireMouvement(payload, req, {
        reservationId: reservation.id,
        type: 'encaissement',
        montant: encaisse,
        statut: 'reussi',
        prestataire: paiement.prestataire,
        reference: paiement.reference,
        evenementId: paiement.evenementId,
        details: {
          ...(anomalie ? { anomalie } : {}),
          ...(paiement.montant === null ? { montantNonCommunique: true } : {}),
        },
      })
    const aRendre = async (code: CodeRefus, anomalie: string, message: string) => {
      await journaliser(anomalie)
      return echec(code, message, encaisse)
    }

    if (paiement.montant !== null && paiement.montant !== reservation.prix) {
      return aRendre(
        'montant_incorrect',
        'montant_different_du_prix',
        'Le montant encaissé ne correspond pas au prix de la séance : la réservation n’est pas confirmée.',
      )
    }

    if (estPayee(reservation)) {
      // Deux événements du prestataire pour un seul paiement : rien à refaire.
      if (reservation.referencePaiement === paiement.reference) return { ok: true, reservation, dejaTraite: true }
      return aRendre('deja_payee', 'reservation_deja_payee', 'Cette réservation est déjà payée.')
    }
    if (reservation.statut === 'annulee_eleve' || reservation.statut === 'annulee_coach') {
      return aRendre('statut', 'reservation_annulee', 'Cette réservation a été annulée avant le paiement.')
    }

    const gardeFinie =
      reservation.statut === 'expiree' ||
      !reservation.expireLe ||
      new Date(reservation.expireLe).getTime() <= maintenant.getTime()
    if (gardeFinie) {
      // Le créneau n'était plus gardé : on ne confirme que si personne ne l'a pris entre-temps.
      const { totalDocs } = await payload.count({
        collection: 'reservations',
        where: {
          and: [
            { coach: { equals: idDe(reservation.coach) } },
            { id: { not_equals: reservation.id } },
            { debut: { less_than: reservation.fin } },
            { fin: { greater_than: reservation.debut } },
            clauseActives(maintenant),
          ],
        },
        req,
      })
      if (totalDocs > 0) {
        return aRendre(
          'creneau_indisponible',
          'creneau_repris_apres_expiration',
          'Le paiement est arrivé trop tard : le créneau a été pris par quelqu’un d’autre.',
        )
      }
    }

    await journaliser()
    const confirmee = await payload.update({
      collection: 'reservations',
      id: reservation.id,
      data: {
        statut: 'confirmee',
        payeeLe: maintenant.toISOString(),
        referencePaiement: paiement.reference,
      },
      depth: 0,
      req,
    })
    return { ok: true, reservation: confirmee, dejaTraite: false }
  })
}

/**
 * La page de paiement a expiré sans paiement (événement `paiement_expire`) : le créneau est libéré
 * tout de suite, sans attendre `expirerReservationsNonPayees`. Sans effet sur une réservation payée.
 */
export async function expirerReservation(reservationId: string): Promise<Resultat<{ reservation: Reservation }>> {
  return sousVerrou(reservationId, async ({ payload, reservation, req }) => {
    if (reservation.statut !== 'en_attente_paiement') return { ok: true, reservation }
    const expiree = await payload.update({
      collection: 'reservations',
      id: reservation.id,
      data: { statut: 'expiree' },
      depth: 0,
      req,
    })
    return { ok: true, reservation: expiree }
  })
}

/** Ce qu'une annulation faite maintenant rendrait à l'élève, ou le refus si elle n'est plus possible. */
function remboursementSiAnnulation(
  reservation: Reservation,
  annulePar: AuteurAnnulation,
  maintenant: Date,
): Echec | { ok: true; pourcentage: number; montantRembourse: number } {
  if (reservation.statut !== 'en_attente_paiement' && reservation.statut !== 'confirmee') {
    return echec('statut', 'Cette réservation ne peut plus être annulée.')
  }
  if (new Date(reservation.debut).getTime() <= maintenant.getTime()) {
    return echec(
      'trop_tard',
      'La séance a déjà commencé : elle ne peut plus être annulée. En cas de problème, ouvre un litige.',
    )
  }
  // Rien n'a été encaissé : rien à rendre.
  if (reservation.statut === 'en_attente_paiement') return { ok: true, pourcentage: 0, montantRembourse: 0 }

  const regle: RegleAnnulation = reservation.regleAnnulation
  const { pourcentage, montantRembourse } = calculerRemboursement({
    prix: reservation.prix,
    debut: reservation.debut,
    maintenant,
    politique: reservation.politiqueAnnulation,
    // La règle vue par l'élève au moment de réserver, pas celle des réglages d'aujourd'hui.
    regles: { souple: regle, moderee: regle, stricte: regle },
    annulePar,
  })
  return { ok: true, pourcentage, montantRembourse }
}

/**
 * Ce que rendrait une annulation faite maintenant, sans rien modifier : à afficher avant de confirmer.
 * Mêmes refus que `annulerReservation` (réservation d'un autre, séance commencée, déjà annulée).
 * Pour une réservation pas encore payée : 0 % et 0 centime, rien n'a été encaissé.
 */
export async function apercuRemboursement(
  utilisateur: UtilisateurRef,
  reservationId: string,
  options?: OptionsHorloge,
): Promise<Resultat<{ pourcentage: number; montantRembourse: number; annulePar: AuteurAnnulation }>> {
  const payload = await obtenirPayload()
  try {
    const reservation = await lire(payload, reservationId)
    if (!reservation) return INTROUVABLE
    const annulePar = await roleSur(payload, utilisateur, reservation)
    if (!annulePar) return INTROUVABLE
    const remboursement = remboursementSiAnnulation(reservation, annulePar, horloge(options))
    return remboursement.ok ? { ...remboursement, annulePar } : remboursement
  } catch (erreur) {
    payload.logger.error(`Réservation : aperçu du remboursement impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}

/**
 * Annule une réservation, par l'élève ou par le professionnel à qui elle appartient, avant le début
 * de la séance.
 *
 * Le remboursement suit la règle figée sur la réservation : si le professionnel annule, tout est rendu.
 * N'appelle pas le prestataire : `montantARembourser` (en centimes) dit ce que l'appelant doit rendre
 * à l'élève. Zéro pour une réservation qui n'avait pas encore été payée.
 */
export async function annulerReservation(
  utilisateur: UtilisateurRef,
  reservationId: string,
  options?: OptionsHorloge,
): Promise<
  Resultat<{
    reservation: Reservation
    annulePar: AuteurAnnulation
    montantARembourser: number
    /** Part du prix rendue à l'élève, en %. */
    pourcentageRembourse: number
  }>
> {
  if (utilisateur.suspendu) return SUSPENDU
  const maintenant = horloge(options)

  return sousVerrou(reservationId, async ({ payload, reservation, req }) => {
    const annulePar = await roleSur(payload, utilisateur, reservation)
    if (!annulePar) return INTROUVABLE

    const remboursement = remboursementSiAnnulation(reservation, annulePar, maintenant)
    if (!remboursement.ok) return remboursement
    const montantARembourser = remboursement.montantRembourse
    const pourcentageRembourse = remboursement.pourcentage

    const annulee = await payload.update({
      collection: 'reservations',
      id: reservation.id,
      data: {
        statut: annulePar === 'eleve' ? 'annulee_eleve' : 'annulee_coach',
        annuleeLe: maintenant.toISOString(),
        montantRembourse: montantARembourser,
      },
      depth: 0,
      req,
    })
    return { ok: true, reservation: annulee, annulePar, montantARembourser, pourcentageRembourse }
  })
}

/**
 * L'élève confirme que la séance a eu lieu : la réservation passe à `terminee`.
 * Renvoie les réservations dont le versement au professionnel doit être libéré (l'appelant s'en charge).
 */
export async function confirmerSeance(
  eleve: UtilisateurRef,
  reservationId: string,
  options?: OptionsHorloge,
): Promise<Resultat<{ reservation: Reservation; versementsALiberer: Reservation[] }>> {
  if (eleve.suspendu) return SUSPENDU
  const maintenant = horloge(options)

  return sousVerrou(reservationId, async ({ payload, reservation, req }) => {
    if (idDe(reservation.eleve) !== eleve.id) return INTROUVABLE
    if (reservation.statut === 'terminee') return echec('deja_fait', 'Cette séance est déjà validée.')
    if (reservation.statut !== 'confirmee') {
      return echec('statut', 'Seule une séance payée peut être validée.')
    }
    if (new Date(reservation.debut).getTime() > maintenant.getTime()) {
      return echec('trop_tot', "Tu pourras valider la séance une fois qu'elle aura eu lieu.")
    }
    const terminee = await payload.update({
      collection: 'reservations',
      id: reservation.id,
      data: { statut: 'terminee', termineeLe: maintenant.toISOString() },
      depth: 0,
      req,
    })
    return { ok: true, reservation: terminee, versementsALiberer: [terminee] }
  })
}

/**
 * Valide les séances payées restées sans réponse de l'élève après le délai des réglages
 * (`delaiValidationAutoHeures` après la fin de la séance), sauf s'il y a un litige ouvert.
 * À lancer régulièrement (tâche planifiée). Renvoie les réservations dont le versement doit être libéré.
 */
export async function validerSeancesAutomatiquement(
  options?: OptionsHorloge & { limite?: number },
): Promise<Resultat<{ versementsALiberer: Reservation[] }>> {
  const maintenant = horloge(options)
  const payload = await obtenirPayload()
  try {
    const { delaiValidationAutoHeures } = await lireReglages()
    const limiteFin = new Date(maintenant.getTime() - delaiValidationAutoHeures * HEURE)
    const { docs } = await payload.find({
      collection: 'reservations',
      where: { and: [{ statut: { equals: 'confirmee' } }, { fin: { less_than_equal: limiteFin.toISOString() } }] },
      sort: 'fin',
      limit: options?.limite ?? 200,
      depth: 0,
      select: {},
    })

    const versementsALiberer: Reservation[] = []
    for (const { id } of docs) {
      const resultat = await sousVerrou<{ reservation: Reservation | null }>(id, async ({ reservation, req }) => {
        // Relue sous le verrou : l'élève a pu annuler, valider ou ouvrir un litige entre-temps.
        if (reservation.statut !== 'confirmee' || new Date(reservation.fin).getTime() > limiteFin.getTime()) {
          return { ok: true, reservation: null }
        }
        const { totalDocs: litiges } = await payload.count({
          collection: 'litiges',
          where: {
            and: [{ reservation: { equals: reservation.id } }, { statut: { in: [...STATUTS_LITIGE_OUVERTS] } }],
          },
          req,
        })
        if (litiges > 0) return { ok: true, reservation: null }
        const terminee = await payload.update({
          collection: 'reservations',
          id: reservation.id,
          data: { statut: 'terminee', termineeLe: maintenant.toISOString() },
          depth: 0,
          req,
        })
        return { ok: true, reservation: terminee }
      })
      if (resultat.ok && resultat.reservation) versementsALiberer.push(resultat.reservation)
    }
    return { ok: true, versementsALiberer }
  } catch (erreur) {
    payload.logger.error(`Réservations : validation automatique impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}

/**
 * Ouvre un litige, par l'élève ou par le professionnel de la réservation. Possible sur une séance payée
 * qui a commencé, ou sur une séance terminée depuis moins de `delaiHeures` (par défaut : le délai de
 * validation automatique des réglages, 48 h). La réservation passe à `litige`.
 *
 * `versementDejaLibere` vaut vrai si la séance était déjà terminée : la part du professionnel a pu partir.
 */
export async function ouvrirLitige(
  utilisateur: UtilisateurRef,
  reservationId: string,
  demande: DemandeLitige,
  options?: OptionsHorloge & { delaiHeures?: number },
): Promise<Resultat<{ litige: Litige; reservation: Reservation; versementDejaLibere: boolean }>> {
  if (utilisateur.suspendu) return SUSPENDU
  if (!MOTIFS_LITIGE.some((motif) => motif.value === demande.motif)) {
    return echec('invalide', 'Choisis le motif du litige dans la liste.')
  }
  const description = typeof demande.description === 'string' ? demande.description.trim() : ''
  if (description.length < DESCRIPTION_LITIGE_MIN) {
    return echec('invalide', 'Décris ce qui s’est passé en quelques phrases.')
  }
  if (description.length > DESCRIPTION_LITIGE_MAX) {
    return echec('invalide', `Ta description peut faire ${DESCRIPTION_LITIGE_MAX} caractères au maximum.`)
  }
  const maintenant = horloge(options)

  let delaiHeures = options?.delaiHeures
  if (delaiHeures === undefined) {
    try {
      delaiHeures = (await lireReglages()).delaiValidationAutoHeures
    } catch {
      return INDISPONIBLE
    }
  }
  const delai = delaiHeures

  return sousVerrou(reservationId, async ({ payload, reservation, req }) => {
    if (!(await roleSur(payload, utilisateur, reservation))) return INTROUVABLE

    if (reservation.statut === 'litige') return echec('deja_fait', 'Un litige est déjà ouvert sur cette séance.')
    if (reservation.statut !== 'confirmee' && reservation.statut !== 'terminee') {
      return echec('statut', 'Un litige ne peut être ouvert que sur une séance payée.')
    }
    if (reservation.statut === 'confirmee' && new Date(reservation.debut).getTime() > maintenant.getTime()) {
      return echec(
        'trop_tot',
        "La séance n'a pas encore eu lieu. Si tu ne peux pas y aller, annule la réservation.",
      )
    }
    if (reservation.statut === 'terminee') {
      const terminee = enDate(reservation.termineeLe)
      if (!terminee || maintenant.getTime() - terminee.getTime() >= delai * HEURE) {
        return echec('trop_tard', `Le délai de ${delai} heures pour ouvrir un litige est dépassé. Écris-nous.`)
      }
    }

    const litige = await payload.create({
      collection: 'litiges',
      data: {
        reservation: reservation.id,
        ouvertPar: utilisateur.id,
        motif: demande.motif,
        description,
        statut: 'ouvert',
        statutReservationAvant: reservation.statut,
      },
      depth: 0,
      req,
    })
    const enLitige = await payload.update({
      collection: 'reservations',
      id: reservation.id,
      data: { statut: 'litige' },
      depth: 0,
      req,
    })
    return { ok: true, litige, reservation: enLitige, versementDejaLibere: reservation.statut === 'terminee' }
  })
}

// ---------------------------------------------------------------------------------------------
// Lecture : ce que chacun a le droit de voir
// ---------------------------------------------------------------------------------------------

const texte = (valeur: string | null | undefined): string | null => valeur?.trim() || null

function commun(reservation: Reservation) {
  const sport = objet<Sport>(reservation.sport)
  return {
    id: reservation.id,
    statut: reservation.statut,
    debut: reservation.debut,
    fin: reservation.fin,
    lieu: reservation.lieu,
    sport: sport ? { id: sport.id, nom: sport.nom, slug: sport.slug } : null,
    prix: reservation.prix,
    politiqueAnnulation: reservation.politiqueAnnulation,
    regleAnnulation: {
      totalJusquaHeures: reservation.regleAnnulation.totalJusquaHeures,
      partielJusquaHeures: reservation.regleAnnulation.partielJusquaHeures,
      partielPourcentage: reservation.regleAnnulation.partielPourcentage,
    },
    creeLe: reservation.createdAt,
    expireLe: reservation.expireLe ?? null,
    payeeLe: reservation.payeeLe ?? null,
    termineeLe: reservation.termineeLe ?? null,
    annuleeLe: reservation.annuleeLe ?? null,
    montantRembourse: reservation.montantRembourse ?? null,
  }
}

async function vuesEleve(payload: Payload, reservations: Reservation[]): Promise<ReservationEleve[]> {
  if (reservations.length === 0) return []
  const coachs = reservations.map((reservation) => objet<Coach>(reservation.coach))
  const idsPhotos = [
    ...new Set(coachs.flatMap((coach) => (coach?.photo ? [idDe(coach.photo)] : []))),
  ]
  const photos = new Map<string, Media>()
  if (idsPhotos.length > 0) {
    const { docs } = await payload.find({
      collection: 'media',
      where: { id: { in: idsPhotos } },
      pagination: false,
      depth: 0,
    })
    for (const photo of docs) photos.set(photo.id, photo)
  }
  const { docs: avis } = await payload.find({
    collection: 'avis',
    where: { reservation: { in: reservations.map((reservation) => reservation.id) } },
    pagination: false,
    depth: 0,
    select: { reservation: true, note: true },
  })
  const avisParReservation = new Map(avis.map((un) => [idDe(un.reservation), { id: un.id, note: un.note }]))

  return reservations.map((reservation, rang) => {
    const coach = coachs[rang] ?? null
    const photo = coach?.photo ? photos.get(idDe(coach.photo)) : undefined
    // L'adresse du cabinet n'est communiquée à l'élève qu'une fois la réservation payée.
    const adresseVisible = reservation.lieu !== 'cabinet' || estPayee(reservation)
    return {
      ...commun(reservation),
      adresse: adresseVisible ? texte(reservation.adresse) : null,
      message: texte(reservation.message),
      coach: coach
        ? {
            id: coach.id,
            slug: coach.slug,
            nomAffiche: coach.nomAffiche,
            metier: metierDuCoach(coach),
            ville: texte(coach.ville),
            photo: photo?.url ? { url: photo.url, alt: photo.alt } : null,
          }
        : null,
      avis: avisParReservation.get(reservation.id) ?? null,
    }
  })
}

function vueCoach(reservation: Reservation): ReservationCoach {
  // L'adresse donnée par l'élève, son message et son nom ne sont montrés qu'une fois la séance payée.
  // L'adresse d'un cabinet est celle du professionnel lui-même : il la voit toujours.
  const payee = estPayee(reservation)
  const eleve = objet<Utilisateur>(reservation.eleve)
  return {
    ...commun(reservation),
    adresse: payee || reservation.lieu === 'cabinet' ? texte(reservation.adresse) : null,
    message: payee ? texte(reservation.message) : null,
    eleve: { prenom: texte(eleve?.prenom), nom: payee ? texte(eleve?.nom) : null },
    origine: reservation.origine,
    tauxCommission: reservation.tauxCommission,
    commission: reservation.commission,
    montantCoach: reservation.montantCoach,
  }
}

const LIMITE_LISTE = 200

/** Les réservations de l'élève, de la plus récente à la plus ancienne (200 au plus). */
export async function mesReservations(
  utilisateur: UtilisateurRef,
): Promise<Resultat<{ reservations: ReservationEleve[] }>> {
  const payload = await obtenirPayload()
  try {
    const { docs } = await payload.find({
      collection: 'reservations',
      where: { eleve: { equals: utilisateur.id } },
      sort: '-debut',
      limit: LIMITE_LISTE,
      depth: 1,
    })
    return { ok: true, reservations: await vuesEleve(payload, docs) }
  } catch (erreur) {
    payload.logger.error(`Réservations : lecture impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}

/**
 * Les réservations reçues par le professionnel, de la plus récente à la plus ancienne (200 au plus).
 * L'adresse d'une séance n'apparaît qu'une fois la réservation payée.
 */
export async function reservationsDuCoach(
  utilisateur: UtilisateurRef,
): Promise<Resultat<{ reservations: ReservationCoach[] }>> {
  const payload = await obtenirPayload()
  try {
    const coach = await coachDe(payload, utilisateur)
    if (!coach) return echec('introuvable', "Tu n'as pas encore de profil professionnel.")
    const { docs } = await payload.find({
      collection: 'reservations',
      where: { coach: { equals: coach.id } },
      sort: '-debut',
      limit: LIMITE_LISTE,
      depth: 1,
    })
    return { ok: true, reservations: docs.map(vueCoach) }
  } catch (erreur) {
    payload.logger.error(`Réservations : lecture impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}

/** Une réservation, vue par l'élève ou par le professionnel à qui elle appartient. Introuvable pour tout autre. */
export async function lireReservation(
  utilisateur: UtilisateurRef,
  reservationId: string,
): Promise<Resultat<ReservationLue>> {
  const payload = await obtenirPayload()
  try {
    if (!estUuid(reservationId)) return INTROUVABLE
    const reservation = await payload.findByID({
      collection: 'reservations',
      id: reservationId,
      depth: 1,
      disableErrors: true,
    })
    if (!reservation) return INTROUVABLE
    const role = await roleSur(payload, utilisateur, reservation)
    if (role === 'eleve') {
      const [vue] = await vuesEleve(payload, [reservation])
      return vue ? { ok: true, role, reservation: vue } : INTROUVABLE
    }
    if (role === 'coach') return { ok: true, role, reservation: vueCoach(reservation) }
    return INTROUVABLE
  } catch (erreur) {
    payload.logger.error(`Réservation : lecture impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}
