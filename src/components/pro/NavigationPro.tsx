'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { cx } from '@/components/ui/cx'

type Props = {
  /** « Séances » ou « Consultations », selon le métier. */
  libelleSeances: string
}

/**
 * Sous-menu de l'espace professionnel, en onglets soulignés pour ne pas se confondre avec la navigation
 * de l'espace (en pastilles). Les liens passent à la ligne sur un petit écran : rien n'est caché.
 */
export function NavigationPro({ libelleSeances }: Props) {
  const chemin = usePathname()
  const liens = [
    { href: '/espace/pro', libelle: 'Tableau de bord', exact: true },
    { href: '/espace/pro/seances', libelle: libelleSeances, exact: false },
    { href: '/espace/pro/revenus', libelle: 'Revenus', exact: false },
    { href: '/espace/pro/paiements', libelle: 'Compte de paiement', exact: false },
    { href: '/espace/pro/avis', libelle: 'Avis', exact: false },
    { href: '/espace/pro/lien', libelle: 'Mon lien', exact: false },
  ]

  return (
    <nav aria-label="Espace professionnel">
      <ul className="flex flex-wrap gap-x-5 gap-y-1 border-b border-trait">
        {liens.map((lien) => {
          const actif = lien.exact ? chemin === lien.href : chemin === lien.href || chemin.startsWith(`${lien.href}/`)
          return (
            <li key={lien.href}>
              <Link
                href={lien.href}
                aria-current={actif ? 'page' : undefined}
                className={cx(
                  'flex min-h-11 items-center border-b-4 px-1 font-semibold transition-colors',
                  actif ? 'border-noir text-encre' : 'border-transparent text-gris hover:border-trait hover:text-encre',
                )}
              >
                {lien.libelle}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
