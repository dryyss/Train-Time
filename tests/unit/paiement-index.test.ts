import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { ErreurPaiement, nomPrestataire, prestatairePaiement } from '@/lib/paiement'

/** Fausse clé, sans valeur. Aucun appel réseau : on ne fait que choisir le prestataire. */
const CLE_TEST = 'sk_test_fausse_cle_pour_les_tests'

beforeEach(() => {
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('STRIPE_SECRET_KEY', '')
  vi.stubEnv('STRIPE_WEBHOOK_SECRET', '')
  vi.stubEnv('STRIPE_WEBHOOK_SECRET_CONNECT', '')
  vi.stubEnv('PAYLOAD_SECRET', 'secret-de-test-sans-valeur')
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe('choix du prestataire de paiement', () => {
  it('choisit la simulation sans clé Stripe, hors production', () => {
    expect(nomPrestataire()).toBe('simulation')
    expect(prestatairePaiement().nom).toBe('simulation')

    vi.stubEnv('NODE_ENV', 'development')
    expect(nomPrestataire()).toBe('simulation')
    expect(prestatairePaiement().nom).toBe('simulation')
  })

  it('choisit Stripe quand une clé de test est présente', () => {
    vi.stubEnv('STRIPE_SECRET_KEY', CLE_TEST)
    expect(nomPrestataire()).toBe('stripe')
    expect(prestatairePaiement().nom).toBe('stripe')
  })

  it('choisit Stripe avec une clé de test, même en production', () => {
    vi.stubEnv('NODE_ENV', 'production')
    vi.stubEnv('STRIPE_SECRET_KEY', CLE_TEST)
    expect(nomPrestataire()).toBe('stripe')
    expect(prestatairePaiement().nom).toBe('stripe')
  })

  it('refuse de fonctionner en production sans clé Stripe', () => {
    vi.stubEnv('NODE_ENV', 'production')
    expect(() => nomPrestataire()).toThrow(/Aucun prestataire de paiement en production/)
    expect(() => prestatairePaiement()).toThrow(ErreurPaiement)
    expect(() => prestatairePaiement()).toThrow(/Aucun prestataire de paiement en production/)
  })

  it.each(['sk_live_fausse_cle', 'rk_live_fausse_cle', 'pk_test_fausse_cle'])(
    'refuse de fonctionner avec la clé %s, sans se rabattre sur la simulation',
    (cle) => {
      vi.stubEnv('STRIPE_SECRET_KEY', cle)
      expect(() => nomPrestataire()).toThrow(/seul le mode test est autorisé/)
      expect(() => prestatairePaiement()).toThrow(/seul le mode test est autorisé/)

      vi.stubEnv('NODE_ENV', 'production')
      expect(() => prestatairePaiement()).toThrow(/seul le mode test est autorisé/)
    },
  )

  it('traite une clé vide ou faite d’espaces comme absente', () => {
    vi.stubEnv('STRIPE_SECRET_KEY', '   ')
    expect(nomPrestataire()).toBe('simulation')
  })

  it('accepte un environnement passé en paramètre', () => {
    expect(nomPrestataire({ STRIPE_SECRET_KEY: CLE_TEST, NODE_ENV: 'production' })).toBe('stripe')
    expect(nomPrestataire({ NODE_ENV: 'development' })).toBe('simulation')
    expect(() => nomPrestataire({ NODE_ENV: 'production' })).toThrow(ErreurPaiement)
  })

  it('suit un changement de clé sans redémarrage', () => {
    vi.stubEnv('STRIPE_SECRET_KEY', CLE_TEST)
    const premier = prestatairePaiement()
    expect(prestatairePaiement()).toBe(premier)

    vi.stubEnv('STRIPE_SECRET_KEY', '')
    expect(prestatairePaiement().nom).toBe('simulation')
  })
})
