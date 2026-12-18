import type { Endpoint, PayloadRequest } from 'payload'

import { refusSiAutreOrigine, refusSiNonAdmin } from './acces'
import { PREFIXE_ADMINISTRATION } from './chemins'
import { exporterListeAttenteCsv } from './liste-attente'
import { deciderLitige, type DecisionLitige } from './litiges'
import {
  controlerJustificatif,
  refuserCoach,
  suspendreCoach,
  verifierCoach,
  type CodeRefusAdmin,
  type ResultatAdmin,
} from './verification'

/**
 * Endpoints de l'administration, montés à la racine de l'API de Payload (`/api/administration/...`).
 * Documentation : https://payloadcms.com/docs/rest-api/overview#custom-endpoints
 * « Custom endpoints are not authenticated by default » : CHAQUE handler commence par `refusSiNonAdmin`.
 *
 * Ce fichier est chargé par `payload.config.ts` : il n'importe pas la configuration de Payload.
 */

const SANS_CACHE = { 'Cache-Control': 'no-store' }

const STATUTS_HTTP: Record<CodeRefusAdmin, number> = {
  interdit: 403,
  introuvable: 404,
  invalide: 400,
  statut: 409,
  pieces_manquantes: 409,
  confirmation_requise: 409,
  non_branche: 501,
  indisponible: 503,
}

function repondre(resultat: ResultatAdmin<Record<string, unknown>>, message: string): Response {
  if (!resultat.ok) {
    return Response.json(resultat, { status: STATUTS_HTTP[resultat.code] ?? 400, headers: SANS_CACHE })
  }
  // Le document mis à jour n'est pas renvoyé : l'écran se recharge après l'action.
  return Response.json({ ok: true, message }, { status: 200, headers: SANS_CACHE })
}

async function corps(req: PayloadRequest): Promise<Record<string, unknown>> {
  try {
    const donnees: unknown = await req.json?.()
    return donnees && typeof donnees === 'object' && !Array.isArray(donnees) ? (donnees as Record<string, unknown>) : {}
  } catch {
    return {}
  }
}

const texte = (valeur: unknown): string => (typeof valeur === 'string' ? valeur : '')

const parametre = (req: PayloadRequest, nom: string): string => texte(req.routeParams?.[nom])

/** Contrôles communs à toute écriture : administrateur connecté, puis origine de la demande. */
function refusEcriture(req: PayloadRequest): Response | null {
  return refusSiNonAdmin(req) ?? refusSiAutreOrigine(req)
}

/** Identifiant de l'administrateur connecté. À n'appeler qu'après `refusSiNonAdmin`. */
const adminDe = (req: PayloadRequest): string => String(req.user?.id ?? '')

export const endpointsAdministration: Endpoint[] = [
  {
    path: `${PREFIXE_ADMINISTRATION}/coachs/:id/verifier`,
    method: 'post',
    handler: async (req) => {
      const refus = refusEcriture(req)
      if (refus) return refus
      const donnees = await corps(req)
      const resultat = await verifierCoach(
        { coachId: parametre(req, 'id'), adminId: adminDe(req), cadreSanteConfirme: donnees.cadreSanteConfirme === true },
        { payload: req.payload },
      )
      return repondre(resultat, 'Dossier validé : le professionnel est maintenant visible sur le site.')
    },
  },
  {
    path: `${PREFIXE_ADMINISTRATION}/coachs/:id/refuser`,
    method: 'post',
    handler: async (req) => {
      const refus = refusEcriture(req)
      if (refus) return refus
      const donnees = await corps(req)
      const resultat = await refuserCoach(
        { coachId: parametre(req, 'id'), adminId: adminDe(req), motif: texte(donnees.motif) },
        { payload: req.payload },
      )
      return repondre(resultat, 'Dossier refusé. Le motif est enregistré.')
    },
  },
  {
    path: `${PREFIXE_ADMINISTRATION}/coachs/:id/suspendre`,
    method: 'post',
    handler: async (req) => {
      const refus = refusEcriture(req)
      if (refus) return refus
      const donnees = await corps(req)
      const resultat = await suspendreCoach(
        { coachId: parametre(req, 'id'), adminId: adminDe(req), motif: texte(donnees.motif) },
        { payload: req.payload },
      )
      return repondre(resultat, 'Professionnel suspendu : il n’est plus visible sur le site.')
    },
  },
  {
    path: `${PREFIXE_ADMINISTRATION}/justificatifs/:id/controler`,
    method: 'post',
    handler: async (req) => {
      const refus = refusEcriture(req)
      if (refus) return refus
      const donnees = await corps(req)
      const statut = donnees.statut === 'valide' || donnees.statut === 'refuse' ? donnees.statut : ('' as 'valide')
      const resultat = await controlerJustificatif(
        {
          justificatifId: parametre(req, 'id'),
          adminId: adminDe(req),
          statut,
          commentaire: texte(donnees.commentaire),
        },
        { payload: req.payload },
      )
      return repondre(resultat, statut === 'valide' ? 'Pièce validée.' : 'Pièce refusée.')
    },
  },
  {
    path: `${PREFIXE_ADMINISTRATION}/litiges/:id/decision`,
    method: 'post',
    handler: async (req) => {
      const refus = refusEcriture(req)
      if (refus) return refus
      const donnees = await corps(req)
      const resultat = await deciderLitige(
        {
          litigeId: parametre(req, 'id'),
          adminId: adminDe(req),
          decision: texte(donnees.decision) as DecisionLitige,
          commentaire: texte(donnees.commentaire),
        },
        { payload: req.payload },
      )
      return repondre(resultat, 'Décision appliquée.')
    },
  },
  {
    path: `${PREFIXE_ADMINISTRATION}/liste-attente/export`,
    method: 'get',
    handler: async (req) => {
      const refus = refusSiNonAdmin(req)
      if (refus) return refus
      const { csv } = await exporterListeAttenteCsv(req.payload)
      const jour = new Date().toISOString().slice(0, 10)
      return new Response(csv, {
        status: 200,
        headers: {
          ...SANS_CACHE,
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': `attachment; filename="liste-attente-train-time-${jour}.csv"`,
          'X-Content-Type-Options': 'nosniff',
        },
      })
    },
  },
]
