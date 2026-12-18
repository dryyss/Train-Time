import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'

import { adminSeulement, personne, personneChamp } from './acces'

/**
 * Litige ouvert sur une réservation par l'élève ou par le coach (`ouvrirLitige`, `src/lib/reservations`).
 * Un administrateur instruit le dossier et note sa décision, avec son motif et sa date.
 * La décision ne déclenche aucun mouvement d'argent toute seule : le remboursement ou le versement
 * est fait ensuite, par le prestataire de paiement.
 */

export const MOTIFS_LITIGE = [
  { label: 'La séance n’a pas eu lieu', value: 'seance_non_realisee' },
  { label: 'L’autre personne ne s’est pas présentée', value: 'absence' },
  { label: 'La séance a été écourtée', value: 'seance_ecourtee' },
  { label: 'La séance ne correspond pas à l’annonce', value: 'non_conforme' },
  { label: 'Un comportement pose problème', value: 'comportement' },
  { label: 'Autre', value: 'autre' },
] as const
export type MotifLitige = (typeof MOTIFS_LITIGE)[number]['value']

export const STATUTS_LITIGE = ['ouvert', 'en_cours', 'rembourse', 'verse_au_coach', 'rejete'] as const
export type StatutLitige = (typeof STATUTS_LITIGE)[number]

/** Un litige encore à traiter : la séance n'est pas validée automatiquement tant qu'il existe. */
export const STATUTS_LITIGE_OUVERTS = ['ouvert', 'en_cours'] as const

export const DESCRIPTION_LITIGE_MIN = 10
export const DESCRIPTION_LITIGE_MAX = 2000

const daterDecision: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const statut: StatutLitige | undefined = data.statut ?? originalDoc?.statut
  const ouvert = statut === 'ouvert' || statut === 'en_cours'
  if (ouvert) data.traiteLe = null
  else if (statut && !(data.traiteLe ?? originalDoc?.traiteLe)) data.traiteLe = new Date().toISOString()
  return data
}

export const Litiges: CollectionConfig = {
  slug: 'litiges',
  labels: { singular: 'Litige', plural: 'Litiges' },
  admin: {
    group: 'Réservations',
    defaultColumns: ['createdAt', 'reservation', 'motif', 'statut', 'traiteLe'],
    listSearchableFields: ['description'],
    description:
      'Litiges ouverts par un élève ou un professionnel. Le rappel de la réservation et les décisions sont en haut de chaque fiche.',
  },
  access: {
    create: personne,
    read: adminSeulement,
    update: adminSeulement,
    delete: personne,
  },
  hooks: {
    beforeChange: [daterDecision],
  },
  fields: [
    {
      // Administration : rappel de la réservation, journal des paiements et décisions. Aucune donnée stockée.
      name: 'traitementLitige',
      type: 'ui',
      admin: { components: { Field: '/components/admin/ResumeLitige' }, disableListColumn: true },
    },
    {
      name: 'reservation',
      label: 'Réservation',
      type: 'relationship',
      relationTo: 'reservations',
      required: true,
      index: true,
      access: { update: personneChamp },
      admin: { readOnly: true },
    },
    {
      name: 'ouvertPar',
      label: 'Ouvert par',
      type: 'relationship',
      relationTo: 'utilisateurs',
      required: true,
      access: { update: personneChamp },
      admin: { readOnly: true },
    },
    {
      name: 'motif',
      label: 'Motif',
      type: 'select',
      required: true,
      options: [...MOTIFS_LITIGE],
      access: { update: personneChamp },
      admin: { readOnly: true },
    },
    {
      name: 'description',
      label: 'Description',
      type: 'textarea',
      required: true,
      maxLength: DESCRIPTION_LITIGE_MAX,
      access: { update: personneChamp },
      admin: { readOnly: true },
    },
    {
      name: 'statutReservationAvant',
      label: 'Statut de la réservation avant le litige',
      type: 'select',
      options: [
        { label: 'Confirmée (versement au coach pas encore libéré)', value: 'confirmee' },
        { label: 'Terminée (versement au coach déjà libéré)', value: 'terminee' },
      ],
      access: { update: personneChamp },
      admin: { readOnly: true },
    },
    {
      name: 'statut',
      label: 'Statut',
      type: 'select',
      required: true,
      defaultValue: 'ouvert',
      index: true,
      options: [
        { label: 'Ouvert', value: 'ouvert' },
        { label: 'En cours', value: 'en_cours' },
        { label: 'Remboursé à l’élève', value: 'rembourse' },
        { label: 'Versé au coach', value: 'verse_au_coach' },
        { label: 'Rejeté', value: 'rejete' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'decision',
      label: 'Décision et motif',
      type: 'textarea',
      maxLength: 2000,
      admin: { description: 'Explique la décision : elle est communiquée aux deux personnes.' },
    },
    {
      name: 'traiteLe',
      label: 'Traité le',
      type: 'date',
      admin: { position: 'sidebar', readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
  ],
}
