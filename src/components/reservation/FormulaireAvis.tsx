'use client'

import { useActionState } from 'react'

import { laisserMonAvis } from '@/app/(frontend)/espace/reservations/actions'
import { etatInitial, valeur } from '@/components/espace/etat'
import { MessageFormulaire, useFocusErreur } from '@/components/espace/MessageFormulaire'
import { ZoneTexte } from '@/components/espace/ZoneTexte'
import { Bouton } from '@/components/ui'
import { MessageErreur } from '@/components/ui/Champ'
import { cx } from '@/components/ui/cx'

type Props = { reservationId: string; professionnel: string; longueurCommentaire: number }

const NOTES = [1, 2, 3, 4, 5] as const
const ORDRE: ReadonlyArray<readonly [string, string]> = [
  ['note', 'note-1'],
  ['commentaire', 'commentaire'],
]

/** Avis après une séance terminée : une note de 1 à 5 en boutons radio, et un commentaire facultatif. */
export function FormulaireAvis({ reservationId, professionnel, longueurCommentaire }: Props) {
  const [etat, envoyer, enCours] = useActionState(laisserMonAvis, etatInitial())
  const messageGeneral = useFocusErreur(etat, ORDRE)
  const noteSaisie = valeur(etat, 'note')

  return (
    <form action={envoyer} noValidate className="space-y-5">
      <MessageFormulaire etat={etat} reference={messageGeneral} />
      <input type="hidden" name="reservationId" value={reservationId} />

      <fieldset
        role="radiogroup"
        aria-labelledby="legende-note"
        aria-required="true"
        aria-invalid={etat.erreurs.note ? true : undefined}
        aria-describedby={etat.erreurs.note ? 'note-aide note-erreur' : 'note-aide'}
      >
        <legend id="legende-note" className="mb-1.5 font-semibold text-encre">
          Ta note
        </legend>
        <div className="flex flex-wrap gap-2">
          {NOTES.map((note) => (
            <label
              key={note}
              htmlFor={`note-${note}`}
              className={cx(
                'chiffres flex size-12 cursor-pointer items-center justify-center rounded-full border bg-blanc text-lg font-bold has-checked:border-noir has-checked:bg-noir has-checked:text-blanc has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-braise',
                etat.erreurs.note ? 'border-2 border-erreur' : 'border-gris',
              )}
            >
              <input
                id={`note-${note}`}
                type="radio"
                name="note"
                value={note}
                defaultChecked={noteSaisie === String(note)}
                aria-label={`${note} sur 5`}
                className="sr-only"
              />
              <span aria-hidden="true">{note}</span>
            </label>
          ))}
        </div>
        <p id="note-aide" className="mt-1.5 text-sm text-gris">
          De 1 (très déçu) à 5 (très satisfait).
        </p>
        <MessageErreur id="note-erreur" erreur={etat.erreurs.note} />
      </fieldset>

      <ZoneTexte
        id="commentaire"
        name="commentaire"
        libelle="Ton commentaire"
        facultatif
        aide={`Il sera publié sur la fiche de ${professionnel}, avec ton prénom. N'indique aucune information de santé. ${longueurCommentaire} caractères au maximum.`}
        maxLength={longueurCommentaire}
        rows={4}
        defaultValue={valeur(etat, 'commentaire')}
        erreur={etat.erreurs.commentaire}
      />

      <Bouton type="submit" enCours={enCours}>
        {enCours ? 'Publication en cours' : 'Publier mon avis'}
      </Bouton>
      <p className="text-sm text-gris">Un avis publié ne se modifie pas. {professionnel} peut y répondre publiquement.</p>
    </form>
  )
}
