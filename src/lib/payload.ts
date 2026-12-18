import config from '@payload-config'
import { getPayload, type Payload } from 'payload'

/** Instance de Payload pour l'API locale (côté serveur uniquement). Payload la garde en cache. */
export async function obtenirPayload(): Promise<Payload> {
  return getPayload({ config })
}
