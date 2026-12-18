import { createHmac } from 'node:crypto'

import { secretPayload } from '@/lib/env'

/**
 * Empreinte de l'adresse IP : HMAC-SHA256 avec le secret Payload.
 * L'adresse n'est jamais stockée ni journalisée en clair. Sans adresse connue,
 * tous les envois partagent l'empreinte « inconnue » et donc la même limite.
 */
export function empreinteIp(ip: string | null): string {
  const adresse = ip?.trim() || 'inconnue'
  return createHmac('sha256', secretPayload()).update(`liste-attente:ip:${adresse}`).digest('hex')
}
