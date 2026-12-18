import type Stripe from 'stripe'
import { describe, expect, it, vi } from 'vitest'

import {
  ENTETE_SIGNATURE_STRIPE,
  VERSION_API_STRIPE,
  cleIdempotence,
  creerClientStripe,
  creerPrestataireStripe,
  etatDepuisCompte,
  prestataireStripeDepuisEnv,
  traduireEvenementStripe,
  verifierCleStripe,
  type ClientStripe,
  type CompteStripe,
} from '@/lib/paiement/stripe'
import { ErreurPaiement, type CreerPaiement } from '@/lib/paiement/types'

/** Fausses clés, sans valeur : elles ne servent qu'à tester le garde-fou. Aucun appel réseau ici. */
const CLE_TEST = 'sk_test_fausse_cle_pour_les_tests'
const SECRET_WEBHOOK = 'whsec_secret_de_test_plateforme'
const SECRET_WEBHOOK_CONNECT = 'whsec_secret_de_test_comptes'

const MAINTENANT = new Date('2027-03-01T10:00:00.000Z')

const compteManuel: CompteStripe = {
  id: 'acct_coach1',
  charges_enabled: false,
  payouts_enabled: false,
  details_submitted: false,
  capabilities: { transfers: 'inactive' },
  requirements: { currently_due: ['external_account'], past_due: [] },
  settings: { payouts: { schedule: { interval: 'manual' } } },
}

function fauxClient() {
  return {
    accounts: {
      create: vi.fn<ClientStripe['accounts']['create']>(async () => compteManuel),
      retrieve: vi.fn<ClientStripe['accounts']['retrieve']>(async () => compteManuel),
    },
    accountLinks: {
      create: vi.fn<ClientStripe['accountLinks']['create']>(async () => ({
        url: 'https://connect.stripe.com/setup/e/acct_coach1/abc',
      })),
    },
    checkout: {
      sessions: {
        create: vi.fn<ClientStripe['checkout']['sessions']['create']>(async () => ({
          id: 'cs_test_session1',
          url: 'https://checkout.stripe.com/c/pay/cs_test_session1',
        })),
        retrieve: vi.fn<ClientStripe['checkout']['sessions']['retrieve']>(async () => ({
          id: 'cs_test_session1',
          payment_intent: 'pi_encaissement1',
        })),
      },
    },
    paymentIntents: {
      retrieve: vi.fn<ClientStripe['paymentIntents']['retrieve']>(async (id) => ({
        id,
        application_fee_amount: 750,
      })),
    },
    balance: {
      retrieve: vi.fn<ClientStripe['balance']['retrieve']>(async () => ({
        available: [{ amount: 10_000, currency: 'eur' }],
      })),
    },
    payouts: {
      create: vi.fn<ClientStripe['payouts']['create']>(async () => ({ id: 'po_versement1' })),
    },
    refunds: {
      create: vi.fn<ClientStripe['refunds']['create']>(async () => ({ id: 're_remboursement1' })),
    },
    webhooks: {
      constructEventAsync: vi.fn<ClientStripe['webhooks']['constructEventAsync']>(async () => {
        throw new Error('non utilisé dans ce test')
      }),
    },
  }
}

function prestataireAvec(client: ClientStripe, secretsWebhook: string[] = [SECRET_WEBHOOK]) {
  return creerPrestataireStripe({ client, secretsWebhook, maintenant: () => MAINTENANT })
}

const demande: CreerPaiement = {
  reservationId: 'res-123',
  montant: 5000,
  commission: 750,
  compteCoachId: 'acct_coach1',
  libelle: 'Séance de boxe avec Camille',
  emailEleve: 'eleve@exemple.test',
  urlSucces: 'https://exemple.test/reservations/res-123?paiement=ok',
  urlAnnulation: 'https://exemple.test/reservations/res-123?paiement=abandon',
}

async function codeErreur(action: () => unknown): Promise<string> {
  try {
    await action()
  } catch (erreur) {
    if (erreur instanceof ErreurPaiement) return erreur.code
    throw erreur
  }
  throw new Error('Une erreur était attendue.')
}

