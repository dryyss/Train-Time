/**
 * Modèles des e-mails, en français, avec tutoiement. Fonctions pures : aucun accès à la base ni au serveur.
 *
 * Règles tenues ici :
 * - l'adresse d'une séance n'est écrite que dans les modèles d'une séance payée, et seulement si
 *   `seance.payee` est vrai ;
 * - aucune donnée de santé : ni le message de l'élève, ni le métier du professionnel, ni un motif de
 *   consultation ne figurent dans un e-mail ;
 * - l'objet d'un e-mail ne contient aucun nom : il circule en clair et finit dans les journaux ;
 * - le document remis après paiement est un « reçu », jamais une « facture » (décision P06).
 */
import { formaterPlage } from '@/lib/creneaux/affichage'

import { echapperHtml, formaterEuros } from './format'

export type Destinataire = { email: string; prenom?: string | null }

export type LieuNotifie = 'domicile' | 'exterieur' | 'salle_client' | 'cabinet' | 'visio'

export type SeanceNotifiee = {
  /** Nom affiché du professionnel. */
  professionnel: string
  /** Prénom de l'élève, pour les e-mails envoyés au professionnel. */
  prenomEleve?: string | null
  /** Discipline de la séance, s'il y en a une. Jamais un motif de consultation. */
  sport?: string | null
  debut: string | Date
  fin: string | Date
  lieu: LieuNotifie
  /** Adresse du rendez-vous. Écrite seulement si `payee` est vrai. */
  adresse?: string | null
  /** Vrai une fois la réservation payée. */
  payee: boolean
}

type Commun = { destinataire: Destinataire; /** Adresse absolue de la page à ouvrir. */ lien: string }
type AvecSeance = Commun & { seance: SeanceNotifiee }
/** `eleve` : la personne qui a réservé. `pro` : le professionnel. */
export type RoleNotifie = 'eleve' | 'pro'

export type DonneesNotification = {
  reservation_confirmee_eleve: AvecSeance & { /** Prix payé, en centimes. */ montant: number }
  reservation_confirmee_pro: AvecSeance & { /** Part du professionnel, en centimes. */ montantPro: number }
  paiement_non_abouti: AvecSeance & { /** Somme rendue à l'élève si de l'argent avait été encaissé. */ montantRembourse?: number | null }
  reservation_annulee: AvecSeance & {
    role: RoleNotifie
    annulePar: 'eleve' | 'coach'
    /** Somme rendue à l'élève, en centimes (0 : rien n'est rendu). */
    montantRembourse: number
    /** Vrai si la réservation avait été payée. */
    etaitPayee: boolean
  }
  rappel_seance: AvecSeance & { role: RoleNotifie }
  seance_a_confirmer: AvecSeance & { /** Délai de validation automatique des réglages. */ delaiHeures: number }
  invitation_avis: AvecSeance
  dossier_verifie: Commun
  dossier_refuse: Commun & { motif?: string | null }
  dossier_suspendu: Commun & { motif?: string | null }
  litige_ouvert: AvecSeance & { role: 'auteur' | 'autre_partie' }
  decision_litige: AvecSeance & {
    role: RoleNotifie
    decision: 'rembourser' | 'verser' | 'rejeter'
    commentaire?: string | null
    /** Somme rendue à l'élève quand la décision est `rembourser`. */
    montantRembourse?: number | null
  }
}

export type TypeNotification = keyof DonneesNotification

export const TYPES_NOTIFICATION = [
  'reservation_confirmee_eleve',
  'reservation_confirmee_pro',
  'paiement_non_abouti',
  'reservation_annulee',
  'rappel_seance',
  'seance_a_confirmer',
  'invitation_avis',
  'dossier_verifie',
  'dossier_refuse',
  'dossier_suspendu',
  'litige_ouvert',
  'decision_litige',
] as const satisfies readonly TypeNotification[]

export type MessageNotification = { sujet: string; texte: string; html: string }

