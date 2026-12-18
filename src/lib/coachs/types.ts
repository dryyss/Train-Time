import type { Coach, Justificatif } from '@/payload-types'

import type { MetierCoach } from './regles'

export type ChampProfilCoach =
  | 'metier'
  | 'numeroRpps'
  | 'nomAffiche'
  | 'accroche'
  | 'presentation'
  | 'photo'
  | 'sports'
  | 'publics'
  | 'langues'
  | 'tarifSeance'
  | 'dureeSeance'
  | 'lieux'
  | 'rayonKm'
  | 'precisionsSalle'
  | 'adresseCabinet'
  | 'codeCommune'
  | 'disponibilites'
  | 'politiqueAnnulation'

export type ErreursProfilCoach = Partial<Record<ChampProfilCoach, string>>

export type Disponibilite = { jour: number; debut: string; fin: string }

/**
 * Données du formulaire de profil. Un champ absent (`undefined`) n'est pas modifié :
 * un formulaire en plusieurs étapes peut n'envoyer que l'étape en cours.
 * `nomAffiche` est obligatoire à la création. Le statut ne se modifie jamais par ici.
 */
export type DonneesProfilCoach = {
  /** Métier du professionnel. `coach_sportif` par défaut. Ne se modifie plus une fois le dossier envoyé. */
  metier?: MetierCoach
  /** 11 chiffres. Exigé pour `dieteticien` et `psychologue`. Jamais publié. */
  numeroRpps?: string | null
  nomAffiche?: string
  accroche?: string | null
  presentation?: string | null
  /** Identifiant d'une image de la collection `media`. */
  photo?: string | null
  /** Identifiants de la collection `sports`. */
  sports?: string[]
  publics?: NonNullable<Coach['publics']>
  langues?: NonNullable<Coach['langues']>
  /** En centimes : 4500 pour 45 €. */
  tarifSeance?: number | null
  /** En minutes. */
  dureeSeance?: number | null
  lieux?: NonNullable<Coach['lieux']>
  rayonKm?: number | null
  /** Réservé au métier `coach_sportif`, obligatoire avec le lieu `salle_client`. */
  precisionsSalle?: string | null
  /** Obligatoire avec le lieu `cabinet`. Jamais publiée : transmise à l'élève après le paiement. */
  adresseCabinet?: string | null
  /** Code INSEE d'une commune de `src/lib/communes.ts`. Remplit la ville, le code postal et les coordonnées. */
  codeCommune?: string | null
  disponibilites?: Disponibilite[]
  politiqueAnnulation?: NonNullable<Coach['politiqueAnnulation']>
}

export type ResultatProfilCoach =
  | { ok: true; coach: Coach }
  | { ok: false; message: string; erreurs?: ErreursProfilCoach }

/** Ce que le coach voit de ses pièces : jamais le fichier ni son nom. */
export type JustificatifCoach = {
  id: string
  type: Justificatif['type']
  statut: Justificatif['statut']
  commentaire: string | null
  ajouteLe: string
  tailleOctets: number | null
}

export type ResultatJustificatif =
  | { ok: true; justificatif: JustificatifCoach }
  | { ok: false; message: string; erreurs?: Partial<Record<'type' | 'fichier', string>> }

export type ElementManquant = {
  cle:
    | 'accroche'
    | 'presentation'
    | 'sports'
    | 'lieux'
    | 'rayonKm'
    | 'precisionsSalle'
    | 'adresseCabinet'
    | 'ville'
    | 'disponibilites'
    | 'tarifSeance'
    | 'numeroRpps'
    | 'diplome'
    | 'carte_professionnelle'
  libelle: string
}

export type ResultatSoumission =
  | { ok: true; coach: Coach }
  | { ok: false; message: string; manquants?: ElementManquant[] }
