import { createHmac, timingSafeEqual } from 'node:crypto'

import { secretPayload } from '@/lib/env'

import type { SessionTrainTime } from './types'

/**
 * Connexion de démonstration : identités fictives, pour le développement et les tests.
 * Elle n'existe jamais en production (voir `fournisseurAuth`).
 */
export type IdentiteDemo = SessionTrainTime & {
  /** Clé à envoyer par le formulaire de démonstration. */
  cle: string
  /** Texte du bouton. */
  libelle: string
  /** Indication pour l'interface. Le rôle réel vient du profil `utilisateurs`. */
  profil: 'eleve' | 'coach'
}

export const IDENTITES_DEMO: readonly IdentiteDemo[] = [
  {
    cle: 'eleve',
    identifiant: 'demo|eleve',
    email: 'eleve@demo.traintime.test',
    nom: 'Élève de démonstration',
    libelle: 'Élève de démonstration',
    profil: 'eleve',
  },
  {
    cle: 'eleve-bis',
    identifiant: 'demo|eleve-bis',
    email: 'eleve-bis@demo.traintime.test',
    nom: 'Élève de démonstration bis',
    libelle: 'Élève de démonstration bis',
    profil: 'eleve',
  },
  {
    cle: 'coach',
    identifiant: 'demo|coach',
    email: 'coach@demo.traintime.test',
    nom: 'Coach de démonstration',
    libelle: 'Coach de démonstration',
    profil: 'coach',
  },
  {
    cle: 'coach-bis',
    identifiant: 'demo|coach-bis',
    email: 'coach-bis@demo.traintime.test',
    nom: 'Second coach de démonstration',
    libelle: 'Second coach de démonstration',
    profil: 'coach',
  },
]

export const COOKIE_SESSION_DEMO = 'tt_session_demo'
export const DUREE_SESSION_DEMO_S = 7 * 24 * 60 * 60

export function trouverIdentiteDemo(cle: string): IdentiteDemo | undefined {
  return IDENTITES_DEMO.find((identite) => identite.cle === cle)
}

const signature = (contenu: string): string =>
  createHmac('sha256', secretPayload()).update(`session-demo:${contenu}`).digest('base64url')

/** Valeur du cookie : `contenu.signature`, signée en HMAC-SHA256 avec le secret Payload. */
export function signerSessionDemo(identite: IdentiteDemo, maintenant: Date = new Date()): string {
  const contenu = Buffer.from(
    JSON.stringify({
      cle: identite.cle,
      exp: Math.floor(maintenant.getTime() / 1000) + DUREE_SESSION_DEMO_S,
    }),
  ).toString('base64url')
  return `${contenu}.${signature(contenu)}`
}

/** Renvoie la session si le cookie est bien signé, non expiré, et désigne une identité de la liste. */
export function verifierSessionDemo(
  valeur: string | undefined,
  maintenant: Date = new Date(),
): SessionTrainTime | null {
  if (!valeur) return null
  const [contenu, recue, ...reste] = valeur.split('.')
  if (!contenu || !recue || reste.length > 0) return null

  const attendue = Buffer.from(signature(contenu))
  const fournie = Buffer.from(recue)
  if (attendue.length !== fournie.length || !timingSafeEqual(attendue, fournie)) return null

  try {
    const donnees: unknown = JSON.parse(Buffer.from(contenu, 'base64url').toString('utf8'))
    if (!donnees || typeof donnees !== 'object') return null
    const { cle, exp } = donnees as { cle?: unknown; exp?: unknown }
    if (typeof cle !== 'string' || typeof exp !== 'number') return null
    if (exp * 1000 <= maintenant.getTime()) return null
    const identite = trouverIdentiteDemo(cle)
    if (!identite) return null
    return { identifiant: identite.identifiant, email: identite.email, nom: identite.nom }
  } catch {
    return null
  }
}
