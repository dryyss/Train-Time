/**
 * Paiement d'une réservation : ouvrir la page de paiement, puis traiter les événements du prestataire.
 * Le vrai webhook et la page de paiement simulé passent par le même chemin (`traiterEvenementPaiement`).
 */
import type { Payload } from 'payload'

import { formaterCreneau } from '@/lib/creneaux/affichage'
import {
  referencePaiementSimule,
  signerEvenementSimule,
  type EvenementPaiement,
  type PrestatairePaiement,
} from '@/lib/paiement'
import { obtenirPayload } from '@/lib/payload'
import { expirerReservation, marquerPayee, type UtilisateurRef } from '@/lib/reservations'
import type { Coach, Reservation } from '@/payload-types'

import { CHEMINS_PARCOURS, absolue } from './chemins'
import {
  INDISPONIBLE,
  INTROUVABLE,
  PAIEMENT_INDISPONIBLE,
  SUSPENDU,
  cleDemande,
  compteUtilisable,
  detailsDe,
  echec,
  estPayee,
  horloge,
  idDe,
  journaliser,
  lireCoach,
  lireReservationBrute,
  lireUtilisateur,
  mouvementParCle,
  nomErreur,
  prestataireActif,
  rembourserEleve,
  simulationActive,
} from './commun'
import { notifierConfirmation, notifierPaiementNonAbouti } from './notifier'
import type { EchecParcours, OptionsParcours, ResultatParcours } from './types'

const DELAI_DEPASSE = echec(
  'Le délai pour payer est dépassé : le créneau a été libéré. Tu peux réserver à nouveau.',
  'trop_tard',
)

/**
 * Compte de paiement du professionnel pour cette réservation, ou `null` s'il ne peut pas être payé.
 * En simulation, le compte simulé est créé au besoin : il n'y a rien à remplir.
 */
async function compteDuProfessionnel(
  payload: Payload,
  prestataire: PrestatairePaiement,
  coach: Coach,
): Promise<string | null> {
  const compte = compteUtilisable(coach, prestataire)
  if (prestataire.nom !== 'simulation') return compte && coach.paiementsActifs ? compte : null
  if (compte && coach.paiementsActifs) return compte

  const comptePro = await lireUtilisateur(payload, idDe(coach.utilisateur))
  if (!comptePro) return null
  const compteId = compte ?? (await prestataire.ouvrirCompteCoach({ coachId: coach.id, email: comptePro.email })).compteId
  await payload.update({
    collection: 'coachs',
    id: coach.id,
    data: { stripeCompteId: compteId, paiementsActifs: true },
    depth: 0,
  })
  return compteId
}

/** Adresse de la page de paiement encore ouverte pour cette réservation, s'il y en a une. */
async function pageOuverte(
  payload: Payload,
  reservationId: string,
  prestataire: PrestatairePaiement,
  maintenant: Date,
): Promise<string | null> {
  const { docs } = await payload.find({
    collection: 'paiements',
    where: {
      and: [
        { reservation: { equals: reservationId } },
        { type: { equals: 'encaissement' } },
        { statut: { equals: 'en_attente' } },
        { prestataire: { equals: prestataire.nom } },
      ],
    },
    sort: '-createdAt',
    limit: 1,
    depth: 0,
  })
  const demande = docs[0]
  if (!demande) return null
  const { url, expireLe } = detailsDe(demande)
  if (typeof url !== 'string' || url === '' || typeof expireLe !== 'string') return null
  return new Date(expireLe).getTime() > maintenant.getTime() ? url : null
}

/**
 * Ouvre la page de paiement d'une réservation en attente et renvoie l'adresse où envoyer l'élève.
 *
 * Refuse une réservation qui n'appartient pas à l'élève, déjà payée, ou dont la garde du créneau est
 * finie. Refuse aussi si le professionnel ne peut pas encore être payé. Une page de paiement encore
 * ouverte est réutilisée : un second clic ne crée pas un second paiement.
 */
