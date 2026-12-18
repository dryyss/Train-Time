import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import { EnTete } from '@/components/site/EnTete'
import { PiedDePage } from '@/components/site/PiedDePage'
import { urlDuSite } from '@/lib/env'

import { DESCRIPTION_PAR_DEFAUT, NOM_DU_SITE, siteIndexable, TITRE_PAR_DEFAUT } from './_contenu/site'
import { archivo, inter } from './fonts'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(urlDuSite()),
  title: {
    default: TITRE_PAR_DEFAUT,
    template: `%s | ${NOM_DU_SITE}`,
  },
  description: DESCRIPTION_PAR_DEFAUT,
  applicationName: NOM_DU_SITE,
  manifest: '/manifest.webmanifest',
  openGraph: { siteName: NOM_DU_SITE, locale: 'fr_FR', type: 'website' },
  twitter: { card: 'summary_large_image' },
  // Décision P08 : rien n'est référencé tant que SITE_INDEXABLE ne vaut pas `true`.
  robots: siteIndexable() ? { index: true, follow: true } : { index: false, follow: false },
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
}

export const viewport: Viewport = {
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${archivo.variable} ${inter.variable}`}>
      <body>
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-noir focus:px-5 focus:py-3 focus:font-semibold focus:text-blanc"
        >
          Aller au contenu
        </a>
        <EnTete />
        <main id="contenu" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <PiedDePage />
      </body>
    </html>
  )
}
