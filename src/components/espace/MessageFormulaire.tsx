'use client'

import { useEffect, useRef } from 'react'

import type { EtatFormulaire } from './etat'

/**
 * Après un envoi en erreur, met le focus sur le premier champ en erreur (dans l'ordre de l'écran),
 * sinon sur le message général. `ordre` : [nom du champ, identifiant de l'élément à cibler].
 */
export function useFocusErreur(etat: EtatFormulaire, ordre: ReadonlyArray<readonly [string, string]>) {
  const message = useRef<HTMLParagraphElement>(null)
  const ordreCourant = useRef(ordre)
  ordreCourant.current = ordre

  useEffect(() => {
    if (etat.statut === 'initial') return
    if (etat.statut === 'erreur') {
      const premier = ordreCourant.current.find(([champ]) => etat.erreurs[champ])
      const cible = premier ? document.getElementById(premier[1]) : null
      if (cible) {
        cible.focus()
        return
      }
    }
    message.current?.focus()
  }, [etat])

  return message
}

type Props = {
  etat: EtatFormulaire
  reference: React.RefObject<HTMLParagraphElement | null>
}

/** Message général d'un formulaire : erreur (cadre rouge) ou confirmation (cadre vert). */
export function MessageFormulaire({ etat, reference }: Props) {
  if (etat.statut === 'initial' || !etat.message) return null
  const erreur = etat.statut === 'erreur'
  const aDesErreursDeChamp = Object.keys(etat.erreurs).length > 0
  return (
    <p
      ref={reference}
      tabIndex={-1}
      role={erreur ? (aDesErreursDeChamp ? undefined : 'alert') : 'status'}
      className={
        erreur
          ? 'rounded-xl border-2 border-erreur bg-blanc px-4 py-3 font-semibold text-erreur'
          : 'rounded-xl border-2 border-succes bg-blanc px-4 py-3 font-semibold text-succes'
      }
    >
      {etat.message}
    </p>
  )
}