export async function demarrerPaiement(
  eleve: UtilisateurRef,
  reservationId: string,
  options?: OptionsParcours,
): Promise<ResultatParcours<{ url: string }>> {
  if (eleve.suspendu) return SUSPENDU
  const maintenant = horloge(options)
  const payload = await obtenirPayload()
  try {
    const reservation = await lireReservationBrute(payload, reservationId)
    if (!reservation || idDe(reservation.eleve) !== eleve.id) return INTROUVABLE
    if (estPayee(reservation)) return echec('Cette réservation est déjà payée.', 'deja_payee')
    if (
      reservation.statut !== 'en_attente_paiement' ||
      !reservation.expireLe ||
      new Date(reservation.expireLe).getTime() <= maintenant.getTime()
    ) {
      return DELAI_DEPASSE
    }

    const prestataire = prestataireActif(options)
    if (!prestataire) return PAIEMENT_INDISPONIBLE

    const coach = await lireCoach(payload, idDe(reservation.coach))
    if (!coach || coach.statut !== 'verifie') {
      return echec("Ce professionnel n'est plus disponible à la réservation.", 'coach_indisponible')
    }
    const compte = await compteDuProfessionnel(payload, prestataire, coach)
    if (!compte) {
      return echec(
        'Ce professionnel ne peut pas encore recevoir de paiement en ligne. Réessaie un peu plus tard.',
        'compte_de_paiement_inactif',
      )
    }

    const ouverte = await pageOuverte(payload, reservation.id, prestataire, maintenant)
    if (ouverte) return { ok: true, url: ouverte }

    const compteEleve = await lireUtilisateur(payload, eleve.id)
    if (!compteEleve) return INTROUVABLE

    const page = absolue(CHEMINS_PARCOURS.reservationEleve(reservation.id))
    const { reference, url } = await prestataire.creerPaiement({
      reservationId: reservation.id,
      montant: reservation.prix,
      commission: reservation.commission,
      compteCoachId: compte,
      libelle: `Séance avec ${coach.nomAffiche}, ${formaterCreneau(reservation.debut)}`,
      emailEleve: compteEleve.email,
      urlSucces: `${page}?paiement=ok`,
      urlAnnulation: `${page}?paiement=annule`,
      expireLe: new Date(reservation.expireLe),
    })

    // La page ouverte est notée au journal : c'est elle qui sera réutilisée au prochain clic.
    await journaliser(payload, {
      reservationId: reservation.id,
      type: 'encaissement',
      montant: reservation.prix,
      statut: 'en_attente',
      prestataire: prestataire.nom,
      reference,
      evenementId: cleDemande(reference),
      details: { url, expireLe: reservation.expireLe },
    })
    return { ok: true, url }
  } catch (erreur) {
    payload.logger.error(`Paiement : ouverture impossible (${nomErreur(erreur)})`)
    return INDISPONIBLE
  }
}

// ---------------------------------------------------------------------------------------------
// Événements du prestataire
// ---------------------------------------------------------------------------------------------

export type ActionEvenement =
  /** Paiement reçu : la réservation vient de passer à `confirmee`. */
  | 'confirmee'
  /** Événement déjà traité : rien n'a été refait. */
  | 'deja_traite'
  /** Paiement reçu mais réservation non confirmable : la somme est rendue à l'élève. */
  | 'rembourse'
  /** Idem, mais le prestataire n'a pas pu rembourser tout de suite : la tâche planifiée rejouera. */
  | 'remboursement_en_attente'
  | 'expiree'
  /** Remboursement fait hors du site (tableau de bord du prestataire) : ajouté au journal. */
  | 'journalise'
  | 'compte_mis_a_jour'
  | 'ignore'

export type ResultatEvenement =
  | { ok: true; action: ActionEvenement }
  /** `aRejouer` : panne passagère, le prestataire doit renvoyer l'événement (réponse 500). */
  | (EchecParcours & { aRejouer: boolean })

const A_REJOUER = { ...INDISPONIBLE, aRejouer: true }

