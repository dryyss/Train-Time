'use client'

import { useActionState, useEffect, useRef } from 'react'

import { ouvrirMonCompteDePaiement } from '@/app/(frontend)/espace/pro/actions'
import { Bouton } from '@/components/ui'

import { ETAT_INITIAL_PRO } from './etat'

type Props = {
  /** « Ouvrir mon compte de paiement » ou « Compléter mon dossier ». */
  libelle: string
  /** Sur un bloc noir : bouton blanc. */
  surNoir?: boolean
}

/** Envoie le professionnel vers le formulaire du prestataire de paiement. */
export function BoutonComptePaiement({ libelle, surNoir = false }: Props) {
  const [etat, envoyer, enCours] = useActionState(ouvrirMonCompteDePaiement, ETAT_INITIAL_PRO)
  const message = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    if (etat.statut === 'erreur') message.current?.focus()
  }, [etat])

  return (
    <form action={envoyer} className="space-y-3">
      {etat.statut === 'erreur' && etat.message ? (
        <p
          ref={message}
          tabIndex={-1}
          role="alert"
          className="rounded-xl border-2 border-erreur bg-blanc px-4 py-3 font-semibold text-erreur"
        >
          {etat.message}
        </p>
      ) : null}
      <Bouton type="submit" variante={surNoir ? 'blanc' : 'noir'} enCours={enCours}>
        {enCours ? 'Ouverture en cours' : libelle}
      </Bouton>
    </form>
  )
}
