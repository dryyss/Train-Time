import { getPayload, type Payload } from 'payload'

import config from '@/payload.config'

let instance: Payload | undefined

/** Une seule instance de Payload par fichier de test. */
export async function payloadDeTest(): Promise<Payload> {
  if (!instance) {
    instance = await getPayload({ config: await config })
  }
  return instance
}
