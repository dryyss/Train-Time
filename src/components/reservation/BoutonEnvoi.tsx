'use client'

import type { ReactNode } from 'react'
import { useFormStatus } from 'react-dom'

import { Bouton } from '@/components/ui'

type Props = {
  children: ReactNode
  /** Texte affiché pendant l'envoi. */
  libelleEnCours: string
  variante?: 'noir' | 'blanc' | 'contour'
  pleineLargeur?: boolean
  className?: string
}

/** Bouton d'envoi d'un formulaire à action serveur : désactivé, avec un indicateur, pendant l'envoi. */
export function BoutonEnvoi({ children, libelleEnCours, ...props }: Props) {
  const { pending } = useFormStatus()
  return (
    <Bouton {...props} type="submit" enCours={pending}>
      {pending ? libelleEnCours : children}
    </Bouton>
  )
}
