import type { ComponentPropsWithoutRef, ReactNode } from 'react'

import { cx } from './cx'

export const CLASSES_SAISIE =
  'block min-h-12 w-full rounded-xl border bg-blanc px-4 py-3 text-base font-medium text-encre placeholder:text-gris transition-colors focus:border-noir'

type PropsEnveloppe = {
  id: string
  libelle: ReactNode
  aide?: ReactNode
  erreur?: string
  facultatif?: boolean
  className?: string
  children: ReactNode
}

/** Identifiants reliés au champ par `aria-describedby`. */
export function idsDescription(id: string, aide: unknown, erreur: unknown): string | undefined {
  const ids = [aide ? `${id}-aide` : null, erreur ? `${id}-erreur` : null].filter(Boolean)
  return ids.length > 0 ? ids.join(' ') : undefined
}

/** Libellé toujours visible, aide et message d'erreur d'un champ. */
export function EnveloppeChamp({ id, libelle, aide, erreur, facultatif, className, children }: PropsEnveloppe) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold text-encre">
        {libelle}
        {facultatif ? <span className="font-normal text-gris"> (facultatif)</span> : null}
      </label>
      {children}
      {aide ? (
        <p id={`${id}-aide`} className="mt-1.5 text-sm text-gris">
          {aide}
        </p>
      ) : null}
      <MessageErreur id={`${id}-erreur`} erreur={erreur} />
    </div>
  )
}

/** Message d'erreur d'un champ : en texte, annoncé aux lecteurs d'écran. */
export function MessageErreur({ id, erreur }: { id: string; erreur?: string }) {
  if (!erreur) return null
  return (
    <p id={id} role="alert" className="mt-1.5 text-sm font-semibold text-erreur">
      {erreur}
    </p>
  )
}

type Props = Omit<ComponentPropsWithoutRef<'input'>, 'id' | 'className'> & {
  id: string
  libelle: ReactNode
  aide?: ReactNode
  erreur?: string
  facultatif?: boolean
  className?: string
}

/** Champ de saisie sur une ligne. */
export function Champ({ id, libelle, aide, erreur, facultatif, className, type = 'text', ...props }: Props) {
  return (
    <EnveloppeChamp id={id} libelle={libelle} aide={aide} erreur={erreur} facultatif={facultatif} className={className}>
      <input
        id={id}
        type={type}
        aria-invalid={erreur ? true : undefined}
        aria-describedby={idsDescription(id, aide, erreur)}
        className={cx(CLASSES_SAISIE, erreur ? 'border-2 border-erreur' : 'border-gris')}
        {...props}
      />
    </EnveloppeChamp>
  )
}
