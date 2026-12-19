import type { ComponentPropsWithoutRef, ElementType } from 'react'

import { cx } from './cx'

type Props = ComponentPropsWithoutRef<'div'> & {
  /** Balise rendue : `div` par défaut, `li` ou `article` selon le contexte. */
  balise?: ElementType
  /** Sur un bloc noir : carte à contour clair, sans fond blanc. */
  surNoir?: boolean
}

export function Carte({ balise: Balise = 'div', surNoir = false, className, ...props }: Props) {
  return (
    <Balise
      className={cx(
        'carte-studio rounded-carte border',
        surNoir ? 'border-gris text-blanc' : 'border-trait bg-blanc text-encre',
        className,
      )}
      {...props}
    />
  )
}
