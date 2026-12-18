import type { CollectionConfig } from 'payload'

/** Images publiques (photos de profil des coachs, illustrations). */
export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Image', plural: 'Images' },
  admin: { group: 'Contenu', description: 'Images publiques : photos de profil et illustrations.' },
  access: {
    read: () => true,
  },
  upload: {
    staticDir: 'media',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    imageSizes: [
      { name: 'vignette', width: 320, height: 320, position: 'centre' },
      { name: 'carte', width: 800, height: 600, position: 'centre' },
    ],
  },
  fields: [
    {
      name: 'alt',
      label: 'Texte alternatif',
      type: 'text',
      required: true,
    },
  ],
}