describe('garde-fou sur la clé Stripe', () => {
  it('accepte une clé secrète de test', () => {
    expect(verifierCleStripe(CLE_TEST)).toBe(CLE_TEST)
    expect(verifierCleStripe(`  ${CLE_TEST}  `)).toBe(CLE_TEST)
  })

  it.each([
    ['clé secrète réelle', 'sk_live_fausse_cle'],
    ['clé restreinte réelle', 'rk_live_fausse_cle'],
    ['clé restreinte de test', 'rk_test_fausse_cle'],
    ['clé publiable réelle', 'pk_live_fausse_cle'],
    ['clé publiable de test', 'pk_test_fausse_cle'],
    ['préfixe seul', 'sk_test_'],
    ['clé réelle déguisée', 'sk_live_sk_test_fausse_cle'],
    ['majuscules', 'SK_TEST_fausse_cle'],
    ['texte quelconque', 'bonjour'],
  ])('refuse une %s', (_nom, cle) => {
    expect(() => verifierCleStripe(cle)).toThrow(ErreurPaiement)
    expect(() => verifierCleStripe(cle)).toThrow(/seul le mode test est autorisé/)
    expect(() => creerClientStripe(cle)).toThrow(/seul le mode test est autorisé/)
    expect(() => prestataireStripeDepuisEnv({ STRIPE_SECRET_KEY: cle })).toThrow(/seul le mode test est autorisé/)
  })

  it('refuse une clé absente ou vide', () => {
    expect(() => verifierCleStripe(undefined)).toThrow(/STRIPE_SECRET_KEY est absente/)
    expect(() => verifierCleStripe(null)).toThrow(/STRIPE_SECRET_KEY est absente/)
    expect(() => verifierCleStripe('   ')).toThrow(/STRIPE_SECRET_KEY est absente/)
    expect(() => prestataireStripeDepuisEnv({})).toThrow(/STRIPE_SECRET_KEY est absente/)
  })

  it('ne recopie jamais la clé refusée dans le message', () => {
    const cle = 'sk_live_valeur_qui_ne_doit_pas_fuiter'
    try {
      verifierCleStripe(cle)
      throw new Error('Une erreur était attendue.')
    } catch (erreur) {
      expect(erreur).toBeInstanceOf(ErreurPaiement)
      expect((erreur as ErreurPaiement).code).toBe('configuration')
      expect((erreur as Error).message).not.toContain('valeur_qui_ne_doit_pas_fuiter')
    }
  })

  it('construit le prestataire avec une clé de test, sur une version d’API figée', () => {
    const prestataire = prestataireStripeDepuisEnv({
      STRIPE_SECRET_KEY: CLE_TEST,
      STRIPE_WEBHOOK_SECRET: SECRET_WEBHOOK,
    })
    expect(prestataire.nom).toBe('stripe')
    expect(prestataire.enteteSignature).toBe(ENTETE_SIGNATURE_STRIPE)
    expect(VERSION_API_STRIPE).toMatch(/^\d{4}-\d{2}-\d{2}\.[a-z]+$/)
  })
})

