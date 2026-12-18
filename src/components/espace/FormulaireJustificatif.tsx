'use client'

import { useActionState, useState } from 'react'

import { deposerJustificatif } from '@/app/(frontend)/espace/coach/actions'
import { Bouton, ChampSelection } from '@/components/ui'
import { CLASSES_SAISIE, EnveloppeChamp, idsDescription } from '@/components/ui/Champ'
import { cx } from '@/components/ui/cx'

import { etatInitial, valeur } from './etat'
import { MessageFormulaire, useFocusErreur } from './MessageFormulaire'
import { TAILLE_MAX_TELEVERSEMENT, TYPES_FICHIER_ACCEPTES } from './profil/etapes'

const ORDRE = [
  ['type', 'type'],
  ['fichier', 'fichier'],
] as const

const AIDE_FICHIER = 'PDF, JPEG, PNG ou WebP. 4 Mo au plus.'

/** Contrôle fait dans le navigateur avant l'envoi. Le serveur refait le même contrôle. */
function problemeDuFichier(fichier: File | undefined): string {
  if (!fichier || fichier.size === 0) return 'Choisis le fichier à envoyer.'
  if (!(TYPES_FICHIER_ACCEPTES as readonly string[]).includes(fichier.type)) {
    return 'Envoie un PDF ou une image JPEG, PNG ou WebP.'
  }
  if (fichier.size > TAILLE_MAX_TELEVERSEMENT) return 'Ce fichier dépasse 4 Mo. Envoie une version plus légère.'
  return ''
}

export function FormulaireJustificatif({ types }: { types: ReadonlyArray<{ valeur: string; libelle: string }> }) {
  const [etat, envoyer, enCours] = useActionState(deposerJustificatif, etatInitial())
  const [erreurLocale, setErreurLocale] = useState('')
  const message = useFocusErreur(etat, ORDRE)
  const erreurFichier = erreurLocale || etat.erreurs.fichier

  return (
    <form
      action={envoyer}
      noValidate
      className="space-y-5"
      onSubmit={(evenement) => {
        const champ = evenement.currentTarget.elements.namedItem('fichier')
        const probleme = problemeDuFichier(champ instanceof HTMLInputElement ? champ.files?.[0] : undefined)
        setErreurLocale(probleme)
        if (probleme) {
          // Rien n'est envoyé : un fichier trop lourd ne quitte pas l'appareil.
          evenement.preventDefault()
          if (champ instanceof HTMLInputElement) champ.focus()
        }
      }}
    >
      {erreurLocale ? null : <MessageFormulaire etat={etat} reference={message} />}

      <ChampSelection
        id="type"
        name="type"
        libelle="Type de pièce"
        invite="Choisis le type de pièce"
        options={types}
        aria-required="true"
        defaultValue={valeur(etat, 'type')}
        erreur={etat.erreurs.type}
      />

      <EnveloppeChamp id="fichier" libelle="Fichier" aide={AIDE_FICHIER} erreur={erreurFichier}>
        <input
          id="fichier"
          name="fichier"
          type="file"
          accept={TYPES_FICHIER_ACCEPTES.join(',')}
          aria-required="true"
          aria-invalid={erreurFichier ? true : undefined}
          aria-describedby={idsDescription('fichier', AIDE_FICHIER, erreurFichier)}
          onChange={(evenement) => setErreurLocale(evenement.target.files?.[0] ? problemeDuFichier(evenement.target.files[0]) : '')}
          className={cx(
            CLASSES_SAISIE,
            'cursor-pointer file:mr-4 file:cursor-pointer file:rounded-full file:border-0 file:bg-noir file:px-4 file:py-1.5 file:font-semibold file:text-blanc',
            erreurFichier ? 'border-2 border-erreur' : 'border-gris',
          )}
        />
      </EnveloppeChamp>

      <Bouton type="submit" enCours={enCours}>
        {enCours ? 'Envoi en cours' : 'Envoyer cette pièce'}
      </Bouton>
    </form>
  )
}
