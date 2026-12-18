'use client'

import Link from 'next/link'
import { useActionState, useMemo, type ReactNode } from 'react'

import { enregistrerEtapeProfil } from '@/app/(frontend)/espace/coach/actions'
import { Bouton, CaseACocher, Champ, ChampSelection, ChoixRadio } from '@/components/ui'

import { ChampCommune } from '../ChampCommune'
import { ChampDisponibilites, type Creneau } from '../ChampDisponibilites'
import { estCoche, valeur, type EtatFormulaire } from '../etat'
import { GroupeCases, type OptionCase } from '../GroupeCases'
import { MessageFormulaire, useFocusErreur } from '../MessageFormulaire'
import { ZoneTexte } from '../ZoneTexte'
import { CHEMIN_DOSSIER, POLITIQUES, type EtapeProfil } from './etapes'

function useEtape(etape: EtapeProfil, initial: EtatFormulaire) {
  const action = useMemo(() => enregistrerEtapeProfil.bind(null, etape), [etape])
  return useActionState(action, initial)
}

function PiedEtape({ enCours, derniere = false }: { enCours: boolean; derniere?: boolean }) {
  return (
    <div className="flex flex-col gap-3 border-t border-trait pt-6 sm:flex-row sm:items-center">
      <Bouton type="submit" enCours={enCours}>
        {enCours ? 'Enregistrement en cours' : derniere ? 'Enregistrer mon profil' : 'Enregistrer et continuer'}
      </Bouton>
      <Link
        href={CHEMIN_DOSSIER}
        className="flex min-h-11 items-center justify-center px-2 font-semibold underline underline-offset-4"
      >
        Revenir à mon dossier sans enregistrer
      </Link>
    </div>
  )
}

