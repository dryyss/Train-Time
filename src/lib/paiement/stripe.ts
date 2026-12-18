/**
 * Prestataire de paiement Stripe Connect, en mode test uniquement (ADR 0003, décision D25).
 *
 * Mécanique retenue, invisible pour les appelants :
 * - l'élève paie sur la page hébergée par Stripe (Checkout). Le paiement est créé sur la plateforme
 *   et part aussitôt sur le solde Stripe du coach (`transfer_data.destination`), commission déduite
 *   (`application_fee_amount`) ;
 * - le compte du coach est créé avec les propriétés du contrôleur (jamais `type: 'express'`) et son
 *   calendrier est manuel : rien ne part vers sa banque tant que la séance n'est pas validée ;
 * - `libererVersement` déclenche alors l'envoi vers sa banque ;
 * - `rembourser` reprend au prorata la part du coach (`reverse_transfer`) et la commission
 *   (`refund_application_fee`).
 *
 * Garde-fou : seule une clé `sk_test_` est acceptée, et tout événement marqué `livemode` est ignoré.
 * Documentation Stripe relue le 18 décembre 2026 (liens dans l'ADR 0003).
 */
import { createHash } from 'node:crypto'

import Stripe from 'stripe'

import { verifierDemandePaiement, verifierDemandeRemboursement, verifierDemandeVersement } from './controles'
import { ErreurPaiement, type EtatCompte, type EvenementPaiement, type PrestatairePaiement } from './types'

/** Version d'API figée : celle du paquet `stripe` installé. À revoir à chaque montée de version du paquet. */
export const VERSION_API_STRIPE = '2026-11-18.endive'

export const ENTETE_SIGNATURE_STRIPE = 'stripe-signature'

const PREFIXE_CLE_TEST = 'sk_test_'
const DEVISE = 'eur'
const PAYS_PAR_DEFAUT = 'FR'

/** Limites techniques de Stripe pour la validité d'une page de paiement : entre 30 minutes et 24 heures. */
const VALIDITE_MIN_MS = 30 * 60_000
const VALIDITE_MAX_MS = 24 * 60 * 60_000
/** Marge pour ne pas être refusé à cause d'un écart d'horloge. */
const MARGE_MS = 60_000

/**
 * Garde-fou : renvoie la clé si c'est une clé secrète de test, lève une erreur sinon.
 * Une clé réelle (`sk_live_`), une clé restreinte (`rk_live_`, `rk_test_`) ou une clé publiable sont
 * refusées. La clé n'est jamais recopiée dans le message d'erreur.
 */
export function verifierCleStripe(cle: string | null | undefined): string {
  const valeur = (cle ?? '').trim()
  if (valeur === '') {
    throw new ErreurPaiement('configuration', 'STRIPE_SECRET_KEY est absente.')
  }
  if (!valeur.startsWith(PREFIXE_CLE_TEST) || valeur.length <= PREFIXE_CLE_TEST.length) {
    throw new ErreurPaiement(
      'configuration',
      `Clé Stripe refusée : seul le mode test est autorisé, STRIPE_SECRET_KEY doit commencer par « ${PREFIXE_CLE_TEST} ». ` +
        'Aucune clé réelle (sk_live_, rk_live_) n’est acceptée tant que le propriétaire ne l’a pas décidé.',
    )
  }
  return valeur
}

/** Ce que l'on lit d'un compte connecté. Un `Stripe.Account` convient. */
export type CompteStripe = {
  id: string
  charges_enabled?: boolean
  payouts_enabled?: boolean
  details_submitted?: boolean
  capabilities?: { transfers?: string } | null
  requirements?: { currently_due?: string[] | null; past_due?: string[] | null } | null
  settings?: { payouts?: { schedule?: { interval?: string } } } | null
}

type OptionsRequete = Pick<Stripe.RequestOptions, 'idempotencyKey' | 'stripeContext'>

/**
 * La petite partie du client Stripe dont on se sert. Une instance `Stripe` la respecte ;
 * les tests en fournissent une fausse, sans réseau.
 */
