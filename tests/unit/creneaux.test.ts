import { describe, expect, it } from 'vitest'

import {
  cleJourParis,
  formaterCreneau,
  formaterHeure,
  formaterJour,
  formaterPlage,
  genererCreneaux,
  instantDeParis,
  jourDeSemaine,
  minutesDepuisMinuit,
  type Disponibilite,
} from '@/lib/creneaux'

const iso = (creneaux: { debut: Date }[]) => creneaux.map((c) => c.debut.toISOString())

/** Vendredi 1er janvier 2027, 11 h à Paris. */
const DEBUT_JANVIER = new Date('2027-01-01T10:00:00.000Z')
const LUNDI_MATIN: Disponibilite[] = [{ jour: 1, debut: '09:00', fin: '12:00' }]

function generer(surcharge: Partial<Parameters<typeof genererCreneaux>[0]> = {}) {
  return genererCreneaux({
    disponibilites: LUNDI_MATIN,
    dureeMinutes: 60,
    reservationsExistantes: [],
    maintenant: DEBUT_JANVIER,
    delaiMinHeures: 12,
    horizonJours: 7,
    ...surcharge,
  })
}

describe('genererCreneaux', () => {
  it('découpe la plage en créneaux, en heure de Paris (hiver : UTC + 1)', () => {
    const creneaux = generer()
    expect(iso(creneaux)).toEqual([
      '2027-01-04T08:00:00.000Z',
      '2027-01-04T09:00:00.000Z',
      '2027-01-04T10:00:00.000Z',
    ])
    expect(creneaux[0]?.fin.toISOString()).toBe('2027-01-04T09:00:00.000Z')
  })

  it('ne dépasse jamais la fin de la plage', () => {
    expect(generer({ disponibilites: [{ jour: 1, debut: '09:00', fin: '11:30' }] })).toHaveLength(2)
    expect(
      iso(generer({ disponibilites: [{ jour: 1, debut: '09:00', fin: '11:00' }], dureeMinutes: 45 })),
    ).toEqual(['2027-01-04T08:00:00.000Z', '2027-01-04T08:45:00.000Z'])
    expect(generer({ disponibilites: [{ jour: 1, debut: '09:00', fin: '09:30' }] })).toEqual([])
  })

  it('accepte 1 pour lundi et 7 pour dimanche', () => {
    expect(jourDeSemaine(2027, 1, 4)).toBe(1)
    expect(jourDeSemaine(2027, 1, 3)).toBe(7)
    expect(iso(generer({ disponibilites: [{ jour: 7, debut: '10:00', fin: '11:00' }] }))).toEqual([
      '2027-01-03T09:00:00.000Z',
    ])
  })

  it('écarte les créneaux passés', () => {
    // Lundi 4 janvier, 10 h 30 à Paris : seuls les créneaux à venir restent.
    const creneaux = generer({ maintenant: new Date('2027-01-04T09:30:00.000Z'), delaiMinHeures: 0, horizonJours: 3 })
    expect(iso(creneaux)).toEqual(['2027-01-04T10:00:00.000Z'])
  })

  it('applique le délai minimal avant une séance', () => {
    // Dimanche 3 janvier, 22 h à Paris : avec 12 h de délai, rien avant lundi 10 h.
    const maintenant = new Date('2027-01-03T21:00:00.000Z')
    expect(iso(generer({ maintenant, delaiMinHeures: 12 }))).toEqual([
      '2027-01-04T09:00:00.000Z',
      '2027-01-04T10:00:00.000Z',
    ])
    expect(generer({ maintenant, delaiMinHeures: 0 })).toHaveLength(3)
    expect(generer({ maintenant, delaiMinHeures: 24 })).toHaveLength(0)
  })

  it("ne dépasse pas l'horizon de réservation", () => {
    expect(generer({ horizonJours: 2 })).toEqual([])
    expect(generer({ horizonJours: 7 })).toHaveLength(3)
    expect(generer({ horizonJours: 14 })).toHaveLength(6)
    // L'horizon est compté à partir de maintenant, à la minute : lundi 11 janvier, 9 h et 10 h seulement.
    expect(iso(generer({ horizonJours: 10, maintenant: new Date('2027-01-01T09:30:00.000Z') }))).toEqual([
      '2027-01-04T08:00:00.000Z',
      '2027-01-04T09:00:00.000Z',
      '2027-01-04T10:00:00.000Z',
      '2027-01-11T08:00:00.000Z',
      '2027-01-11T09:00:00.000Z',
    ])
  })

  it('retire les créneaux qui chevauchent une réservation active', () => {
    const creneaux = generer({
      reservationsExistantes: [
        { debut: new Date('2027-01-04T09:00:00.000Z'), fin: new Date('2027-01-04T10:00:00.000Z') },
      ],
    })
    expect(iso(creneaux)).toEqual(['2027-01-04T08:00:00.000Z', '2027-01-04T10:00:00.000Z'])
  })

  it('retire aussi un créneau chevauché en partie, mais pas un créneau qui touche seulement', () => {
    const creneaux = generer({
      reservationsExistantes: [{ debut: '2027-01-04T08:30:00.000Z', fin: '2027-01-04T09:30:00.000Z' }],
    })
    expect(iso(creneaux)).toEqual(['2027-01-04T10:00:00.000Z'])
    const voisins = generer({
      reservationsExistantes: [{ debut: '2027-01-04T07:00:00.000Z', fin: '2027-01-04T08:00:00.000Z' }],
    })
    expect(voisins).toHaveLength(3)
  })

  it('fusionne plusieurs plages, sans doublon, triées par date', () => {
    const creneaux = generer({
      disponibilites: [
        { jour: 2, debut: '18:00', fin: '19:00' },
        { jour: 1, debut: '09:00', fin: '11:00' },
        { jour: 1, debut: '10:00', fin: '12:00' },
      ],
    })
    expect(iso(creneaux)).toEqual([
      '2027-01-04T08:00:00.000Z',
      '2027-01-04T09:00:00.000Z',
      '2027-01-04T10:00:00.000Z',
      '2027-01-05T17:00:00.000Z',
    ])
  })

  it('ignore une plage invalide et une durée nulle', () => {
    expect(generer({ dureeMinutes: 0 })).toEqual([])
    expect(generer({ disponibilites: [{ jour: 1, debut: '12:00', fin: '09:00' }] })).toEqual([])
    expect(generer({ disponibilites: [{ jour: 1, debut: 'matin', fin: '12:00' }] })).toEqual([])
    expect(generer({ disponibilites: [] })).toEqual([])
  })

  it("lit le jour de la semaine à Paris, pas en UTC (minuit en été tombe la veille en UTC)", () => {
    const creneaux = generer({
      disponibilites: [{ jour: 1, debut: '00:00', fin: '01:00' }],
      maintenant: new Date('2027-07-01T10:00:00.000Z'),
    })
    // Lundi 5 juillet à minuit, heure de Paris = dimanche 4 juillet 22 h UTC.
    expect(iso(creneaux)).toEqual(['2027-07-04T22:00:00.000Z'])
  })

  it('trouve le créneau du jour même quand Paris est déjà au lendemain de la date UTC', () => {
    // 31 décembre 23 h 30 UTC = 1er janvier 0 h 30 à Paris (un vendredi).
    const creneaux = generer({
      disponibilites: [{ jour: 5, debut: '09:00', fin: '10:00' }],
      maintenant: new Date('2026-12-31T23:30:00.000Z'),
      delaiMinHeures: 0,
      horizonJours: 1,
    })
    expect(iso(creneaux)).toEqual(['2027-01-01T08:00:00.000Z'])
  })
})

