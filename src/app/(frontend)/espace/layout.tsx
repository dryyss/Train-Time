import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'

import { NavigationEspace } from '@/components/espace/NavigationEspace'
import { EN_TETE_CHEMIN, exigerUtilisateur } from '@/lib/auth'
import { compteAConfirmer, lienBienvenue } from '@/lib/comptes'

/** Page protégée : toujours rendue à la demande, jamais préparée à la compilation, même sans fournisseur de connexion. */
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: { default: 'Ton espace', template: '%s | Ton espace Train Time' },
  robots: { index: false, follow: false },
}

/**
 * Tout `/espace` est protégé ici : sans session, retour à la connexion ; tant que la majorité et les conditions
 * ne sont pas confirmées, retour à l'écran de bienvenue. Chaque page refait le contrôle pour ses propres données.
 * L'adresse demandée vient du middleware : après la connexion, on revient à la page voulue, pas au tableau de bord.
 */
export default async function MiseEnPageEspace({ children }: { children: ReactNode }) {
  const demande = (await headers()).get(EN_TETE_CHEMIN)
  const retour = demande?.startsWith('/espace') ? demande : '/espace'
  const utilisateur = await exigerUtilisateur(retour)
  if (compteAConfirmer(utilisateur)) redirect(lienBienvenue(retour))

  return (
    <>
      <NavigationEspace estCoach={utilisateur.roles.includes('coach')} />
      {children}
    </>
  )
}
