import { describe, expect, it } from 'vitest'

import { calculerCommission, tauxPourOrigine, tauxPourReservation } from '@/lib/paiement/commission'
import { partDuMontant } from '@/lib/paiement/montants'

/** Calcul de référence en entiers exacts : arrondi au plus proche, demi-centime vers le haut. */
function commissionExacte(prix: number, tauxPourcent: number): number {
  const taux = BigInt(Math.round(tauxPourcent * 10_000))
  return Number((BigInt(prix) * taux + 500_000n) / 1_000_000n)
}

describe('calculerCommission', () => {
  it('partage un prix rond', () => {
    expect(calculerCommission({ prix: 5000, tauxPourcent: 15 })).toEqual({ commission: 750, montantCoach: 4250 })
    expect(calculerCommission({ prix: 5000, tauxPourcent: 5 })).toEqual({ commission: 250, montantCoach: 4750 })
  })

  it('gère un prix de 1 centime : la commission tombe à zéro, le coach garde le centime', () => {
    expect(calculerCommission({ prix: 1, tauxPourcent: 15 })).toEqual({ commission: 0, montantCoach: 1 })
    expect(calculerCommission({ prix: 1, tauxPourcent: 50 })).toEqual({ commission: 1, montantCoach: 0 })
    expect(calculerCommission({ prix: 1, tauxPourcent: 49.99 })).toEqual({ commission: 0, montantCoach: 1 })
  })

  it('arrondit au centime le plus proche sur des prix impairs', () => {
    // 3 333 x 15 % = 499,95 -> 500
    expect(calculerCommission({ prix: 3333, tauxPourcent: 15 })).toEqual({ commission: 500, montantCoach: 2833 })
    // 4 999 x 15 % = 749,85 -> 750
    expect(calculerCommission({ prix: 4999, tauxPourcent: 15 })).toEqual({ commission: 750, montantCoach: 4249 })
    // 3 333 x 5 % = 166,65 -> 167
    expect(calculerCommission({ prix: 3333, tauxPourcent: 5 })).toEqual({ commission: 167, montantCoach: 3166 })
    // 4 001 x 15 % = 600,15 -> 600
    expect(calculerCommission({ prix: 4001, tauxPourcent: 15 })).toEqual({ commission: 600, montantCoach: 3401 })
  })

  it('arrondit un demi-centime exact au centime supérieur', () => {
    // 10 x 5 % = 0,5 -> 1
    expect(calculerCommission({ prix: 10, tauxPourcent: 5 })).toEqual({ commission: 1, montantCoach: 9 })
    // 30 x 5 % = 1,5 -> 2
    expect(calculerCommission({ prix: 30, tauxPourcent: 5 })).toEqual({ commission: 2, montantCoach: 28 })
    // 4 999 x 50 % = 2 499,5 -> 2 500
    expect(calculerCommission({ prix: 4999, tauxPourcent: 50 })).toEqual({ commission: 2500, montantCoach: 2499 })
  })

  it('accepte des taux à virgule', () => {
    // 5 000 x 12,5 % = 625
    expect(calculerCommission({ prix: 5000, tauxPourcent: 12.5 })).toEqual({ commission: 625, montantCoach: 4375 })
    // 1 999 x 12,5 % = 249,875 -> 250
    expect(calculerCommission({ prix: 1999, tauxPourcent: 12.5 })).toEqual({ commission: 250, montantCoach: 1749 })
    // 4 001 x 7,25 % = 290,0725 -> 290
    expect(calculerCommission({ prix: 4001, tauxPourcent: 7.25 })).toEqual({ commission: 290, montantCoach: 3711 })
    // 1 000 x 33,33 % = 333,3 -> 333
    expect(calculerCommission({ prix: 1000, tauxPourcent: 33.33 })).toEqual({ commission: 333, montantCoach: 667 })
  })

  it('gère les taux extrêmes', () => {
    expect(calculerCommission({ prix: 4999, tauxPourcent: 0 })).toEqual({ commission: 0, montantCoach: 4999 })
    expect(calculerCommission({ prix: 4999, tauxPourcent: 100 })).toEqual({ commission: 4999, montantCoach: 0 })
    expect(calculerCommission({ prix: 0, tauxPourcent: 15 })).toEqual({ commission: 0, montantCoach: 0 })
  })

  it('gère un taux de 0 : aucune commission, tout le montant va au professionnel', () => {
    for (const prix of [0, 1, 50, 3333, 4999, 5000, 999_999_999]) {
      expect(calculerCommission({ prix, tauxPourcent: 0 })).toEqual({ commission: 0, montantCoach: prix })
    }
  })

  it('rend toujours deux entiers positifs dont la somme est exactement le prix', () => {
    const taux = [0, 0.5, 5, 7.25, 12.5, 15, 17.5, 19.99, 33.33, 50, 99.99, 100]
    for (let prix = 0; prix <= 20_000; prix += 37) {
      for (const tauxPourcent of taux) {
        const { commission, montantCoach } = calculerCommission({ prix, tauxPourcent })
        expect(Number.isInteger(commission)).toBe(true)
        expect(Number.isInteger(montantCoach)).toBe(true)
        expect(commission).toBeGreaterThanOrEqual(0)
        expect(montantCoach).toBeGreaterThanOrEqual(0)
        expect(commission + montantCoach).toBe(prix)
        expect(commission).toBe(commissionExacte(prix, tauxPourcent))
      }
    }
  })

  it('reste exact sur un gros montant', () => {
    // 9 999 999,99 euros à 15 %
    expect(calculerCommission({ prix: 999_999_999, tauxPourcent: 15 })).toEqual({
      commission: 150_000_000,
      montantCoach: 849_999_999,
    })
  })

  it('refuse un prix qui n’est pas un nombre entier de centimes positif', () => {
    expect(() => calculerCommission({ prix: 49.99, tauxPourcent: 15 })).toThrow(RangeError)
    expect(() => calculerCommission({ prix: -1, tauxPourcent: 15 })).toThrow(RangeError)
    expect(() => calculerCommission({ prix: Number.NaN, tauxPourcent: 15 })).toThrow(RangeError)
    expect(() => calculerCommission({ prix: Number.POSITIVE_INFINITY, tauxPourcent: 15 })).toThrow(RangeError)
  })

  it('refuse un taux hors de 0 à 100', () => {
    expect(() => calculerCommission({ prix: 5000, tauxPourcent: -1 })).toThrow(RangeError)
    expect(() => calculerCommission({ prix: 5000, tauxPourcent: 100.01 })).toThrow(RangeError)
    expect(() => calculerCommission({ prix: 5000, tauxPourcent: Number.NaN })).toThrow(RangeError)
  })
})

