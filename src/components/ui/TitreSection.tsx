import type { ReactNode } from 'react'

import { cx } from './cx'
import { TraitDegrade } from './TraitDegrade'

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

/** En-tête de section : repère, titre en Archivo, trait dégradé, introduction. */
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
            'chiffres mb-3 text-sm font-semibold tracking-wide uppercase',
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
            ? 'text-[clamp(1.5rem,6.4vw,4rem)]'
            : 'text-[clamp(1.6rem,5.2vw,3.25rem)]',
        )}
      >
        {titre}
      </Niveau>
      <TraitDegrade className="mt-5" />
      {intro ? (
        <p className={cx('mt-5 text-lg', surNoir ? 'text-brume' : 'text-gris')}>{intro}</p>
      ) : null}
    </div>
  )
}
