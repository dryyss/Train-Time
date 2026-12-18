import type { ReactNode } from 'react'

import { BlocNoir, Conteneur } from '@/components/ui'
import { cx } from '@/components/ui/cx'

type Props = {
  /** Sert d'ancre. Le titre de la section doit porter l'identifiant `titre-${id}`. */
  id: string
  /** Grande section noire aux coins arrondis. */
  noir?: boolean
  className?: string
  children: ReactNode
}

/** Section d'une page de contenu : fond clair, ou grand bloc noir. */
export function Section({ id, noir = false, className, children }: Props) {
  return (
    <section
      id={id}
      aria-labelledby={`titre-${id}`}
      className={cx('scroll-mt-6', noir ? 'py-8 sm:py-12' : 'py-10 sm:py-14', className)}
    >
      <Conteneur>{noir ? <BlocNoir>{children}</BlocNoir> : children}</Conteneur>
    </section>
  )
}
