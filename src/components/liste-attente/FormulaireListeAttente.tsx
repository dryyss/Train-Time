'use client'

import Link from 'next/link'
import { useActionState, useEffect, useRef, useState } from 'react'

import { rejoindreListeAttente } from '@/app/(frontend)/actions'
import { ETAT_INITIAL } from '@/app/(frontend)/liste-attente-etat'
import { Bouton, CaseACocher, Champ, ChoixRadio } from '@/components/ui'
import { TEXTE_CONSENTEMENT, type ChampInscription } from '@/lib/liste-attente/consentement'

/** Ordre des champs à l'écran, pour remettre le focus sur le premier en erreur. */
const IDENTIFIANTS: ReadonlyArray<[ChampInscription, string]> = [
  ['role', 'role-eleve'],
  ['prenom', 'prenom'],
  ['email', 'email'],
  ['ville', 'ville'],
  ['sport', 'sport'],
  ['consentement', 'consentement'],
]

export function FormulaireListeAttente() {
  const [etat, envoyer, enCours] = useActionState(rejoindreListeAttente, ETAT_INITIAL)
  const [afficheA, setAfficheA] = useState('')
  const succes = useRef<HTMLDivElement>(null)
  const messageGeneral = useRef<HTMLParagraphElement>(null)

  // Horodatage de l'affichage : le serveur écarte les envois trop rapides pour être humains.
  useEffect(() => {
    setAfficheA(String(Date.now()))
  }, [])

  useEffect(() => {
    if (etat.statut === 'succes') {
      succes.current?.focus()
      return
    }
    if (etat.statut !== 'erreur') return
    const premier = IDENTIFIANTS.find(([champ]) => etat.erreurs[champ])
    if (premier) document.getElementById(premier[1])?.focus()
    else messageGeneral.current?.focus()
  }, [etat])

  if (etat.statut === 'succes') {
    return (
      <div ref={succes} tabIndex={-1} role="status" className="outline-none">
        <h3 className="titre text-2xl">C&apos;est noté</h3>
        <span aria-hidden="true" className="fond-degrade mt-4 block h-1.5 w-20 rounded-full" />
        <p className="mt-4 text-lg">
          On te prévient par e-mail dès que Train Time ouvre près de chez toi.
        </p>
        <p className="mt-2 text-gris">Tu n&apos;as rien d&apos;autre à faire pour l&apos;instant.</p>
      </div>
    )
  }

  const { erreurs, valeurs } = etat
  const aDesErreursDeChamp = Object.keys(erreurs).length > 0

  return (
    <form action={envoyer} noValidate className="group space-y-5">
      {etat.statut === 'erreur' && etat.message ? (
        <p
          ref={messageGeneral}
          tabIndex={-1}
          role={aDesErreursDeChamp ? undefined : 'alert'}
          className="rounded-xl border-2 border-erreur px-4 py-3 font-semibold text-erreur"
        >
          {etat.message}
        </p>
      ) : null}

      <ChoixRadio
        nom="role"
        legende="Tu es"
        requis
        valeurParDefaut={valeurs.role}
        erreur={erreurs.role}
        options={[
          { valeur: 'eleve', libelle: 'Je cherche un coach' },
          { valeur: 'coach', libelle: 'Je suis coach' },
        ]}
      />

      <Champ
        id="prenom"
        name="prenom"
        libelle="Ton prénom"
        autoComplete="given-name"
        maxLength={60}
        aria-required="true"
        defaultValue={valeurs.prenom}
        erreur={erreurs.prenom}
      />

      <Champ
        id="email"
        name="email"
        type="email"
        libelle="Ton adresse e-mail"
        aide="Elle sert uniquement à te prévenir de l'ouverture."
        autoComplete="email"
        inputMode="email"
        maxLength={255}
        aria-required="true"
        defaultValue={valeurs.email}
        erreur={erreurs.email}
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Champ
          id="ville"
          name="ville"
          libelle="Ta ville"
          facultatif
          autoComplete="address-level2"
          maxLength={100}
          defaultValue={valeurs.ville}
          erreur={erreurs.ville}
        />
        <Champ
          id="sport"
          name="sport"
          libelle="Ton sport"
          facultatif
          autoComplete="off"
          maxLength={100}
          defaultValue={valeurs.sport}
          erreur={erreurs.sport}
        />
      </div>

      {/* Affichée seulement quand « Je suis coach » est coché (sélecteur CSS :has, sans JavaScript). */}
      <CaseACocher
        id="coachGaming"
        name="coachGaming"
        libelle="Je coache aussi des jeux vidéo (pour Train Time eSport, plus tard)"
        defaultChecked={valeurs.coachGaming}
        className="hidden group-has-[#role-coach:checked]:block"
      />

      <CaseACocher
        id="consentement"
        name="consentement"
        libelle={TEXTE_CONSENTEMENT}
        aria-required="true"
        defaultChecked={valeurs.consentement}
        erreur={erreurs.consentement}
      />

      {/* Piège à robots : invisible à l'écran, au clavier et aux lecteurs d'écran. Doit rester vide. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor="siteWeb">Ne remplis pas ce champ</label>
        <input id="siteWeb" name="siteWeb" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      <input type="hidden" name="afficheA" value={afficheA} />

      <Bouton type="submit" enCours={enCours} pleineLargeur>
        {enCours ? 'Inscription en cours' : "Rejoindre la liste d'attente"}
      </Bouton>

      <div className="space-y-2 text-sm text-gris">
        <p>
          Tes informations servent uniquement à te prévenir de l&apos;ouverture de Train Time dans ta ville et pour
          ton sport. Elles ne sont ni vendues ni utilisées pour de la publicité. Tu peux te désinscrire à tout
          moment, par le lien présent dans chaque e-mail ou en écrivant à{' '}
          <span className="font-semibold text-encre">[À COMPLÉTER : adresse de contact]</span>. Responsable :{' '}
          <span className="font-semibold text-encre">[À COMPLÉTER : nom du responsable de traitement]</span>.
        </p>
        <p>Inscription réservée aux personnes de 18 ans ou plus.</p>
        <p>
          Pour tout savoir sur tes données et tes droits :{' '}
          <Link href="/confidentialite" className="font-semibold text-encre underline underline-offset-4">
            politique de confidentialité
          </Link>
          .
        </p>
      </div>
    </form>
  )
}
