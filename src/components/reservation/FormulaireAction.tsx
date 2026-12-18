'use client'

import Link from 'next/link'
import { useActionState, useEffect, useRef } from 'react'

import { Bouton } from '@/components/ui'

export type EtatAction = { message?: string }

type Props = {
  /** Action serveur : elle redirige quand tout s'est bien passé, sinon elle renvoie un message. */
  action: (precedent: EtatAction, formulaire: FormData) => Promise<EtatAction>
  /** Champs cachés envoyés avec le formulaire. */
  champs: Record<string, string>
  libelle: string
  libelleEnCours: string
  variante?: 'noir' | 'contour'
  /** Lien pour renoncer, à côté du bouton. */
  renoncer?: { href: string; libelle: string }
  pleineLargeur?: boolean
}

/** Formulaire à un bouton (payer, annuler, confirmer) : état en cours, et message si l'action n'aboutit pas. */
export function FormulaireAction({ action, champs, libelle, libelleEnCours, variante = 'noir', renoncer, pleineLargeur }: Props) {
  const [etat, envoyer, enCours] = useActionState(action, {})
  const message = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (etat.message) message.current?.focus()
  }, [etat])

  return (
    <form action={envoyer} className="space-y-3">
      {etat.message ? (
        <p
          ref={message}
          tabIndex={-1}
          role="alert"
          className="rounded-xl border-2 border-erreur bg-blanc px-4 py-3 font-semibold text-erreur"
        >
          {etat.message}
        </p>
      ) : null}
      {Object.entries(champs).map(([nom, valeur]) => (
        <input key={nom} type="hidden" name={nom} value={valeur} />
      ))}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Bouton type="submit" variante={variante} enCours={enCours} pleineLargeur={pleineLargeur}>
          {enCours ? libelleEnCours : libelle}
        </Bouton>
        {renoncer ? (
          <Link
            href={renoncer.href}
            className="flex min-h-11 items-center justify-center px-2 font-semibold underline underline-offset-4"
          >
            {renoncer.libelle}
          </Link>
        ) : null}
      </div>
    </form>
  )
}
