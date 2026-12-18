import type { ComponentPropsWithoutRef, ReactNode } from 'react'

import { CLASSES_SAISIE, EnveloppeChamp, idsDescription } from '@/components/ui/Champ'
import { cx } from '@/components/ui/cx'

type Props = Omit<ComponentPropsWithoutRef<'textarea'>, 'id' | 'className'> & {
  id: string
  libelle: ReactNode
  aide?: ReactNode
  erreur?: string
  facultatif?: boolean
  className?: string
}

/** Champ de saisie sur plusieurs lignes, avec le même habillage que `Champ`. */
export function ZoneTexte({ id, libelle, aide, erreur, facultatif, className, rows = 4, ...props }: Props) {
  return (
    <EnveloppeChamp id={id} libelle={libelle} aide={aide} erreur={erreur} facultatif={facultatif} className={className}>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={idsDescription(id, aide, erreur)}
        className={cx(CLASSES_SAISIE, 'resize-y', erreur ? 'border-2 border-erreur' : 'border-gris')}
        {...props}
      />
    </EnveloppeChamp>
  )
}
