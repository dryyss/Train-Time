import type { Access, CollectionConfig } from 'payload'

import { adminSeulement, estAdministrateur } from './acces'

/** Le public ne voit que les disciplines actives. */
const lireSports: Access = ({ req }) => (estAdministrateur(req) ? true : { actif: { equals: true } })

export const CATEGORIES_SPORT = [
  { label: 'Forme et musculation', value: 'forme' },
  { label: 'Corps et esprit', value: 'corps_esprit' },
  { label: 'Sports de combat', value: 'combat' },
  { label: 'Sports de raquette', value: 'raquette' },
  { label: 'Sports collectifs', value: 'collectif' },
  { label: 'Sports d’eau', value: 'eau' },
  { label: 'Plein air et endurance', value: 'plein_air' },
  { label: 'Danse et gymnastique', value: 'danse' },
] as const

/**
 * Catalogue des disciplines. `univers` vaut `sport` aujourd'hui : il acceptera `esport`
 * sans changer la structure (voir docs/04-plan-esport.md). Aucune discipline eSport pour l'instant.
 */
export const Sports: CollectionConfig = {
  slug: 'sports',
  labels: { singular: 'Sport', plural: 'Sports' },
  admin: {
    group: 'Contenu',
    useAsTitle: 'nom',
    defaultColumns: ['nom', 'categorie', 'univers', 'actif'],
    listSearchableFields: ['nom', 'slug'],
    description: 'Catalogue des disciplines proposées sur le site. Seules les disciplines actives sont publiques.',
  },
  access: {
    create: adminSeulement,
    read: lireSports,
    update: adminSeulement,
    delete: adminSeulement,
  },
  fields: [
    { name: 'nom', label: 'Nom', type: 'text', required: true, maxLength: 60 },
    {
      name: 'slug',
      label: 'Adresse',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      validate: (valeur: unknown) =>
        (typeof valeur === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(valeur)) ||
        'Utilise des minuscules, des chiffres et des tirets (exemple : boxe-anglaise).',
    },
    { name: 'categorie', label: 'Catégorie', type: 'select', required: true, options: [...CATEGORIES_SPORT] },
    {
      name: 'synonymes',
      label: 'Synonymes (pour la recherche)',
      type: 'text',
      hasMany: true,
    },
    {
      name: 'univers',
      label: 'Univers',
      type: 'select',
      required: true,
      defaultValue: 'sport',
      options: [
        { label: 'Sport', value: 'sport' },
        { label: 'eSport', value: 'esport' },
      ],
    },
    { name: 'actif', label: 'Actif', type: 'checkbox', defaultValue: true },
  ],
}
