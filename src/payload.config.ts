import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { fr } from '@payloadcms/translations/languages/fr'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { Admins } from './collections/Admins'
import { Avis } from './collections/Avis'
import { Coachs } from './collections/Coachs'
import { Justificatifs } from './collections/Justificatifs'
import { ListeAttente } from './collections/ListeAttente'
import { Litiges } from './collections/Litiges'
import { Media } from './collections/Media'
import { Paiements } from './collections/Paiements'
import { Reservations } from './collections/Reservations'
import { Sports } from './collections/Sports'
import { Utilisateurs } from './collections/Utilisateurs'
import { Reglages } from './globals/Reglages'
import { secretPayload, urlBaseDeDonnees } from './lib/env'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Admins.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' · Train Time',
    },
  },
  collections: [
    Admins,
    Utilisateurs,
    Coachs,
    Justificatifs,
    Sports,
    Reservations,
    Paiements,
    Avis,
    Litiges,
    Media,
    ListeAttente,
  ],
  globals: [Reglages],
  editor: lexicalEditor(),
  i18n: {
    supportedLanguages: { fr },
    fallbackLanguage: 'fr',
  },
  secret: secretPayload(),
  telemetry: false,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    idType: 'uuid',
    migrationDir: path.resolve(dirname, 'migrations'),
    pool: {
      connectionString: urlBaseDeDonnees(),
    },
  }),
  sharp,
  upload: {
    // Plafond général des téléversements. Les justificatifs ont leur propre limite (8 Mo).
    limits: { fileSize: 10 * 1024 * 1024 },
  },
  plugins: [],
})
