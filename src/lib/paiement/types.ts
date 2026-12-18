/**
 * Contrat du prestataire de paiement, en opérations métier.
 *
 * Le reste du code ne connaît que cette interface : ouvrir le compte du coach, créer le paiement
 * d'une réservation, libérer le versement, rembourser, lire un événement. La mécanique du
 * prestataire (comment l'argent circule chez lui) reste dans son implémentation : elle peut changer
 * sans toucher aux appelants (ADR 0003).
 *
 * Tous les montants sont en centimes d'euro, entiers.
 */

export type NomPrestataire = 'stripe' | 'simulation'

/** Où en est le compte de paiement d'un coach. */
export type EtatCompte = {
  /** Le coach peut recevoir le paiement d'une séance. */
  paiementsActifs: boolean
  /** L'argent peut être versé sur son compte bancaire. */
  versementsActifs: boolean
  /** Le prestataire attend encore des informations ou des justificatifs du coach. */
  informationsManquantes: boolean
}

export type OuvrirCompteCoach = {
  coachId: string
  email: string
}

export type LienInscriptionCompte = {
  compteId: string
  /** Où le coach revient quand il a fini (ou quitté) le formulaire. */
  urlRetour: string
  /** Où le coach est envoyé si le lien a expiré : cette page doit redemander un lien. */
  urlReprise: string
}

export type CreerPaiement = {
  reservationId: string
  /** Prix payé par l'élève. */
  montant: number
  /** Part de la plateforme, comprise dans `montant`. */
  commission: number
  compteCoachId: string
  /** Texte montré à l'élève sur la page de paiement. */
  libelle: string
  emailEleve: string
  urlSucces: string
  urlAnnulation: string
  /**
   * Fin de validité de la page de paiement (facultatif). Sans valeur, c'est le prestataire qui décide.
   * Stripe n'accepte qu'une échéance entre 30 minutes et 24 heures : la valeur est ramenée dans cet intervalle.
   */
  expireLe?: Date
}

export type LibererVersement = {
  reservationId: string
  compteCoachId: string
  /** Part du coach (prix moins commission). */
  montant: number
  /** Référence du paiement de l'élève, renvoyée par `creerPaiement`. */
  referencePaiement: string
}

export type Rembourser = {
  /** Référence renvoyée par `creerPaiement` (ou celle reçue dans `paiement_reussi`). */
  referencePaiement: string
  /** Montant rendu à l'élève. */
  montant: number
  reservationId: string
}

/**
 * Événement reçu du prestataire, traduit en langage métier.
 *
 * `evenementId` est stable : le même événement livré deux fois porte le même identifiant.
 * Enregistre-le pour ne traiter chaque événement qu'une fois.
 *
 * Pour retrouver la réservation, utilise `reservationId`. `reference` est la référence du paiement
 * chez le prestataire : identique à celle de `creerPaiement` pour `paiement_reussi` et
 * `paiement_expire`. Pour `paiement_rembourse`, Stripe ne connaît plus que l'identifiant de
 * l'encaissement (`pi_...`), que `rembourser` accepte aussi.
 */
export type EvenementPaiement =
  | {
      type: 'paiement_reussi'
      evenementId: string
      reservationId: string
      reference: string
      /** Montant encaissé, à comparer au prix de la réservation. `null` si le prestataire ne le donne pas. */
      montant: number | null
    }
  | {
      /** La page de paiement a expiré sans paiement : le créneau peut être libéré. */
      type: 'paiement_expire'
      evenementId: string
      reservationId: string
      reference: string
    }
  | {
      type: 'paiement_rembourse'
      evenementId: string
      reservationId: string
      reference: string
      /** Total déjà rendu à l'élève sur ce paiement (cumul, pas seulement le dernier remboursement). */
      montantRembourse: number
      /** Vrai si tout le paiement a été rendu. */
      integral: boolean
    }
  | {
      type: 'compte_mis_a_jour'
      evenementId: string
      compteId: string
      etat: EtatCompte
    }
  | {
      /** Événement sans effet pour nous : répondre 200 et ne rien faire. */
      type: 'ignore'
      evenementId: string
      raison: string
    }

export type TypeEvenementPaiement = EvenementPaiement['type']

export interface PrestatairePaiement {
  readonly nom: NomPrestataire
  /** Nom de l'en-tête HTTP qui porte la signature des événements (à passer à `lireEvenement`). */
  readonly enteteSignature: string

  /** Crée le compte de paiement du coach. À n'appeler qu'une fois : enregistre `compteId` sur le coach. */
  ouvrirCompteCoach(demande: OuvrirCompteCoach): Promise<{ compteId: string }>

  /** Lien à usage unique vers le formulaire d'inscription du prestataire. À redemander à chaque visite. */
  lienInscriptionCompte(demande: LienInscriptionCompte): Promise<{ url: string }>

  etatCompte(compteId: string): Promise<EtatCompte>

  /** Prépare le paiement d'une réservation et renvoie l'adresse où envoyer l'élève. */
  creerPaiement(demande: CreerPaiement): Promise<{ reference: string; url: string }>

  /**
   * Verse sa part au coach, une fois la séance validée.
   * Lève `ErreurPaiement` de code `fonds_indisponibles` si l'argent n'est pas encore disponible
   * chez le prestataire : réessayer plus tard.
   */
  libererVersement(demande: LibererVersement): Promise<{ reference: string }>

  /** Rend tout ou partie du prix à l'élève. La part du coach et la commission sont reprises au prorata. */
  rembourser(demande: Rembourser): Promise<{ reference: string }>

  /**
   * Vérifie la signature d'un événement et le traduit.
   * `corps` est le corps BRUT de la requête (`await request.text()`), jamais un objet déjà lu.
   * Lève `ErreurPaiement` de code `signature_invalide` si l'événement n'est pas authentique : répondre 400.
   */
  lireEvenement(recu: { corps: string; signature: string | null }): Promise<EvenementPaiement>
}

export type CodeErreurPaiement =
  /** Clé absente, clé refusée, secret manquant, simulation en production. */
  | 'configuration'
  /** Événement non authentique. */
  | 'signature_invalide'
  /** Montant, commission ou adresse incohérents. */
  | 'demande_invalide'
  /** Référence de paiement inconnue ou paiement jamais encaissé. */
  | 'paiement_introuvable'
  /** L'argent n'est pas encore disponible pour le versement : réessayer plus tard. */
  | 'fonds_indisponibles'
  /** Le prestataire a refusé ou n'a pas répondu. */
  | 'prestataire'

export class ErreurPaiement extends Error {
  readonly code: CodeErreurPaiement

  constructor(code: CodeErreurPaiement, message: string, options?: { cause?: unknown }) {
    super(message, options)
    this.name = 'ErreurPaiement'
    this.code = code
  }
}