describe('Stripe : créer le paiement', () => {
  it('envoie exactement les bons paramètres à Stripe', async () => {
    const client = fauxClient()
    const resultat = await prestataireAvec(client).creerPaiement(demande)

    expect(resultat).toEqual({
      reference: 'cs_test_session1',
      url: 'https://checkout.stripe.com/c/pay/cs_test_session1',
    })
    expect(client.checkout.sessions.create).toHaveBeenCalledTimes(1)
    const [params, options] = client.checkout.sessions.create.mock.calls[0]!
    expect(params).toEqual({
      mode: 'payment',
      locale: 'fr',
      allowed_payment_method_types: ['card'],
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'eur',
            unit_amount: 5000,
            product_data: { name: 'Séance de boxe avec Camille' },
          },
        },
      ],
      payment_intent_data: {
        transfer_data: { destination: 'acct_coach1' },
        application_fee_amount: 750,
        description: 'Séance de boxe avec Camille',
        metadata: { reservationId: 'res-123' },
      },
      customer_email: 'eleve@exemple.test',
      client_reference_id: 'res-123',
      metadata: { reservationId: 'res-123' },
      success_url: 'https://exemple.test/reservations/res-123?paiement=ok',
      cancel_url: 'https://exemple.test/reservations/res-123?paiement=abandon',
    })
    expect(options).toEqual({ idempotencyKey: expect.stringMatching(/^paiement:res-123:[0-9a-f]{24}$/) })
  })

  it('dérive la clé d’idempotence de la réservation et des paramètres', async () => {
    const client = fauxClient()
    const prestataire = prestataireAvec(client)
    await prestataire.creerPaiement(demande)
    await prestataire.creerPaiement(demande)
    await prestataire.creerPaiement({ ...demande, montant: 6000, commission: 900 })
    await prestataire.creerPaiement({ ...demande, reservationId: 'res-456' })

    const cles = client.checkout.sessions.create.mock.calls.map(([, options]) => options?.idempotencyKey)
    expect(cles[0]).toBe(cles[1])
    expect(cles[2]).not.toBe(cles[0])
    expect(cles[2]).toMatch(/^paiement:res-123:/)
    expect(cles[3]).toMatch(/^paiement:res-456:/)
  })

  it('n’envoie aucun frais d’application quand la commission est nulle (taux à 0)', async () => {
    const client = fauxClient()
    await prestataireAvec(client).creerPaiement({ ...demande, commission: 0 })
    const [params] = client.checkout.sessions.create.mock.calls[0]!
    expect(params.payment_intent_data).toEqual({
      transfer_data: { destination: 'acct_coach1' },
      description: 'Séance de boxe avec Camille',
      metadata: { reservationId: 'res-123' },
    })
    expect(params.payment_intent_data).not.toHaveProperty('application_fee_amount')
    // Le professionnel reçoit tout : le montant payé n'est pas réduit.
    expect(params.line_items?.[0]?.price_data?.unit_amount).toBe(5000)
  })

  it('ramène l’échéance dans l’intervalle accepté par Stripe (30 minutes à 24 heures)', async () => {
    const client = fauxClient()
    const prestataire = prestataireAvec(client)
    const dans = (minutes: number) => new Date(MAINTENANT.getTime() + minutes * 60_000)
    const secondes = (date: Date) => Math.floor(date.getTime() / 1000)

    await prestataire.creerPaiement({ ...demande, expireLe: dans(120) })
    await prestataire.creerPaiement({ ...demande, expireLe: dans(10) })
    await prestataire.creerPaiement({ ...demande, expireLe: dans(3 * 24 * 60) })

    const echeances = client.checkout.sessions.create.mock.calls.map(([params]) => params.expires_at)
    expect(echeances[0]).toBe(secondes(dans(120)))
    expect(echeances[1]).toBe(secondes(dans(31)))
    expect(echeances[2]).toBe(secondes(dans(24 * 60 - 1)))
  })

  it('refuse une demande incohérente sans appeler Stripe', async () => {
    const client = fauxClient()
    const prestataire = prestataireAvec(client)

    expect(await codeErreur(() => prestataire.creerPaiement({ ...demande, commission: 5001 }))).toBe('demande_invalide')
    expect(await codeErreur(() => prestataire.creerPaiement({ ...demande, commission: -1 }))).toBe('demande_invalide')
    expect(await codeErreur(() => prestataire.creerPaiement({ ...demande, montant: 0 }))).toBe('demande_invalide')
    expect(await codeErreur(() => prestataire.creerPaiement({ ...demande, montant: 50.5 }))).toBe('demande_invalide')
    expect(await codeErreur(() => prestataire.creerPaiement({ ...demande, compteCoachId: '' }))).toBe(
      'demande_invalide',
    )
    expect(await codeErreur(() => prestataire.creerPaiement({ ...demande, urlSucces: '/reservations/res-123' }))).toBe(
      'demande_invalide',
    )
    expect(client.checkout.sessions.create).not.toHaveBeenCalled()
  })

  it('transforme un refus de Stripe en erreur de paiement', async () => {
    const client = fauxClient()
    client.checkout.sessions.create.mockRejectedValueOnce(
      Object.assign(new Error('No such destination'), { code: 'resource_missing' }),
    )
    const prestataire = prestataireAvec(client)
    await expect(prestataire.creerPaiement(demande)).rejects.toThrow(/créer le paiement.*No such destination/)

    client.checkout.sessions.create.mockResolvedValueOnce({ id: 'cs_test_sans_adresse', url: null })
    expect(await codeErreur(() => prestataire.creerPaiement(demande))).toBe('prestataire')
  })
})

