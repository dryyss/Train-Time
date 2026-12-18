'use client'

import { useRef, useState } from 'react'

import { Bouton } from '@/components/ui'
import { CLASSES_SAISIE, MessageErreur } from '@/components/ui/Champ'
import { cx } from '@/components/ui/cx'

import { JOURS, encoderCreneau, nomDuJour } from './profil/etapes'

export type Creneau = { jour: number; debut: string; fin: string }

const HEURE = /^([01]\d|2[0-3]):[0-5]\d$/
const NOMBRE_MAX = 50

const trier = (creneaux: Creneau[]): Creneau[] =>
  [...creneaux].sort((a, b) => a.jour - b.jour || a.debut.localeCompare(b.debut))

const decrire = (creneau: Creneau): string =>
  `${nomDuJour(creneau.jour).toLowerCase()} de ${creneau.debut} à ${creneau.fin}`

type Props = {
  initiales: Creneau[]
  /** Erreur renvoyée par le serveur pour l'ensemble des créneaux. */
  erreur?: string
}

/**
 * Disponibilités de la semaine : on ajoute une plage (jour, début, fin), on la retire d'un bouton.
 * Chaque plage est envoyée au formulaire dans un champ caché `disponibilite`.
 */
export function ChampDisponibilites({ initiales, erreur }: Props) {
  const [creneaux, setCreneaux] = useState<Creneau[]>(() => trier(initiales))
  const [jour, setJour] = useState('1')
  const [debut, setDebut] = useState('18:00')
  const [fin, setFin] = useState('19:00')
  const [erreurAjout, setErreurAjout] = useState('')
  const [annonce, setAnnonce] = useState('')
  const champJour = useRef<HTMLSelectElement>(null)
  const champDebut = useRef<HTMLInputElement>(null)

  function ajouter() {
    const nouveau: Creneau = { jour: Number.parseInt(jour, 10), debut, fin }
    let probleme = ''
    if (!HEURE.test(debut) || !HEURE.test(fin)) probleme = 'Indique une heure de début et une heure de fin.'
    else if (fin <= debut) probleme = "L'heure de fin doit être après l'heure de début."
    else if (creneaux.length >= NOMBRE_MAX) probleme = `Tu peux enregistrer ${NOMBRE_MAX} créneaux au maximum.`
    else if (creneaux.some((c) => c.jour === nouveau.jour && c.debut < nouveau.fin && nouveau.debut < c.fin)) {
      probleme = `Ce créneau en chevauche un autre le ${nomDuJour(nouveau.jour).toLowerCase()}. Ajuste ses heures.`
    }
    if (probleme) {
      setErreurAjout(probleme)
      champDebut.current?.focus()
      return
    }
    setErreurAjout('')
    setCreneaux((precedents) => trier([...precedents, nouveau]))
    setAnnonce(`Créneau ajouté : ${decrire(nouveau)}.`)
  }

  function retirer(creneau: Creneau) {
    setCreneaux((precedents) => precedents.filter((c) => c !== creneau))
    setAnnonce(`Créneau retiré : ${decrire(creneau)}.`)
    // Le bouton retiré disparaît : le focus revient au début de l'ajout.
    champJour.current?.focus()
  }

  const idsErreur = [erreurAjout ? 'creneau-erreur' : null, erreur ? 'disponibilites-erreur' : null]
    .filter(Boolean)
    .join(' ')

  return (
    <div className="space-y-6">
      <fieldset aria-describedby={idsErreur || undefined}>
        <legend className="mb-2 font-semibold text-encre">Ajouter un créneau</legend>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-[1.4fr_1fr_1fr_auto] sm:items-end">
          <div className="col-span-2 sm:col-span-1">
            <label htmlFor="creneau-jour" className="mb-1.5 block font-semibold text-encre">
              Jour
            </label>
            <select
              id="creneau-jour"
              ref={champJour}
              value={jour}
              onChange={(evenement) => setJour(evenement.target.value)}
              className={cx(CLASSES_SAISIE, 'border-gris')}
            >
              {JOURS.map((nom, index) => (
                <option key={nom} value={index + 1}>
                  {nom}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="creneau-debut" className="mb-1.5 block font-semibold text-encre">
              Début
            </label>
            <input
              id="creneau-debut"
              ref={champDebut}
              type="time"
              step={300}
              value={debut}
              onChange={(evenement) => setDebut(evenement.target.value)}
              aria-invalid={erreurAjout ? true : undefined}
              className={cx(CLASSES_SAISIE, 'chiffres', erreurAjout ? 'border-2 border-erreur' : 'border-gris')}
            />
          </div>
          <div>
            <label htmlFor="creneau-fin" className="mb-1.5 block font-semibold text-encre">
              Fin
            </label>
            <input
              id="creneau-fin"
              type="time"
              step={300}
              value={fin}
              onChange={(evenement) => setFin(evenement.target.value)}
              aria-invalid={erreurAjout ? true : undefined}
              className={cx(CLASSES_SAISIE, 'chiffres', erreurAjout ? 'border-2 border-erreur' : 'border-gris')}
            />
          </div>
          <Bouton variante="contour" onClick={ajouter} className="col-span-2 sm:col-span-1">
            Ajouter ce créneau
          </Bouton>
        </div>
        <MessageErreur id="creneau-erreur" erreur={erreurAjout || undefined} />
      </fieldset>

      <div>
        <h2 id="titre-creneaux" tabIndex={-1} className="font-semibold text-encre">
          Tes créneaux de la semaine
        </h2>
        {creneaux.length === 0 ? (
          <p className="mt-2 rounded-xl border border-dashed border-gris px-4 py-3 text-gris">
            Aucun créneau pour l&apos;instant. Ajoute au moins une plage pour que tes clients puissent réserver.
          </p>
        ) : (
          <ul aria-labelledby="titre-creneaux" className="mt-2 divide-y divide-trait rounded-xl border border-trait bg-blanc">
            {creneaux.map((creneau) => (
              <li
                key={encoderCreneau(creneau)}
                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-2"
              >
                <span className="chiffres">
                  <span className="font-semibold">{nomDuJour(creneau.jour)}</span>, de {creneau.debut} à {creneau.fin}
                </span>
                <input type="hidden" name="disponibilite" value={encoderCreneau(creneau)} />
                <button
                  type="button"
                  onClick={() => retirer(creneau)}
                  aria-label={`Retirer le créneau du ${decrire(creneau)}`}
                  className="min-h-11 cursor-pointer px-2 font-semibold text-encre underline underline-offset-4 hover:text-erreur"
                >
                  Retirer
                </button>
              </li>
            ))}
          </ul>
        )}
        <MessageErreur id="disponibilites-erreur" erreur={erreur} />
      </div>

      <p aria-live="polite" className="sr-only">
        {annonce}
      </p>
    </div>
  )
}
