/**
 * Lien de réservation personnel du professionnel : il le donne à ses propres clients, qui réservent
 * alors au taux réduit (`origine: 'coach'`).
 *
 * Le code est un jeton déterministe : HMAC-SHA256 du secret Payload sur l'identifiant du coach,
 * tronqué. Rien n'est stocké en base, et personne ne peut le fabriquer sans le secret du serveur.
 * Côté serveur uniquement.
 */
import { createHmac, timingSafeEqual } from 'node:crypto'

import { secretPayload } from '@/lib/env'
import type { OrigineReservation } from '@/lib/paiement/commission'

const LONGUEUR_CODE = 16

/** Code d'invitation du coach (16 caractères, sûrs dans une adresse). Toujours le même pour un coach donné. */
export function codeInvitation(coachId: string): string {
  // Le préfixe sépare ce jeton des autres usages du secret Payload.
  return createHmac('sha256', secretPayload())
    .update(`invitation-coach:${coachId}`)
    .digest('base64url')
    .slice(0, LONGUEUR_CODE)
}

/**
 * `'coach'` si `code` est bien le code d'invitation de ce coach, sinon `'plateforme'`.
 * Le résultat se passe tel quel à `reserver({ ..., origine })` : jamais une valeur lue dans un formulaire.
 */
export function origineDepuisCode(coachId: string, code: string | null | undefined): OrigineReservation {
  if (typeof coachId !== 'string' || coachId === '' || typeof code !== 'string') return 'plateforme'
  const attendu = Buffer.from(codeInvitation(coachId), 'utf8')
  const recu = Buffer.from(code.trim(), 'utf8')
  return attendu.length === recu.length && timingSafeEqual(attendu, recu) ? 'coach' : 'plateforme'
}
