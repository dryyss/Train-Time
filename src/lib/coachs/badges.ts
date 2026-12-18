import type { Coach } from '@/payload-types'

import type { MetierCoach } from './regles'

/**
 * Badges affichés sur la fiche d'un coach. Fonction pure, sans accès à la base :
 * elle peut être importée par un composant serveur comme par un composant client.
 * Chaque badge repose sur une donnée qui existe vraiment. Le mot « certifié » n'est jamais employé (décision P03).
 */
export type CleBadge = 'controle' | 'assurance' | 'fondateur' | 'nouveau'

export type BadgeCoach = { cle: CleBadge; libelle: string; description: string }

export type CoachPourBadges = Pick<Coach, 'statut' | 'assuranceControlee' | 'coachFondateur' | 'verifieLe'> & {
  metier?: MetierCoach | null
}

/** Durée pendant laquelle un coach vérifié est « nouveau », en jours. */
export const JOURS_NOUVEAU_PAR_DEFAUT = 30

/** Ce qui a été contrôlé avant la publication dépend du métier. */
const CONTROLE: Record<MetierCoach, Pick<BadgeCoach, 'libelle' | 'description'>> = {
  coach_sportif: {
    libelle: 'Diplôme et carte professionnelle contrôlés',
    description: 'Train Time a contrôlé le diplôme et la carte professionnelle de ce coach avant de publier sa fiche.',
  },
  dieteticien: {
    libelle: 'Diplôme et inscription au RPPS contrôlés',
    description:
      'Train Time a contrôlé le diplôme et l’inscription au RPPS de ce professionnel avant de publier sa fiche.',
  },
  psychologue: {
    libelle: 'Diplôme et inscription au RPPS contrôlés',
    description:
      'Train Time a contrôlé le diplôme et l’inscription au RPPS de ce professionnel avant de publier sa fiche.',
  },
  preparateur_mental: {
    libelle: 'Justificatif de formation contrôlé',
    description: 'Train Time a contrôlé le justificatif de formation de ce professionnel avant de publier sa fiche.',
  },
}

/**
 * Liste ordonnée des badges d'un coach : contrôle, assurance, fondateur, nouveau.
 * Un coach qui n'est pas vérifié n'a aucun badge.
 */
export function badgesDuCoach(
  coach: CoachPourBadges,
  maintenant: Date = new Date(),
  joursNouveau: number = JOURS_NOUVEAU_PAR_DEFAUT,
): BadgeCoach[] {
  if (coach.statut !== 'verifie') return []

  const badges: BadgeCoach[] = [{ cle: 'controle', ...CONTROLE[coach.metier ?? 'coach_sportif'] }]

  if (coach.assuranceControlee === true) {
    badges.push({
      cle: 'assurance',
      libelle: 'Assurance contrôlée',
      description: 'Ce professionnel a transmis son attestation d’assurance et Train Time l’a contrôlée.',
    })
  }

  if (coach.coachFondateur === true) {
    badges.push({
      cle: 'fondateur',
      libelle: 'Coach fondateur',
      description: 'Ce professionnel fait partie des premiers à avoir rejoint Train Time.',
    })
  }

  const verifieLe = coach.verifieLe ? new Date(coach.verifieLe).getTime() : NaN
  const anciennete = maintenant.getTime() - verifieLe
  if (Number.isFinite(anciennete) && anciennete >= 0 && anciennete < joursNouveau * 24 * 60 * 60 * 1000) {
    badges.push({
      cle: 'nouveau',
      libelle: 'Nouveau sur Train Time',
      description: `Ce professionnel a rejoint Train Time il y a moins de ${joursNouveau} jours.`,
    })
  }

  return badges
}
