import type { ComponentPropsWithoutRef, ReactNode } from 'react'

import { MessageErreur } from './Champ'
import { cx } from './cx'

type Props = Omit<ComponentPropsWithoutRef<'input'>, 'id' | 'type' | 'className'> & {
  id: string
  libelle: ReactNode
  erreur?: string
  className?: string
}

/** Case à cocher : toute la ligne est cliquable, sur au moins 44 px de haut. */
export function CaseACocher({ id, libelle, erreur, className, ...props }: Props) {
  return (
    <div className={className}>
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 py-2 text-encre">
        <input
          id={id}
          type="checkbox"
          aria-invalid={erreur ? true : undefined}
          aria-describedby={erreur ? `${id}-erreur` : undefined}
          className={cx(
            'mt-0.5 size-6 shrink-0 cursor-pointer rounded accent-noir',
            erreur && 'outline-2 outline-offset-2 outline-erreur',
          )}
          {...props}
        />
        <span>{libelle}</span>
      </label>
      <MessageErreur id={`${id}-erreur`} erreur={erreur} />
    </div>
  )
}
