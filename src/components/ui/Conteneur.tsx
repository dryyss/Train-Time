import type { ComponentPropsWithoutRef } from 'react'

import { cx } from './cx'

/** Largeur de lecture du site, avec les marges latérales. */
export function Conteneur({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div className={cx('mx-auto w-full max-w-6xl px-4 sm:px-6', className)} {...props} />
}
