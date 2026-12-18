import type { Payload } from 'payload'

import { lignes, sql } from '@/lib/reservations/sql'

/**
 * Chiffres de l'accueil de l'administration. Tout est lu en base au moment de l'affichage :
 * aucun chiffre inventé, un zéro reste un zéro. Les montants sont des centimes.
 *
 * Ce fichier n'importe pas la configuration de Payload : l'instance est passée par l'appelant.
 */
export type ChiffresTableauDeBord = {
  /** Professionnels au statut `en_attente`. */
  dossiersEnAttente: number
  /** Pièces au statut `a_verifier`. */
  justificatifsAVerifier: number
  /** Litiges au statut `ouvert` ou `en_cours`. */
  litigesOuverts: number
  /** Réservations `confirmee` dont le début est dans le futur. */
  reservationsAVenir: number
  listeAttente: { total: number; eleves: number; coachs: number }
  /** Sommes du journal `paiements`, mouvements au statut `reussi` uniquement. */
  journal: { encaisse: number; rembourse: number; verse: number; mouvements: number }
  /** Somme du champ `commission` des réservations payées et non annulées (`confirmee`, `terminee`, `litige`). */
  commissions: number
  calculeLe: string
}

const entier = (valeur: unknown): number => {
  const nombre = typeof valeur === 'number' ? valeur : Number(valeur ?? 0)
  return Number.isFinite(nombre) ? Math.trunc(nombre) : 0
}

export async function chiffresTableauDeBord(
  payload: Payload,
  maintenant: Date = new Date(),
): Promise<ChiffresTableauDeBord> {
  const compter = async (collection: Parameters<Payload['count']>[0]['collection'], where: Parameters<Payload['count']>[0]['where']) =>
    (await payload.count({ collection, where })).totalDocs

  const [
    dossiersEnAttente,
    justificatifsAVerifier,
    litigesOuverts,
    reservationsAVenir,
    total,
    eleves,
    coachs,
    sommes,
    commissions,
  ] = await Promise.all([
    compter('coachs', { statut: { equals: 'en_attente' } }),
    compter('justificatifs', { statut: { equals: 'a_verifier' } }),
    compter('litiges', { statut: { in: ['ouvert', 'en_cours'] } }),
    compter('reservations', {
      and: [{ statut: { equals: 'confirmee' } }, { debut: { greater_than: maintenant.toISOString() } }],
    }),
    compter('liste-attente', {}),
    compter('liste-attente', { role: { equals: 'eleve' } }),
    compter('liste-attente', { role: { equals: 'coach' } }),
    lignes<{ type: string; somme: unknown; nombre: unknown }>(
      payload,
      sql`select type::text as type, coalesce(sum(montant), 0) as somme, count(*) as nombre
          from paiements where statut = 'reussi' group by type`,
    ),
    lignes<{ somme: unknown }>(
      payload,
      sql`select coalesce(sum(commission), 0) as somme from reservations
          where statut in ('confirmee', 'terminee', 'litige')`,
    ),
  ])

  const somme = (type: string) => entier(sommes.find((ligne) => ligne.type === type)?.somme)

  return {
    dossiersEnAttente,
    justificatifsAVerifier,
    litigesOuverts,
    reservationsAVenir,
    listeAttente: { total, eleves, coachs },
    journal: {
      encaisse: somme('encaissement'),
      rembourse: somme('remboursement'),
      verse: somme('versement'),
      mouvements: sommes.reduce((cumul, ligne) => cumul + entier(ligne.nombre), 0),
    },
    commissions: entier(commissions[0]?.somme),
    calculeLe: maintenant.toISOString(),
  }
}

const FORMAT_EUROS = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })

/** 4500 → « 45,00 € ». */
export function euros(centimes: number | null | undefined): string {
  return FORMAT_EUROS.format((centimes ?? 0) / 100)
}

const FORMAT_DATE = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/Paris',
})

/** Date et heure de Paris, ou un tiret court si la date manque. */
export function dateParis(valeur: string | Date | null | undefined): string {
  if (!valeur) return '-'
  const date = valeur instanceof Date ? valeur : new Date(valeur)
  return Number.isNaN(date.getTime()) ? '-' : FORMAT_DATE.format(date)
}
