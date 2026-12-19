import type { ReactNode } from 'react'

import { cx } from './cx'

type Props = {
  titre: ReactNode
  /** Courte ligne au-dessus du titre, souvent un repère chiffré. */
  surtitre?: ReactNode
  intro?: ReactNode
  niveau?: 'h1' | 'h2'
  surNoir?: boolean
  id?: string
  className?: string
}

/** Repère et titre partagé par les pages publiques, les comptes et la réservation. */
export function TitreSection({
  titre,
  surtitre,
  intro,
  niveau: Niveau = 'h2',
  surNoir = false,
  id,
  className,
}: Props) {
  return (
    <div className={cx('max-w-3xl', className)}>
      {surtitre ? (
        <p
          className={cx(
            'chiffres mb-4 flex items-center gap-3 text-xs font-bold tracking-widest uppercase before:size-2 before:shrink-0 before:rounded-full before:bg-orange',
            surNoir ? 'text-brume' : 'text-gris',
          )}
        >
          {surtitre}
        </p>
      ) : null}
      <Niveau
        id={id}
        className={cx(
          'titre',
          Niveau === 'h1'
            ? 'text-[clamp(2.25rem,5.4vw,5rem)]'
            : 'text-[clamp(2rem,4vw,4.25rem)]',
        )}
      >
        {titre}{typeof titre === 'string' && !/[.?!…]$/.test(titre) ? (
          <span aria-hidden="true" className="text-orange after:content-['.']" />
        ) : null}
      </Niveau>
      {intro ? (
        <p className={cx('mt-4 max-w-2xl text-base sm:text-lg', surNoir ? 'text-brume' : 'text-gris')}>{intro}</p>
      ) : null}
    </div>
  )
}
