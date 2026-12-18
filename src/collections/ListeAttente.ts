import type { CollectionConfig } from 'payload'

import { adminSeulement, adminSeulementChamp, personne, personneChamp } from './acces'

/**
 * Inscriptions à la liste d'attente, avec la trace de l'accord.
 * Aucune lecture ni écriture publique : la création passe par `src/lib/liste-attente` (API locale).
 * Seuls ces champs existent (voir docs/juridique/points-de-vigilance-developpement.md).
 */
export const ListeAttente: CollectionConfig = {
  slug: 'liste-attente',
  labels: { singular: 'Inscription', plural: "Liste d'attente" },
  admin: {
    group: "Liste d'attente",
    useAsTitle: 'email',
    defaultColumns: ['role', 'prenom', 'email', 'ville', 'sport', 'consentementLe'],
    listSearchableFields: ['email', 'prenom', 'ville', 'sport'],
    description: 'Inscriptions avec la trace de l’accord. La liste ne sert qu’à prévenir de l’ouverture du service.',
    // Export CSV réservé aux administrateurs (endpoint `/api/administration/liste-attente/export`).
    components: { beforeListTable: ['/components/admin/ExportListeAttente'] },
  },
  access: {
    create: personne,
    read: adminSeulement,
    update: adminSeulement,
    delete: adminSeulement,
  },
  fields: [
    {
      name: 'role',
      label: 'Rôle',
      type: 'select',
      required: true,
      options: [
        { label: 'Élève', value: 'eleve' },
        { label: 'Coach', value: 'coach' },
      ],
    },
    { name: 'prenom', label: 'Prénom', type: 'text', required: true, maxLength: 60 },
    {
      name: 'email',
      label: 'E-mail',
      type: 'email',
      required: true,
      unique: true,
      hooks: {
        beforeValidate: [
          ({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value),
        ],
      },
    },
    { name: 'ville', label: 'Ville', type: 'text', maxLength: 100 },
    { name: 'sport', label: 'Sport', type: 'text', maxLength: 100 },
    {
      name: 'coachGaming',
      label: 'Propose aussi du coaching de jeux vidéo',
      type: 'checkbox',
      defaultValue: false,
      admin: { condition: (donnees) => donnees?.role === 'coach' },
    },
    {
      name: 'consentement',
      label: 'Accord donné',
      type: 'checkbox',
      required: true,
      access: { update: personneChamp },
      admin: { readOnly: true },
      validate: (valeur: unknown) =>
        valeur === true || "Une inscription sans accord ne peut pas être enregistrée.",
    },
    {
      name: 'consentementVersion',
      label: "Version du texte d'accord",
      type: 'text',
      required: true,
      access: { update: personneChamp },
      admin: { readOnly: true },
    },
    {
      name: 'consentementLe',
      label: "Date de l'accord",
      type: 'date',
      required: true,
      index: true,
      access: { update: personneChamp },
      admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      // Empreinte de l'adresse IP (HMAC), jamais l'adresse en clair. Sert à limiter les envois, purgée après 30 jours.
      name: 'empreinteIp',
      label: "Empreinte de l'adresse IP",
      type: 'text',
      index: true,
      access: { read: adminSeulementChamp },
      admin: { hidden: true },
    },
  ],
}
