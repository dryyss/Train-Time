import { cx } from '@/components/ui/cx'

export type Moment = {
  /** Repère de temps, affiché en grand. Des mots courts : « Juin 2027 », « Après ». */
  quand: string
  /** Date lisible par les machines, quand le repère est une vraie date : `2027-06`. */
  datetime?: string
  titre: string
  texte: string
}

type Props = {
  moments: readonly Moment[]
  surNoir?: boolean
  className?: string
}

const COLONNES: Record<number, string> = {
  2: 'md:grid-cols-2',
  3: 'lg:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
}

/** Ligne de temps : un trait au dégradé, puis les moments dans l'ordre. */
export function LigneDuTemps({ moments, surNoir = false, className }: Props) {
  return (
    <div className={className}>
      <span aria-hidden="true" className="fond-degrade block h-1.5 w-full rounded-full" />
      <ol className={cx('mt-8 grid gap-x-8 gap-y-8', COLONNES[moments.length] ?? 'md:grid-cols-2')}>
        {moments.map((moment) => (
          <li key={moment.quand} className={cx('border-l-2 pl-5', surNoir ? 'border-gris' : 'border-encre')}>
            <p className="titre chiffres text-[clamp(1.375rem,calc(2vw+0.5rem),2rem)] wrap-anywhere">
              {moment.datetime ? <time dateTime={moment.datetime}>{moment.quand}</time> : moment.quand}
            </p>
            <h3 className="mt-3 text-lg leading-snug font-bold">{moment.titre}</h3>
            <p className={cx('mt-2', surNoir ? 'text-brume' : 'text-gris')}>{moment.texte}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
