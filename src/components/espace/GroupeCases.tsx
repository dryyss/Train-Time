import type { ReactNode } from 'react'

import { MessageErreur } from '@/components/ui/Champ'

export type OptionCase = { valeur: string; libelle: string }

type Props = {
  /** Identifiant du groupe : il reçoit le focus quand le groupe est en erreur. */
  id: string
  /** Nom des cases dans le formulaire. */
  nom: string
  legende: ReactNode
  aide?: ReactNode
  erreur?: string
  facultatif?: boolean
  /** Options à plat, ou rangées par familles (un sous-titre par famille). */
  options?: ReadonlyArray<OptionCase>
  familles?: ReadonlyArray<{ titre: string; options: ReadonlyArray<OptionCase> }>
  cochees: ReadonlyArray<string>
  className?: string
}

function Cases({ id, nom, options, cochees }: { id: string; nom: string; options: ReadonlyArray<OptionCase>; cochees: ReadonlyArray<string> }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 sm:grid-cols-3">
      {options.map((option) => {
        const idCase = `${id}-${option.valeur}`
        return (
          <li key={option.valeur}>
            <label htmlFor={idCase} className="flex min-h-11 cursor-pointer items-start gap-3 py-2 text-encre">
              <input
                id={idCase}
                type="checkbox"
                name={nom}
                value={option.valeur}
                defaultChecked={cochees.includes(option.valeur)}
                className="mt-0.5 size-6 shrink-0 cursor-pointer rounded accent-noir"
              />
              <span className="min-w-0 break-words">{option.libelle}</span>
            </label>
          </li>
        )
      })}
    </ul>
  )
}

/** Groupe de cases à cocher dans un `fieldset`, avec légende, aide et message d'erreur. */
export function GroupeCases({ id, nom, legende, aide, erreur, facultatif, options, familles, cochees, className }: Props) {
  const description = [aide ? `${id}-aide` : null, erreur ? `${id}-erreur` : null].filter(Boolean).join(' ')
  return (
    <fieldset
      id={id}
      tabIndex={-1}
      aria-describedby={description || undefined}
      className={className}
    >
      <legend className="mb-1 font-semibold text-encre">
        {legende}
        {facultatif ? <span className="font-normal text-gris"> (facultatif)</span> : null}
      </legend>
      {aide ? (
        <p id={`${id}-aide`} className="mb-2 text-sm text-gris">
          {aide}
        </p>
      ) : null}
      {options ? <Cases id={id} nom={nom} options={options} cochees={cochees} /> : null}
      {familles?.map((famille, index) => {
        const idTitre = `${id}-famille-${index}`
        return (
          <div key={famille.titre} role="group" aria-labelledby={idTitre} className="mt-3 first:mt-0">
            <p id={idTitre} className="chiffres text-sm font-semibold tracking-wide text-gris uppercase">
              {famille.titre}
            </p>
            <Cases id={id} nom={nom} options={famille.options} cochees={cochees} />
          </div>
        )
      })}
      <MessageErreur id={`${id}-erreur`} erreur={erreur} />
    </fieldset>
  )
}