type Contenu = {
  sujet: string
  /** Paragraphes. Un paragraphe peut tenir sur plusieurs lignes. */
  paragraphes: string[]
  action?: { libelle: string; url: string }
}

const LIEUX: Record<LieuNotifie, string> = {
  domicile: 'À domicile',
  exterieur: 'En extérieur',
  salle_client: 'En salle',
  cabinet: 'Au cabinet',
  visio: 'En visio',
}

/** Le rendez-vous, tel qu'il est écrit dans un e-mail. L'adresse n'y figure que si `avecAdresse` et séance payée. */
function resume(seance: SeanceNotifiee, pour: RoleNotifie, avecAdresse: boolean): string {
  const lignes = [
    pour === 'pro'
      ? `Séance avec ${seance.prenomEleve?.trim() || 'ton élève'}`
      : `Séance avec ${seance.professionnel}`,
    `Date : ${formaterPlage(seance.debut, seance.fin)} (heure de Paris)`,
  ]
  if (seance.sport?.trim()) lignes.push(`Discipline : ${seance.sport.trim()}`)
  lignes.push(`Lieu : ${LIEUX[seance.lieu]}`)
  const adresse = seance.adresse?.trim()
  if (avecAdresse && seance.payee && adresse) lignes.push(`Adresse : ${adresse}`)
  return lignes.join('\n')
}

const DELAI_BANCAIRE = 'Le remboursement peut mettre quelques jours à apparaître sur ton compte.'

