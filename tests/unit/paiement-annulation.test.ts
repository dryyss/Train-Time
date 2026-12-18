import { describe, expect, it } from 'vitest'

import { calculerRemboursement, type ReglesAnnulation } from '@/lib/paiement/annulation'

/** Même forme que `reglages.annulation`. Les valeurs sont celles du test, pas du code. */
const regles: ReglesAnnulation = {
  souple: { totalJusquaHeures: 24, partielJusquaHeures: 24, partielPourcentage: 0 },
  moderee: { totalJusquaHeures: 48, partielJusquaHeures: 24, partielPourcentage: 50 },
  stricte: { totalJusquaHeures: 168, partielJusquaHeures: 48, partielPourcentage: 50 },
}

const debut = new Date('2027-03-10T18:00:00.000Z')

function avant(heures: number, minutes = 0): Date {
  return new Date(debut.getTime() - heures * 3_600_000 - minutes * 60_000)
}

function apres(minutes: number): Date {
  return new Date(debut.getTime() + minutes * 60_000)
}

describe('calculerRemboursement', () => {
  describe('quand le coach annule', () => {
    it('rembourse tout, longtemps avant la séance', () => {
      expect(
        calculerRemboursement({
          prix: 5000,
          debut,
          maintenant: avant(200),
          politique: 'stricte',
          regles,
          annulePar: 'coach',
        }),
      ).toEqual({ pourcentage: 100, montantRembourse: 5000 })
    })

    it('rembourse tout, même à la dernière minute', () => {
      expect(
        calculerRemboursement({
          prix: 5000,
          debut,
          maintenant: avant(0, 5),
          politique: 'stricte',
          regles,
          annulePar: 'coach',
        }),
      ).toEqual({ pourcentage: 100, montantRembourse: 5000 })
    })

    it('rembourse tout, même après le début de la séance', () => {
      expect(
        calculerRemboursement({
          prix: 4999,
          debut,
          maintenant: apres(30),
          politique: 'souple',
          regles,
          annulePar: 'coach',
        }),
      ).toEqual({ pourcentage: 100, montantRembourse: 4999 })
    })
  })

  describe('quand l’élève annule après le début', () => {
    it('ne rembourse rien une fois la séance commencée', () => {
      expect(
        calculerRemboursement({
          prix: 5000,
          debut,
          maintenant: apres(1),
          politique: 'souple',
          regles,
          annulePar: 'eleve',
        }),
      ).toEqual({ pourcentage: 0, montantRembourse: 0 })
    })

    it('ne rembourse rien à l’heure exacte du début', () => {
      expect(
        calculerRemboursement({ prix: 5000, debut, maintenant: debut, politique: 'souple', regles, annulePar: 'eleve' }),
      ).toEqual({ pourcentage: 0, montantRembourse: 0 })
    })

    it('ne rembourse rien après le début, même si la règle accorde tout jusqu’à la dernière heure', () => {
      const tresSouple: ReglesAnnulation = {
        ...regles,
        souple: { totalJusquaHeures: 0, partielJusquaHeures: 0, partielPourcentage: 0 },
      }
      expect(
        calculerRemboursement({
          prix: 5000,
          debut,
          maintenant: apres(1),
          politique: 'souple',
          regles: tresSouple,
          annulePar: 'eleve',
        }).pourcentage,
      ).toBe(0)
      // Une minute avant, la même règle rembourse tout.
      expect(
        calculerRemboursement({
          prix: 5000,
          debut,
          maintenant: avant(0, 1),
          politique: 'souple',
          regles: tresSouple,
          annulePar: 'eleve',
        }).pourcentage,
      ).toBe(100)
    })
  })

  describe('politique souple (tout ou rien)', () => {
    const cas = (maintenant: Date) =>
      calculerRemboursement({ prix: 5000, debut, maintenant, politique: 'souple', regles, annulePar: 'eleve' })

    it('rembourse tout avant la limite', () => {
      expect(cas(avant(25))).toEqual({ pourcentage: 100, montantRembourse: 5000 })
    })

    it('rembourse tout pile à la limite', () => {
      expect(cas(avant(24))).toEqual({ pourcentage: 100, montantRembourse: 5000 })
    })

    it('ne rembourse rien une minute après la limite', () => {
      expect(cas(avant(23, 59))).toEqual({ pourcentage: 0, montantRembourse: 0 })
    })
  })

  describe('politique modérée (total, puis partiel, puis rien)', () => {
    const cas = (maintenant: Date) =>
      calculerRemboursement({ prix: 5000, debut, maintenant, politique: 'moderee', regles, annulePar: 'eleve' })

    it('rembourse tout avant la première limite', () => {
      expect(cas(avant(72))).toEqual({ pourcentage: 100, montantRembourse: 5000 })
      expect(cas(avant(48))).toEqual({ pourcentage: 100, montantRembourse: 5000 })
    })

    it('rembourse en partie entre les deux limites', () => {
      expect(cas(avant(47, 59))).toEqual({ pourcentage: 50, montantRembourse: 2500 })
      expect(cas(avant(36))).toEqual({ pourcentage: 50, montantRembourse: 2500 })
      expect(cas(avant(24))).toEqual({ pourcentage: 50, montantRembourse: 2500 })
    })

    it('ne rembourse rien après la seconde limite', () => {
      expect(cas(avant(23, 59))).toEqual({ pourcentage: 0, montantRembourse: 0 })
      expect(cas(avant(1))).toEqual({ pourcentage: 0, montantRembourse: 0 })
    })
  })

  describe('politique stricte', () => {
    const cas = (maintenant: Date) =>
      calculerRemboursement({ prix: 6000, debut, maintenant, politique: 'stricte', regles, annulePar: 'eleve' })

    it('suit ses propres limites', () => {
      expect(cas(avant(169))).toEqual({ pourcentage: 100, montantRembourse: 6000 })
      expect(cas(avant(168))).toEqual({ pourcentage: 100, montantRembourse: 6000 })
      expect(cas(avant(167))).toEqual({ pourcentage: 50, montantRembourse: 3000 })
      expect(cas(avant(48))).toEqual({ pourcentage: 50, montantRembourse: 3000 })
      expect(cas(avant(47))).toEqual({ pourcentage: 0, montantRembourse: 0 })
    })
  })

  it('lit les règles passées en paramètre, pas des constantes', () => {
    const autres: ReglesAnnulation = {
      ...regles,
      moderee: { totalJusquaHeures: 10, partielJusquaHeures: 2, partielPourcentage: 30 },
    }
    const cas = (maintenant: Date) =>
      calculerRemboursement({ prix: 1000, debut, maintenant, politique: 'moderee', regles: autres, annulePar: 'eleve' })
    expect(cas(avant(10))).toEqual({ pourcentage: 100, montantRembourse: 1000 })
    expect(cas(avant(5))).toEqual({ pourcentage: 30, montantRembourse: 300 })
    expect(cas(avant(1))).toEqual({ pourcentage: 0, montantRembourse: 0 })
  })

  it('arrondit le montant au centime, le demi-centime allant à l’élève', () => {
    // 4 999 x 50 % = 2 499,5 -> 2 500
    expect(
      calculerRemboursement({
        prix: 4999,
        debut,
        maintenant: avant(30),
        politique: 'moderee',
        regles,
        annulePar: 'eleve',
      }),
    ).toEqual({ pourcentage: 50, montantRembourse: 2500 })

    // 1 000 x 33,33 % = 333,3 -> 333
    const tiers: ReglesAnnulation = {
      ...regles,
      moderee: { totalJusquaHeures: 48, partielJusquaHeures: 24, partielPourcentage: 33.33 },
    }
    expect(
      calculerRemboursement({
        prix: 1000,
        debut,
        maintenant: avant(30),
        politique: 'moderee',
        regles: tiers,
        annulePar: 'eleve',
      }),
    ).toEqual({ pourcentage: 33.33, montantRembourse: 333 })
  })

  it('ne rembourse jamais plus que le prix', () => {
    for (const heures of [0, 1, 23, 24, 47, 48, 167, 168, 500]) {
      for (const politique of ['souple', 'moderee', 'stricte'] as const) {
        const { montantRembourse } = calculerRemboursement({
          prix: 3333,
          debut,
          maintenant: avant(heures),
          politique,
          regles,
          annulePar: 'eleve',
        })
        expect(montantRembourse).toBeGreaterThanOrEqual(0)
        expect(montantRembourse).toBeLessThanOrEqual(3333)
        expect(Number.isInteger(montantRembourse)).toBe(true)
      }
    }
  })

  it('accepte des dates au format ISO, comme celles de Payload', () => {
    expect(
      calculerRemboursement({
        prix: 5000,
        debut: '2027-03-10T18:00:00.000Z',
        maintenant: '2027-03-09T12:00:00.000Z',
        politique: 'moderee',
        regles,
        annulePar: 'eleve',
      }),
    ).toEqual({ pourcentage: 50, montantRembourse: 2500 })
  })

  it('accepte un prix nul', () => {
    expect(
      calculerRemboursement({ prix: 0, debut, maintenant: avant(100), politique: 'souple', regles, annulePar: 'eleve' }),
    ).toEqual({ pourcentage: 100, montantRembourse: 0 })
  })

  it('refuse une date illisible, un prix invalide ou une politique inconnue', () => {
    expect(() =>
      calculerRemboursement({
        prix: 5000,
        debut: 'pas une date',
        maintenant: avant(10),
        politique: 'souple',
        regles,
        annulePar: 'eleve',
      }),
    ).toThrow(RangeError)
    expect(() =>
      calculerRemboursement({
        prix: 12.5,
        debut,
        maintenant: avant(10),
        politique: 'souple',
        regles,
        annulePar: 'eleve',
      }),
    ).toThrow(RangeError)
    expect(() =>
      calculerRemboursement({
        prix: 5000,
        debut,
        maintenant: avant(10),
        politique: 'inconnue' as 'souple',
        regles,
        annulePar: 'eleve',
      }),
    ).toThrow(/inconnue/)
  })
})