describe("changements d'heure", () => {
  const dimancheMatin: Disponibilite[] = [{ jour: 7, debut: '09:00', fin: '11:00' }]

  it("dernier dimanche de mars : 9 h reste 9 h à Paris (UTC + 2 après le passage à l'heure d'été)", () => {
    const creneaux = genererCreneaux({
      disponibilites: dimancheMatin,
      dureeMinutes: 60,
      maintenant: new Date('2027-03-19T12:00:00.000Z'),
      delaiMinHeures: 12,
      horizonJours: 10,
    })
    expect(iso(creneaux)).toEqual([
      // Dimanche 21 mars 2027, heure d'hiver.
      '2027-03-21T08:00:00.000Z',
      '2027-03-21T09:00:00.000Z',
      // Dimanche 28 mars 2027, heure d'été.
      '2027-03-28T07:00:00.000Z',
      '2027-03-28T08:00:00.000Z',
    ])
    expect(creneaux.map((c) => formaterHeure(c.debut))).toEqual(['09:00', '10:00', '09:00', '10:00'])
  })

  it("dernier dimanche de mars : la nuit n'a que 23 heures, l'heure qui n'existe pas ne produit rien", () => {
    const creneaux = genererCreneaux({
      disponibilites: [{ jour: 7, debut: '01:00', fin: '05:00' }],
      dureeMinutes: 60,
      maintenant: new Date('2027-03-26T12:00:00.000Z'),
      delaiMinHeures: 0,
      horizonJours: 3,
    })
    expect(iso(creneaux)).toEqual([
      '2027-03-28T00:00:00.000Z',
      '2027-03-28T01:00:00.000Z',
      '2027-03-28T02:00:00.000Z',
    ])
    expect(creneaux.map((c) => formaterHeure(c.debut))).toEqual(['01:00', '03:00', '04:00'])
    expect(formaterHeure(creneaux.at(-1)!.fin)).toBe('05:00')
  })

  it("dernier dimanche d'octobre : 9 h reste 9 h à Paris (UTC + 1 après le retour à l'heure d'hiver)", () => {
    const creneaux = genererCreneaux({
      disponibilites: dimancheMatin,
      dureeMinutes: 60,
      maintenant: new Date('2027-10-22T12:00:00.000Z'),
      delaiMinHeures: 12,
      horizonJours: 10,
    })
    expect(iso(creneaux)).toEqual([
      // Dimanche 24 octobre 2027, heure d'été.
      '2027-10-24T07:00:00.000Z',
      '2027-10-24T08:00:00.000Z',
      // Dimanche 31 octobre 2027, heure d'hiver.
      '2027-10-31T08:00:00.000Z',
      '2027-10-31T09:00:00.000Z',
    ])
    expect(creneaux.map((c) => formaterHeure(c.debut))).toEqual(['09:00', '10:00', '09:00', '10:00'])
  })

  it("dernier dimanche d'octobre : la nuit a 25 heures, les créneaux ne se chevauchent pas", () => {
    const creneaux = genererCreneaux({
      disponibilites: [{ jour: 7, debut: '01:00', fin: '05:00' }],
      dureeMinutes: 60,
      maintenant: new Date('2027-10-29T12:00:00.000Z'),
      delaiMinHeures: 0,
      horizonJours: 3,
    })
    expect(iso(creneaux)).toEqual([
      '2027-10-30T23:00:00.000Z',
      '2027-10-31T00:00:00.000Z',
      '2027-10-31T01:00:00.000Z',
      '2027-10-31T02:00:00.000Z',
      '2027-10-31T03:00:00.000Z',
    ])
    expect(formaterHeure(creneaux.at(-1)!.fin)).toBe('05:00')
  })

  it("la veille d'un changement d'heure, le lendemain est quand même bien calculé", () => {
    // Samedi 27 mars 2027, 23 h à Paris ; lundi 29 mars 9 h (été) = 7 h UTC.
    const creneaux = genererCreneaux({
      disponibilites: [{ jour: 1, debut: '09:00', fin: '10:00' }],
      dureeMinutes: 60,
      maintenant: new Date('2027-03-27T22:00:00.000Z'),
      delaiMinHeures: 12,
      horizonJours: 3,
    })
    expect(iso(creneaux)).toEqual(['2027-03-29T07:00:00.000Z'])
  })
})