const MODELES: { [T in TypeNotification]: (donnees: DonneesNotification[T]) => Contenu } = {
  reservation_confirmee_eleve: ({ seance, montant, lien }) => ({
    sujet: 'Ta réservation est confirmée',
    paragraphes: [
      `Ton paiement de ${formaterEuros(montant)} est bien arrivé : ta séance est confirmée.`,
      resume(seance, 'eleve', true),
      'Ton reçu de paiement est disponible sur la page de ta réservation. Si tu as un empêchement, tu peux annuler depuis cette même page : les conditions de remboursement y sont rappelées.',
    ],
    action: { libelle: 'Voir ma réservation', url: lien },
  }),

  reservation_confirmee_pro: ({ seance, montantPro, lien }) => ({
    sujet: 'Nouvelle séance réservée et payée',
    paragraphes: [
      'Une séance vient d’être réservée et payée sur ta fiche.',
      resume(seance, 'pro', true),
      `Ta part pour cette séance : ${formaterEuros(montantPro)}. Elle est versée une fois la séance validée.`,
    ],
    action: { libelle: 'Voir mes séances', url: lien },
  }),

  paiement_non_abouti: ({ seance, montantRembourse, lien }) => ({
    sujet: 'Ton paiement n’a pas abouti',
    paragraphes:
      typeof montantRembourse === 'number' && montantRembourse > 0
        ? [
            'Ton paiement est arrivé, mais ta réservation n’a pas pu être confirmée.',
            resume(seance, 'eleve', false),
            `Nous te rendons ${formaterEuros(montantRembourse)}. ${DELAI_BANCAIRE}`,
            'Tu peux choisir un autre créneau quand tu veux.',
          ]
        : [
            'Ta réservation n’a pas été payée à temps : le créneau a été libéré et rien n’a été encaissé.',
            resume(seance, 'eleve', false),
            'Tu peux réserver à nouveau quand tu veux.',
          ],
    action: { libelle: 'Voir ma réservation', url: lien },
  }),

  reservation_annulee: ({ seance, role, annulePar, montantRembourse, etaitPayee, lien }) => {
    const parMoi = (role === 'eleve' && annulePar === 'eleve') || (role === 'pro' && annulePar === 'coach')
    const debut = parMoi
      ? 'Ta séance est bien annulée.'
      : annulePar === 'coach'
        ? `${seance.professionnel} a annulé la séance.`
        : 'L’élève a annulé la séance.'
    let argent: string
    if (role === 'eleve') {
      if (!etaitPayee) argent = 'Rien n’avait été encaissé : il n’y a rien à rembourser.'
      else if (montantRembourse > 0) argent = `Nous te rendons ${formaterEuros(montantRembourse)}. ${DELAI_BANCAIRE}`
      else argent = 'D’après les conditions d’annulation de cette séance, aucun remboursement n’est dû.'
    } else if (!etaitPayee) {
      argent = 'Cette séance n’avait pas encore été payée.'
    } else {
      argent =
        montantRembourse > 0
          ? `L’élève est remboursé de ${formaterEuros(montantRembourse)}. Le créneau est de nouveau libre.`
          : 'D’après tes conditions d’annulation, l’élève n’est pas remboursé. Le créneau est de nouveau libre.'
    }
    return {
      sujet: 'Séance annulée',
      paragraphes: [debut, resume(seance, role, false), argent],
      action: { libelle: role === 'eleve' ? 'Voir ma réservation' : 'Voir mes séances', url: lien },
    }
  },

  rappel_seance: ({ seance, role, lien }) => ({
    sujet: 'Rappel : ta séance approche',
    paragraphes: [
      'Petit rappel : ta séance a lieu bientôt.',
      resume(seance, role, true),
      role === 'eleve'
        ? 'Un empêchement ? Préviens au plus vite en annulant depuis la page de ta réservation.'
        : 'Un empêchement ? Annule au plus vite depuis ton espace : l’élève sera remboursé en totalité.',
    ],
    action: { libelle: role === 'eleve' ? 'Voir ma réservation' : 'Voir mes séances', url: lien },
  }),

  seance_a_confirmer: ({ seance, delaiHeures, lien }) => ({
    sujet: 'Ta séance a-t-elle bien eu lieu ?',
    paragraphes: [
      'Ta séance est passée. Confirme qu’elle a bien eu lieu : c’est ce qui permet de payer le professionnel.',
      resume(seance, 'eleve', false),
      `Sans réponse de ta part, la séance est validée automatiquement ${delaiHeures} heures après sa fin. Un problème ? Signale-le depuis la page de ta réservation avant ce délai.`,
    ],
    action: { libelle: 'Confirmer ma séance', url: lien },
  }),

  invitation_avis: ({ seance, lien }) => ({
    sujet: 'Ton avis sur ta séance',
    paragraphes: [
      'Ta séance est validée. Ton avis aide les prochains élèves à choisir : il te prend une minute.',
      resume(seance, 'eleve', false),
      'Merci de n’y indiquer aucune information de santé.',
    ],
    action: { libelle: 'Laisser un avis', url: lien },
  }),

  dossier_verifie: ({ lien }) => ({
    sujet: 'Ton dossier est vérifié',
    paragraphes: [
      'Bonne nouvelle : nous avons contrôlé tes justificatifs et ton dossier est vérifié.',
      'Ta fiche est maintenant visible et tu peux recevoir des réservations. Pense à tenir tes disponibilités à jour et à ouvrir ton compte de paiement pour être payé.',
    ],
    action: { libelle: 'Ouvrir mon espace', url: lien },
  }),

  dossier_refuse: ({ motif, lien }) => ({
    sujet: 'Ton dossier est à compléter',
    paragraphes: [
      'Nous avons étudié ton dossier : il ne peut pas être validé en l’état.',
      ...(motif?.trim() ? [`Motif : ${motif.trim()}`] : []),
      'Tu peux le corriger puis le renvoyer depuis ton espace.',
    ],
    action: { libelle: 'Corriger mon dossier', url: lien },
  }),

  dossier_suspendu: ({ motif, lien }) => ({
    sujet: 'Ta fiche est suspendue',
    paragraphes: [
      'Ta fiche est suspendue : elle n’est plus visible et ne peut plus être réservée pour le moment.',
      ...(motif?.trim() ? [`Motif : ${motif.trim()}`] : []),
      'Écris-nous pour en parler.',
    ],
    action: { libelle: 'Ouvrir mon espace', url: lien },
  }),

  litige_ouvert: ({ seance, role, lien }) => ({
    sujet: 'Un litige est ouvert sur une séance',
    paragraphes: [
      role === 'auteur'
        ? 'Nous avons bien reçu ton signalement. Un membre de l’équipe étudie le dossier et te répond par e-mail.'
        : 'Un signalement a été déposé sur cette séance. Un membre de l’équipe étudie le dossier et te contactera si besoin.',
      // Le rôle « auteur » ne dit pas si la personne est l'élève ou le professionnel : résumé neutre.
      [`Date : ${formaterPlage(seance.debut, seance.fin)} (heure de Paris)`, `Lieu : ${LIEUX[seance.lieu]}`].join('\n'),
      'Tant que le litige est ouvert, la séance n’est pas validée automatiquement.',
    ],
    action: { libelle: 'Voir la séance', url: lien },
  }),

  decision_litige: ({ seance, role, decision, commentaire, montantRembourse, lien }) => {
    const issue: Record<typeof decision, Record<RoleNotifie, string>> = {
      rembourser: {
        eleve:
          typeof montantRembourse === 'number' && montantRembourse > 0
            ? `Nous te rendons la totalité du prix : ${formaterEuros(montantRembourse)}. ${DELAI_BANCAIRE}`
            : 'Nous te rendons la totalité du prix.',
        pro: 'L’élève est remboursé en totalité. Aucun versement n’est fait pour cette séance.',
      },
      verser: {
        eleve: 'La séance est validée et le professionnel est payé.',
        pro: 'La séance est validée : ton versement est libéré.',
      },
      rejeter: {
        eleve: 'Le signalement n’a pas été retenu. La réservation reprend son cours normal.',
        pro: 'Le signalement n’a pas été retenu. La réservation reprend son cours normal.',
      },
    }
    return {
      sujet: 'Décision sur le litige de ta séance',
      paragraphes: [
        'Nous avons étudié le litige ouvert sur cette séance.',
        resume(seance, role, false),
        issue[decision][role],
        ...(commentaire?.trim() ? [`Explication : ${commentaire.trim()}`] : []),
      ],
      action: { libelle: role === 'eleve' ? 'Voir ma réservation' : 'Voir mes séances', url: lien },
    }
  },
}

