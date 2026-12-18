import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { codeInvitation, origineDepuisCode } from '@/lib/parcours/invitation'

const COACH = '11111111-1111-4111-8111-111111111111'
const AUTRE_COACH = '22222222-2222-4222-8222-222222222222'

beforeEach(() => {
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAYLOAD_SECRET', 'secret-de-test-sans-valeur')
})

afterEach(() => {
  vi.unstubAllEnvs()
})

describe("code d'invitation du coach", () => {
  it('donne toujours le même code pour un coach, sûr dans une adresse', () => {
    const code = codeInvitation(COACH)
    expect(code).toBe(codeInvitation(COACH))
    expect(code).toMatch(/^[A-Za-z0-9_-]{16}$/)
    expect(code).not.toContain(COACH.slice(0, 8))
  })

  it('donne un code différent par coach et par secret', () => {
    const code = codeInvitation(COACH)
    expect(codeInvitation(AUTRE_COACH)).not.toBe(code)
    vi.stubEnv('PAYLOAD_SECRET', 'un-autre-secret-sans-valeur')
    expect(codeInvitation(COACH)).not.toBe(code)
  })

  it('reconnaît le bon code : origine « coach »', () => {
    expect(origineDepuisCode(COACH, codeInvitation(COACH))).toBe('coach')
    expect(origineDepuisCode(COACH, ` ${codeInvitation(COACH)} `)).toBe('coach')
  })

  it('renvoie « plateforme » pour tout le reste', () => {
    expect(origineDepuisCode(COACH, codeInvitation(AUTRE_COACH))).toBe('plateforme')
    expect(origineDepuisCode(COACH, '')).toBe('plateforme')
    expect(origineDepuisCode(COACH, null)).toBe('plateforme')
    expect(origineDepuisCode(COACH, undefined)).toBe('plateforme')
    expect(origineDepuisCode(COACH, 'coach')).toBe('plateforme')
    expect(origineDepuisCode('', codeInvitation(''))).toBe('plateforme')
    expect(origineDepuisCode(COACH, codeInvitation(COACH).slice(0, 15))).toBe('plateforme')
  })
})