export interface ClientStripe {
  accounts: {
    create(params: Stripe.AccountCreateParams, options?: OptionsRequete): Promise<CompteStripe>
    retrieve(id: string): Promise<CompteStripe>
  }
  accountLinks: {
    create(params: Stripe.AccountLinkCreateParams): Promise<{ url: string }>
  }
  checkout: {
    sessions: {
      create(
        params: Stripe.Checkout.SessionCreateParams,
        options?: OptionsRequete,
      ): Promise<{ id: string; url: string | null }>
      retrieve(id: string): Promise<{ id: string; payment_intent: string | { id: string } | null }>
    }
  }
  paymentIntents: {
    retrieve(id: string): Promise<{ id: string; application_fee_amount: number | null }>
  }
  balance: {
    retrieve(
      params?: Stripe.BalanceRetrieveParams,
      options?: OptionsRequete,
    ): Promise<{ available: Array<{ amount: number; currency: string }> }>
  }
  payouts: {
    create(params: Stripe.PayoutCreateParams, options?: OptionsRequete): Promise<{ id: string }>
  }
  refunds: {
    create(params: Stripe.RefundCreateParams, options?: OptionsRequete): Promise<{ id: string }>
  }
  webhooks: {
    constructEventAsync(corps: string, signature: string, secret: string): Promise<Stripe.Event>
  }
}

/** Construit le vrai client. Seul chemin vers Stripe : la clé passe toujours par le garde-fou. */
export function creerClientStripe(cle: string | null | undefined): Stripe {
  return new Stripe(verifierCleStripe(cle), {
    apiVersion: VERSION_API_STRIPE,
    maxNetworkRetries: 2,
    telemetry: false,
  })
}

/**
 * Clé d'idempotence : une opération, la réservation (ou le coach), et une empreinte des paramètres.
 * La même demande rejouée ne crée rien deux fois ; une demande différente pour la même réservation
 * (autre montant, nouvelle échéance) reste possible. Stripe ne garde ces clés que 24 heures :
 * le journal `paiements` reste la vraie protection contre un double versement.
 */
export function cleIdempotence(operation: string, identifiant: string, params: unknown): string {
  const empreinte = createHash('sha256').update(JSON.stringify(params)).digest('hex').slice(0, 24)
  return `${operation}:${identifiant}:${empreinte}`
}

export function etatDepuisCompte(compte: CompteStripe): EtatCompte {
  const aFournir = (compte.requirements?.currently_due?.length ?? 0) + (compte.requirements?.past_due?.length ?? 0)
  return {
    paiementsActifs: compte.charges_enabled === true && compte.capabilities?.transfers === 'active',
    versementsActifs: compte.payouts_enabled === true,
    informationsManquantes: compte.details_submitted !== true || aFournir > 0,
  }
}

function identifiant(valeur: string | { id: string } | null | undefined): string | null {
  if (!valeur) return null
  return typeof valeur === 'string' ? valeur : valeur.id
}

function ignorer(evenementId: string, raison: string): EvenementPaiement {
  return { type: 'ignore', evenementId, raison }
}

