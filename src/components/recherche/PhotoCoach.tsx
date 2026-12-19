import Image from 'next/image'

import { cx } from '@/components/ui/cx'

import { initiales } from './libelles'

type Props = {
  nom: string
  photo: { url: string; alt: string; vignette?: string | null } | null
  /** Côté du carré, en pixels. */
  taille?: number
  /** Sur un bloc noir : les initiales passent en noir sur blanc. */
  surNoir?: boolean
  className?: string
}

/** Photo du professionnel, ou ses initiales quand il n'en a pas. Jamais d'image inventée. */
export function PhotoCoach({ nom, photo, taille = 72, surNoir = false, className }: Props) {
  const style = { width: taille, height: taille }
  if (photo) {
    return (
      <Image
        src={photo.vignette ?? photo.url}
        alt={photo.alt || `Photo de ${nom}`}
        width={taille}
        height={taille}
        style={style}
        className={cx('shrink-0 rounded-full object-cover', className)}
      />
    )
  }
  return (
    <span
      aria-hidden="true"
      style={{ ...style, fontSize: Math.round(taille * 0.36) }}
      className={cx(
        'flex shrink-0 items-center justify-center rounded-full font-titre uppercase',
        surNoir ? 'bg-orange text-noir' : 'bg-noir text-blanc',
        className,
      )}
    >
      {initiales(nom)}
    </span>
  )
}
