'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { valeursDuFormulaire, type EtatFormulaire } from '@/components/espace/etat'
import {
  CHEMIN_DOSSIER,
  CHEMIN_JUSTIFICATIFS,
  TAILLE_MAX_TELEVERSEMENT,
  TYPES_FICHIER_ACCEPTES,
  cheminEtape,
  estEtapeProfil,
  etapeSuivante,
  type EtapeProfil,
} from '@/components/espace/profil/etapes'
import {
  ajouterJustificatif,
  enregistrerProfilCoach,
  lireMonProfilCoach,
  soumettrePourVerification,
  type Disponibilite,
  type DonneesProfilCoach,
  type ElementManquant,
  type MetierCoach,
} from '@/lib/coachs'
import { piecesExigees, type TypePiece } from '@/lib/coachs/regles'
import { erreursParChamp, schemaProfilCoach } from '@/lib/coachs/validation'
import { rechercherCommunes, trouverCommune } from '@/lib/communes'
import { exigerCompteConfirme } from '@/lib/comptes'
import { normaliser } from '@/lib/texte'
import type { Coach } from '@/payload-types'

const MESSAGE_A_REVOIR = 'Quelques champs sont à revoir. Corrige-les, puis enregistre à nouveau.'
const MESSAGE_INDISPONIBLE = "L'enregistrement n'a pas abouti pour le moment. Réessaie dans quelques minutes."

type Lecteur = { texte: (nom: string) => string; liste: (nom: string) => string[] }

function lecteur(formulaire: FormData): Lecteur {
  return {
    texte: (nom) => {
      const valeur = formulaire.get(nom)
      return typeof valeur === 'string' ? valeur : ''
    },
    liste: (nom) => formulaire.getAll(nom).filter((valeur): valeur is string => typeof valeur === 'string'),
  }
}

/** « 45 », « 45,5 » ou « 45.50 € » deviennent des centimes. Vide : `null`. Illisible : `NaN` (refusé par la validation). */
function centimes(saisie: string): number | null {
  const brut = saisie.replace(/[\s€]/g, '').replace(',', '.')
  if (!brut) return null
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(brut)) return Number.NaN
  return Math.round(Number.parseFloat(brut) * 100)
}

function entier(saisie: string): number | null {
  const brut = saisie.trim()
  if (!brut) return null
  return /^\d{1,4}$/.test(brut) ? Number.parseInt(brut, 10) : Number.NaN
}

/** La commune choisie dans la liste, sinon celle que le texte désigne sans ambiguïté. `undefined` : à choisir. */
function codeCommuneSaisi(code: string, texte: string): string | null | undefined {
  if (code && trouverCommune(code)) return code
  const recherche = texte.trim()
  if (!recherche) return null
  const resultats = rechercherCommunes(recherche, 2)
  const exact = resultats.find((commune) => normaliser(commune.nom) === normaliser(recherche))
  if (exact) return exact.code
  return resultats.length === 1 ? resultats[0]?.code : undefined
}

function creneaux(valeurs: string[]): Disponibilite[] {
  return valeurs.map((valeur) => {
    const [jour = '', debut = '', fin = ''] = valeur.split('|')
    return { jour: Number.parseInt(jour, 10), debut, fin }
  })
}

type Saisie = { donnees: DonneesProfilCoach; erreurs: Record<string, string> }

function saisieDeLEtape(etape: EtapeProfil, formulaire: FormData, existant: Coach | null): Saisie {
  const { texte, liste } = lecteur(formulaire)
  const erreurs: Record<string, string> = {}

  if (etape === 'identite') {
    const donnees: DonneesProfilCoach = {
      nomAffiche: texte('nomAffiche'),
      accroche: texte('accroche'),
      presentation: texte('presentation'),
    }
    // Sans profil, le métier se choisit : aucune valeur par défaut silencieuse.
    if (formulaire.has('metier') || !existant) donnees.metier = texte('metier') as MetierCoach
    if (formulaire.has('numeroRpps')) donnees.numeroRpps = texte('numeroRpps')
    return { donnees, erreurs }
  }

  if (etape === 'seances') {
    const duree = entier(texte('dureeSeance'))
    return {
      donnees: {
        sports: liste('sports'),
        publics: liste('publics') as NonNullable<Coach['publics']>,
        langues: liste('langues') as NonNullable<Coach['langues']>,
        tarifSeance: centimes(texte('tarifSeance')),
        dureeSeance: duree,
        politiqueAnnulation: texte('politiqueAnnulation') as NonNullable<Coach['politiqueAnnulation']>,
      },
      erreurs,
    }
  }

  if (etape === 'lieux') {
    const lieux = liste('lieux') as NonNullable<Coach['lieux']>
    const rayonKm = lieux.includes('domicile') ? entier(texte('rayonKm')) : null
    if (lieux.includes('domicile') && rayonKm === null) {
      erreurs.rayonKm = 'Indique ton rayon de déplacement pour les séances à domicile.'
    }
    const codeCommune = codeCommuneSaisi(texte('codeCommune'), texte('communeTexte'))
    if (codeCommune === undefined) erreurs.codeCommune = 'Choisis ta ville dans la liste proposée.'
    return {
      donnees: {
        codeCommune: codeCommune ?? null,
        lieux,
        rayonKm,
        // Un texte n'est gardé que si son lieu est coché.
        precisionsSalle: lieux.includes('salle_client') ? texte('precisionsSalle') : null,
        adresseCabinet: lieux.includes('cabinet') ? texte('adresseCabinet') : null,
      },
      erreurs,
    }
  }

  return { donnees: { disponibilites: creneaux(liste('disponibilite')) }, erreurs }
}

