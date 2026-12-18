import type { ComponentPropsWithoutRef, ReactNode } from 'react'

import { CLASSES_SAISIE, EnveloppeChamp, idsDescription } from './Champ'
import { cx } from './cx'

type Props = Omit<ComponentPropsWithoutRef<'select'>, 'id' | 'className' | 'children'> & {
  id: string
  libelle: ReactNode
  options: ReadonlyArray<{ valeur: string; libelle: string }>
  /** Première ligne vide, par exemple « Choisis un sport ». */
  invite?: string
  aide?: ReactNode
  erreur?: string
  facultatif?: boolean
  className?: string
}

/** Liste déroulante native. */
export function ChampSelection({ id, libelle, options, invite, aide, erreur, facultatif, className, ...props }: Props) {
  return (
    <EnveloppeChamp id={id} libelle={libelle} aide={aide} erreur={erreur} facultatif={facultatif} className={className}>
      <select
        id={id}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={idsDescription(id, aide, erreur)}
        className={cx(CLASSES_SAISIE, erreur ? 'border-2 border-erreur' : 'border-gris')}
        {...props}
      >
        {invite ? <option value="">{invite}</option> : null}
        {options.map((option) => (
          <option key={option.valeur} value={option.valeur}>
            {option.libelle}
          </option>
        ))}
      </select>
    </EnveloppeChamp>
  )
}
