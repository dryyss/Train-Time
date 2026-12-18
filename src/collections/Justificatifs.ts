import {
  APIError,
  type CollectionAfterChangeHook,
  type CollectionAfterDeleteHook,
  type CollectionBeforeChangeHook,
  type CollectionBeforeOperationHook,
  type CollectionConfig,
  type PayloadRequest,
} from 'payload'

import { CONTEXTE_RECALCUL_ASSURANCE } from '../lib/coachs/regles'
import { adminSeulement, estAdministrateur } from './acces'

export const TYPES_JUSTIFICATIF = ['diplome', 'carte_professionnelle', 'assurance'] as const
export type TypeJustificatif = (typeof TYPES_JUSTIFICATIF)[number]

export const TYPES_FICHIER_JUSTIFICATIF = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'] as const

/** Taille maximale d'une pièce : 8 Mo. */
export const TAILLE_MAX_JUSTIFICATIF = 8 * 1024 * 1024

const limiterTaille: CollectionBeforeOperationHook = ({ operation, req }) => {
  if ((operation === 'create' || operation === 'update') && req.file && req.file.size > TAILLE_MAX_JUSTIFICATIF) {
    throw new APIError('Ce fichier est trop lourd : 8 Mo au maximum.', 413)
  }
}

/** Seul un administrateur valide ou refuse une pièce. Le code applicatif ne peut que la déposer « à vérifier ». */
const garderStatut: CollectionBeforeChangeHook = ({ data, operation, originalDoc, req }) => {
  if (estAdministrateur(req)) return data
  const avant = operation === 'update' ? originalDoc?.statut : undefined
  const apres = data.statut ?? avant ?? 'a_verifier'
  const autorise = operation === 'create' ? apres === 'a_verifier' : apres === avant
  if (!autorise) {
    throw new APIError('Seul un administrateur peut valider ou refuser un justificatif.', 403)
  }
  return data
}

const identifiant = (relation: unknown): string | undefined => {
  if (typeof relation === 'string') return relation
  if (relation && typeof relation === 'object' && 'id' in relation && typeof relation.id === 'string') {
    return relation.id
  }
  return undefined
}

/**
 * Badge « assurance contrôlée » du coach : vrai tant qu'il a au moins une attestation d'assurance validée.
 * Recalculé à chaque validation, refus, changement ou suppression d'une attestation.
 */
async function recalculerAssurance(req: PayloadRequest, coachId: string | undefined): Promise<void> {
  if (!coachId) return
  const { totalDocs } = await req.payload.count({
    collection: 'justificatifs',
    where: {
      and: [{ coach: { equals: coachId } }, { type: { equals: 'assurance' } }, { statut: { equals: 'valide' } }],
    },
    req,
  })
  const assuranceControlee = totalDocs > 0
  req.context[CONTEXTE_RECALCUL_ASSURANCE] = true
  try {
    await req.payload.update({
      collection: 'coachs',
      where: { and: [{ id: { equals: coachId } }, { assuranceControlee: { not_equals: assuranceControlee } }] },
      data: { assuranceControlee },
      req,
    })
  } finally {
    delete req.context[CONTEXTE_RECALCUL_ASSURANCE]
  }
}

const suivreAssurance: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  if (doc.type === 'assurance' || previousDoc?.type === 'assurance') {
    const coach = identifiant(doc.coach)
    const ancienCoach = identifiant(previousDoc?.coach)
    await recalculerAssurance(req, coach)
    if (ancienCoach && ancienCoach !== coach) await recalculerAssurance(req, ancienCoach)
  }
  return doc
}

const suivreAssuranceSupprimee: CollectionAfterDeleteHook = async ({ doc, req }) => {
  if (doc.type === 'assurance') await recalculerAssurance(req, identifiant(doc.coach))
  return doc
}

/**
 * Pièces justificatives des coachs : collection PRIVÉE.
 * Le document ET le fichier (/api/justificatifs/file/...) ne sont lisibles que par un administrateur :
 * Payload applique la règle `read` à l'adresse du fichier. Le dossier local `justificatifs/` n'est pas servi
 * par Next.js et n'est pas dans Git. En production, brancher un stockage privé (voir BLOCAGES.md, B02).
 */
export const Justificatifs: CollectionConfig = {
  slug: 'justificatifs',
  labels: { singular: 'Justificatif', plural: 'Justificatifs' },
  admin: {
    group: 'Professionnels',
    defaultColumns: ['coach', 'type', 'statut', 'createdAt'],
    description:
      'Pièces privées des professionnels. Seul un administrateur connecté peut ouvrir un fichier. Le contrôle se fait aussi depuis la fiche du professionnel.',
  },
  access: {
    create: adminSeulement,
    read: adminSeulement,
    update: adminSeulement,
    delete: adminSeulement,
  },
  hooks: {
    beforeOperation: [limiterTaille],
    beforeChange: [garderStatut],
    afterChange: [suivreAssurance],
    afterDelete: [suivreAssuranceSupprimee],
  },
  upload: {
    staticDir: 'justificatifs',
    mimeTypes: [...TYPES_FICHIER_JUSTIFICATIF],
  },
  fields: [
    {
      name: 'coach',
      label: 'Coach',
      type: 'relationship',
      relationTo: 'coachs',
      required: true,
      index: true,
    },
    {
      name: 'type',
      label: 'Type de pièce',
      type: 'select',
      required: true,
      options: [
        { label: 'Diplôme ou justificatif de formation', value: 'diplome' },
        { label: 'Carte professionnelle', value: 'carte_professionnelle' },
        { label: 'Attestation d’assurance', value: 'assurance' },
      ],
    },
    {
      name: 'statut',
      label: 'Contrôle',
      type: 'select',
      required: true,
      defaultValue: 'a_verifier',
      options: [
        { label: 'À vérifier', value: 'a_verifier' },
        { label: 'Validé', value: 'valide' },
        { label: 'Refusé', value: 'refuse' },
      ],
    },
    {
      name: 'commentaire',
      label: 'Commentaire (visible par le coach)',
      type: 'textarea',
      maxLength: 500,
    },
  ],
}