/**
 * Enregistre une étape du profil professionnel de la personne connectée, puis passe à l'étape suivante.
 * En cas d'erreur, renvoie les messages par champ et les valeurs saisies.
 */
export async function enregistrerEtapeProfil(
  etape: string,
  _precedent: EtatFormulaire,
  formulaire: FormData,
): Promise<EtatFormulaire> {
  if (!estEtapeProfil(etape)) redirect(CHEMIN_DOSSIER)
  const utilisateur = await exigerCompteConfirme(cheminEtape(etape))
  const valeurs = valeursDuFormulaire(formulaire)

  let suite: string
  try {
    const existant = await lireMonProfilCoach(utilisateur)
    const { donnees, erreurs: locales } = saisieDeLEtape(etape, formulaire, existant)

    const validation = schemaProfilCoach.safeParse(donnees)
    const erreurs = { ...(validation.success ? {} : erreursParChamp(validation.error)), ...locales }
    if (Object.keys(erreurs).length > 0) return { statut: 'erreur', message: MESSAGE_A_REVOIR, erreurs, valeurs }

    const resultat = await enregistrerProfilCoach(utilisateur, donnees)
    if (!resultat.ok) {
      return { statut: 'erreur', message: resultat.message, erreurs: resultat.erreurs ?? {}, valeurs }
    }
    const suivante = etapeSuivante(etape)
    suite = `${suivante ? cheminEtape(suivante) : CHEMIN_DOSSIER}?enregistre=1`
  } catch {
    return { statut: 'erreur', message: MESSAGE_INDISPONIBLE, erreurs: {}, valeurs }
  }

  revalidatePath('/espace', 'layout')
  redirect(suite)
}

export type SuggestionCommune = { code: string; nom: string; cp: string }

/** Suggestions du champ « ville » : nom ou code postal, dans le référentiel des communes. */
export async function chercherCommunes(recherche: string): Promise<SuggestionCommune[]> {
  if (typeof recherche !== 'string') return []
  const texte = recherche.trim().slice(0, 60)
  if (texte.length < 2) return []
  return rechercherCommunes(texte, 8).map(({ code, nom, cp }) => ({ code, nom, cp }))
}

const estTypeAccepte = (type: string): boolean => (TYPES_FICHIER_ACCEPTES as readonly string[]).includes(type)

/** Dépose une pièce justificative dans l'espace privé. Le fichier n'a jamais d'adresse publique. */
export async function deposerJustificatif(_precedent: EtatFormulaire, formulaire: FormData): Promise<EtatFormulaire> {
  const utilisateur = await exigerCompteConfirme(CHEMIN_JUSTIFICATIFS)
  const valeurs = valeursDuFormulaire(formulaire)
  const type = lecteur(formulaire).texte('type')
  const fichier = formulaire.get('fichier')

  try {
    const coach = await lireMonProfilCoach(utilisateur)
    if (!coach) {
      return { statut: 'erreur', message: "Enregistre d'abord ton profil, puis reviens ici.", erreurs: {}, valeurs }
    }

    const erreurs: Record<string, string> = {}
    const types: TypePiece[] = [...piecesExigees(coach.metier), 'assurance']
    if (!types.includes(type as TypePiece)) erreurs.type = 'Choisis le type de pièce dans la liste.'

    if (!(fichier instanceof File) || fichier.size === 0) {
      erreurs.fichier = 'Choisis le fichier à envoyer.'
    } else if (!estTypeAccepte(fichier.type)) {
      erreurs.fichier = 'Envoie un PDF ou une image JPEG, PNG ou WebP.'
    } else if (fichier.size > TAILLE_MAX_TELEVERSEMENT) {
      erreurs.fichier = 'Ce fichier dépasse 4 Mo. Envoie une version plus légère.'
    }
    if (Object.keys(erreurs).length > 0 || !(fichier instanceof File)) {
      return { statut: 'erreur', message: MESSAGE_A_REVOIR, erreurs, valeurs }
    }

    const resultat = await ajouterJustificatif(utilisateur, { type: type as TypePiece, fichier })
    if (!resultat.ok) {
      return { statut: 'erreur', message: resultat.message, erreurs: resultat.erreurs ?? {}, valeurs }
    }
  } catch {
    return { statut: 'erreur', message: MESSAGE_INDISPONIBLE, erreurs: {}, valeurs }
  }

  revalidatePath('/espace', 'layout')
  return {
    statut: 'succes',
    message: 'Ta pièce est bien reçue. Elle sera contrôlée par notre équipe.',
    erreurs: {},
    valeurs: {},
  }
}

export type EtatEnvoiDossier = {
  statut: 'initial' | 'erreur'
  message?: string
  manquants?: ElementManquant[]
}

/** Envoie le dossier en vérification. Refusé tant qu'il manque un élément : la liste est renvoyée. */
export async function envoyerMonDossier(_precedent: EtatEnvoiDossier): Promise<EtatEnvoiDossier> {
  const utilisateur = await exigerCompteConfirme(CHEMIN_DOSSIER)

  try {
    const resultat = await soumettrePourVerification(utilisateur)
    if (!resultat.ok) return { statut: 'erreur', message: resultat.message, manquants: resultat.manquants }
  } catch {
    return { statut: 'erreur', message: MESSAGE_INDISPONIBLE }
  }

  revalidatePath('/espace', 'layout')
  redirect(`${CHEMIN_DOSSIER}?envoye=1`)
}
