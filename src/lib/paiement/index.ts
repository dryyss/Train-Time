/**
 * Paiement, derrière une interface : Stripe (mode test) quand `STRIPE_SECRET_KEY` est là,
 * paiement simulé sinon, hors production seulement. Côté serveur uniquement.
 *
 * Un composant client qui a besoin d'un calcul importe directement `./commission` ou `./annulation`
 * (fonctions pures), jamais ce fichier.
 */
import { creerPrestataireSimule } from './simulation'
import { prestataireStripeDepuisEnv, verifierCleStripe } from './stripe'
import { ErreurPaiement, type NomPrestataire, type PrestatairePaiement } from './types'

export {
  calculerRemboursement,
  type AuteurAnnulation,
  type PolitiqueAnnulation,
  type RegleAnnulation,
  type ReglesAnnulation,
  type Remboursement,
} from './annulation'
export {
  METIER_COACH_SPORTIF,
  calculerCommission,
  tauxPourOrigine,
  tauxPourReservation,
  type Commission,
  type MetierProfessionnel,
  type OrigineReservation,
  type ReglagesCommission,
  type ReglagesCommissionReservation,
} from './commission'
export {
  CHEMIN_PAIEMENT_SIMULE,
  ENTETE_SIGNATURE_SIMULATION,
  referencePaiementSimule,
  signerEvenementSimule,
  type EvenementSimule,
  type EvenementSimuleSigne,
} from './simulation'
export { ENTETE_SIGNATURE_STRIPE, VERSION_API_STRIPE, verifierCleStripe } from './stripe'
export {
  ErreurPaiement,
  type CodeErreurPaiement,
  type CreerPaiement,
  type EtatCompte,
  type EvenementPaiement,
  type LibererVersement,
  type LienInscriptionCompte,
  type NomPrestataire,
  type OuvrirCompteCoach,
  type PrestatairePaiement,
  type Rembourser,
  type TypeEvenementPaiement,
} from './types'

type Environnement = Record<string, string | undefined>

/**
 * Quel prestataire est actif. Lève une erreur claire si la clé Stripe est refusée (clé réelle,
 * clé restreinte) ou si aucune clé n'est fournie en production.
 */
export function nomPrestataire(env: Environnement = process.env): NomPrestataire {
  const cle = (env.STRIPE_SECRET_KEY ?? '').trim()
  if (cle !== '') {
    verifierCleStripe(cle)
    return 'stripe'
  }
  if (env.NODE_ENV === 'production') {
    throw new ErreurPaiement(
      'configuration',
      'Aucun prestataire de paiement en production : renseigne STRIPE_SECRET_KEY (clé de test « sk_test_ »). Le paiement simulé y est interdit.',
    )
  }
  return 'simulation'
}

let stripeEnCache: { cle: string; prestataire: PrestatairePaiement } | undefined

/** Le prestataire de paiement actif. À appeler à chaque usage : la construction est légère. */
export function prestatairePaiement(): PrestatairePaiement {
  if (nomPrestataire() === 'simulation') return creerPrestataireSimule()

  const cle = (process.env.STRIPE_SECRET_KEY ?? '').trim()
  if (stripeEnCache?.cle !== cle) {
    stripeEnCache = { cle, prestataire: prestataireStripeDepuisEnv() }
  }
  return stripeEnCache.prestataire
}
