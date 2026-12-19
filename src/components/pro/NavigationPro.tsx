'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { cx } from '@/components/ui/cx'

type Props = {
  /** « Séances » ou « Consultations », selon le métier. */
  libelleSeances: string
}

/**
 * Sous-menu professionnel en pastilles, distinct des onglets de l'espace.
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
      <ul className="flex flex-wrap gap-2">
        {liens.map((lien) => {
          const actif = lien.exact ? chemin === lien.href : chemin === lien.href || chemin.startsWith(`${lien.href}/`)
          return (
            <li key={lien.href}>
              <Link
                href={lien.href}
                aria-current={actif ? 'page' : undefined}
                className={cx(
                  'flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold transition-colors',
                  actif ? 'border-noir bg-noir text-blanc' : 'border-trait bg-blanc text-encre hover:border-orange',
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
