import type { Payload } from 'payload'

/** Préfixe des endpoints de l'administration, sous l'API de Payload : `/api/administration/...`. */
export const PREFIXE_ADMINISTRATION = '/administration'

/** Adresse complète d'un endpoint de l'administration (`chemin` commence par une barre). */
export function adresseAdministration(payload: Payload, chemin: string): string {
  return `${payload.config.serverURL ?? ''}${payload.config.routes.api}${PREFIXE_ADMINISTRATION}${chemin}`
}
