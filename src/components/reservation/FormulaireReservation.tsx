'use client'

import { startTransition, useActionState, useEffect, useMemo, useState } from 'react'

import { reserverEtPayer } from '@/app/(frontend)/reserver/actions'
import { MessageFormulaire, useFocusErreur } from '@/components/espace/MessageFormulaire'
import { valeur } from '@/components/espace/etat'
import { ZoneTexte } from '@/components/espace/ZoneTexte'
import { Bouton, Champ, ChampSelection } from '@/components/ui'
import { MessageErreur } from '@/components/ui/Champ'
import { cx } from '@/components/ui/cx'

import type { JourDeCreneaux } from './creneaux'
import type { EtatReservation } from './etat'

type Lieu = { valeur: string; libelle: string; description: string }

type Props = {
  coach: { slug: string; nomAffiche: string; sportif: boolean }
  sports: ReadonlyArray<{ id: string; nom: string }>
  jours: JourDeCreneaux[]
  lieux: ReadonlyArray<Lieu>
  /** Prix déjà écrit : « 45 € ». */
  prix: string
  /** Durée déjà écrite : « 1 h ». */
  duree: string
  /** Règle d'annulation, en phrases. */
  annulation: string[]
  aideMessage: string
  longueurMessage: number
  longueurAdresse: number
  /** Minutes pendant lesquelles le créneau est gardé avant le paiement. */
  minutesDeGarde: number
  /** Code du lien personnel du coach, s'il y en a un dans l'adresse. Vérifié côté serveur. */
  code: string | null
  initial: EtatReservation
}

const LIEUX_AVEC_ADRESSE: Record<string, { libelle: string; aide: string }> = {
  domicile: { libelle: 'Ton adresse', aide: 'Numéro, rue, code postal, ville, et de quoi trouver la porte.' },
  exterieur: { libelle: 'Lieu de rendez-vous', aide: 'Par exemple le nom du parc et son entrée.' },
  salle_client: { libelle: 'Nom et adresse de ta salle', aide: 'Vérifie que ta salle accepte la venue d’un coach extérieur.' },
}

const ORDRE: ReadonlyArray<readonly [string, string]> = [
  ['sportId', 'sportId'],
  ['debut', 'jour'],
  ['lieu', 'lieu-0'],
  ['adresse', 'adresse'],
  ['message', 'message'],
]