describe('Stripe : rembourser', () => {
  it('envoie exactement les bons paramètres à Stripe, à partir de la référence du paiement', async () => {
    const client = fauxClient()
    const resultat = await prestataireAvec(client).rembourser({
      referencePaiement: 'cs_test_session1',
      montant: 2500,
      reservationId: 'res-123',
    })

    expect(resultat).toEqual({ reference: 're_remboursement1' })
    expect(client.checkout.sessions.retrieve).toHaveBeenCalledWith('cs_test_session1')
    expect(client.paymentIntents.retrieve).toHaveBeenCalledWith('pi_encaissement1')
    expect(client.refunds.create).toHaveBeenCalledTimes(1)
    const [params, options] = client.refunds.create.mock.calls[0]!
    expect(params).toEqual({
      payment_intent: 'pi_encaissement1',
      amount: 2500,
      reverse_transfer: true,
      refund_application_fee: true,
      metadata: { reservationId: 'res-123' },
    })
    expect(options).toEqual({ idempotencyKey: expect.stringMatching(/^remboursement:res-123:[0-9a-f]{24}$/) })
  })

  it('accepte aussi l’identifiant de l’encaissement, sans relire la page de paiement', async () => {
    const client = fauxClient()
    await prestataireAvec(client).rembourser({
      referencePaiement: 'pi_encaissement9',
      montant: 5000,
      reservationId: 'res-123',
    })
    expect(client.checkout.sessions.retrieve).not.toHaveBeenCalled()
    expect(client.refunds.create.mock.calls[0]![0]).toMatchObject({ payment_intent: 'pi_encaissement9', amount: 5000 })
  })

  it('lit l’encaissement même quand Stripe le renvoie sous forme d’objet', async () => {
    const client = fauxClient()
    client.checkout.sessions.retrieve.mockResolvedValueOnce({
      id: 'cs_test_session1',
      payment_intent: { id: 'pi_objet' },
    })
    await prestataireAvec(client).rembourser({
      referencePaiement: 'cs_test_session1',
      montant: 5000,
      reservationId: 'res-123',
    })
    expect(client.refunds.create.mock.calls[0]![0]).toMatchObject({ payment_intent: 'pi_objet' })
  })

  it.each([
    ['nulle', 0],
    ['absente', null],
  ])('ne demande pas de rendre la commission quand elle est %s (taux à 0)', async (_nom, commission) => {
    const client = fauxClient()
    client.paymentIntents.retrieve.mockResolvedValueOnce({ id: 'pi_sans_commission', application_fee_amount: commission })
    await prestataireAvec(client).rembourser({
      referencePaiement: 'pi_sans_commission',
      montant: 5000,
      reservationId: 'res-123',
    })
    const [params] = client.refunds.create.mock.calls[0]!
    expect(params).toEqual({
      payment_intent: 'pi_sans_commission',
      amount: 5000,
      reverse_transfer: true,
      metadata: { reservationId: 'res-123' },
    })
    expect(params).not.toHaveProperty('refund_application_fee')
  })

  it('rejoue le même remboursement avec la même clé, un autre montant avec une autre clé', async () => {
    const client = fauxClient()
    const prestataire = prestataireAvec(client)
    const base = { referencePaiement: 'pi_encaissement1', reservationId: 'res-123' }
    await prestataire.rembourser({ ...base, montant: 2500 })
    await prestataire.rembourser({ ...base, montant: 2500 })
    await prestataire.rembourser({ ...base, montant: 1000 })

    const cles = client.refunds.create.mock.calls.map(([, options]) => options?.idempotencyKey)
    expect(cles[0]).toBe(cles[1])
    expect(cles[2]).not.toBe(cles[0])
  })

  it('refuse de rembourser un paiement jamais encaissé', async () => {
    const client = fauxClient()
    client.checkout.sessions.retrieve.mockResolvedValueOnce({ id: 'cs_test_session1', payment_intent: null })
    expect(
      await codeErreur(() =>
        prestataireAvec(client).rembourser({
          referencePaiement: 'cs_test_session1',
          montant: 5000,
          reservationId: 'res-123',
        }),
      ),
    ).toBe('paiement_introuvable')
    expect(client.refunds.create).not.toHaveBeenCalled()
  })

  it('refuse un montant nul ou négatif sans appeler Stripe', async () => {
    const client = fauxClient()
    const prestataire = prestataireAvec(client)
    const base = { referencePaiement: 'pi_encaissement1', reservationId: 'res-123' }
    expect(await codeErreur(() => prestataire.rembourser({ ...base, montant: 0 }))).toBe('demande_invalide')
    expect(await codeErreur(() => prestataire.rembourser({ ...base, montant: -100 }))).toBe('demande_invalide')
    expect(client.refunds.create).not.toHaveBeenCalled()
  })
})

