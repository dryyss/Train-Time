import Link from 'next/link'

import { cx } from '@/components/ui/cx'

type Props = {
  page: number
  pages: number
  /** Adresse d'une page de résultats. */
  adresse: (page: number) => string
}

const BASE =
  'chiffres flex min-h-11 min-w-11 items-center justify-center rounded-full border px-4 font-semibold transition-colors'

/** Pages à montrer : la première, la dernière, et les voisines de la page en cours. */
function pagesVisibles(page: number, pages: number): Array<number | 'trou'> {
  const visibles = new Set([1, pages, page - 1, page, page + 1].filter((numero) => numero >= 1 && numero <= pages))
  const triees = [...visibles].sort((a, b) => a - b)
  const sortie: Array<number | 'trou'> = []
  triees.forEach((numero, rang) => {
    const precedente = triees[rang - 1]
    if (precedente !== undefined && numero - precedente > 1) sortie.push('trou')
    sortie.push(numero)
  })
  return sortie
}

export function Pagination({ page, pages, adresse }: Props) {
  if (pages <= 1) return null
  return (
    <nav aria-label="Pages de résultats" className="mt-8">
      <ul className="flex flex-wrap items-center gap-2">
        {page > 1 ? (
          <li>
            <Link href={adresse(page - 1)} rel="prev" className={cx(BASE, 'border-encre text-encre hover:bg-noir hover:text-blanc')}>
              Page précédente
            </Link>
          </li>
        ) : null}
        {pagesVisibles(page, pages).map((numero, rang) =>
          numero === 'trou' ? (
            <li key={`trou-${rang}`} aria-hidden="true" className="px-1 text-gris">
              …
            </li>
          ) : (
            <li key={numero}>
              <Link
                href={adresse(numero)}
                aria-label={`Page ${numero}`}
                aria-current={numero === page ? 'page' : undefined}
                className={cx(
                  BASE,
                  numero === page ? 'border-noir bg-noir text-blanc' : 'border-trait bg-blanc text-encre hover:border-noir',
                )}
              >
                {numero}
              </Link>
            </li>
          ),
        )}
        {page < pages ? (
          <li>
            <Link href={adresse(page + 1)} rel="next" className={cx(BASE, 'border-encre text-encre hover:bg-noir hover:text-blanc')}>
              Page suivante
            </Link>
          </li>
        ) : null}
      </ul>
    </nav>
  )
}
