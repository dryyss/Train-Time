import type { ReactNode } from 'react'

import { cx } from './cx'

type Props = {
  children: ReactNode
  /** Sur un bloc noir : contour et texte clairs. */
  surNoir?: boolean
  className?: string
}

/** Petite étiquette d'état (« À venir », « Prévu »). Jamais posée sur le dégradé. */
export function Pastille({ children, surNoir = false, className }: Props) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-semibold',
        surNoir ? 'border-brume text-blanc' : 'border-encre text-encre',
        className,
      )}
    >
      <span aria-hidden="true" className="fond-degrade size-2 shrink-0 rounded-full" />
      {children}
    </span>
  )
}