function Cadre({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-gris bg-blanc px-4 py-2 has-[input:checked]:border-noir">{children}</div>
}

/* ----------------------------------------------------------------------------------------------- */

type PropsIdentite = {
  initial: EtatFormulaire
  metiers: ReadonlyArray<{ valeur: string; libelle: string }>
  /** Faux une fois le dossier envoyé : le métier et le numéro RPPS ne se modifient plus. */
  metierModifiable: boolean
  /** Métier enregistré, affiché quand il n'est plus modifiable. */
  libelleMetier: string | null
  /** Vrai si le métier enregistré exige un numéro RPPS. */
  rppsExige: boolean
}

const ORDRE_IDENTITE = [
  ['metier', 'metier-coach_sportif'],
  ['numeroRpps', 'numeroRpps'],
  ['nomAffiche', 'nomAffiche'],
  ['accroche', 'accroche'],
  ['presentation', 'presentation'],
] as const

export function FormulaireIdentite({ initial, metiers, metierModifiable, libelleMetier, rppsExige }: PropsIdentite) {
  const [etat, envoyer, enCours] = useEtape('identite', initial)
  const message = useFocusErreur(etat, ORDRE_IDENTITE)
  const { erreurs } = etat

  return (
    <form action={envoyer} noValidate className="group space-y-6">
      <MessageFormulaire etat={etat} reference={message} />

      {metierModifiable ? (
        <>
          <ChoixRadio
            nom="metier"
            legende="Ton métier"
            requis
            valeurParDefaut={valeur(etat, 'metier')}
            erreur={erreurs.metier}
            options={metiers}
          />
          {/* Affiché seulement pour les titres protégés (sélecteur CSS :has, sans JavaScript). */}
          <div className="hidden group-has-[#metier-dieteticien:checked]:block group-has-[#metier-psychologue:checked]:block">
            <Champ
              id="numeroRpps"
              name="numeroRpps"
              libelle="Ton numéro RPPS"
              aide="11 chiffres. Il sert à contrôler ton inscription au répertoire des professionnels de santé. Il ne sera jamais affiché."
              inputMode="numeric"
              autoComplete="off"
              maxLength={14}
              defaultValue={valeur(etat, 'numeroRpps')}
              erreur={erreurs.numeroRpps}
            />
          </div>
        </>
      ) : (
        <div className="rounded-xl border border-trait bg-fond px-4 py-3">
          <p>
            <span className="font-semibold">Ton métier :</span> {libelleMetier}
          </p>
          <p className="mt-1 text-sm text-gris">
            {rppsExige
              ? 'Ton métier et ton numéro RPPS ne se modifient plus une fois le dossier envoyé. Écris-nous pour les corriger.'
              : 'Ton métier ne se modifie plus une fois le dossier envoyé. Écris-nous pour le changer.'}
          </p>
        </div>
      )}

      <Champ
        id="nomAffiche"
        name="nomAffiche"
        libelle="Nom affiché sur ta fiche"
        aide="Par exemple ton prénom et ton nom. L'adresse de ta fiche est créée à partir de ce nom à l'enregistrement, puis ne change plus."
        autoComplete="name"
        maxLength={60}
        aria-required="true"
        defaultValue={valeur(etat, 'nomAffiche')}
        erreur={erreurs.nomAffiche}
      />

      <Champ
        id="accroche"
        name="accroche"
        libelle="Ton accroche"
        aide="Une phrase qui dit ce que tu proposes. 140 caractères au plus."
        maxLength={140}
        defaultValue={valeur(etat, 'accroche')}
        erreur={erreurs.accroche}
      />

      <ZoneTexte
        id="presentation"
        name="presentation"
        libelle="Ta présentation"
        aide="Ton parcours, ta façon de travailler, à qui tu t'adresses. N'écris aucune information de santé, ni sur toi ni sur tes clients. 2 000 caractères au plus."
        rows={7}
        maxLength={2000}
        defaultValue={valeur(etat, 'presentation')}
        erreur={erreurs.presentation}
      />

      <PiedEtape enCours={enCours} />
    </form>
  )
}

/* ----------------------------------------------------------------------------------------------- */

type PropsSeances = {
  initial: EtatFormulaire
  famillesSports: ReadonlyArray<{ titre: string; options: ReadonlyArray<OptionCase> }>
  /** Vrai pour un coach sportif : au moins un sport est attendu avant l'envoi du dossier. */
  sportsAttendus: boolean
  publics: ReadonlyArray<OptionCase>
  langues: ReadonlyArray<OptionCase>
  durees: ReadonlyArray<number>
  tarifMin: number
  tarifMax: number
}

const ORDRE_SEANCES = [
  ['sports', 'sports'],
  ['publics', 'publics'],
  ['langues', 'langues'],
  ['tarifSeance', 'tarifSeance'],
  ['dureeSeance', 'dureeSeance'],
  ['politiqueAnnulation', 'politiqueAnnulation-souple'],
] as const

export function FormulaireSeances({
  initial,
  famillesSports,
  sportsAttendus,
  publics,
  langues,
  durees,
  tarifMin,
  tarifMax,
}: PropsSeances) {
  const [etat, envoyer, enCours] = useEtape('seances', initial)
  const message = useFocusErreur(etat, ORDRE_SEANCES)
  const { erreurs } = etat

  return (
    <form action={envoyer} noValidate className="space-y-8">
      <MessageFormulaire etat={etat} reference={message} />

      <GroupeCases
        id="sports"
        nom="sports"
        legende={sportsAttendus ? 'Tes sports' : 'Les sports que tu connais bien'}
        facultatif={!sportsAttendus}
        aide={
          sportsAttendus
            ? 'Coche les disciplines que tu encadres, 10 au plus. Il en faut au moins une pour envoyer ton dossier.'
            : 'Coche les disciplines dont tu accompagnes les pratiquants, 10 au plus.'
        }
        familles={famillesSports}
        cochees={etat.valeurs.sports ?? []}
        erreur={erreurs.sports}
      />

      <GroupeCases
        id="publics"
        nom="publics"
        legende="Tes publics"
        facultatif
        aide="Les comptes sont réservés aux personnes majeures."
        options={publics}
        cochees={etat.valeurs.publics ?? []}
        erreur={erreurs.publics}
      />

      <GroupeCases
        id="langues"
        nom="langues"
        legende="Les langues de tes séances"
        options={langues}
        cochees={etat.valeurs.langues ?? []}
        erreur={erreurs.langues}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Champ
          id="tarifSeance"
          name="tarifSeance"
          libelle="Tarif de la séance, en euros"
          aide={`C'est toi qui fixes ton prix, entre ${tarifMin} € et ${tarifMax} €. Exemple : 45`}
          inputMode="decimal"
          autoComplete="off"
          maxLength={10}
          className="chiffres"
          defaultValue={valeur(etat, 'tarifSeance')}
          erreur={erreurs.tarifSeance}
        />
        <ChampSelection
          id="dureeSeance"
          name="dureeSeance"
          libelle="Durée de la séance"
          options={durees.map((duree) => ({ valeur: String(duree), libelle: `${duree} minutes` }))}
          defaultValue={valeur(etat, 'dureeSeance')}
          erreur={erreurs.dureeSeance}
        />
      </div>

      <div>
        <ChoixRadio
          nom="politiqueAnnulation"
          legende="Ta politique d'annulation"
          valeurParDefaut={valeur(etat, 'politiqueAnnulation')}
          erreur={erreurs.politiqueAnnulation}
          options={POLITIQUES}
        />
        <p className="mt-2 text-sm text-gris">
          Les délais exacts sont les mêmes pour tous les professionnels. Ils sont affichés au client avant le
          paiement.
        </p>
      </div>

      <PiedEtape enCours={enCours} />
    </form>
  )
}

/* ----------------------------------------------------------------------------------------------- */

type PropsLieux = {
  initial: EtatFormulaire
  /** Coach sportif : la salle du client est proposée en plus (elle lui est réservée). */
  estCoachSportif: boolean
  rayonMax: number
}

const ORDRE_LIEUX = [
  ['codeCommune', 'commune'],
  ['lieux', 'lieu-domicile'],
  ['rayonKm', 'rayonKm'],
  ['precisionsSalle', 'precisionsSalle'],
  ['adresseCabinet', 'adresseCabinet'],
] as const

export function FormulaireLieux({ initial, estCoachSportif, rayonMax }: PropsLieux) {
  const [etat, envoyer, enCours] = useEtape('lieux', initial)
  const message = useFocusErreur(etat, ORDRE_LIEUX)
  const { erreurs } = etat

  return (
    <form action={envoyer} noValidate className="group space-y-8">
      <MessageFormulaire etat={etat} reference={message} />

      <ChampCommune
        id="commune"
        libelle="Ta ville"
        aide="Tape le nom de ta ville ou son code postal, puis choisis-la dans la liste. Train Time ouvre d'abord en Île-de-France."
        codeInitial={valeur(etat, 'codeCommune')}
        texteInitial={valeur(etat, 'communeTexte')}
        erreur={erreurs.codeCommune}
      />

      <fieldset aria-describedby={erreurs.lieux ? 'lieux-erreur lieux-aide' : 'lieux-aide'}>
        <legend className="mb-1 font-semibold text-encre">Les lieux où tu as le droit d&apos;exercer</legend>
        <p id="lieux-aide" className="mb-3 text-sm text-gris">
          Ne coche que les lieux où tu peux vraiment recevoir ou te déplacer. Le client choisit parmi eux au moment
          de réserver.
        </p>
        <div className="space-y-3">
          <Cadre>
            <CaseACocher
              id="lieu-domicile"
              name="lieux"
              value="domicile"
              libelle="Au domicile du client"
              defaultChecked={estCoche(etat, 'lieux', 'domicile')}
            />
            <div className="hidden pb-3 group-has-[#lieu-domicile:checked]:block">
              <Champ
                id="rayonKm"
                name="rayonKm"
                libelle="Ton rayon de déplacement, en kilomètres"
                aide={`Autour de ta ville, entre 1 et ${rayonMax} km.`}
                inputMode="numeric"
                autoComplete="off"
                maxLength={3}
                className="chiffres max-w-xs"
                defaultValue={valeur(etat, 'rayonKm')}
                erreur={erreurs.rayonKm}
              />
            </div>
          </Cadre>

          <Cadre>
            <CaseACocher
              id="lieu-exterieur"
              name="lieux"
              value="exterieur"
              libelle="En extérieur"
              defaultChecked={estCoche(etat, 'lieux', 'exterieur')}
            />
          </Cadre>

          {estCoachSportif ? (
            <Cadre>
              <CaseACocher
                id="lieu-salle"
                name="lieux"
                value="salle_client"
                libelle="Dans la salle de sport du client"
                defaultChecked={estCoche(etat, 'lieux', 'salle_client')}
              />
              <div className="hidden pb-3 group-has-[#lieu-salle:checked]:block">
                <ZoneTexte
                  id="precisionsSalle"
                  name="precisionsSalle"
                  libelle="Dans quelles salles as-tu le droit d'exercer ?"
                  aide="Beaucoup de salles refusent les coachs extérieurs. Ne coche cette case que si tu as leur accord."
                  rows={3}
                  maxLength={500}
                  aria-required="true"
                  defaultValue={valeur(etat, 'precisionsSalle')}
                  erreur={erreurs.precisionsSalle}
                />
              </div>
            </Cadre>
          ) : null}

          <Cadre>
            <CaseACocher
              id="lieu-cabinet"
              name="lieux"
              value="cabinet"
              libelle={estCoachSportif ? 'Dans mon local ou mon studio' : 'À mon cabinet'}
              defaultChecked={estCoche(etat, 'lieux', 'cabinet')}
            />
            <div className="hidden pb-3 group-has-[#lieu-cabinet:checked]:block">
              <ZoneTexte
                id="adresseCabinet"
                name="adresseCabinet"
                libelle={estCoachSportif ? 'Adresse de ton local' : 'Adresse de ton cabinet'}
                aide="Elle n'est pas affichée sur ta fiche. Elle est transmise au client après le paiement de sa séance."
                rows={2}
                maxLength={200}
                autoComplete="street-address"
                aria-required="true"
                defaultValue={valeur(etat, 'adresseCabinet')}
                erreur={erreurs.adresseCabinet}
              />
            </div>
          </Cadre>

          <Cadre>
            <CaseACocher
              id="lieu-visio"
              name="lieux"
              value="visio"
              libelle="En visio"
              defaultChecked={estCoche(etat, 'lieux', 'visio')}
            />
          </Cadre>
        </div>
        {erreurs.lieux ? (
          <p id="lieux-erreur" role="alert" className="mt-1.5 text-sm font-semibold text-erreur">
            {erreurs.lieux}
          </p>
        ) : null}
      </fieldset>

      <PiedEtape enCours={enCours} />
    </form>
  )
}

/* ----------------------------------------------------------------------------------------------- */

const ORDRE_DISPONIBILITES = [['disponibilites', 'creneau-jour']] as const

export function FormulaireDisponibilites({ initial, creneaux }: { initial: EtatFormulaire; creneaux: Creneau[] }) {
  const [etat, envoyer, enCours] = useEtape('disponibilites', initial)
  const message = useFocusErreur(etat, ORDRE_DISPONIBILITES)

  return (
    <form action={envoyer} noValidate className="space-y-8">
      <MessageFormulaire etat={etat} reference={message} />
      <ChampDisponibilites initiales={creneaux} erreur={etat.erreurs.disponibilites} />
      <PiedEtape enCours={enCours} derniere />
    </form>
  )
}