describe('instantDeParis', () => {
  it("convertit une heure d'hiver et une heure d'été", () => {
    expect(instantDeParis(2027, 1, 15, 9, 0).toISOString()).toBe('2027-01-15T08:00:00.000Z')
    expect(instantDeParis(2027, 7, 15, 9, 0).toISOString()).toBe('2027-07-15T07:00:00.000Z')
    expect(instantDeParis(2027, 7, 15).toISOString()).toBe('2027-07-14T22:00:00.000Z')
  })

  it("avance d'une heure quand l'heure n'existe pas (28 mars 2027, 2 h 30)", () => {
    expect(instantDeParis(2027, 3, 28, 2, 30).toISOString()).toBe('2027-03-28T01:30:00.000Z')
    expect(formaterHeure(instantDeParis(2027, 3, 28, 2, 30))).toBe('03:30')
    expect(instantDeParis(2027, 3, 28, 1, 59).toISOString()).toBe('2027-03-28T00:59:00.000Z')
    expect(instantDeParis(2027, 3, 28, 3, 0).toISOString()).toBe('2027-03-28T01:00:00.000Z')
  })

  it("prend l'heure d'hiver quand l'heure existe deux fois (31 octobre 2027, 2 h 30)", () => {
    expect(instantDeParis(2027, 10, 31, 2, 30).toISOString()).toBe('2027-10-31T01:30:00.000Z')
    expect(instantDeParis(2027, 10, 31, 1, 59).toISOString()).toBe('2027-10-30T23:59:00.000Z')
    expect(instantDeParis(2027, 10, 31, 3, 0).toISOString()).toBe('2027-10-31T02:00:00.000Z')
  })

  it('normalise les débordements (minutes, jours)', () => {
    expect(instantDeParis(2027, 1, 31, 0, 24 * 60).toISOString()).toBe(instantDeParis(2027, 2, 1).toISOString())
  })
})

