import { Pastille } from '@/components/ui'
import { cx } from '@/components/ui/cx'

type Badge = { cle: string; libelle: string; description: string }

/** Badges d'un professionnel, en pastilles. Chacun repose sur un fait contrôlé (décision P18). */
export function Badges({ badges, surNoir = false, className }: { badges: readonly Badge[]; surNoir?: boolean; className?: string }) {
  if (badges.length === 0) return null
  return (
    <ul aria-label="Badges" className={cx('flex flex-wrap gap-2', className)}>
      {badges.map((badge) => (
        <li key={badge.cle}>
          <Pastille surNoir={surNoir}>{badge.libelle}</Pastille>
        </li>
      ))}
    </ul>
  )
}

/** Badges avec leur explication, pour la fiche. */
export function BadgesExpliques({ badges }: { badges: readonly Badge[] }) {
  if (badges.length === 0) return null
  return (
    <dl className="grid gap-4 sm:grid-cols-2">
      {badges.map((badge) => (
        <div key={badge.cle} className="rounded-carte border border-trait bg-blanc p-5">
          <dt className="flex items-start gap-3 font-semibold">
            <span aria-hidden="true" className="fond-degrade mt-1.5 size-3 shrink-0 rounded-full" />
            {badge.libelle}
          </dt>
          <dd className="mt-2 text-gris">{badge.description}</dd>
        </div>
      ))}
    </dl>
  )
}
