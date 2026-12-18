import { randomUUID } from 'node:crypto'

import type { Payload } from 'payload'

import type { Admin } from '@/payload-types'

/** Suffixe unique par appel : les tests partagent une seule base. */
export function unique(): string {
  return randomUUID().slice(0, 8)
}

export type AdminConnecte = Admin & { collection: 'admins' }

/** Crée un administrateur de test (identité fictive) à passer en `user` avec `overrideAccess: false`. */
export async function creerAdminDeTest(payload: Payload): Promise<AdminConnecte> {
  const admin = await payload.create({
    collection: 'admins',
    data: { email: `admin-${unique()}@test.traintime.test`, password: randomUUID(), nom: 'Admin de test' },
  })
  return { ...admin, collection: 'admins' }
}

export async function supprimerAdminDeTest(payload: Payload, admin: AdminConnecte): Promise<void> {
  await payload.delete({ collection: 'admins', id: admin.id })
}

/**
 * Supprime les comptes créés par un fichier de test (identifiant de connexion contenant `marqueur`) :
 * pièces et leurs fichiers, coachs, puis utilisateurs. Ne touche à rien d'autre : la base de test est partagée.
 */
export async function supprimerComptesDeTest(payload: Payload, marqueur: string): Promise<void> {
  const { docs: utilisateurs } = await payload.find({
    collection: 'utilisateurs',
    where: { auth0Id: { contains: marqueur } },
    limit: 1000,
    depth: 0,
    select: {},
  })
  const idsUtilisateurs = utilisateurs.map((utilisateur) => utilisateur.id)
  if (idsUtilisateurs.length === 0) return

  const { docs: coachs } = await payload.find({
    collection: 'coachs',
    where: { utilisateur: { in: idsUtilisateurs } },
    limit: 1000,
    depth: 0,
    select: {},
  })
  const idsCoachs = coachs.map((coach) => coach.id)
  if (idsCoachs.length > 0) {
    await payload.delete({ collection: 'justificatifs', where: { coach: { in: idsCoachs } } })
    await payload.delete({ collection: 'coachs', where: { id: { in: idsCoachs } } })
  }
  await payload.delete({ collection: 'utilisateurs', where: { id: { in: idsUtilisateurs } } })
}

/** Petit PDF factice : aucune pièce ni identité réelle dans les tests. */
export function fichierPdf(nom = 'piece-de-test.pdf'): File {
  const contenu = [
    '%PDF-1.4',
    '1 0 obj',
    '<< /Type /Catalog >>',
    'endobj',
    'xref',
    '0 2',
    '0000000000 65535 f ',
    '0000000009 00000 n ',
    'trailer',
    '<< /Size 2 /Root 1 0 R >>',
    'startxref',
    '46',
    '%%EOF',
    '',
  ].join('\n')
  return new File([contenu], nom, { type: 'application/pdf' })
}
