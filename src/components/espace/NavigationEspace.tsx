'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { seDeconnecter } from '@/app/(frontend)/deconnexion/actions'
import { Conteneur } from '@/components/ui'
import { cx } from '@/components/ui/cx'

type Lien = { href: string; libelle: string; exact?: boolean }

const BASE =
  'flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors'

/** Navigation de l'espace : liens en pastilles qui passent à la ligne sur téléphone. La déconnexion est un formulaire (POST). */
export function NavigationEspace({ estCoach }: { estCoach: boolean }) {
  const chemin = usePathname()
  const liens: Lien[] = [
    { href: '/espace', libelle: 'Tableau de bord', exact: true },
    { href: '/espace/reservations', libelle: 'Mes réservations' },
    ...(estCoach
      ? [
          { href: '/espace/pro', libelle: 'Mon activité' },
          { href: '/espace/coach', libelle: 'Mon dossier' },
        ]
      : []),
  ]

  return (
    <nav aria-label="Ton espace" className="border-b border-trait bg-blanc py-3">
      <Conteneur>
        <ul className="flex flex-wrap items-center gap-2">
          {liens.map((lien) => {
            const actif = lien.exact ? chemin === lien.href : chemin === lien.href || chemin.startsWith(`${lien.href}/`)
            return (
              <li key={lien.href}>
                <Link
                  href={lien.href}
                  aria-current={actif ? 'page' : undefined}
                  className={cx(
                    BASE,
                    actif ? 'border-noir bg-noir text-blanc' : 'border-trait bg-blanc text-encre hover:border-noir',
                  )}
                >
                  {lien.libelle}
                </Link>
              </li>
            )
          })}
          <li className="sm:ml-auto">
            <form action={seDeconnecter}>
              <button
                type="submit"
                className={cx(BASE, 'cursor-pointer border-transparent bg-transparent text-gris underline underline-offset-4 hover:text-encre')}
              >
                Me déconnecter
              </button>
            </form>
          </li>
        </ul>
      </Conteneur>
    </nav>
  )
}
