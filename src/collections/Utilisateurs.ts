import type { CollectionConfig } from 'payload'

import { adminSeulement, personne, personneChamp } from './acces'

/**
 * Profil d'un compte élève ou coach. La connexion est faite par Auth0 (ou la démonstration en local) :
 * aucun mot de passe ici. Le profil est créé à la première connexion par `src/lib/auth`.
 * Aucune lecture publique : les pages passent par `src/lib`, côté serveur.
 * Aucun champ de santé (voir docs/juridique/points-de-vigilance-developpement.md).
 */
export const Utilisateurs: CollectionConfig = {
  slug: 'utilisateurs',
  labels: { singular: 'Utilisateur', plural: 'Utilisateurs' },
  admin: {
    group: 'Comptes',
    useAsTitle: 'email',
    defaultColumns: ['email', 'prenom', 'nom', 'roles', 'suspendu'],
    listSearchableFields: ['email', 'prenom', 'nom'],
    description: 'Comptes des élèves et des professionnels. La connexion est gérée par Auth0 : aucun mot de passe ici.',
  },
  access: {
    create: personne,
    read: adminSeulement,
    update: adminSeulement,
    delete: adminSeulement,
  },
  fields: [
    {
      name: 'auth0Id',
      label: 'Identifiant de connexion',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      access: { update: personneChamp },
      admin: { readOnly: true, description: 'Identifiant stable fourni par Auth0 (sub).' },
    },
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
    { name: 'prenom', label: 'Prénom', type: 'text', maxLength: 60 },
    { name: 'nom', label: 'Nom', type: 'text', maxLength: 80 },
    { name: 'telephone', label: 'Téléphone', type: 'text', maxLength: 20 },
    {
      name: 'roles',
      label: 'Rôles',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['eleve'],
      options: [
        { label: 'Élève', value: 'eleve' },
        { label: 'Coach', value: 'coach' },
      ],
    },
    {
      name: 'majeurConfirmeLe',
      label: 'Majorité confirmée le',
      type: 'date',
      admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'conditionsAccepteesLe',
      label: 'Conditions acceptées le',
      type: 'date',
      admin: { readOnly: true, date: { pickerAppearance: 'dayAndTime' } },
    },
    {
      name: 'conditionsVersion',
      label: 'Version des conditions acceptées',
      type: 'text',
      admin: { readOnly: true },
    },
    {
      name: 'suspendu',
      label: 'Compte suspendu',
      type: 'checkbox',
      defaultValue: false,
      admin: { description: 'Un compte suspendu ne peut plus utiliser son espace.' },
    },
  ],
}
