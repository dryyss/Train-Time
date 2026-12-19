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
        'inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold tracking-wide',
        surNoir ? 'border-white/35 bg-black/40 text-blanc' : 'border-transparent bg-[#ffe3d3] text-[#863412]',
        className,
      )}
    >
      <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-orange" />
      {children}
    </span>
  )
}
