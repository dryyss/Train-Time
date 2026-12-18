'use client'

import { useRef, useState } from 'react'

import { Bouton } from '@/components/ui'
import { CLASSES_SAISIE } from '@/components/ui/Champ'
import { cx } from '@/components/ui/cx'

type Props = {
  lien: string
  /** Identifiant du champ, unique sur la page. */
  id?: string
}

/**
 * Le lien de réservation dans un champ en lecture seule, avec un bouton pour le copier.
 * Sans JavaScript, ou si le navigateur refuse la copie, le champ reste sélectionnable à la main.
 */
export function CopierLien({ lien, id = 'lien-reservation' }: Props) {
  const champ = useRef<HTMLInputElement>(null)
  const [retour, setRetour] = useState<'copie' | 'a_la_main' | null>(null)

  async function copier() {
    try {
      await navigator.clipboard.writeText(lien)
      setRetour('copie')
    } catch {
      // Copie refusée par le navigateur : le lien est sélectionné, il reste à faire Ctrl + C.
      champ.current?.focus()
      champ.current?.select()
      setRetour('a_la_main')
    }
  }

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold text-encre">
        Ton lien de réservation
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          ref={champ}
          id={id}
          type="text"
          readOnly
          value={lien}
          aria-describedby={`${id}-aide`}
          onFocus={(evenement) => evenement.currentTarget.select()}
          className={cx(CLASSES_SAISIE, 'chiffres min-w-0 flex-1 border-gris')}
        />
        <Bouton onClick={copier} className="shrink-0">
          Copier le lien
        </Bouton>
      </div>
      <p id={`${id}-aide`} className="mt-1.5 text-sm text-gris">
        Tu peux aussi sélectionner le lien dans le champ et le copier à la main.
      </p>
      <p role="status" className="mt-2 min-h-6 font-semibold text-succes">
        {retour === 'copie' ? 'Lien copié. Colle-le dans un message à ton client.' : null}
        {retour === 'a_la_main' ? (
          <span className="text-encre">Le lien est sélectionné : copie-le avec ton clavier ou le menu de ton téléphone.</span>
        ) : null}
      </p>
    </div>
  )
}