const SIGNATURE = 'L’équipe Train Time'

function enHtml(salutation: string, contenu: Contenu): string {
  const paragraphe = (texte: string) =>
    `<p style="margin:0 0 16px;line-height:1.5">${echapperHtml(texte).replace(/\n/g, '<br>')}</p>`
  const action = contenu.action
    ? `<p style="margin:0 0 16px"><a href="${echapperHtml(contenu.action.url)}" style="color:#111111;font-weight:bold">${echapperHtml(contenu.action.libelle)}</a></p>`
    : ''
  return [
    '<!doctype html>',
    '<html lang="fr"><body style="margin:0;padding:24px;background:#F4F3EF;color:#111111;font-family:Arial,Helvetica,sans-serif;font-size:16px">',
    '<div style="max-width:560px;margin:0 auto;background:#ffffff;padding:24px">',
    paragraphe(salutation),
    ...contenu.paragraphes.map(paragraphe),
    action,
    paragraphe(SIGNATURE),
    '</div></body></html>',
  ].join('')
}

/** Construit l'objet, le texte brut et le HTML d'une notification. Ne touche ni à la base ni au réseau. */
export function construireMessage<T extends TypeNotification>(
  type: T,
  donnees: DonneesNotification[T],
): MessageNotification {
  const contenu = MODELES[type](donnees)
  const prenom = donnees.destinataire.prenom?.trim()
  const salutation = prenom ? `Bonjour ${prenom},` : 'Bonjour,'
  const texte = [
    salutation,
    ...contenu.paragraphes,
    ...(contenu.action ? [`${contenu.action.libelle} : ${contenu.action.url}`] : []),
    SIGNATURE,
  ].join('\n\n')
  return { sujet: contenu.sujet, texte, html: enHtml(salutation, contenu) }
}
