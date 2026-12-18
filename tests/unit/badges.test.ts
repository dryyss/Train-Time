import { describe, expect, it } from 'vitest'

import { badgesDuCoach, type CoachPourBadges } from '@/lib/coachs/badges'

const maintenant = new Date('2026-12-18T10:00:00Z')
const ilYA = (jours: number) => new Date(maintenant.getTime() - jours * 24 * 60 * 60 * 1000).toISOString()

const coach = (surcharge: Partial<CoachPourBadges> = {}): CoachPourBadges => ({
  statut: 'verifie',
  metier: 'coach_sportif',
  assuranceControlee: false,
  coachFondateur: false,
  verifieLe: ilYA(200),
  ...surcharge,
})

const cles = (surcharge: Partial<CoachPourBadges> = {}, jours?: number) =>
  badgesDuCoach(coach(surcharge), maintenant, jours).map((badge) => badge.cle)

describe('badges du coach', () => {
  it('un coach vérifié porte toujours le badge de contrôle, et seulement lui par défaut', () => {
    const badges = badgesDuCoach(coach(), maintenant)
    expect(badges).toHaveLength(1)
    expect(badges[0]).toMatchObject({ cle: 'controle', libelle: 'Diplôme et carte professionnelle contrôlés' })
    expect(badges[0]!.description.length).toBeGreaterThan(20)
  })

  it('le libellé du badge de contrôle dépend du métier', () => {
    const libelle = (metier: CoachPourBadges['metier']) => badgesDuCoach(coach({ metier }), maintenant)[0]!.libelle
    expect(libelle('coach_sportif')).toBe('Diplôme et carte professionnelle contrôlés')
    expect(libelle('dieteticien')).toBe('Diplôme et inscription au RPPS contrôlés')
    expect(libelle('psychologue')).toBe('Diplôme et inscription au RPPS contrôlés')
    expect(libelle('preparateur_mental')).toBe('Justificatif de formation contrôlé')
    // Sans métier renseigné (ancienne fiche) : coach sportif.
    expect(libelle(undefined)).toBe('Diplôme et carte professionnelle contrôlés')
    expect(libelle(null)).toBe('Diplôme et carte professionnelle contrôlés')
  })

  it('un coach non vérifié n’a aucun badge, quoi que disent ses autres champs', () => {
    for (const statut of ['brouillon', 'en_attente', 'refuse', 'suspendu'] as const) {
      expect(cles({ statut, assuranceControlee: true, coachFondateur: true, verifieLe: ilYA(1) })).toEqual([])
    }
  })

  it('ajoute « Assurance contrôlée » seulement si l’assurance a été contrôlée', () => {
    expect(cles({ assuranceControlee: true })).toEqual(['controle', 'assurance'])
    expect(cles({ assuranceControlee: null })).toEqual(['controle'])
    expect(badgesDuCoach(coach({ assuranceControlee: true }), maintenant)[1]!.libelle).toBe('Assurance contrôlée')
  })

  it('ajoute « Coach fondateur » seulement si un administrateur l’a donné', () => {
    expect(cles({ coachFondateur: true })).toEqual(['controle', 'fondateur'])
    expect(cles({ coachFondateur: null })).toEqual(['controle'])
    expect(badgesDuCoach(coach({ coachFondateur: true }), maintenant)[1]!.libelle).toBe('Coach fondateur')
  })

  it('ajoute « Nouveau sur Train Time » pendant 30 jours après la vérification', () => {
    expect(cles({ verifieLe: ilYA(0) })).toEqual(['controle', 'nouveau'])
    expect(cles({ verifieLe: ilYA(29.9) })).toEqual(['controle', 'nouveau'])
    expect(cles({ verifieLe: ilYA(30) })).toEqual(['controle'])
    expect(cles({ verifieLe: ilYA(31) })).toEqual(['controle'])
    expect(badgesDuCoach(coach({ verifieLe: ilYA(2) }), maintenant)[1]!.libelle).toBe('Nouveau sur Train Time')
  })

  it('la durée du badge « nouveau » est un paramètre', () => {
    expect(cles({ verifieLe: ilYA(10) }, 7)).toEqual(['controle'])
    expect(cles({ verifieLe: ilYA(45) }, 60)).toEqual(['controle', 'nouveau'])
    expect(badgesDuCoach(coach({ verifieLe: ilYA(45) }), maintenant, 60)[1]!.description).toContain('60 jours')
  })

  it('pas de badge « nouveau » sans date, avec une date illisible ou dans le futur', () => {
    expect(cles({ verifieLe: null })).toEqual(['controle'])
    expect(cles({ verifieLe: undefined })).toEqual(['controle'])
    expect(cles({ verifieLe: 'pas une date' })).toEqual(['controle'])
    expect(cles({ verifieLe: ilYA(-2) })).toEqual(['controle'])
  })

  it('garde toujours le même ordre : contrôle, assurance, fondateur, nouveau', () => {
    expect(cles({ assuranceControlee: true, coachFondateur: true, verifieLe: ilYA(3) })).toEqual([
      'controle',
      'assurance',
      'fondateur',
      'nouveau',
    ])
  })

  it('n’emploie jamais « certifié », ni de promesse sans donnée derrière, pour aucun métier', () => {
    for (const metier of ['coach_sportif', 'dieteticien', 'psychologue', 'preparateur_mental'] as const) {
      const textes = badgesDuCoach(
        coach({ metier, assuranceControlee: true, coachFondateur: true, verifieLe: ilYA(3) }),
        maintenant,
      )
        .flatMap((badge) => [badge.libelle, badge.description])
        .join(' ')
      expect(textes).not.toMatch(/certifi|garanti|top coach|réponse rapide|assurance incluse|nutritionniste|—/i)
    }
  })
})
