import type { ReactNode } from 'react'

import { cx } from '@/components/ui/cx'

type Props = {
  titre: string
  surNoir?: boolean
  className?: string
  children: ReactNode
}

/** Précision importante, détachée du texte par un trait vertical. */
export function Encadre({ titre, surNoir = false, className, children }: Props) {
  return (
    <div className={cx('max-w-3xl border-l-4 pl-5', surNoir ? 'border-blanc' : 'border-noir', className)}>
      <h3 className={cx('text-lg font-bold', surNoir ? 'text-blanc' : 'text-encre')}>{titre}</h3>
      <div className={cx('mt-2 space-y-3', surNoir ? 'text-brume' : 'text-gris')}>{children}</div>
    </div>
  )
}
