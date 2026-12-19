import type { ReactNode } from 'react'

import { MessageErreur } from './Champ'
import { cx } from './cx'

type Option = { valeur: string; libelle: ReactNode; description?: ReactNode }

type Props = {
  /** Sert aussi de préfixe aux identifiants : `${nom}-${valeur}`. */
  nom: string
  legende: ReactNode
  options: ReadonlyArray<Option>
  valeurParDefaut?: string
  erreur?: string
  requis?: boolean
  className?: string
}

/** Groupe de boutons radio dans un `fieldset`. Chaque choix est une zone d'au moins 48 px. */
export function ChoixRadio({ nom, legende, options, valeurParDefaut, erreur, requis, className }: Props) {
  const idErreur = `${nom}-erreur`
  return (
    <fieldset
      role="radiogroup"
      className={className}
      aria-required={requis || undefined}
      aria-invalid={erreur ? true : undefined}
      aria-describedby={erreur ? idErreur : undefined}
    >
      <legend className="mb-2 text-sm font-semibold text-encre">{legende}</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {options.map((option) => {
          const id = `${nom}-${option.valeur}`
          return (
            <label
              key={option.valeur}
              htmlFor={id}
              className={cx(
                'flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border bg-blanc px-4 py-3 transition-colors has-checked:border-noir has-checked:bg-[#fff2ea] has-checked:ring-1 has-checked:ring-noir',
                erreur ? 'border-2 border-erreur' : 'border-gris',
              )}
            >
              <input
                id={id}
                type="radio"
                name={nom}
                value={option.valeur}
                defaultChecked={valeurParDefaut === option.valeur}
                className="mt-0.5 size-5 shrink-0 cursor-pointer accent-noir"
              />
              <span>
                <span className="block font-semibold">{option.libelle}</span>
                {option.description ? <span className="block text-sm text-gris">{option.description}</span> : null}
              </span>
            </label>
          )
        })}
      </div>
      <MessageErreur id={idErreur} erreur={erreur} />
    </fieldset>
  )
}