describe('Stripe : libérer le versement', () => {
  const versement = {
    reservationId: 'res-123',
    compteCoachId: 'acct_coach1',
    montant: 4250,
    referencePaiement: 'cs_test_session1',
  }

  it('déclenche le versement sur le compte du coach', async () => {
    const client = fauxClient()
    const resultat = await prestataireAvec(client).libererVersement(versement)

    expect(resultat).toEqual({ reference: 'po_versement1' })
    expect(client.balance.retrieve).toHaveBeenCalledWith({}, { stripeContext: 'acct_coach1' })
    const [params, options] = client.payouts.create.mock.calls[0]!
    expect(params).toEqual({
      amount: 4250,
      currency: 'eur',
      metadata: { reservationId: 'res-123', referencePaiement: 'cs_test_session1' },
    })
    expect(options).toEqual({
      stripeContext: 'acct_coach1',
      idempotencyKey: expect.stringMatching(/^versement:res-123:[0-9a-f]{24}$/),
    })
  })

  it('n’appelle pas Stripe tant que l’argent n’est pas disponible', async () => {
    const client = fauxClient()
    client.balance.retrieve.mockResolvedValueOnce({
      available: [
        { amount: 4249, currency: 'eur' },
        { amount: 99_999, currency: 'usd' },
      ],
    })
    expect(await codeErreur(() => prestataireAvec(client).libererVersement(versement))).toBe('fonds_indisponibles')
    expect(client.payouts.create).not.toHaveBeenCalled()
  })

  it('traduit le refus « solde insuffisant » de Stripe', async () => {
    const client = fauxClient()
    client.payouts.create.mockRejectedValueOnce(
      Object.assign(new Error('Insufficient funds'), { code: 'balance_insufficient' }),
    )
    expect(await codeErreur(() => prestataireAvec(client).libererVersement(versement))).toBe('fonds_indisponibles')
  })

  it('refuse un montant nul sans appeler Stripe', async () => {
    const client = fauxClient()
    expect(await codeErreur(() => prestataireAvec(client).libererVersement({ ...versement, montant: 0 }))).toBe(
      'demande_invalide',
    )
    expect(client.balance.retrieve).not.toHaveBeenCalled()
  })
})

