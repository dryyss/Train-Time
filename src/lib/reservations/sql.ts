import type { PostgresAdapter } from '@payloadcms/db-postgres'
import { sql } from '@payloadcms/db-postgres/drizzle'
import type { Payload, PayloadRequest } from 'payload'

/**
 * Accès direct à PostgreSQL par drizzle, pour ce que l'API locale de Payload ne sait pas faire :
 * verrou consultatif, agrégat, distance. Documentation : https://payloadcms.com/docs/database/postgres
 * (`payload.db.drizzle`) et https://payloadcms.com/docs/database/transactions.
 * Ce fichier n'importe pas la configuration de Payload : les collections peuvent s'en servir dans leurs hooks.
 */

export { sql }

export type RequeteTransaction = Pick<PayloadRequest, 'transactionID'>

function adaptateur(payload: Payload): PostgresAdapter {
  return payload.db as unknown as PostgresAdapter
}

/** Le drizzle de la transaction en cours si `req` en porte une, sinon celui de l'adaptateur. */
export async function drizzleCourant(payload: Payload, req?: Partial<RequeteTransaction>) {
  const adapt = adaptateur(payload)
  const identifiant = req?.transactionID ? await req.transactionID : undefined
  return (identifiant !== undefined && adapt.sessions[identifiant]?.db) || adapt.drizzle
}

/** Lignes d'une requête SQL brute. */
export async function lignes<T extends Record<string, unknown>>(
  payload: Payload,
  requete: ReturnType<typeof sql>,
  req?: Partial<RequeteTransaction>,
): Promise<T[]> {
  const db = await drizzleCourant(payload, req)
  const resultat = await db.execute(requete)
  return resultat.rows as T[]
}

/**
 * Exécute `action` dans une transaction qui tient un verrou consultatif PostgreSQL sur ce coach
 * (`pg_advisory_xact_lock`). Deux appels pour le même coach passent l'un après l'autre : le second
 * voit ce que le premier a écrit. Le verrou est rendu à la fin de la transaction, validée ou annulée.
 * Toutes les opérations Payload faites dans `action` doivent recevoir `req`.
 */
export async function avecVerrouCoach<T>(
  payload: Payload,
  coachId: string,
  action: (req: RequeteTransaction) => Promise<T>,
): Promise<T> {
  const transactionID = await payload.db.beginTransaction()
  if (transactionID === null) {
    throw new Error('Les transactions sont indisponibles : une réservation ne peut pas être enregistrée sans elles.')
  }
  const req: RequeteTransaction = { transactionID }
  try {
    await lignes(payload, sql`select pg_advisory_xact_lock(hashtextextended(${`reservations-coach:${coachId}`}, 0))`, req)
    const resultat = await action(req)
    await payload.db.commitTransaction(transactionID)
    return resultat
  } catch (erreur) {
    await payload.db.rollbackTransaction(transactionID)
    throw erreur
  }
}
