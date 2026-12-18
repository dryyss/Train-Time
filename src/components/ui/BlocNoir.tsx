import type { ComponentPropsWithoutRef } from 'react'

import { cx } from './cx'

/** Grande section noire aux coins arrondis. Le texte y est blanc. */
export function BlocNoir({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return (
    <div
      className={cx(
        'rounded-bloc bg-noir text-blanc px-6 py-10 sm:px-10 sm:py-14 lg:px-16 lg:py-20',
        className,
      )}
      {...props}
    />
  )
}