/** Traduit un événement Stripe (déjà authentifié) en événement métier. Fonction pure. */
export function traduireEvenementStripe(evenement: Stripe.Event): EvenementPaiement {
  const evenementId = evenement.id
  // Garde-fou : aucun événement du mode réel n'est traité.
  if (evenement.livemode !== false) return ignorer(evenementId, 'evenement_hors_mode_test')

  switch (evenement.type) {
    case 'checkout.session.completed':
    case 'checkout.session.async_payment_succeeded':
    case 'checkout.session.expired': {
      const session = evenement.data.object
      const reservationId = session.metadata?.reservationId ?? session.client_reference_id
      if (!reservationId) return ignorer(evenementId, 'reservation_inconnue')
      if (evenement.type === 'checkout.session.expired') {
        return { type: 'paiement_expire', evenementId, reservationId, reference: session.id }
      }
      // Avec un moyen de paiement différé, `completed` arrive avant l'encaissement : on attend `paid`.
      if (session.payment_status !== 'paid') return ignorer(evenementId, 'paiement_non_encaisse')
      return {
        type: 'paiement_reussi',
        evenementId,
        reservationId,
        reference: session.id,
        montant: session.amount_total,
      }
    }

    case 'charge.refunded': {
      const encaissement = evenement.data.object
      // Stripe recopie sur l'encaissement les métadonnées posées avec `payment_intent_data.metadata`.
      const reservationId = encaissement.metadata?.reservationId
      if (!reservationId) return ignorer(evenementId, 'reservation_inconnue')
      return {
        type: 'paiement_rembourse',
        evenementId,
        reservationId,
        reference: identifiant(encaissement.payment_intent) ?? encaissement.id,
        montantRembourse: encaissement.amount_refunded,
        integral: encaissement.refunded === true,
      }
    }

    case 'account.updated': {
      const compte = evenement.data.object
      return { type: 'compte_mis_a_jour', evenementId, compteId: compte.id, etat: etatDepuisCompte(compte) }
    }

    default:
      return ignorer(evenementId, 'type_non_gere')
  }
}

function exigerAdresseAbsolue(adresse: string, nom: string): void {
  let url: URL
  try {
    url = new URL(adresse)
  } catch {
    throw new ErreurPaiement('demande_invalide', `${nom} doit être une adresse complète (https://...).`)
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new ErreurPaiement('demande_invalide', `${nom} doit être une adresse http ou https.`)
  }
}

/** Ramène l'échéance demandée dans l'intervalle accepté par Stripe, en secondes. */
function echeance(expireLe: Date | undefined, maintenant: Date): number | undefined {
  if (!expireLe) return undefined
  const instant = maintenant.getTime()
  const min = instant + VALIDITE_MIN_MS + MARGE_MS
  const max = instant + VALIDITE_MAX_MS - MARGE_MS
  return Math.floor(Math.min(Math.max(expireLe.getTime(), min), max) / 1000)
}

function codeErreurStripe(erreur: unknown): string | undefined {
  if (typeof erreur === 'object' && erreur !== null && 'code' in erreur && typeof erreur.code === 'string') {
    return erreur.code
  }
  return undefined
}

async function appeler<T>(operation: string, appel: () => Promise<T>): Promise<T> {
  try {
    return await appel()
  } catch (erreur) {
    if (erreur instanceof ErreurPaiement) throw erreur
    if (codeErreurStripe(erreur) === 'balance_insufficient') {
      throw new ErreurPaiement(
        'fonds_indisponibles',
        "L'argent de cette séance n'est pas encore disponible chez Stripe. Le versement est à relancer plus tard.",
        { cause: erreur },
      )
    }
    const detail = erreur instanceof Error ? ` : ${erreur.message}` : ''
    throw new ErreurPaiement('prestataire', `Stripe a refusé l'opération « ${operation} »${detail}`, {
      cause: erreur,
    })
  }
}

export type OptionsPrestataireStripe = {
  client: ClientStripe
  /**
   * Secrets de signature des événements (`whsec_...`). Stripe en fournit un par point d'entrée :
   * un pour la portée « Votre compte », un pour la portée « Comptes connectés ».
   */
  secretsWebhook: readonly string[]
  /** Pays des comptes des coachs. France par défaut. */
  pays?: string
  /** Horloge, remplaçable dans les tests. */
  maintenant?: () => Date
}

