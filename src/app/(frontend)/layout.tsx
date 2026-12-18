import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import { urlDuSite } from '@/lib/env'

import { archivo, inter } from './fonts'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(urlDuSite()),
  title: {
    default: 'Train Time : trouve ton coach sportif vérifié',
    template: '%s · Train Time',
  },
  description:
    'Train Time met en relation des élèves et des coachs sportifs vérifiés, dans tous les sports. Réservation et paiement en ligne. Ouverture en Île-de-France en 2027.',
  applicationName: 'Train Time',
}

export const viewport: Viewport = {
  themeColor: '#000000',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={`${archivo.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  )
}
