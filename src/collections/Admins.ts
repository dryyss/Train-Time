import type { CollectionConfig } from 'payload'

/**
 * Comptes de l'administration (back-office Payload).
 * Les élèves et les coachs ne sont PAS ici : ils se connectent avec Auth0
 * et leur profil vit dans la collection `utilisateurs` (voir docs/adr/).
 */
export const Admins: CollectionConfig = {
  slug: 'admins',
  labels: { singular: 'Administrateur', plural: 'Administrateurs' },
  admin: {
    useAsTitle: 'email',
    group: 'Administration',
    defaultColumns: ['email', 'nom', 'updatedAt'],
    description: 'Comptes nominatifs de l’administration. Un compte par personne.',
  },
  auth: true,
  fields: [
    {
      name: 'nom',
      label: 'Nom',
      type: 'text',
    },
  ],
}