export function creerPrestataireStripe({
  client,
  secretsWebhook,
  pays = PAYS_PAR_DEFAUT,
  maintenant = () => new Date(),
}: OptionsPrestataireStripe): PrestatairePaiement {
  const secrets = secretsWebhook.map((secret) => secret.trim()).filter((secret) => secret !== '')

  /** Retrouve l'encaissement Stripe (`pi_...`) à partir de la référence d'un paiement. */
  async function encaissementDe(referencePaiement: string): Promise<string> {
    if (!referencePaiement.startsWith('cs_')) return referencePaiement
    const session = await client.checkout.sessions.retrieve(referencePaiement)
    const encaissement = identifiant(session.payment_intent)
    if (!encaissement) {
      throw new ErreurPaiement('paiement_introuvable', "Ce paiement n'a jamais été encaissé : rien à rembourser.")
    }
    return encaissement
  }

  return {
    nom: 'stripe',
    enteteSignature: ENTETE_SIGNATURE_STRIPE,

    async ouvrirCompteCoach({ coachId, email }) {
      const params: Stripe.AccountCreateParams = {
        country: pays,
        email,
        // Équivalent d'un compte « Express », sans le type hérité : tableau de bord Express, Stripe
        // collecte les justificatifs, la plateforme paie les frais et porte les soldes négatifs.
        controller: {
          stripe_dashboard: { type: 'express' },
          fees: { payer: 'application' },
          losses: { payments: 'application' },
        },
        // `transfers` suffit au flux retenu. `card_payments` est demandé avec lui : seul, `transfers`
        // peut être refusé selon le pays et le contrat de service.
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
        // Calendrier manuel : l'argent reste sur le solde du coach jusqu'à `libererVersement`.
        settings: { payouts: { schedule: { interval: 'manual' } } },
        metadata: { coachId },
      }
      const compte = await appeler('ouvrir le compte du coach', () =>
        client.accounts.create(params, { idempotencyKey: cleIdempotence('compte', coachId, params) }),
      )
      if (compte.settings?.payouts?.schedule?.interval !== 'manual') {
        throw new ErreurPaiement(
          'prestataire',
          `Le compte ${compte.id} a été créé sans calendrier manuel : l'argent partirait vers la banque du coach avant la validation des séances. Compte à ne pas utiliser.`,
        )
      }
      return { compteId: compte.id }
    },

    async lienInscriptionCompte({ compteId, urlRetour, urlReprise }) {
      exigerAdresseAbsolue(urlRetour, "L'adresse de retour")
      exigerAdresseAbsolue(urlReprise, "L'adresse de reprise")
      const lien = await appeler("créer le lien d'inscription", () =>
        client.accountLinks.create({
          account: compteId,
          type: 'account_onboarding',
          return_url: urlRetour,
          refresh_url: urlReprise,
        }),
      )
      return { url: lien.url }
    },

    async etatCompte(compteId) {
      const compte = await appeler("lire l'état du compte", () => client.accounts.retrieve(compteId))
      return etatDepuisCompte(compte)
    },

    async creerPaiement(demande) {
      verifierDemandePaiement(demande)
      exigerAdresseAbsolue(demande.urlSucces, "L'adresse de retour après paiement")
      exigerAdresseAbsolue(demande.urlAnnulation, "L'adresse de retour après abandon")

      const expiration = echeance(demande.expireLe, maintenant())
      const params: Stripe.Checkout.SessionCreateParams = {
        mode: 'payment',
        locale: 'fr',
        // Carte uniquement (Apple Pay et Google Pay passent par la carte) : aucun moyen à confirmation différée.
        allowed_payment_method_types: ['card'],
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: DEVISE,
              unit_amount: demande.montant,
              product_data: { name: demande.libelle },
            },
          },
        ],
        payment_intent_data: {
          // Paiement créé sur la plateforme, aussitôt attribué au compte du coach, commission déduite.
          transfer_data: { destination: demande.compteCoachId },
          // Commission nulle (taux à 0) : le paramètre est omis, tout le montant va au professionnel.
          // La documentation ne dit pas si `application_fee_amount: 0` est accepté : on ne l'envoie pas.
          ...(demande.commission > 0 ? { application_fee_amount: demande.commission } : {}),
          description: demande.libelle,
          metadata: { reservationId: demande.reservationId },
        },
        customer_email: demande.emailEleve,
        client_reference_id: demande.reservationId,
        metadata: { reservationId: demande.reservationId },
        success_url: demande.urlSucces,
        cancel_url: demande.urlAnnulation,
        ...(expiration === undefined ? {} : { expires_at: expiration }),
      }
      const session = await appeler('créer le paiement', () =>
        client.checkout.sessions.create(params, {
          idempotencyKey: cleIdempotence('paiement', demande.reservationId, params),
        }),
      )
      if (!session.url) {
        throw new ErreurPaiement('prestataire', "Stripe n'a pas renvoyé d'adresse de paiement.")
      }
      return { reference: session.id, url: session.url }
    },

    async libererVersement(demande) {
      verifierDemandeVersement(demande)
      const compte = { stripeContext: demande.compteCoachId }

      // On regarde d'abord le solde disponible : un refus de Stripe resterait attaché à la clé
      // d'idempotence pendant 24 heures et bloquerait les nouvelles tentatives.
      const solde = await appeler('lire le solde du coach', () => client.balance.retrieve({}, compte))
      const disponible = solde.available
        .filter((ligne) => ligne.currency === DEVISE)
        .reduce((total, ligne) => total + ligne.amount, 0)
      if (disponible < demande.montant) {
        throw new ErreurPaiement(
          'fonds_indisponibles',
          "L'argent de cette séance n'est pas encore disponible chez Stripe. Le versement est à relancer plus tard.",
        )
      }

      const params: Stripe.PayoutCreateParams = {
        amount: demande.montant,
        currency: DEVISE,
        metadata: { reservationId: demande.reservationId, referencePaiement: demande.referencePaiement },
      }
      const versement = await appeler('libérer le versement', () =>
        client.payouts.create(params, {
          ...compte,
          idempotencyKey: cleIdempotence('versement', demande.reservationId, params),
        }),
      )
      return { reference: versement.id }
    },

    async rembourser(demande) {
      verifierDemandeRemboursement(demande)
      const encaissement = await appeler('retrouver le paiement', async () =>
        client.paymentIntents.retrieve(await encaissementDe(demande.referencePaiement)),
      )
      // Un paiement sans commission (taux à 0) n'a pas de frais d'application : rien à rendre de ce côté.
      const avecCommission = (encaissement.application_fee_amount ?? 0) > 0
      const params: Stripe.RefundCreateParams = {
        payment_intent: encaissement.id,
        amount: demande.montant,
        // L'argent est repris sur le solde du professionnel et la commission est rendue, au prorata du montant.
        reverse_transfer: true,
        ...(avecCommission ? { refund_application_fee: true } : {}),
        metadata: { reservationId: demande.reservationId },
      }
      const remboursement = await appeler('rembourser', () =>
        client.refunds.create(params, {
          idempotencyKey: cleIdempotence('remboursement', demande.reservationId, params),
        }),
      )
      return { reference: remboursement.id }
    },

    async lireEvenement({ corps, signature }) {
      if (secrets.length === 0) {
        throw new ErreurPaiement(
          'configuration',
          'STRIPE_WEBHOOK_SECRET est absent : impossible de vérifier les événements Stripe.',
        )
      }
      if (!signature) {
        throw new ErreurPaiement('signature_invalide', "Signature de l'événement Stripe absente.")
      }
      let derniereErreur: unknown
      for (const secret of secrets) {
        try {
          const evenement = await client.webhooks.constructEventAsync(corps, signature, secret)
          return traduireEvenementStripe(evenement)
        } catch (erreur) {
          derniereErreur = erreur
        }
      }
      throw new ErreurPaiement('signature_invalide', "Signature de l'événement Stripe invalide.", {
        cause: derniereErreur,
      })
    },
  }
}

type Environnement = Record<string, string | undefined>

/** Construit le prestataire Stripe à partir des variables d'environnement (après le garde-fou). */
export function prestataireStripeDepuisEnv(env: Environnement = process.env): PrestatairePaiement {
  return creerPrestataireStripe({
    client: creerClientStripe(env.STRIPE_SECRET_KEY),
    secretsWebhook: [env.STRIPE_WEBHOOK_SECRET ?? '', env.STRIPE_WEBHOOK_SECRET_CONNECT ?? ''],
  })
}