describe('partDuMontant', () => {
  it('ne souffre pas des erreurs de virgule flottante', () => {
    // En virgule flottante, 1.15 * 100 vaut 114.99999999999999.
    expect(partDuMontant(100, 1.15)).toBe(1)
    expect(partDuMontant(10_000, 1.15)).toBe(115)
    expect(partDuMontant(1000, 0.35)).toBe(4) // 3,5 -> 4
  })
})

describe('tauxPourOrigine', () => {
  // Valeurs volontairement différentes de celles par défaut : le taux vient des réglages, pas du code.
  const reglages = { tauxCommissionStandard: 18, tauxCommissionClientApporte: 4.5 }

  it('applique le taux standard à un élève trouvé par la plateforme', () => {
    expect(tauxPourOrigine('plateforme', reglages)).toBe(18)
  })

  it('applique le taux réduit à un élève apporté par le coach', () => {
    expect(tauxPourOrigine('coach', reglages)).toBe(4.5)
  })

  it('suit les réglages quand ils changent', () => {
    expect(tauxPourOrigine('plateforme', { tauxCommissionStandard: 0, tauxCommissionClientApporte: 0 })).toBe(0)
    expect(tauxPourOrigine('coach', { tauxCommissionStandard: 20, tauxCommissionClientApporte: 10 })).toBe(10)
  })
})

