import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { NavigationPro } from '@/components/pro/NavigationPro'
import { Conteneur } from '@/components/ui'

import { CHEMIN_PRO, exigerPro } from './_donnees/acces'

export const metadata: Metadata = {
  title: { default: 'Mon activité', template: '%s | Mon activité Train Time' },
  robots: { index: false, follow: false },
}

/**
 * Espace de travail du professionnel (coach sportif, diététicien, psychologue, préparateur mental).
 * Tout est protégé par `exigerPro` (donc `exigerCoach`), ici et de nouveau dans chaque page.
 * Le sous-menu n'apparaît que pour un professionnel vérifié : avant, chaque page montre l'écran d'attente.
 */
export default async function MiseEnPagePro({ children }: { children: ReactNode }) {
  const pro = await exigerPro(CHEMIN_PRO)

  return (
    <Conteneur className="py-8 sm:py-12">
      {pro.verifie ? <NavigationPro libelleSeances={pro.mots.Seances} /> : null}
      <div className={pro.verifie ? 'mt-8 sm:mt-10' : undefined}>{children}</div>
    </Conteneur>
  )
}