/** Choix du sport, du créneau, du lieu, puis récapitulatif et paiement. Les valeurs survivent à une erreur. */
export function FormulaireReservation(props: Props) {
  const { coach, sports, lieux, prix, duree, annulation } = props
  const [etat, envoyer, enCours] = useActionState(reserverEtPayer, props.initial)
  const messageGeneral = useFocusErreur(etat, ORDRE)

  // Après un créneau pris entre-temps, le serveur renvoie la liste à jour.
  const jours = etat.jours ?? props.jours
  const debutInitial = valeur(etat, 'debut')
  const [sportId, setSportId] = useState(valeur(etat, 'sportId') || (sports.length === 1 ? (sports[0]?.id ?? '') : ''))
  const [debut, setDebut] = useState(debutInitial)
  const [cleJour, setCleJour] = useState(
    () => jours.find((jour) => jour.creneaux.some((creneau) => creneau.debut === debutInitial))?.cle ?? jours[0]?.cle ?? '',
  )
  const [lieu, setLieu] = useState(valeur(etat, 'lieu') || (lieux.length === 1 ? (lieux[0]?.valeur ?? '') : ''))

  // Le créneau choisi n'existe plus dans la liste à jour : on le retire, le jour reste affiché.
  useEffect(() => {
    if (debut && !jours.some((jour) => jour.creneaux.some((creneau) => creneau.debut === debut))) setDebut('')
    if (!jours.some((jour) => jour.cle === cleJour)) setCleJour(jours[0]?.cle ?? '')
  }, [jours, debut, cleJour])

  const jour = jours.find((propose) => propose.cle === cleJour)
  const choisi = useMemo(() => {
    for (const propose of jours) {
      const creneau = propose.creneaux.find((un) => un.debut === debut)
      if (creneau) return { jour: propose, creneau }
    }
    return null
  }, [jours, debut])
  const lieuChoisi = lieux.find((propose) => propose.valeur === lieu)
  const adresse = LIEUX_AVEC_ADRESSE[lieu]
  const sportChoisi = sports.find((sport) => sport.id === sportId)
  const erreurs = etat.erreurs

  if (jours.length === 0) {
    return (
      <div className="rounded-carte border border-trait bg-blanc p-6">
        <h2 className="text-xl font-bold">Aucun créneau libre pour l&apos;instant</h2>
        <p className="mt-2 text-gris">
          {coach.nomAffiche} n&apos;a pas de créneau libre dans les prochaines semaines. Reviens un peu plus tard, ou
          regarde d&apos;autres fiches.
        </p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Bouton href={`/coachs/${coach.slug}`}>Revenir à la fiche</Bouton>
          <Bouton href={coach.sportif ? '/coachs' : '/specialistes'} variante="contour">
            Chercher un autre professionnel
          </Bouton>
        </div>
      </div>
    )
  }

  return (
    <form
      action={envoyer}
      // Avec JavaScript, l'envoi passe par ici : React ne remet alors pas le formulaire à zéro, et le sport, le jour,
      // l'heure et le lieu restent choisis après une erreur. Sans JavaScript, `action` suffit.
      onSubmit={(evenement) => {
        evenement.preventDefault()
        const donnees = new FormData(evenement.currentTarget)
        startTransition(() => envoyer(donnees))
      }}
      noValidate
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start"
    >
      <div className="min-w-0 space-y-8 rounded-carte border border-trait bg-blanc p-5 sm:p-8">
        <MessageFormulaire etat={etat} reference={messageGeneral} />
        <input type="hidden" name="slug" value={coach.slug} />
        {props.code ? <input type="hidden" name="code" value={props.code} /> : null}

        {coach.sportif ? (
          <ChampSelection
            id="sportId"
            name="sportId"
            libelle="Sport"
            invite="Choisis un sport"
            options={sports.map((sport) => ({ valeur: sport.id, libelle: sport.nom }))}
            value={sportId}
            onChange={(evenement) => setSportId(evenement.target.value)}
            aria-required="true"
            erreur={erreurs.sportId}
          />
        ) : null}

        <div className="space-y-4">
          <ChampSelection
            id="jour"
            libelle="Jour"
            aide="Heure de Paris. Seuls les jours avec un créneau libre sont proposés."
            options={jours.map((propose) => ({
              valeur: propose.cle,
              libelle: `${propose.libelle} (${propose.creneaux.length} ${propose.creneaux.length > 1 ? 'créneaux' : 'créneau'})`,
            }))}
            value={cleJour}
            onChange={(evenement) => {
              setCleJour(evenement.target.value)
              setDebut('')
            }}
            erreur={undefined}
          />
          <fieldset
            role="radiogroup"
            aria-labelledby="legende-debut"
            aria-required="true"
            aria-invalid={erreurs.debut ? true : undefined}
            aria-describedby={erreurs.debut ? 'debut-erreur' : undefined}
          >
            <legend id="legende-debut" className="mb-1.5 font-semibold text-encre">
              Heure de début{jour ? <span className="font-normal text-gris">, {jour.libelle}</span> : null}
            </legend>
            <div className="flex flex-wrap gap-2">
              {(jour?.creneaux ?? []).map((creneau) => (
                <label
                  key={creneau.debut}
                  className={cx(
                    'chiffres flex min-h-12 min-w-20 cursor-pointer items-center justify-center rounded-full border bg-blanc px-4 font-semibold hover:border-orange has-checked:border-noir has-checked:bg-noir has-checked:text-blanc has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-braise',
                    erreurs.debut ? 'border-2 border-erreur' : 'border-gris',
                  )}
                >
                  <input
                    type="radio"
                    name="debut"
                    value={creneau.debut}
                    checked={debut === creneau.debut}
                    onChange={() => setDebut(creneau.debut)}
                    className="sr-only"
                  />
                  {creneau.heure}
                </label>
              ))}
            </div>
            <MessageErreur id="debut-erreur" erreur={erreurs.debut} />
          </fieldset>
        </div>

        <fieldset
          role="radiogroup"
          aria-labelledby="legende-lieu"
          aria-required="true"
          aria-invalid={erreurs.lieu ? true : undefined}
          aria-describedby={erreurs.lieu ? 'lieu-erreur' : undefined}
        >
          <legend id="legende-lieu" className="mb-1.5 font-semibold text-encre">
            Lieu
          </legend>
          <p className="mb-3 text-sm text-gris">Seuls les lieux déclarés par {coach.nomAffiche} sont proposés.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {lieux.map((propose, rang) => (
              <label
                key={propose.valeur}
                htmlFor={`lieu-${rang}`}
                className={cx(
                  'flex min-h-12 cursor-pointer items-start gap-3 rounded-xl border bg-blanc px-4 py-3 has-checked:border-noir has-checked:bg-[#fff2ea] has-checked:ring-1 has-checked:ring-noir',
                  erreurs.lieu ? 'border-2 border-erreur' : 'border-gris',
                )}
              >
                <input
                  id={`lieu-${rang}`}
                  type="radio"
                  name="lieu"
                  value={propose.valeur}
                  checked={lieu === propose.valeur}
                  onChange={() => setLieu(propose.valeur)}
                  className="mt-0.5 size-5 shrink-0 cursor-pointer accent-noir"
                />
                <span>
                  <span className="block font-semibold">{propose.libelle}</span>
                  <span className="block text-sm text-gris">{propose.description}</span>
                </span>
              </label>
            ))}
          </div>
          <MessageErreur id="lieu-erreur" erreur={erreurs.lieu} />
        </fieldset>

        {adresse ? (
          <Champ
            key={lieu}
            id="adresse"
            name="adresse"
            libelle={adresse.libelle}
            aide={`${adresse.aide} ${coach.nomAffiche} ne la voit qu'une fois la séance payée.`}
            autoComplete={lieu === 'domicile' ? 'street-address' : 'off'}
            maxLength={props.longueurAdresse}
            aria-required="true"
            defaultValue={valeur(etat, 'adresse')}
            erreur={erreurs.adresse}
          />
        ) : null}

        <ZoneTexte
          id="message"
          name="message"
          libelle={`Message pour ${coach.nomAffiche}`}
          facultatif
          aide={`${props.aideMessage} ${props.longueurMessage} caractères au maximum.`}
          maxLength={props.longueurMessage}
          rows={3}
          defaultValue={valeur(etat, 'message')}
          erreur={erreurs.message}
        />
      </div>

      <section
        aria-labelledby="titre-recapitulatif"
        className="rounded-carte border border-trait bg-blanc p-6 lg:sticky lg:top-[calc(var(--entete)+1rem)]"
      >
        <h2 id="titre-recapitulatif" className="titre text-3xl">
          Récapitulatif
        </h2>
        <span aria-hidden="true" className="fond-degrade mt-4 block h-1 w-12 rounded-full" />
        <dl className="mt-5 space-y-3">
          <div>
            <dt className="text-sm font-semibold text-gris">Avec</dt>
            <dd>{coach.nomAffiche}</dd>
          </div>
          {coach.sportif ? (
            <div>
              <dt className="text-sm font-semibold text-gris">Sport</dt>
              <dd>{sportChoisi?.nom ?? <span className="text-gris">À choisir</span>}</dd>
            </div>
          ) : null}
          <div>
            <dt className="text-sm font-semibold text-gris">Date</dt>
            <dd className="first-letter:uppercase">{choisi ? choisi.jour.libelle : <span className="text-gris">À choisir</span>}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-gris">Heure</dt>
            <dd className="chiffres">
              {choisi ? (
                `De ${choisi.creneau.heure} à ${choisi.creneau.heureFin} (${duree}), heure de Paris`
              ) : (
                <span className="text-gris">À choisir</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-gris">Lieu</dt>
            <dd>{lieuChoisi?.libelle ?? <span className="text-gris">À choisir</span>}</dd>
          </div>
          <div className="border-t border-trait pt-3">
            <dt className="text-sm font-semibold text-gris">Prix</dt>
            <dd className="titre chiffres text-4xl">{prix}</dd>
          </div>
        </dl>
        <p className="mt-2 font-semibold">Tu paies le prix affiché, sans frais ajoutés.</p>

        <h3 className="mt-5 font-semibold">Annulation</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-gris">
          {annulation.map((phrase) => (
            <li key={phrase}>{phrase}</li>
          ))}
        </ul>

        {/* Emplacement de la mention sur le droit de rétractation : texte à fournir par l'avocat avant l'ouverture. */}

        <Bouton type="submit" enCours={enCours} pleineLargeur className="mt-6">
          {enCours ? 'Réservation en cours' : 'Réserver et payer'}
        </Bouton>
        <p className="mt-3 text-sm text-gris">
          Le créneau est gardé {props.minutesDeGarde} minutes, le temps de payer. Tu n&apos;es débité qu&apos;à
          l&apos;étape suivante.
        </p>
      </section>
    </form>
  )
}