describe('tauxPourReservation', () => {
  // Valeurs volontairement différentes de celles par défaut : les taux viennent des réglages, pas du code.
  const reglages = { tauxCommissionStandard: 18, tauxCommissionClientApporte: 4.5, tauxCommissionSpecialiste: 7 }

  it('applique à un coach sportif le taux qui dépend de l’origine', () => {
    expect(tauxPourReservation({ origine: 'plateforme', metier: 'coach_sportif' }, reglages)).toBe(18)
    expect(tauxPourReservation({ origine: 'coach', metier: 'coach_sportif' }, reglages)).toBe(4.5)
  })

  it('traite un métier absent comme un coach sportif', () => {
    expect(tauxPourReservation({ origine: 'plateforme' }, reglages)).toBe(18)
    expect(tauxPourReservation({ origine: 'coach' }, reglages)).toBe(4.5)
    expect(tauxPourReservation({ origine: 'plateforme', metier: null }, reglages)).toBe(18)
    expect(tauxPourReservation({ origine: 'coach', metier: undefined }, reglages)).toBe(4.5)
  })

  it.each(['dieteticien', 'psychologue', 'preparateur_mental', 'un_metier_futur'])(
    'applique le taux des spécialistes au métier %s, quelle que soit l’origine',
    (metier) => {
      expect(tauxPourReservation({ origine: 'plateforme', metier }, reglages)).toBe(7)
      expect(tauxPourReservation({ origine: 'coach', metier }, reglages)).toBe(7)
    },
  )

  it('suit le taux des spécialistes des réglages, y compris 0', () => {
    const gratuit = { ...reglages, tauxCommissionSpecialiste: 0 }
    const taux = tauxPourReservation({ origine: 'plateforme', metier: 'dieteticien' }, gratuit)
    expect(taux).toBe(0)
    // Avec un taux à 0, le spécialiste reçoit tout.
    expect(calculerCommission({ prix: 6000, tauxPourcent: taux })).toEqual({ commission: 0, montantCoach: 6000 })

    expect(
      tauxPourReservation({ origine: 'coach', metier: 'psychologue' }, { ...reglages, tauxCommissionSpecialiste: 12.5 }),
    ).toBe(12.5)
  })

  it('n’invente pas de taux quand celui des spécialistes manque dans les réglages', () => {
    const sansSpecialiste = { tauxCommissionStandard: 18, tauxCommissionClientApporte: 4.5 }
    expect(() => tauxPourReservation({ origine: 'plateforme', metier: 'dieteticien' }, sansSpecialiste)).toThrow(
      /tauxCommissionSpecialiste/,
    )
    expect(() =>
      tauxPourReservation(
        { origine: 'plateforme', metier: 'dieteticien' },
        { ...sansSpecialiste, tauxCommissionSpecialiste: null },
      ),
    ).toThrow(RangeError)
    expect(() =>
      tauxPourReservation(
        { origine: 'plateforme', metier: 'dieteticien' },
        { ...sansSpecialiste, tauxCommissionSpecialiste: Number.NaN },
      ),
    ).toThrow(RangeError)
    // Un coach sportif n'a pas besoin de ce réglage.
    expect(tauxPourReservation({ origine: 'plateforme', metier: 'coach_sportif' }, sansSpecialiste)).toBe(18)
  })

  it('donne le même résultat que tauxPourOrigine pour un coach sportif', () => {
    for (const origine of ['plateforme', 'coach'] as const) {
      expect(tauxPourOrigine(origine, reglages)).toBe(tauxPourReservation({ origine, metier: 'coach_sportif' }, reglages))
    }
  })
})
