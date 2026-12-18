import type { Access, FieldAccess, PayloadRequest } from 'payload'

/**
 * Règles d'accès partagées. Par défaut tout est fermé : on ouvre au cas par cas.
 * Seuls les comptes de la collection `admins` peuvent se connecter à Payload.
 * Les élèves et les coachs passent par `src/lib`, qui utilise l'API locale côté serveur.
 */
export function estAdministrateur(req: PayloadRequest): boolean {
  return req.user?.collection === 'admins'
}

export const adminSeulement: Access = ({ req }) => estAdministrateur(req)

export const adminSeulementChamp: FieldAccess = ({ req }) => estAdministrateur(req)

/** Fermé à tous par l'API : seule l'API locale côté serveur (sans contrôle d'accès) passe. */
export const personne: Access = () => false

export const personneChamp: FieldAccess = () => false

export const toutLeMonde: Access = () => true
