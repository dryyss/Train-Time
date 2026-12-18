'use client'

import { useActionState, useEffect, useRef } from 'react'

import { repondreAUnAvis } from '@/app/(frontend)/espace/pro/actions'
import { Bouton } from '@/components/ui'
import { CLASSES_SAISIE, EnveloppeChamp, idsDescription } from '@/components/ui/Champ'
import { cx } from '@/components/ui/cx'

import { ETAT_INITIAL_PRO } from './etat'

type Props = {
  avisId: string
  /** Réponse déjà publiée, s'il y en a une : le formulaire la modifie. */
  reponseActuelle: string | null
  longueurMax: number
}

/** Réponse publique du professionnel à un avis. Une seule réponse par avis : la renvoyer remplace l'ancienne. */
export function FormulaireReponseAvis({ avisId, reponseActuelle, longueurMax }: Props) {
  const [etat, envoyer, enCours] = useActionState(repondreAUnAvis, ETAT_INITIAL_PRO)
  const message = useRef<HTMLParagraphElement>(null)
  const id = `reponse-${avisId}`
  const erreur = etat.statut === 'erreur' ? etat.erreurs.reponse : undefined
  const aide = `Visible par tout le monde sous l'avis. ${longueurMax} caractères au maximum. N'écris aucune information personnelle ou de santé sur ton client.`

  useEffect(() => {
    if (etat.statut === 'initial') return
    if (etat.statut === 'erreur' && etat.erreurs.reponse) document.getElementById(id)?.focus()
    else message.current?.focus()
  }, [etat, id])

  return (
    <form action={envoyer} noValidate className="space-y-4">
      {etat.statut !== 'initial' && etat.message ? (
        <p
          ref={message}
          tabIndex={-1}
          role={etat.statut === 'erreur' ? (erreur ? undefined : 'alert') : 'status'}
          className={cx(
            'rounded-xl border-2 px-4 py-3 font-semibold',
            etat.statut === 'erreur' ? 'border-erreur text-erreur' : 'border-succes text-succes',
          )}
        >
          {etat.message}
        </p>
      ) : null}
      <input type="hidden" name="avisId" value={avisId} />
      <EnveloppeChamp id={id} libelle="Ta réponse publique" aide={aide} erreur={erreur}>
        <textarea
          id={id}
          name="reponse"
          rows={4}
          maxLength={longueurMax}
          aria-required="true"
          aria-invalid={erreur ? true : undefined}
          aria-describedby={idsDescription(id, aide, erreur)}
          defaultValue={etat.valeur ?? reponseActuelle ?? ''}
          className={cx(CLASSES_SAISIE, 'min-h-28', erreur ? 'border-2 border-erreur' : 'border-gris')}
        />
      </EnveloppeChamp>
      <Bouton type="submit" enCours={enCours}>
        {enCours ? 'Publication en cours' : reponseActuelle ? 'Remplacer ma réponse' : 'Publier ma réponse'}
      </Bouton>
    </form>
  )
}
