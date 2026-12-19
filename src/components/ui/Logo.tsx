import Image from 'next/image'

import { cx } from './cx'

/**
 * Logo de Train Time (fichiers de public/logo/).
 * - `complet` : symbole et nom, TRAIN en noir, pour le fond clair.
 * - `complet-noir` : symbole et nom sur fond noir.
 * - `symbole` : le symbole seul, lisible sur fond clair comme sur bloc noir.
 */
const FICHIERS = {
  studio: { src: '/logo/studio.svg', largeur: 63, hauteur: 40 },
  complet: { src: '/logo/logo.svg', largeur: 1048.4, hauteur: 892.4 },
  'complet-noir': { src: '/logo/logo-fond-noir.svg', largeur: 1048.4, hauteur: 892.4 },
  symbole: { src: '/logo/symbole.svg', largeur: 800, hauteur: 648 },
} as const

type Props = {
  variante?: keyof typeof FICHIERS
  /** Hauteur affichée, en pixels. */
  hauteur?: number
  /** Vide pour un logo décoratif (le nom est déjà écrit à côté). */
  alt?: string
  className?: string
  prioritaire?: boolean
}

export function Logo({
  variante = 'complet',
  hauteur = 56,
  alt = 'Train Time',
  className,
  prioritaire = false,
}: Props) {
  const fichier = FICHIERS[variante]
  const largeur = Math.round((hauteur * fichier.largeur) / fichier.hauteur)
  return (
    <Image
      src={fichier.src}
      alt={alt}
      width={largeur}
      height={hauteur}
      unoptimized
      priority={prioritaire}
      className={cx('block shrink-0', className)}
    />
  )
}