describe('Stripe : compte du coach', () => {
  it('ouvre le compte avec les propriétés du contrôleur, jamais avec un type hérité', async () => {
    const client = fauxClient()
    const resultat = await prestataireAvec(client).ouvrirCompteCoach({
      coachId: 'coach-1',
      email: 'coach@exemple.test',
    })

    expect(resultat).toEqual({ compteId: 'acct_coach1' })
    const [params, options] = client.accounts.create.mock.calls[0]!
    expect(params).toEqual({
      country: 'FR',
      email: 'coach@exemple.test',
      controller: {
        stripe_dashboard: { type: 'express' },
        fees: { payer: 'application' },
        losses: { payments: 'application' },
      },
      capabilities: {
        card_payments: { requested: true },
        transfers: { requested: true },
      },
      settings: { payouts: { schedule: { interval: 'manual' } } },
      metadata: { coachId: 'coach-1' },
    })
    expect(params).not.toHaveProperty('type')
    expect(options).toEqual({ idempotencyKey: expect.stringMatching(/^compte:coach-1:[0-9a-f]{24}$/) })
  })

  it('refuse un compte qui ne serait pas en calendrier manuel', async () => {
    const client = fauxClient()
    client.accounts.create.mockResolvedValueOnce({
      ...compteManuel,
      settings: { payouts: { schedule: { interval: 'daily' } } },
    })
    await expect(
      prestataireAvec(client).ouvrirCompteCoach({ coachId: 'coach-1', email: 'coach@exemple.test' }),
    ).rejects.toThrow(/sans calendrier manuel/)
  })

  it('demande un lien d’inscription', async () => {
    const client = fauxClient()
    const resultat = await prestataireAvec(client).lienInscriptionCompte({
      compteId: 'acct_coach1',
      urlRetour: 'https://exemple.test/espace-coach/paiement',
      urlReprise: 'https://exemple.test/espace-coach/paiement/reprise',
    })
    expect(resultat).toEqual({ url: 'https://connect.stripe.com/setup/e/acct_coach1/abc' })
    expect(client.accountLinks.create).toHaveBeenCalledWith({
      account: 'acct_coach1',
      type: 'account_onboarding',
      return_url: 'https://exemple.test/espace-coach/paiement',
      refresh_url: 'https://exemple.test/espace-coach/paiement/reprise',
    })
  })

  it('traduit l’état du compte', async () => {
    const client = fauxClient()
    const prestataire = prestataireAvec(client)

    expect(await prestataire.etatCompte('acct_coach1')).toEqual({
      paiementsActifs: false,
      versementsActifs: false,
      informationsManquantes: true,
    })
    expect(client.accounts.retrieve).toHaveBeenCalledWith('acct_coach1')

    client.accounts.retrieve.mockResolvedValueOnce({
      id: 'acct_coach1',
      charges_enabled: true,
      payouts_enabled: true,
      details_submitted: true,
      capabilities: { transfers: 'active' },
      requirements: { currently_due: [], past_due: [] },
    })
    expect(await prestataire.etatCompte('acct_coach1')).toEqual({
      paiementsActifs: true,
      versementsActifs: true,
      informationsManquantes: false,
    })
  })

  it('distingue chaque cas de l’état du compte', () => {
    const actif: CompteStripe = {
      id: 'acct_x',
      charges_enabled: true,
      payouts_enabled: true,
      details_submitted: true,
      capabilities: { transfers: 'active' },
      requirements: { currently_due: [], past_due: [] },
    }
    expect(etatDepuisCompte({ ...actif, capabilities: { transfers: 'pending' } }).paiementsActifs).toBe(false)
    expect(etatDepuisCompte({ ...actif, charges_enabled: false }).paiementsActifs).toBe(false)
    expect(etatDepuisCompte({ ...actif, payouts_enabled: false }).versementsActifs).toBe(false)
    expect(
      etatDepuisCompte({ ...actif, requirements: { currently_due: [], past_due: ['individual.id_number'] } })
        .informationsManquantes,
    ).toBe(true)
    expect(etatDepuisCompte({ ...actif, requirements: null }).informationsManquantes).toBe(false)
    expect(etatDepuisCompte({ id: 'acct_vide' })).toEqual({
      paiementsActifs: false,
      versementsActifs: false,
      informationsManquantes: true,
    })
  })
})

/** Construit un événement Stripe d'exemple (forme de la documentation, champs utiles seulement). */
function evenementStripe(type: string, objet: Record<string, unknown>, livemode = false): Stripe.Event {
  return {
    id: `evt_${type.replaceAll('.', '_')}`,
    object: 'event',
    api_version: VERSION_API_STRIPE,
    created: 1_800_000_000,
    livemode,
    pending_webhooks: 1,
    request: { id: null, idempotency_key: null },
    type,
    data: { object: objet },
  } as unknown as Stripe.Event
}

const sessionPayee = {
  id: 'cs_test_session1',
  object: 'checkout.session',
  amount_total: 5000,
  currency: 'eur',
  client_reference_id: 'res-123',
  metadata: { reservationId: 'res-123' },
  mode: 'payment',
  payment_intent: 'pi_encaissement1',
  payment_status: 'paid',
  status: 'complete',
}