async function rendrePaiementNonConfirme(
  payload: Payload,
  prestataire: PrestatairePaiement,
  evenement: Extract<EvenementPaiement, { type: 'paiement_reussi' }>,
  montant: number,
  premiereFois: boolean,
): Promise<ResultatEvenement> {
  const etat = await rembourserEleve(payload, prestataire, {
    reservationId: evenement.reservationId,
    montant,
    motif: `non_confirme:${evenement.evenementId}`,
    referencePaiement: evenement.reference,
  })
  if (premiereFois) {
    const reservation = await lireReservationBrute(payload, evenement.reservationId)
    if (reservation) await notifierPaiementNonAbouti(payload, reservation, montant)
  }
  return { ok: true, action: etat === 'en_attente' ? 'remboursement_en_attente' : 'rembourse' }
}

async function paiementReussi(
  payload: Payload,
  prestataire: PrestatairePaiement,
  evenement: Extract<EvenementPaiement, { type: 'paiement_reussi' }>,
  options?: OptionsParcours,
): Promise<ResultatEvenement> {
  const resultat = await marquerPayee(
    evenement.reservationId,
    {
      reference: evenement.reference,
      evenementId: evenement.evenementId,
      prestataire: prestataire.nom,
      montant: evenement.montant,
    },
    options,
  )

  if (resultat.ok) {
    if (!resultat.dejaTraite) {
      await notifierConfirmation(payload, resultat.reservation)
      return { ok: true, action: 'confirmee' }
    }
    // Événement rejoué. S'il avait été journalisé avec une anomalie (argent reçu, réservation non
    // confirmable), on s'assure que la somme a bien été rendue : le remboursement est idempotent.
    const ligne = await mouvementParCle(payload, evenement.evenementId)
    if (ligne && typeof detailsDe(ligne).anomalie === 'string' && ligne.montant > 0) {
      return rendrePaiementNonConfirme(payload, prestataire, evenement, ligne.montant, false)
    }
    return { ok: true, action: 'deja_traite' }
  }

  if (typeof resultat.montantARembourser === 'number' && resultat.montantARembourser > 0) {
    return rendrePaiementNonConfirme(payload, prestataire, evenement, resultat.montantARembourser, true)
  }
  if (resultat.code === 'indisponible') return A_REJOUER
  // Réservation inconnue ou événement incomplet : rien à journaliser, un nouvel envoi n'y changerait rien.
  payload.logger.error(`Paiement : événement « paiement_reussi » non rattaché à une réservation (${resultat.code})`)
  return { ok: false, message: resultat.message, code: resultat.code, aRejouer: false }
}

async function paiementExpire(
  payload: Payload,
  evenement: Extract<EvenementPaiement, { type: 'paiement_expire' }>,
): Promise<ResultatEvenement> {
  const avant = await lireReservationBrute(payload, evenement.reservationId)
  if (!avant || avant.statut !== 'en_attente_paiement') return { ok: true, action: 'ignore' }

  // Une page plus récente a pu être ouverte entre-temps : l'expiration de l'ancienne ne libère pas le créneau.
  const { docs } = await payload.find({
    collection: 'paiements',
    where: {
      and: [
        { reservation: { equals: avant.id } },
        { type: { equals: 'encaissement' } },
        { statut: { equals: 'en_attente' } },
      ],
    },
    sort: '-createdAt',
    limit: 1,
    depth: 0,
  })
  const derniere = docs[0]
  if (derniere?.reference && derniere.reference !== evenement.reference) return { ok: true, action: 'ignore' }

  const resultat = await expirerReservation(evenement.reservationId)
  if (!resultat.ok) return resultat.code === 'indisponible' ? A_REJOUER : { ok: true, action: 'ignore' }
  if (resultat.reservation.statut !== 'expiree') return { ok: true, action: 'ignore' }
  await notifierPaiementNonAbouti(payload, resultat.reservation, null)
  return { ok: true, action: 'expiree' }
}

