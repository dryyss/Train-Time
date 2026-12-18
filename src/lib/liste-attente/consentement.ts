/**
 * Texte d'accord de la liste d'attente et types du formulaire.
 * Ce fichier n'importe rien du serveur : un composant client peut l'importer sans risque.
 * Source : docs/juridique/texte-consentement-liste-attente.md. Changer un mot crée une nouvelle version.
 */

export const VERSION_CONSENTEMENT = '2026-12-v1'

export const TEXTE_CONSENTEMENT =
  "J'accepte que Train Time utilise les informations de ce formulaire pour me prévenir par e-mail de l'ouverture du service. Je peux me désinscrire à tout moment."

export type RoleListeAttente = 'eleve' | 'coach'

export type ChampInscription = 'role' | 'prenom' | 'email' | 'ville' | 'sport' | 'consentement'

/**
 * Données brutes attendues du formulaire :
 * role, prenom, email, ville (facultatif), sport (facultatif), coachGaming (facultatif, coachs seulement),
 * consentement (obligatoire), siteWeb (piège à robots : doit rester vide),
 * afficheA (horodatage en millisecondes de l'affichage du formulaire).
 */
export type ResultatInscription =
  | { ok: true }
  | { ok: false; message: string; erreurs?: Partial<Record<ChampInscription, string>> }

export type ContexteInscription = {
  /** Adresse IP du visiteur, jamais stockée en clair. */
  ip: string | null
}