describe('Stripe : traduction des événements', () => {
  it('checkout.session.completed payé devient paiement_reussi', () => {
    expect(traduireEvenementStripe(evenementStripe('checkout.session.completed', sessionPayee))).toEqual({
      type: 'paiement_reussi',
      evenementId: 'evt_checkout_session_completed',
      reservationId: 'res-123',
      reference: 'cs_test_session1',
      montant: 5000,
    })
  })

  it('retrouve la réservation par client_reference_id si les métadonnées manquent', () => {
    const { metadata: _metadata, ...sansMetadonnees } = sessionPayee
    expect(traduireEvenementStripe(evenementStripe('checkout.session.completed', sansMetadonnees))).toMatchObject({
      type: 'paiement_reussi',
      reservationId: 'res-123',
    })
  })

  it('checkout.session.completed non encaissé est ignoré', () => {
    expect(
      traduireEvenementStripe(
        evenementStripe('checkout.session.completed', { ...sessionPayee, payment_status: 'unpaid' }),
      ),
    ).toEqual({ type: 'ignore', evenementId: 'evt_checkout_session_completed', raison: 'paiement_non_encaisse' })
  })

  it('checkout.session.async_payment_succeeded devient paiement_reussi', () => {
    expect(
      traduireEvenementStripe(evenementStripe('checkout.session.async_payment_succeeded', sessionPayee)),
    ).toMatchObject({ type: 'paiement_reussi', reservationId: 'res-123', reference: 'cs_test_session1' })
  })

  it('checkout.session.expired devient paiement_expire', () => {
    expect(
      traduireEvenementStripe(
        evenementStripe('checkout.session.expired', {
          ...sessionPayee,
          payment_intent: null,
          payment_status: 'unpaid',
          status: 'expired',
        }),
      ),
    ).toEqual({
      type: 'paiement_expire',
      evenementId: 'evt_checkout_session_expired',
      reservationId: 'res-123',
      reference: 'cs_test_session1',
    })
  })

  it('une page de paiement sans réservation est ignorée', () => {
    expect(
      traduireEvenementStripe(
        evenementStripe('checkout.session.completed', { ...sessionPayee, metadata: {}, client_reference_id: null }),
      ),
    ).toEqual({ type: 'ignore', evenementId: 'evt_checkout_session_completed', raison: 'reservation_inconnue' })
  })

  const encaissement = {
    id: 'ch_encaissement1',
    object: 'charge',
    amount: 5000,
    amount_refunded: 2500,
    currency: 'eur',
    metadata: { reservationId: 'res-123' },
    payment_intent: 'pi_encaissement1',
    refunded: false,
  }

  it('charge.refunded partiel devient paiement_rembourse', () => {
    expect(traduireEvenementStripe(evenementStripe('charge.refunded', encaissement))).toEqual({
      type: 'paiement_rembourse',
      evenementId: 'evt_charge_refunded',
      reservationId: 'res-123',
      reference: 'pi_encaissement1',
      montantRembourse: 2500,
      integral: false,
    })
  })

  it('charge.refunded total est marqué intégral', () => {
    expect(
      traduireEvenementStripe(
        evenementStripe('charge.refunded', { ...encaissement, amount_refunded: 5000, refunded: true }),
      ),
    ).toMatchObject({ type: 'paiement_rembourse', montantRembourse: 5000, integral: true })
  })

  it('charge.refunded sans réservation connue est ignoré', () => {
    expect(traduireEvenementStripe(evenementStripe('charge.refunded', { ...encaissement, metadata: {} }))).toEqual({
      type: 'ignore',
      evenementId: 'evt_charge_refunded',
      raison: 'reservation_inconnue',
    })
  })

  it('account.updated devient compte_mis_a_jour, avec l’état du compte', () => {
    expect(
      traduireEvenementStripe(
        evenementStripe('account.updated', {
          id: 'acct_coach1',
          object: 'account',
          charges_enabled: true,
          payouts_enabled: true,
          details_submitted: true,
          capabilities: { card_payments: 'active', transfers: 'active' },
          requirements: { currently_due: [], past_due: [], eventually_due: [] },
        }),
      ),
    ).toEqual({
      type: 'compte_mis_a_jour',
      evenementId: 'evt_account_updated',
      compteId: 'acct_coach1',
      etat: { paiementsActifs: true, versementsActifs: true, informationsManquantes: false },
    })

    expect(
      traduireEvenementStripe(
        evenementStripe('account.updated', {
          id: 'acct_coach1',
          object: 'account',
          charges_enabled: false,
          payouts_enabled: false,
          details_submitted: false,
          capabilities: { card_payments: 'inactive', transfers: 'inactive' },
          requirements: { currently_due: ['external_account'], past_due: ['external_account'] },
        }),
      ),
    ).toMatchObject({
      type: 'compte_mis_a_jour',
      etat: { paiementsActifs: false, versementsActifs: false, informationsManquantes: true },
    })
  })

  it('ignore les types non gérés', () => {
    expect(traduireEvenementStripe(evenementStripe('payment_intent.succeeded', { id: 'pi_1' }))).toEqual({
      type: 'ignore',
      evenementId: 'evt_payment_intent_succeeded',
      raison: 'type_non_gere',
    })
  })

  it('ignore tout événement du mode réel', () => {
    expect(traduireEvenementStripe(evenementStripe('checkout.session.completed', sessionPayee, true))).toEqual({
      type: 'ignore',
      evenementId: 'evt_checkout_session_completed',
      raison: 'evenement_hors_mode_test',
    })
    expect(traduireEvenementStripe(evenementStripe('charge.refunded', encaissement, true)).type).toBe('ignore')
  })
})