async function paiementRembourse(
  payload: Payload,
  prestataire: PrestatairePaiement,
  evenement: Extract<EvenementPaiement, { type: 'paiement_rembourse' }>,
): Promise<ResultatEvenement> {
  if (await mouvementParCle(payload, evenement.evenementId)) return { ok: true, action: 'deja_traite' }
  const reservation = await lireReservationBrute(payload, evenement.reservationId)
  if (!reservation) return { ok: true, action: 'ignore' }

  // Nos propres remboursements sont déjà au journal. Seul ce qui dépasse (remboursement fait depuis le
  // tableau de bord du prestataire) est ajouté, pour que le journal reste égal à ce qui a été rendu.
  const { docs } = await payload.find({
    collection: 'paiements',
    where: {
      and: [
        { reservation: { equals: reservation.id } },
        { type: { equals: 'remboursement' } },
        { statut: { equals: 'reussi' } },
      ],
    },
    pagination: false,
    depth: 0,
  })
  const dejaJournalise = docs.reduce((total, ligne) => total + ligne.montant, 0)
  const ecart = evenement.montantRembourse - dejaJournalise
  if (ecart <= 0) return { ok: true, action: 'deja_traite' }

  const ecrit = await journaliser(payload, {
    reservationId: reservation.id,
    type: 'remboursement',
    montant: ecart,
    statut: 'reussi',
    prestataire: prestataire.nom,
    reference: evenement.reference,
    evenementId: evenement.evenementId,
    details: { source: 'evenement_du_prestataire', cumul: evenement.montantRembourse, integral: evenement.integral },
  })
  return ecrit ? { ok: true, action: 'journalise' } : A_REJOUER
}

async function compteMisAJour(
  payload: Payload,
  evenement: Extract<EvenementPaiement, { type: 'compte_mis_a_jour' }>,
): Promise<ResultatEvenement> {
  const { docs } = await payload.find({
    collection: 'coachs',
    where: { stripeCompteId: { equals: evenement.compteId } },
    limit: 1,
    depth: 0,
  })
  const coach = docs[0]
  if (!coach) return { ok: true, action: 'ignore' }
  if (Boolean(coach.paiementsActifs) !== evenement.etat.paiementsActifs) {
    await payload.update({
      collection: 'coachs',
      id: coach.id,
      data: { paiementsActifs: evenement.etat.paiementsActifs },
      depth: 0,
    })
  }
  return { ok: true, action: 'compte_mis_a_jour' }
}

/**
 * Traduit un événement du prestataire en actions. Idempotente : le même événement livré deux fois
 * ne confirme, ne rembourse et ne notifie qu'une fois.
 *
 * - `paiement_reussi` : la réservation passe à `confirmee`, l'élève et le professionnel sont prévenus.
 *   Si elle n'est plus payable (créneau repris après expiration, annulée, déjà payée, montant différent),
 *   la somme est rendue à l'élève et le tout est journalisé.
 * - `paiement_expire` : le créneau est libéré.
 * - `paiement_rembourse` : le journal est complété si le prestataire a rendu plus que ce qu'il contient.
 * - `compte_mis_a_jour` : `paiementsActifs` du professionnel est mis à jour.
 * - `ignore` : rien.
 */
export async function traiterEvenementPaiement(
  evenement: EvenementPaiement,
  options?: OptionsParcours,
): Promise<ResultatEvenement> {
  if (evenement.type === 'ignore') return { ok: true, action: 'ignore' }
  const payload = await obtenirPayload()
  try {
    const prestataire = prestataireActif(options)
    if (!prestataire) return { ...PAIEMENT_INDISPONIBLE, aRejouer: true }
    switch (evenement.type) {
      case 'paiement_reussi':
        return await paiementReussi(payload, prestataire, evenement, options)
      case 'paiement_expire':
        return await paiementExpire(payload, evenement)
      case 'paiement_rembourse':
        return await paiementRembourse(payload, prestataire, evenement)
      case 'compte_mis_a_jour':
        return await compteMisAJour(payload, evenement)
    }
  } catch (erreur) {
    payload.logger.error(`Paiement : événement « ${evenement.type} » non traité (${nomErreur(erreur)})`)
    return A_REJOUER
  }
}

