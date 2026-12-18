import { z } from 'zod'

import type { ChampInscription, RoleListeAttente } from './consentement'

export type ChampsBruts = Record<string, unknown>

export type InscriptionValide = {
  role: RoleListeAttente
  prenom: string
  email: string
  ville?: string
  sport?: string
  coachGaming: boolean
}

export type ResultatValidation =
  | { ok: true; donnees: InscriptionValide }
  | { ok: false; message: string; erreurs: Partial<Record<ChampInscription, string>> }

/** Délai minimal entre l'affichage du formulaire et son envoi : en dessous, c'est un robot. */
export const DELAI_MINIMAL_MS = 2_000

const MESSAGE_GENERAL = 'Quelques champs sont à revoir. Corrige-les, puis renvoie le formulaire.'

/** Accepte un `FormData` (formulaire) ou un objet simple (appel depuis du code). */
export function lireChamps(donnees: unknown): ChampsBruts {
  if (donnees instanceof FormData) {
    const champs: ChampsBruts = {}
    for (const [nom, valeur] of donnees.entries()) {
      if (typeof valeur === 'string') champs[nom] = valeur
    }
    return champs
  }
  if (donnees && typeof donnees === 'object' && !Array.isArray(donnees)) {
    return { ...(donnees as ChampsBruts) }
  }
  return {}
}

/**
 * Piège à robots. Vrai si le champ caché `siteWeb` est rempli, ou si le formulaire
 * est envoyé moins de 2 secondes après son affichage (`afficheA`, en millisecondes).
 * Un horodatage absent, illisible ou dans le futur ne dit rien : on laisse passer,
 * pour ne jamais perdre l'inscription d'une vraie personne dont l'horloge est décalée.
 */
export function estUnRobot(champs: ChampsBruts, maintenantMs: number): boolean {
  const siteWeb = champs.siteWeb
  if (typeof siteWeb === 'string' && siteWeb.trim() !== '') return true

  const brut = champs.afficheA
  const afficheA = typeof brut === 'number' ? brut : typeof brut === 'string' ? Number(brut) : NaN
  if (brut === '' || !Number.isFinite(afficheA)) return false

  const ecoule = maintenantMs - afficheA
  return ecoule >= 0 && ecoule < DELAI_MINIMAL_MS
}

const videEnAbsent = (valeur: unknown): unknown =>
  typeof valeur === 'string' && valeur.trim() === '' ? undefined : (valeur ?? undefined)

const texteFacultatif = (message: string) =>
  z.preprocess(videEnAbsent, z.string({ error: message }).trim().max(100, message).optional())

const caseCochee = z.preprocess(
  (valeur) => valeur === true || valeur === 'on' || valeur === 'true',
  z.boolean(),
)

const schema = z.object({
  role: z.enum(['eleve', 'coach'], { error: 'Dis-nous si tu es élève ou coach.' }),
  prenom: z
    .string({ error: 'Indique ton prénom.' })
    .trim()
    .min(1, 'Indique ton prénom.')
    .max(60, 'Ton prénom peut faire 60 caractères au maximum. Raccourcis-le un peu.'),
  email: z
    .string({ error: 'Indique ton adresse e-mail.' })
    .trim()
    .toLowerCase()
    .min(1, 'Indique ton adresse e-mail.')
    .max(255, 'Cette adresse e-mail est trop longue. Utilise une adresse de 255 caractères au maximum.')
    .pipe(
      z.email(
        "Cette adresse e-mail ne semble pas complète. Vérifie qu'elle ressemble à prenom@exemple.fr.",
      ),
    ),
  ville: texteFacultatif('Le nom de la ville peut faire 100 caractères au maximum. Raccourcis-le un peu.'),
  sport: texteFacultatif('Le nom du sport peut faire 100 caractères au maximum. Raccourcis-le un peu.'),
  coachGaming: caseCochee,
  consentement: caseCochee.refine((valeur) => valeur === true, {
    error: 'Coche la case pour confirmer ton accord. Sans lui, on ne peut pas te prévenir.',
  }),
})

const CHAMPS: readonly ChampInscription[] = ['role', 'prenom', 'email', 'ville', 'sport', 'consentement']

export function validerInscription(champs: ChampsBruts): ResultatValidation {
  const resultat = schema.safeParse(champs)
  if (!resultat.success) {
    const erreurs: Partial<Record<ChampInscription, string>> = {}
    for (const probleme of resultat.error.issues) {
      const champ = CHAMPS.find((nom) => nom === probleme.path[0])
      if (champ && !erreurs[champ]) erreurs[champ] = probleme.message
    }
    return { ok: false, message: MESSAGE_GENERAL, erreurs }
  }

  const { role, prenom, email, ville, sport, coachGaming } = resultat.data
  return {
    ok: true,
    donnees: {
      role,
      prenom,
      email,
      ...(ville ? { ville } : {}),
      ...(sport ? { sport } : {}),
      // La case « coach gaming » n'a de sens que pour un coach.
      coachGaming: role === 'coach' && coachGaming,
    },
  }
}
