import type { Payload, PayloadRequest } from 'payload'

import type { Admin } from '@/payload-types'

/**
 * Contrôle d'accès de l'administration. Tout ce qui vit dans `src/lib/admin` et dans `src/components/admin`
 * est réservé aux comptes de la collection `admins` (session Payload). Les élèves et les coachs (Auth0)
 * n'ont jamais de session Payload : ils ne passent pas.
 *
 * Ce fichier n'importe pas la configuration de Payload : il peut être chargé par `payload.config.ts`.
 */

type AvecUtilisateur = Pick<PayloadRequest, 'user'>

export function estAdminConnecte(req: AvecUtilisateur): boolean {
  return Boolean(req.user) && req.user?.collection === 'admins'
}

const json = (message: string, status: number): Response =>
  Response.json({ ok: false, message }, { status, headers: { 'Cache-Control': 'no-store' } })

/**
 * `null` si la demande vient d'un administrateur connecté. Sinon la réponse à renvoyer telle quelle :
 * 401 sans session, 403 avec une session qui n'est pas celle d'un administrateur.
 */
export function refusSiNonAdmin(req: AvecUtilisateur): Response | null {
  if (!req.user) return json('Connecte-toi à l’administration pour faire cette action.', 401)
  if (!estAdminConnecte(req)) return json('Cette action est réservée aux administrateurs.', 403)
  return null
}

/**
 * Garde-fou contre une demande d'écriture venue d'un autre site : si le navigateur annonce une origine,
 * elle doit être celle du site. Une demande sans origine (outil en ligne de commande, test) n'a pas de
 * cookie de session à voler : elle est jugée sur son authentification seulement.
 */
export function refusSiAutreOrigine(req: Pick<PayloadRequest, 'headers' | 'payload'>): Response | null {
  const origine = req.headers.get('origin')
  if (!origine) return null
  let hote: string
  try {
    hote = new URL(origine).host
  } catch {
    return json('Origine de la demande refusée.', 403)
  }
  const admis = new Set<string>()
  for (const entete of ['host', 'x-forwarded-host']) {
    const valeur = req.headers.get(entete)
    const hoteEntete = valeur?.split(',')[0]?.trim()
    if (hoteEntete) admis.add(hoteEntete)
  }
  for (const adresse of [req.payload.config.serverURL, ...(req.payload.config.csrf ?? [])]) {
    try {
      if (adresse) admis.add(new URL(adresse).host)
    } catch {
      // Adresse de configuration illisible : ignorée.
    }
  }
  return admis.has(hote) ? null : json('Origine de la demande refusée.', 403)
}

export type AdminAgissant = Admin & { collection: 'admins' }

/**
 * L'administrateur qui agit, relu en base à partir de son identifiant. `null` si ce compte n'existe pas :
 * aucune décision ne peut être prise au nom d'un identifiant inconnu.
 */
export async function chargerAdmin(payload: Payload, adminId: string | null | undefined): Promise<AdminAgissant | null> {
  if (!adminId || typeof adminId !== 'string') return null
  try {
    const admin = await payload.findByID({ collection: 'admins', id: adminId, depth: 0, disableErrors: true })
    return admin ? { ...admin, collection: 'admins' } : null
  } catch {
    return null
  }
}
