/**
 * Faux prestataire de paiement, pour le développement et les tests (ADR 0004).
 *
 * Aucun argent, aucun appel réseau, aucun état : les références sont déduites de la réservation,
 * donc rejouer une opération redonne la même référence. Les événements sont des corps JSON signés
 * avec le secret Payload : la page `/paiement-simule/[reference]` les fabrique avec
 * `signerEvenementSimule` puis les poste au même point d'entrée que les vrais événements.
 *
 * Refusé quand `NODE_ENV === 'production'` : personne ne doit pouvoir « payer » sans payer.
 */
import { createHmac, timingSafeEqual } from 'node:crypto'

import { z } from 'zod'

import { secretPayload } from '../env'
import { verifierDemandePaiement, verifierDemandeRemboursement, verifierDemandeVersement } from './controles'
import { ErreurPaiement, type EvenementPaiement, type PrestatairePaiement } from './types'

export const ENTETE_SIGNATURE_SIMULATION = 'x-paiement-simule-signature'

/** Chemin de la page de paiement simulé (construite par le frontend). */
export const CHEMIN_PAIEMENT_SIMULE = '/paiement-simule'

function refuserEnProduction(): void {
  if (process.env.NODE_ENV === 'production') {
    throw new ErreurPaiement(
      'configuration',
      'Le paiement simulé est interdit en production. Renseigne STRIPE_SECRET_KEY (clé de test) pour activer Stripe.',
    )
  }
}

/** Le préfixe sépare cette signature des autres usages du secret Payload. */
function signer(corps: string): string {
  return createHmac('sha256', secretPayload()).update(`paiement-simule:${corps}`).digest('hex')
}

function signatureValide(corps: string, signature: string | null): boolean {
  if (!signature) return false
  const attendue = Buffer.from(signer(corps), 'utf8')
  const recue = Buffer.from(signature.trim(), 'utf8')
  return attendue.length === recue.length && timingSafeEqual(attendue, recue)
}

const texte = z.string().min(1)
const centimes = z.number().int().nonnegative()

const schemaEvenement = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('paiement_reussi'),
    evenementId: texte,
    reservationId: texte,
    reference: texte,
    montant: centimes.nullable(),
  }),
  z.object({
    type: z.literal('paiement_expire'),
    evenementId: texte,
    reservationId: texte,
    reference: texte,
  }),
  z.object({
    type: z.literal('paiement_rembourse'),
    evenementId: texte,
    reservationId: texte,
    reference: texte,
    montantRembourse: centimes,
    integral: z.boolean(),
  }),
  z.object({
    type: z.literal('compte_mis_a_jour'),
    evenementId: texte,
    compteId: texte,
    etat: z.object({
      paiementsActifs: z.boolean(),
      versementsActifs: z.boolean(),
      informationsManquantes: z.boolean(),
    }),
  }),
])

type SansIdentifiant<T> = T extends unknown ? Omit<T, 'evenementId'> & { evenementId?: string } : never

/** Un événement métier à simuler. Sans `evenementId`, il est déduit du contenu (donc stable). */
export type EvenementSimule = SansIdentifiant<Exclude<EvenementPaiement, { type: 'ignore' }>>

export type EvenementSimuleSigne = {
  /** Corps à poster tel quel. */
  corps: string
  /** Valeur de l'en-tête `ENTETE_SIGNATURE_SIMULATION`. */
  signature: string
  entete: typeof ENTETE_SIGNATURE_SIMULATION
}

/**
 * Fabrique un événement simulé authentique : à poster au point d'entrée des événements de paiement,
 * avec `signature` dans l'en-tête `entete`. Réservé au serveur (il lit le secret Payload).
 */
export function signerEvenementSimule(evenement: EvenementSimule): EvenementSimuleSigne {
  refuserEnProduction()
  const cible = evenement.type === 'compte_mis_a_jour' ? evenement.compteId : evenement.reference
  const complet = { ...evenement, evenementId: evenement.evenementId ?? `sim_evt_${evenement.type}_${cible}` }
  const corps = JSON.stringify(schemaEvenement.parse(complet))
  return { corps, signature: signer(corps), entete: ENTETE_SIGNATURE_SIMULATION }
}

/** Référence du paiement simulé d'une réservation (toujours la même pour une réservation donnée). */
export function referencePaiementSimule(reservationId: string): string {
  return `sim_paiement_${reservationId}`
}

export function creerPrestataireSimule(): PrestatairePaiement {
  refuserEnProduction()

  return {
    nom: 'simulation',
    enteteSignature: ENTETE_SIGNATURE_SIMULATION,

    async ouvrirCompteCoach({ coachId }) {
      refuserEnProduction()
      return { compteId: `sim_compte_${coachId}` }
    },

    /** Rien à remplir en simulation : le coach revient aussitôt, son compte est actif. */
    async lienInscriptionCompte({ urlRetour }) {
      refuserEnProduction()
      return { url: urlRetour }
    },

    async etatCompte() {
      refuserEnProduction()
      return { paiementsActifs: true, versementsActifs: true, informationsManquantes: false }
    },

    async creerPaiement(demande) {
      refuserEnProduction()
      verifierDemandePaiement(demande)
      const reference = referencePaiementSimule(demande.reservationId)
      const parametres = new URLSearchParams({
        reservation: demande.reservationId,
        succes: demande.urlSucces,
        annulation: demande.urlAnnulation,
      })
      return {
        reference,
        url: `${CHEMIN_PAIEMENT_SIMULE}/${encodeURIComponent(reference)}?${parametres.toString()}`,
      }
    },

    async libererVersement(demande) {
      refuserEnProduction()
      verifierDemandeVersement(demande)
      return { reference: `sim_versement_${demande.reservationId}` }
    },

    async rembourser(demande) {
      refuserEnProduction()
      verifierDemandeRemboursement(demande)
      return { reference: `sim_remboursement_${demande.reservationId}_${demande.montant}` }
    },

    async lireEvenement({ corps, signature }) {
      refuserEnProduction()
      if (!signatureValide(corps, signature)) {
        throw new ErreurPaiement('signature_invalide', "Signature de l'événement simulé absente ou invalide.")
      }
      let brut: unknown
      try {
        brut = JSON.parse(corps)
      } catch (erreur) {
        throw new ErreurPaiement('signature_invalide', "Le corps de l'événement simulé n'est pas du JSON.", {
          cause: erreur,
        })
      }
      const lu = schemaEvenement.safeParse(brut)
      if (!lu.success) {
        const evenementId =
          typeof brut === 'object' && brut !== null && 'evenementId' in brut && typeof brut.evenementId === 'string'
            ? brut.evenementId
            : `sim_evt_illisible_${signer(corps).slice(0, 16)}`
        return { type: 'ignore', evenementId, raison: 'evenement_simule_inconnu' }
      }
      return lu.data
    },
  }
}
