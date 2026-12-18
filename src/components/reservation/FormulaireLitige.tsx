'use client'

import Link from 'next/link'
import { useActionState } from 'react'

import { signalerUnProbleme } from '@/app/(frontend)/espace/reservations/actions'
import { etatInitial, valeur } from '@/components/espace/etat'
import { MessageFormulaire, useFocusErreur } from '@/components/espace/MessageFormulaire'
import { ZoneTexte } from '@/components/espace/ZoneTexte'
import { Bouton, ChampSelection } from '@/components/ui'

type Props = {
  reservationId: string
  motifs: ReadonlyArray<{ valeur: string; libelle: string }>
  longueurMin: number
  longueurMax: number
  /** Adresse de la page de la réservation, pour renoncer. */
  retour: string
}

const ORDRE: ReadonlyArray<readonly [string, string]> = [
  ['motif', 'motif'],
  ['description', 'description'],
]

/** Signalement d'un problème sur une séance payée : motif et description. Ouvre un litige. */
export function FormulaireLitige({ reservationId, motifs, longueurMin, longueurMax, retour }: Props) {
  const [etat, envoyer, enCours] = useActionState(signalerUnProbleme, etatInitial())
  const messageGeneral = useFocusErreur(etat, ORDRE)

  return (
    <form action={envoyer} noValidate className="space-y-5">
      <MessageFormulaire etat={etat} reference={messageGeneral} />
      <input type="hidden" name="reservationId" value={reservationId} />
      <ChampSelection
        id="motif"
        name="motif"
        libelle="Que s'est-il passé ?"
        invite="Choisis un motif"
        options={motifs}
        defaultValue={valeur(etat, 'motif')}
        aria-required="true"
        erreur={etat.erreurs.motif}
      />
      <ZoneTexte
        id="description"
        name="description"
        libelle="Décris le problème"
        aide={`Les faits, en quelques phrases : entre ${longueurMin} et ${longueurMax} caractères. N'indique aucune information de santé.`}
        maxLength={longueurMax}
        rows={5}
        aria-required="true"
        defaultValue={valeur(etat, 'description')}
        erreur={etat.erreurs.description}
      />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Bouton type="submit" enCours={enCours}>
          {enCours ? 'Envoi en cours' : 'Envoyer le signalement'}
        </Bouton>
        <Link href={retour} className="flex min-h-11 items-center justify-center px-2 font-semibold underline underline-offset-4">
          Revenir à ma séance
        </Link>
      </div>
    </form>
  )
}
