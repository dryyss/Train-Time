'use client'

import { useActionState, useEffect, useRef, type ReactNode } from 'react'

import { annulerSeance } from '@/app/(frontend)/espace/pro/actions'
import { Bouton } from '@/components/ui'

import { ETAT_INITIAL_PRO } from './etat'

type Props = {
  reservationId: string
  /** « séance » ou « consultation ». */
  mot: string
  /** Où revenir si la personne garde la séance. */
  cheminRetour: string
  /** Ce qui va se passer : remboursement du client, caractère définitif. */
  children: ReactNode
}

/**
 * Deuxième étape de l'annulation : la personne lit les conséquences, puis confirme.
 * Affichée par la page quand l'adresse porte `?annuler=1`, donc utilisable sans JavaScript.
 */
export function ConfirmationAnnulation({ reservationId, mot, cheminRetour, children }: Props) {
  const [etat, envoyer, enCours] = useActionState(annulerSeance, ETAT_INITIAL_PRO)
  const titre = useRef<HTMLHeadingElement>(null)
  const message = useRef<HTMLParagraphElement>(null)

  // À l'ouverture, le focus va sur la question : le lecteur d'écran l'annonce.
  useEffect(() => {
    titre.current?.focus()
  }, [])

  useEffect(() => {
    if (etat.statut === 'erreur') message.current?.focus()
  }, [etat])

  return (
    <section
      id="annulation"
      aria-labelledby="titre-annulation"
      className="rounded-carte border-2 border-erreur bg-blanc p-6 sm:p-7"
    >
      <h2 id="titre-annulation" ref={titre} tabIndex={-1} className="text-xl font-bold outline-none">
        Annuler cette {mot} ?
      </h2>
      <div className="mt-3 max-w-2xl space-y-2 text-encre">{children}</div>

      <form action={envoyer} className="mt-5 space-y-4">
        {etat.statut === 'erreur' && etat.message ? (
          <p
            ref={message}
            tabIndex={-1}
            role="alert"
            className="rounded-xl border-2 border-erreur px-4 py-3 font-semibold text-erreur"
          >
            {etat.message}
          </p>
        ) : null}
        <input type="hidden" name="reservationId" value={reservationId} />
        <div className="flex flex-col gap-3 sm:flex-row">
          <Bouton type="submit" enCours={enCours}>
            {enCours ? 'Annulation en cours' : "Confirmer l'annulation"}
          </Bouton>
          <Bouton href={cheminRetour} variante="contour">
            Garder la {mot}
          </Bouton>
        </div>
      </form>
    </section>
  )
}
