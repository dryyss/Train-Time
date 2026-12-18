import { describe, expect, it } from 'vitest'

import { payloadDeTest } from './payload'

describe('socle Payload et PostgreSQL', () => {
  it('démarre et interroge la base de test', async () => {
    const payload = await payloadDeTest()
    const admins = await payload.find({ collection: 'admins', limit: 1 })
    expect(admins.docs).toBeInstanceOf(Array)
  })

  it("garde l'administration en français", async () => {
    const payload = await payloadDeTest()
    expect(payload.config.i18n.fallbackLanguage).toBe('fr')
  })
})
