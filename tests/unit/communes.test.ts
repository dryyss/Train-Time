import { describe, expect, it } from 'vitest'

import { rechercherCommunes, trouverCommune } from '@/lib/communes'
import { normaliser, slugifier } from '@/lib/texte'

describe('référentiel des communes', () => {
  it('trouve une commune par son code INSEE', () => {
    expect(trouverCommune('75056')).toMatchObject({ nom: 'Paris', dep: '75' })
    expect(trouverCommune(' 75115 ')?.nom).toBe('Paris 15e Arrondissement')
    expect(trouverCommune('00000')).toBeNull()
    expect(trouverCommune(null)).toBeNull()
    expect(trouverCommune('')).toBeNull()
  })

  it('cherche par nom sans tenir compte des accents, de la casse ni des tirets', () => {
    const attendu = rechercherCommunes('Saint-Denis')[0]
    expect(attendu?.nom).toBe('Saint-Denis')
    for (const recherche of ['saint denis', 'SAINT-DENIS', '  saint-dénis ']) {
      expect(rechercherCommunes(recherche)[0]?.code).toBe(attendu?.code)
    }
    expect(rechercherCommunes('creteil')[0]?.nom).toBe('Créteil')
  })

  it('place les noms qui commencent par la recherche en premier, par population', () => {
    const resultats = rechercherCommunes('mont', 20)
    expect(resultats.length).toBeGreaterThan(1)
    const premierQuiContient = resultats.findIndex((commune) => !normaliser(commune.nom).startsWith('mont'))
    const commencent = premierQuiContient === -1 ? resultats : resultats.slice(0, premierQuiContient)
    expect(commencent.length).toBeGreaterThan(0)
    for (let i = 1; i < commencent.length; i += 1) {
      expect(commencent[i - 1]!.pop).toBeGreaterThanOrEqual(commencent[i]!.pop)
    }
    expect(rechercherCommunes('Paris')[0]?.code).toBe('75056')
  })

  it('cherche par code postal, complet ou partiel', () => {
    expect(rechercherCommunes('93100')[0]?.nom).toBe('Montreuil')
    expect(rechercherCommunes('931').every((commune) => commune.cp.startsWith('931'))).toBe(true)
  })

  it('respecte la limite et renvoie une liste vide pour une recherche vide ou inconnue', () => {
    expect(rechercherCommunes('a', 3)).toHaveLength(3)
    expect(rechercherCommunes('')).toEqual([])
    expect(rechercherCommunes('   ')).toEqual([])
    expect(rechercherCommunes('zzzzzz')).toEqual([])
  })
})

describe('adresses lisibles', () => {
  it('retire les accents, la ponctuation et les espaces', () => {
    expect(slugifier('Léa Martin')).toBe('lea-martin')
    expect(slugifier("  Jean-Noël  d'Été ")).toBe('jean-noel-d-ete')
    expect(slugifier('!!!')).toBe('')
  })
})