describe('affichage', () => {
  it('écrit la date en français, en heure de Paris', () => {
    expect(formaterCreneau(new Date('2027-03-28T07:00:00.000Z'))).toBe('dimanche 28 mars 2027 à 09:00')
    expect(formaterCreneau('2027-01-04T08:30:00.000Z')).toBe('lundi 4 janvier 2027 à 09:30')
    expect(formaterJour(new Date('2027-02-01T10:00:00.000Z'))).toBe('lundi 1er février 2027')
    expect(formaterPlage('2027-01-04T08:30:00.000Z', '2027-01-04T09:30:00.000Z')).toBe(
      'lundi 4 janvier 2027, de 09:30 à 10:30',
    )
  })

  it('bascule sur le jour de Paris après minuit', () => {
    expect(formaterCreneau(new Date('2027-07-04T22:00:00.000Z'))).toBe('lundi 5 juillet 2027 à 00:00')
    expect(cleJourParis(new Date('2027-07-04T22:00:00.000Z'))).toBe('2027-07-05')
    expect(cleJourParis(new Date('2027-01-04T08:00:00.000Z'))).toBe('2027-01-04')
  })

  it('lit une heure HH:MM', () => {
    expect(minutesDepuisMinuit('09:30')).toBe(570)
    expect(minutesDepuisMinuit('24:00')).toBe(1440)
    expect(minutesDepuisMinuit('24:30')).toBeNull()
    expect(minutesDepuisMinuit('9h30')).toBeNull()
    expect(minutesDepuisMinuit('12:60')).toBeNull()
  })
})
