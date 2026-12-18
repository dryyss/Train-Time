import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { Payload } from 'payload'

import { lireReglages } from '@/lib/reglages'

import { creerAdminDeTest, supprimerAdminDeTest, type AdminConnecte } from './aides'
import { payloadDeTest } from './payload'

let payload: Payload
let admin: AdminConnecte

const defauts = {
  tauxCommissionStandard: 15,
  tauxCommissionClientApporte: 5,
  tauxCommissionSpecialiste: 0,
  delaiValidationAutoHeures: 48,
  reservationDelaiMinHeures: 12,
  reservationHorizonJours: 28,
  annulation: {
    souple: { totalJusquaHeures: 24, partielJusquaHeures: 24, partielPourcentage: 0 },
    moderee: { totalJusquaHeures: 48, partielJusquaHeures: 24, partielPourcentage: 50 },
    stricte: { totalJusquaHeures: 168, partielJusquaHeures: 48, partielPourcentage: 50 },
  },
}

beforeAll(async () => {
  payload = await payloadDeTest()
  admin = await creerAdminDeTest(payload)
  await payload.updateGlobal({ slug: 'reglages', data: defauts })
})

afterAll(async () => {
  await payload.updateGlobal({ slug: 'reglages', data: defauts })
  await supprimerAdminDeTest(payload, admin)
})

describe('réglages', () => {
  it('renvoie les valeurs par défaut du lancement', async () => {
    expect(await lireReglages()).toEqual(defauts)
  })

  it('reflète une modification faite par un administrateur', async () => {
    await payload.updateGlobal({
      slug: 'reglages',
      overrideAccess: false,
      user: admin,
      data: { tauxCommissionStandard: 12 },
    })
    const reglages = await lireReglages()
    expect(reglages.tauxCommissionStandard).toBe(12)
    expect(reglages.tauxCommissionClientApporte).toBe(5)
  })

  it('refuse la lecture et la modification sans administrateur', async () => {
    await expect(payload.findGlobal({ slug: 'reglages', overrideAccess: false })).rejects.toThrow()
    await expect(
      payload.updateGlobal({ slug: 'reglages', overrideAccess: false, data: { tauxCommissionStandard: 0 } }),
    ).rejects.toThrow()
  })

  it('refuse un taux hors bornes et un remboursement partiel incohérent', async () => {
    await expect(
      payload.updateGlobal({ slug: 'reglages', data: { tauxCommissionStandard: 80 } }),
    ).rejects.toThrow()
    await expect(
      payload.updateGlobal({
        slug: 'reglages',
        data: {
          annulation: {
            ...defauts.annulation,
            moderee: { totalJusquaHeures: 24, partielJusquaHeures: 48, partielPourcentage: 50 },
          },
        },
      }),
    ).rejects.toThrow()
  })
})
