'use client'

import Link from 'next/link'
import { useActionState, useEffect, useRef } from 'react'

import { envoyerMonDossier, type EtatEnvoiDossier } from '@/app/(frontend)/espace/coach/actions'
import { Bouton } from '@/components/ui'

import { cheminPourManquant } from './profil/etapes'

const INITIAL: EtatEnvoiDossier = { statut: 'initial' }

/** Bouton d'envoi du dossier. Si le serveur refuse, il affiche le motif et ce qui manque. */
export function EnvoiDossier({ libelle }: { libelle: string }) {
  const [etat, envoyer, enCours] = useActionState(envoyerMonDossier, INITIAL)
  const message = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (etat.statut === 'erreur') message.current?.focus()
  }, [etat])

  return (
    <form action={envoyer} className="space-y-4">
      {etat.statut === 'erreur' && etat.message ? (
        <div
          ref={message}
          tabIndex={-1}
          role="alert"
          className="rounded-xl border-2 border-erreur bg-blanc px-4 py-3 text-erreur"
        >
          <p className="font-semibold">{etat.message}</p>
          {etat.manquants && etat.manquants.length > 0 ? (
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {etat.manquants.map((manquant) => (
                <li key={manquant.cle}>
                  <Link href={cheminPourManquant(manquant.cle)} className="font-semibold underline underline-offset-4">
                    {manquant.libelle}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
      <Bouton type="submit" variante="blanc" enCours={enCours}>
        {enCours ? 'Envoi en cours' : libelle}
      </Bouton>
    </form>
  )
}