describe('Stripe : signature des événements', () => {
  // Le vrai client Stripe signe et vérifie en local : aucun appel réseau.
  const client = creerClientStripe(CLE_TEST)
  const corps = JSON.stringify(evenementStripe('checkout.session.completed', sessionPayee))
  const signer = (secret: string, timestamp?: number) =>
    client.webhooks.generateTestHeaderString({ payload: corps, secret, ...(timestamp ? { timestamp } : {}) })

  it('accepte un événement signé avec le secret et le traduit', async () => {
    const prestataire = creerPrestataireStripe({ client, secretsWebhook: [SECRET_WEBHOOK] })
    expect(await prestataire.lireEvenement({ corps, signature: signer(SECRET_WEBHOOK) })).toEqual({
      type: 'paiement_reussi',
      evenementId: 'evt_checkout_session_completed',
      reservationId: 'res-123',
      reference: 'cs_test_session1',
      montant: 5000,
    })
  })

  it('accepte le secret du second point d’entrée (comptes connectés)', async () => {
    const prestataire = creerPrestataireStripe({ client, secretsWebhook: [SECRET_WEBHOOK, SECRET_WEBHOOK_CONNECT] })
    const lu = await prestataire.lireEvenement({ corps, signature: signer(SECRET_WEBHOOK_CONNECT) })
    expect(lu.type).toBe('paiement_reussi')
  })

  it('refuse une signature faite avec un autre secret', async () => {
    const prestataire = creerPrestataireStripe({ client, secretsWebhook: [SECRET_WEBHOOK, SECRET_WEBHOOK_CONNECT] })
    expect(await codeErreur(() => prestataire.lireEvenement({ corps, signature: signer('whsec_autre') }))).toBe(
      'signature_invalide',
    )
  })

  it('refuse un corps modifié, une signature absente ou trop ancienne', async () => {
    const prestataire = creerPrestataireStripe({ client, secretsWebhook: [SECRET_WEBHOOK] })
    const signature = signer(SECRET_WEBHOOK)

    expect(
      await codeErreur(() => prestataire.lireEvenement({ corps: corps.replace('5000', '1'), signature })),
    ).toBe('signature_invalide')
    expect(await codeErreur(() => prestataire.lireEvenement({ corps, signature: null }))).toBe('signature_invalide')
    expect(await codeErreur(() => prestataire.lireEvenement({ corps, signature: 'n-importe-quoi' }))).toBe(
      'signature_invalide',
    )
    const ilYAUneHeure = Math.floor(Date.now() / 1000) - 3600
    expect(
      await codeErreur(() => prestataire.lireEvenement({ corps, signature: signer(SECRET_WEBHOOK, ilYAUneHeure) })),
    ).toBe('signature_invalide')
  })

  it('refuse de lire un événement sans secret configuré', async () => {
    const prestataire = creerPrestataireStripe({ client, secretsWebhook: ['', '  '] })
    expect(await codeErreur(() => prestataire.lireEvenement({ corps, signature: signer(SECRET_WEBHOOK) }))).toBe(
      'configuration',
    )
  })
})

describe('clé d’idempotence', () => {
  it('est stable pour les mêmes paramètres et change avec eux', () => {
    const a = cleIdempotence('paiement', 'res-1', { montant: 5000 })
    expect(a).toBe(cleIdempotence('paiement', 'res-1', { montant: 5000 }))
    expect(a).not.toBe(cleIdempotence('paiement', 'res-1', { montant: 5001 }))
    expect(a).not.toBe(cleIdempotence('versement', 'res-1', { montant: 5000 }))
    expect(a.length).toBeLessThanOrEqual(255)
  })
})