// ---------------------------------------------------------------------------------------------
// Page de paiement simulé
// ---------------------------------------------------------------------------------------------

const SIMULATION_SEULEMENT = echec(
  "Le paiement simulé n'est pas disponible : le paiement passe par le prestataire.",
  'simulation_inactive',
)

async function reservationPourSimulation(
  eleve: UtilisateurRef,
  reservationId: string,
): Promise<ResultatParcours<{ payload: Payload; reservation: Reservation; prestataire: PrestatairePaiement }>> {
  if (eleve.suspendu) return SUSPENDU
  if (!simulationActive()) return SIMULATION_SEULEMENT
  const prestataire = prestataireActif()
  if (!prestataire || prestataire.nom !== 'simulation') return SIMULATION_SEULEMENT
  const payload = await obtenirPayload()
  const reservation = await lireReservationBrute(payload, reservationId)
  if (!reservation || idDe(reservation.eleve) !== eleve.id) return INTROUVABLE
  return { ok: true, payload, reservation, prestataire }
}

/**
 * Page de paiement simulé, bouton « Payer » : fabrique l'événement `paiement_reussi`, le signe, puis
 * le fait passer par `lireEvenement` et `traiterEvenementPaiement`, comme un vrai webhook.
 * Refusée si le prestataire actif n'est pas la simulation (donc toujours en production).
 */
export async function validerPaiementSimule(
  eleve: UtilisateurRef,
  reservationId: string,
  options?: Pick<OptionsParcours, 'maintenant'>,
): Promise<ResultatParcours<{ reservationId: string; dejaPayee: boolean }>> {
  try {
    const contexte = await reservationPourSimulation(eleve, reservationId)
    if (!contexte.ok) return contexte
    const { reservation, prestataire } = contexte
    const signe = signerEvenementSimule({
      type: 'paiement_reussi',
      reservationId: reservation.id,
      reference: referencePaiementSimule(reservation.id),
      montant: reservation.prix,
    })
    const evenement = await prestataire.lireEvenement({ corps: signe.corps, signature: signe.signature })
    const resultat = await traiterEvenementPaiement(evenement, { ...options, prestataire })
    if (!resultat.ok) return echec(resultat.message, resultat.code)
    if (resultat.action === 'confirmee') return { ok: true, reservationId: reservation.id, dejaPayee: false }
    if (resultat.action === 'deja_traite') return { ok: true, reservationId: reservation.id, dejaPayee: true }
    return echec(
      "Le paiement est arrivé trop tard : la réservation n'a pas pu être confirmée. La somme t'est rendue.",
      'non_confirmee',
    )
  } catch {
    return INDISPONIBLE
  }
}

/**
 * Page de paiement simulé, bouton « Refuser » : fabrique l'événement `paiement_expire` (la page de
 * paiement se ferme sans paiement) et le fait passer par le même chemin. Le créneau est libéré.
 */
export async function refuserPaiementSimule(
  eleve: UtilisateurRef,
  reservationId: string,
): Promise<ResultatParcours<{ reservationId: string }>> {
  try {
    const contexte = await reservationPourSimulation(eleve, reservationId)
    if (!contexte.ok) return contexte
    const { reservation, prestataire } = contexte
    if (estPayee(reservation)) return echec('Cette réservation est déjà payée.', 'deja_payee')
    const signe = signerEvenementSimule({
      type: 'paiement_expire',
      reservationId: reservation.id,
      reference: referencePaiementSimule(reservation.id),
    })
    const evenement = await prestataire.lireEvenement({ corps: signe.corps, signature: signe.signature })
    const resultat = await traiterEvenementPaiement(evenement, { prestataire })
    if (!resultat.ok) return echec(resultat.message, resultat.code)
    return { ok: true, reservationId: reservation.id }
  } catch {
    return INDISPONIBLE
  }
}
