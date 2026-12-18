import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'

import { NavigationEspace } from '@/components/espace/NavigationEspace'
import { exigerUtilisateur } from '@/lib/auth'
import { CHEMIN_BIENVENUE, compteAConfirmer } from '@/lib/comptes'

/** Page protégée : toujours rendue à la demande, jamais préparée à la compilation, même sans fournisseur de connexion. */
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: { default: 'Ton espace', template: '%s | Ton espace Train Time' },
  robots: { index: false, follow: false },
}

/**
 * Tout `/espace` est protégé ici : sans session, retour à la connexion ; tant que la majorité et les conditions
 * ne sont pas confirmées, retour à l'écran de bienvenue. Chaque page refait le contrôle pour ses propres données.
 */
export default async function MiseEnPageEspace({ children }: { children: ReactNode }) {
  const utilisateur = await exigerUtilisateur('/espace')
  if (compteAConfirmer(utilisateur)) redirect(CHEMIN_BIENVENUE)

  return (
    <>
      <NavigationEspace estCoach={utilisateur.roles.includes('coach')} />
      {children}
    </>
  )
}
