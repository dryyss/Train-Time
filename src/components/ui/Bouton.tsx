import Link from 'next/link'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'

import { cx } from './cx'

/**
 * - `accent` : action principale Studio.
 * - `noir` : action contrastée sur fond clair.
 * - `blanc` : bouton principal sur bloc noir.
 * - `contour` : bouton secondaire, il prend la couleur du texte qui l'entoure.
 */
type Variante = 'accent' | 'noir' | 'blanc' | 'contour'

type Commun = {
  variante?: Variante
  /** Envoi en cours : le bouton est désactivé et affiche un indicateur. */
  enCours?: boolean
  pleineLargeur?: boolean
  className?: string
  children: ReactNode
}

type PropsBouton = Commun & Omit<ComponentPropsWithoutRef<'button'>, 'className' | 'children'> & { href?: undefined }
type PropsLien = Commun & Omit<ComponentPropsWithoutRef<'a'>, 'className' | 'children' | 'href'> & { href: string }

const BASE =
  'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border px-6 py-3 text-center text-[0.9375rem] leading-tight font-bold tracking-tight transition-colors'

const VARIANTES: Record<Variante, string> = {
  accent: 'border-transparent bg-orange text-noir hover:bg-[#ff8647]',
  noir: 'border-noir bg-noir text-blanc hover:bg-neutral-800',
  blanc: 'border-blanc bg-blanc text-noir hover:border-fond hover:bg-fond',
  contour: 'border-current bg-transparent hover:bg-current/10',
}

const INACTIF = 'disabled:cursor-not-allowed disabled:opacity-60'

function Indicateur() {
  return (
    <span
      aria-hidden="true"
      className="size-4 shrink-0 animate-spin rounded-full border-2 border-current border-r-transparent"
    />
  )
}

/** Bouton d'action : `<button>` par défaut, lien quand `href` est fourni. Hauteur minimale 48 px. */
export function Bouton(props: PropsBouton | PropsLien) {
  const { variante = 'accent', enCours = false, pleineLargeur = false, className, children } = props
  const classes = cx(BASE, VARIANTES[variante], INACTIF, pleineLargeur && 'w-full', className)

  if (props.href !== undefined) {
    const { variante: _v, enCours: _e, pleineLargeur: _p, className: _c, children: _ch, href, ...reste } = props
    return (
      <Link href={href} className={classes} {...reste}>
        {children}
      </Link>
    )
  }

  const { variante: _v, enCours: _e, pleineLargeur: _p, className: _c, children: _ch, href: _h, disabled, type, ...reste } = props
  return (
    <button
      type={type ?? 'button'}
      className={classes}
      disabled={disabled || enCours}
      aria-busy={enCours || undefined}
      {...reste}
    >
      {enCours ? <Indicateur /> : null}
      {children}
    </button>
  )
}
