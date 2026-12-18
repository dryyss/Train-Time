import type { Coach, Justificatif } from '@/payload-types'

/**
 * Textes des états d'un dossier professionnel. Règle : ne jamais laisser entendre qu'une fiche est visible
 * avant sa vérification, et ne jamais employer « certifié » (décision P03).
 */
export const ETATS_DOSSIER: Record<Coach['statut'], { libelle: string; resume: string }> = {
  brouillon: {
    libelle: 'Brouillon',
    resume: "Ton dossier n'est pas encore envoyé. Tu n'es pas visible sur Train Time.",
  },
  en_attente: {
    libelle: 'En cours de vérification',
    resume: "Ton dossier est en cours de vérification. Tu n'es pas encore visible.",
  },
  verifie: {
    libelle: 'Vérifié',
    resume: 'Ton dossier est vérifié. Ta fiche est visible sur Train Time.',
  },
  refuse: {
    libelle: 'À corriger',
    resume: "Ton dossier n'a pas été accepté en l'état. Tu n'es pas visible. Tu peux le corriger et le renvoyer.",
  },
  suspendu: {
    libelle: 'Suspendu',
    resume: "Ton profil est suspendu. Ta fiche n'est plus visible et tu ne peux pas la modifier.",
  },
}

export const ETATS_PIECE: Record<Justificatif['statut'], string> = {
  a_verifier: 'À vérifier',
  valide: 'Validée',
  refuse: 'Refusée',
}

const MONNAIE = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })

/** 4500 devient « 45,00 € ». */
export function euros(centimes: number): string {
  return MONNAIE.format(centimes / 100)
}

const DATE = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long', timeZone: 'Europe/Paris' })

export function dateLongue(iso: string): string {
  return DATE.format(new Date(iso))
}
