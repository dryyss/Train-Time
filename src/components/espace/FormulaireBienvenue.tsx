'use client'

import { useActionState } from 'react'

import { confirmerMonCompte } from '@/app/(frontend)/connexion/bienvenue/actions'
import { Bouton, CaseACocher, Champ, ChoixRadio } from '@/components/ui'

import { estCoche, valeur, type EtatFormulaire } from './etat'
import { MessageFormulaire, useFocusErreur } from './MessageFormulaire'

const ORDRE = [
  ['prenom', 'prenom'],
  ['nom', 'nom'],
  ['majeur', 'majeur'],
  ['conditions', 'conditions'],
  ['profil', 'profil-eleve'],
] as const

export function FormulaireBienvenue({
  email,
  retour,
  initial,
}: {
  email: string
  /** Page à rouvrir après la confirmation. Revérifiée côté serveur. */
  retour: string
  initial: EtatFormulaire
}) {
  const [etat, envoyer, enCours] = useActionState(confirmerMonCompte, initial)
  const message = useFocusErreur(etat, ORDRE)
  const { erreurs } = etat

  return (
    <form action={envoyer} noValidate className="space-y-5">
      <MessageFormulaire etat={etat} reference={message} />
      <input type="hidden" name="retour" value={retour} />

      <p className="text-sm text-gris">
        Tu es connecté avec l&apos;adresse <span className="font-semibold break-all text-encre">{email}</span>.
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        <Champ
          id="prenom"
          name="prenom"
          libelle="Ton prénom"
          autoComplete="given-name"
          maxLength={60}
          aria-required="true"
          defaultValue={valeur(etat, 'prenom')}
          erreur={erreurs.prenom}
        />
        <Champ
          id="nom"
          name="nom"
          libelle="Ton nom"
          autoComplete="family-name"
          maxLength={80}
          aria-required="true"
          defaultValue={valeur(etat, 'nom')}
          erreur={erreurs.nom}
        />
      </div>

      <div>
        <CaseACocher
          id="majeur"
          name="majeur"
          libelle="J'ai 18 ans ou plus"
          aria-required="true"
          defaultChecked={estCoche(etat, 'majeur', 'on')}
          erreur={erreurs.majeur}
        />
        <CaseACocher
          id="conditions"
          name="conditions"
          libelle="J'accepte les conditions d'utilisation"
          aria-required="true"
          defaultChecked={estCoche(etat, 'conditions', 'on')}
          erreur={erreurs.conditions}
        />
        <p className="mt-1 text-sm text-gris">
          Les comptes sont réservés aux personnes majeures. Les conditions d&apos;utilisation sont un brouillon
          en cours de validation par un avocat : leur version définitive te sera présentée avant l&apos;ouverture
          du service, et ton accord te sera redemandé.
        </p>
      </div>

      <ChoixRadio
        nom="profil"
        legende="Que viens-tu faire sur Train Time ?"
        requis
        valeurParDefaut={valeur(etat, 'profil')}
        erreur={erreurs.profil}
        options={[
          { valeur: 'eleve', libelle: 'Je cherche un coach', description: 'Ou un spécialiste, pour réserver une séance.' },
          {
            valeur: 'coach',
            libelle: 'Je suis coach ou spécialiste',
            description: 'Coach sportif, diététicien ou diététicienne, psychologue, préparateur mental.',
          },
        ]}
      />

      <Bouton type="submit" enCours={enCours} pleineLargeur>
        {enCours ? 'Enregistrement en cours' : 'Ouvrir mon espace'}
      </Bouton>
    </form>
  )
}
