'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { seDeconnecter } from '@/app/(frontend)/deconnexion/actions'
import { Conteneur } from '@/components/ui'
import { cx } from '@/components/ui/cx'

type Lien = { href: string; libelle: string; exact?: boolean }

const BASE =
  'flex min-h-11 items-center border-b-[3px] text-sm font-semibold whitespace-nowrap transition-colors sm:min-h-14'

/** Navigation de l'espace : onglets sur fond noir. La déconnexion est un formulaire (POST). */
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
    <nav aria-label="Ton espace" className="border-t border-white/10 bg-noir text-blanc">
      <Conteneur>
        <ul className="flex flex-wrap items-center gap-x-5 sm:gap-x-8">
          {liens.map((lien) => {
            const actif = lien.exact ? chemin === lien.href : chemin === lien.href || chemin.startsWith(`${lien.href}/`)
            return (
              <li key={lien.href}>
                <Link
                  href={lien.href}
                  aria-current={actif ? 'page' : undefined}
                  className={cx(
                    BASE,
                    actif ? 'border-orange text-blanc' : 'border-transparent text-brume hover:text-orange',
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
                className={cx(BASE, 'border-transparent text-brume hover:text-orange')}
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
