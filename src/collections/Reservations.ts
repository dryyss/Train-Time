import type { CollectionConfig, NumberField } from 'payload'

import { adminSeulement, personne, personneChamp } from './acces'

/**
 * Une séance réservée. Aucune lecture ni écriture publique : tout passe par `src/lib/reservations`
 * (API locale, côté serveur), qui vérifie à chaque fois que la réservation appartient à la personne.
 * Les administrateurs lisent et modifient depuis l'administration ; les montants et les éléments figés
 * au moment de la réservation ne se modifient pas à la main.
 */

export const STATUTS_RESERVATION = [
  'en_attente_paiement',
  'confirmee',
  'terminee',
  'expiree',
  'annulee_eleve',
  'annulee_coach',
  'litige',
] as const
export type StatutReservation = (typeof STATUTS_RESERVATION)[number]

/** Statuts qui gardent le créneau pris (une réservation en attente de paiement ne le garde que jusqu'à `expireLe`). */
export const STATUTS_RESERVATION_PAYEE = ['confirmee', 'terminee', 'litige'] as const

export const LIEUX_RESERVATION = ['domicile', 'exterieur', 'salle_client', 'cabinet', 'visio'] as const
export type LieuReservation = (typeof LIEUX_RESERVATION)[number]

export const ORIGINES_RESERVATION = ['plateforme', 'coach'] as const

export const MESSAGE_RESERVATION_MAX = 500
/** Aide à afficher sous le champ du message : aucune donnée de santé n'est collectée. */
export const AIDE_MESSAGE_RESERVATION = 'N’indique aucune information de santé.'
export const ADRESSE_RESERVATION_MAX = 300

/** Montant en centimes, figé à la réservation : jamais modifié depuis l'administration. */
const centimesFiges = (name: string, label: string, description?: string): NumberField => ({
  name,
  label,
  type: 'number',
  required: true,
  min: 0,
  validate: (valeur: unknown) =>
    (typeof valeur === 'number' && Number.isInteger(valeur) && valeur >= 0) ||
    'Un montant est un nombre entier de centimes, positif ou nul.',
  access: { update: personneChamp },
  admin: { readOnly: true, step: 1, ...(description ? { description } : {}) },
})

const dateEtHeure = { date: { pickerAppearance: 'dayAndTime' } } as const

