import type { CollectionConfig } from 'payload'

import { adminSeulement, personne } from './acces'

/**
 * Journal des mouvements d'argent : encaissement, versement au coach, remboursement.
 * Lecture seule pour les administrateurs : les lignes sont écrites par `src/lib/reservations` (API locale).
 * `evenementId` est unique : un même événement du prestataire ne produit qu'une ligne (webhooks idempotents).
 * Seuls des identifiants techniques sont gardés : aucun numéro de carte, aucun IBAN.
 */

export const TYPES_PAIEMENT = ['encaissement', 'versement', 'remboursement'] as const
export type TypePaiement = (typeof TYPES_PAIEMENT)[number]

export const STATUTS_PAIEMENT = ['en_attente', 'reussi', 'echoue'] as const
export type StatutPaiement = (typeof STATUTS_PAIEMENT)[number]

export const PRESTATAIRES_PAIEMENT = ['stripe', 'simulation'] as const

export const Paiements: CollectionConfig = {
  slug: 'paiements',
  labels: { singular: 'Mouvement', plural: 'Journal des paiements' },
  admin: {
    group: 'Réservations',
    useAsTitle: 'reference',
    defaultColumns: ['createdAt', 'type', 'montant', 'statut', 'reference'],
    listSearchableFields: ['reference', 'evenementId'],
    description: 'Journal en lecture seule. Les montants sont en centimes.',
  },
  access: {
    create: personne,
    read: adminSeulement,
    update: personne,
    delete: personne,
  },
  fields: [
    {
      name: 'reservation',
      label: 'Réservation',
      type: 'relationship',
      relationTo: 'reservations',
      required: true,
      index: true,
      admin: { readOnly: true },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'type',
          label: 'Type',
          type: 'select',
          required: true,
          options: [
            { label: 'Encaissement (paiement de l’élève)', value: 'encaissement' },
            { label: 'Versement au coach', value: 'versement' },
            { label: 'Remboursement à l’élève', value: 'remboursement' },
          ],
          admin: { readOnly: true },
        },
        {
          name: 'montant',
          label: 'Montant (centimes)',
          type: 'number',
          required: true,
          min: 0,
          validate: (valeur: unknown) =>
            (typeof valeur === 'number' && Number.isInteger(valeur) && valeur >= 0) ||
            'Un montant est un nombre entier de centimes, positif ou nul.',
          admin: { readOnly: true, step: 1 },
        },
        {
          name: 'statut',
          label: 'Statut',
          type: 'select',
          required: true,
          defaultValue: 'en_attente',
          options: [
            { label: 'En attente', value: 'en_attente' },
            { label: 'Réussi', value: 'reussi' },
            { label: 'Échoué', value: 'echoue' },
          ],
          admin: { readOnly: true },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'prestataire',
          label: 'Prestataire',
          type: 'select',
          required: true,
          options: [
            { label: 'Stripe (mode test)', value: 'stripe' },
            { label: 'Simulation', value: 'simulation' },
          ],
          admin: { readOnly: true },
        },
        { name: 'reference', label: 'Référence chez le prestataire', type: 'text', index: true, admin: { readOnly: true } },
        {
          name: 'evenementId',
          label: 'Identifiant de l’événement',
          type: 'text',
          unique: true,
          index: true,
          admin: { readOnly: true, description: 'Unique : un même événement n’est enregistré qu’une fois.' },
        },
      ],
    },
    {
      name: 'details',
      label: 'Détails techniques',
      type: 'json',
      admin: { readOnly: true, description: 'Jamais de numéro de carte ni d’IBAN.' },
    },
  ],
}