export const Reservations: CollectionConfig = {
  slug: 'reservations',
  labels: { singular: 'Réservation', plural: 'Réservations' },
  admin: {
    group: 'Réservations',
    defaultColumns: ['debut', 'coach', 'eleve', 'prix', 'statut'],
    listSearchableFields: ['referencePaiement'],
    description:
      'Les dates sont enregistrées en UTC et affichées sur le site en heure de Paris. Les montants sont en centimes.',
  },
  access: {
    create: personne,
    read: adminSeulement,
    update: adminSeulement,
    delete: personne,
  },
  // Recherche des réservations d'un coach sur une période : calcul des créneaux et contrôle des doublons.
  indexes: [{ fields: ['coach', 'debut'] }],
  fields: [
    {
      name: 'statut',
      label: 'Statut',
      type: 'select',
      required: true,
      defaultValue: 'en_attente_paiement',
      index: true,
      options: [
        { label: 'En attente de paiement', value: 'en_attente_paiement' },
        { label: 'Confirmée (payée)', value: 'confirmee' },
        { label: 'Terminée', value: 'terminee' },
        { label: 'Expirée (jamais payée)', value: 'expiree' },
        { label: 'Annulée par l’élève', value: 'annulee_eleve' },
        { label: 'Annulée par le coach', value: 'annulee_coach' },
        { label: 'En litige', value: 'litige' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'eleve',
          label: 'Élève',
          type: 'relationship',
          relationTo: 'utilisateurs',
          required: true,
          index: true,
          access: { update: personneChamp },
          admin: { readOnly: true },
        },
        {
          name: 'coach',
          label: 'Coach',
          type: 'relationship',
          relationTo: 'coachs',
          required: true,
          index: true,
          access: { update: personneChamp },
          admin: { readOnly: true },
        },
        {
          name: 'sport',
          label: 'Sport',
          type: 'relationship',
          relationTo: 'sports',
          // Obligatoire pour un coach sportif (vérifié par `reserver`), vide pour un spécialiste.
          access: { update: personneChamp },
          admin: { readOnly: true },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'debut',
          label: 'Début de la séance',
          type: 'date',
          required: true,
          index: true,
          access: { update: personneChamp },
          admin: { readOnly: true, ...dateEtHeure },
        },
        {
          name: 'fin',
          label: 'Fin de la séance',
          type: 'date',
          required: true,
          access: { update: personneChamp },
          admin: { readOnly: true, ...dateEtHeure },
        },
      ],
    },
    {
      name: 'lieu',
      label: 'Lieu',
      type: 'select',
      required: true,
      options: [
        { label: 'Au domicile de l’élève', value: 'domicile' },
        { label: 'En extérieur', value: 'exterieur' },
        { label: 'Dans la salle de l’élève', value: 'salle_client' },
        { label: 'Au cabinet du professionnel', value: 'cabinet' },
        { label: 'En visio', value: 'visio' },
      ],
      access: { update: personneChamp },
      admin: {
        readOnly: true,
        description: 'Toujours un lieu que le professionnel a déclaré. La salle de l’élève est réservée aux coachs sportifs.',
      },
    },
    {
      name: 'adresse',
      label: 'Adresse de la séance',
      type: 'text',
      maxLength: ADRESSE_RESERVATION_MAX,
      admin: {
        description:
          'Donnée par l’élève (domicile, extérieur, salle) et montrée au professionnel une fois la séance payée. Pour un cabinet : adresse du professionnel, montrée à l’élève une fois la séance payée.',
      },
    },
    {
      name: 'message',
      label: 'Message de l’élève',
      type: 'textarea',
      maxLength: MESSAGE_RESERVATION_MAX,
      admin: { readOnly: true, description: AIDE_MESSAGE_RESERVATION },
    },
    {
      type: 'collapsible',
      label: 'Prix et commission (figés à la réservation)',
      fields: [
        {
          type: 'row',
          fields: [
            centimesFiges('prix', 'Prix payé par l’élève (centimes)', '4500 = 45 €.'),
            {
              name: 'origine',
              label: 'Origine',
              type: 'select',
              required: true,
              defaultValue: 'plateforme',
              options: [
                { label: 'Élève trouvé par la plateforme', value: 'plateforme' },
                { label: 'Client apporté par le coach', value: 'coach' },
              ],
              access: { update: personneChamp },
              admin: { readOnly: true },
            },
            {
              name: 'tauxCommission',
              label: 'Taux de commission (%)',
              type: 'number',
              required: true,
              min: 0,
              max: 100,
              access: { update: personneChamp },
              admin: { readOnly: true, description: 'Lu dans les réglages au moment de la réservation.' },
            },
          ],
        },
        {
          type: 'row',
          fields: [
            centimesFiges('commission', 'Commission de la plateforme (centimes)'),
            centimesFiges('montantCoach', 'Part du coach (centimes)'),
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Annulation (règle figée à la réservation)',
      fields: [
        {
          name: 'politiqueAnnulation',
          label: 'Politique d’annulation',
          type: 'select',
          required: true,
          options: [
            { label: 'Souple', value: 'souple' },
            { label: 'Modérée', value: 'moderee' },
            { label: 'Stricte', value: 'stricte' },
          ],
          access: { update: personneChamp },
          admin: { readOnly: true },
        },
        {
          // La règle que l'élève a vue avant de payer : un changement des réglages ne la modifie pas.
          name: 'regleAnnulation',
          label: 'Règle appliquée',
          type: 'group',
          access: { update: personneChamp },
          admin: { readOnly: true },
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'totalJusquaHeures',
                  label: 'Remboursement total jusqu’à (heures avant)',
                  type: 'number',
                  required: true,
                  min: 0,
                },
                {
                  name: 'partielJusquaHeures',
                  label: 'Remboursement partiel jusqu’à (heures avant)',
                  type: 'number',
                  required: true,
                  min: 0,
                },
                {
                  name: 'partielPourcentage',
                  label: 'Part remboursée ensuite (%)',
                  type: 'number',
                  required: true,
                  min: 0,
                  max: 100,
                },
              ],
            },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'annuleeLe', label: 'Annulée le', type: 'date', admin: { readOnly: true, ...dateEtHeure } },
            {
              name: 'montantRembourse',
              label: 'Montant remboursé (centimes)',
              type: 'number',
              min: 0,
              admin: { readOnly: true, step: 1 },
            },
          ],
        },
      ],
    },
    {
      name: 'referencePaiement',
      label: 'Référence du paiement',
      type: 'text',
      index: true,
      access: { update: personneChamp },
      admin: { position: 'sidebar', readOnly: true, description: 'Identifiant technique du prestataire de paiement.' },
    },
    {
      name: 'expireLe',
      label: 'Créneau gardé sans paiement jusqu’au',
      type: 'date',
      index: true,
      admin: { position: 'sidebar', readOnly: true, ...dateEtHeure },
    },
    { name: 'payeeLe', label: 'Payée le', type: 'date', admin: { position: 'sidebar', readOnly: true, ...dateEtHeure } },
    {
      name: 'termineeLe',
      label: 'Terminée le',
      type: 'date',
      admin: { position: 'sidebar', readOnly: true, ...dateEtHeure },
    },
  ],
}
