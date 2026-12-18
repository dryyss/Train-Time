import type { MetierCoach } from '@/lib/coachs/regles'
import type { Coach } from '@/payload-types'

/**
 * Professionnels de démonstration. TOUT est fictif : noms suivis de « (démo) », adresses inventées,
 * e-mails en `@demo.traintime.test` (domaine réservé, aucun message ne peut y arriver).
 * Aucun avis, aucune note, aucune photo : les avis viennent des parcours de test.
 */
export type ProfessionnelDemo = {
  /** Sert à l'identifiant de connexion (`demo|pro-<cle>`) et à l'e-mail. */
  cle: string
  /** Rattache le profil à une identité de `IDENTITES_DEMO` au lieu d'en créer une. */
  identifiant?: string
  email?: string
  prenom: string
  nom: string
  metier: MetierCoach
  nomAffiche: string
  accroche: string
  presentation: string
  /** Adresses de la collection `sports` (voir `SPORTS_INITIAUX`). */
  sports: string[]
  publics: NonNullable<Coach['publics']>
  langues: NonNullable<Coach['langues']>
  /** En centimes. */
  tarifSeance: number
  dureeSeance: number
  lieux: NonNullable<Coach['lieux']>
  rayonKm?: number
  precisionsSalle?: string
  adresseCabinet?: string
  numeroRpps?: string
  /** Code INSEE d'une commune de `src/data/communes-idf.json`. */
  codeCommune: string
  disponibilites: { jour: number; debut: string; fin: string }[]
  politiqueAnnulation: NonNullable<Coach['politiqueAnnulation']>
  coachFondateur?: boolean
  assuranceControlee?: boolean
  /** Ancienneté de la vérification, en jours (moins de 30 : badge « nouveau »). */
  verifieDepuisJours: number
}

const SEMAINE_SOIR = [1, 2, 3, 4, 5].map((jour) => ({ jour, debut: '18:00', fin: '21:00' }))
const SEMAINE_JOUR = [1, 2, 3, 4, 5].map((jour) => ({ jour, debut: '09:00', fin: '17:00' }))
const WEEK_END = [6, 7].map((jour) => ({ jour, debut: '09:00', fin: '13:00' }))

export const PROFESSIONNELS_DEMO: readonly ProfessionnelDemo[] = [
  {
    cle: 'coach',
    identifiant: 'demo|coach',
    email: 'coach@demo.traintime.test',
    prenom: 'Camille',
    nom: 'Démo',
    metier: 'coach_sportif',
    nomAffiche: 'Camille D. (démo)',
    accroche: 'Renforcement et remise en forme, à ton rythme.',
    presentation:
      'Fiche de démonstration. Séances de musculation et de fitness à domicile, en extérieur ou dans ta salle, avec un programme simple à suivre entre deux rendez-vous.',
    sports: ['musculation', 'fitness', 'preparation-physique'],
    publics: ['debutants', 'confirmes'],
    langues: ['fr', 'en'],
    tarifSeance: 5500,
    dureeSeance: 60,
    lieux: ['domicile', 'exterieur', 'salle_client', 'visio'],
    rayonKm: 8,
    precisionsSalle: 'Salles fictives de démonstration : accord écrit de la salle pour y exercer.',
    codeCommune: '75111',
    disponibilites: [...SEMAINE_SOIR, ...WEEK_END],
    politiqueAnnulation: 'moderee',
    coachFondateur: true,
    assuranceControlee: true,
    verifieDepuisJours: 120,
  },
  {
    cle: 'coach-bis',
    identifiant: 'demo|coach-bis',
    email: 'coach-bis@demo.traintime.test',
    prenom: 'Sacha',
    nom: 'Démo',
    metier: 'coach_sportif',
    nomAffiche: 'Sacha L. (démo)',
    accroche: 'Yoga et Pilates, en douceur.',
    presentation:
      'Fiche de démonstration. Cours de yoga et de Pilates à domicile ou en visio, pour débuter ou reprendre.',
    sports: ['yoga', 'pilates', 'stretching'],
    publics: ['debutants', 'seniors'],
    langues: ['fr'],
    tarifSeance: 5000,
    dureeSeance: 60,
    lieux: ['domicile', 'visio'],
    rayonKm: 6,
    codeCommune: '75118',
    disponibilites: SEMAINE_JOUR,
    politiqueAnnulation: 'souple',
    verifieDepuisJours: 10,
  },
  {
    cle: 'boxe',
    prenom: 'Noa',
    nom: 'Démo',
    metier: 'coach_sportif',
    nomAffiche: 'Noa B. (démo)',
    accroche: 'Boxe anglaise et cardio, pour se dépenser.',
    presentation:
      'Fiche de démonstration. Séances de boxe anglaise et de kick-boxing en extérieur ou à domicile, gants fournis.',
    sports: ['boxe-anglaise', 'kick-boxing', 'cross-training'],
    publics: ['debutants', 'confirmes', 'competiteurs'],
    langues: ['fr', 'es'],
    tarifSeance: 6000,
    dureeSeance: 60,
    lieux: ['domicile', 'exterieur'],
    rayonKm: 10,
    codeCommune: '93048',
    disponibilites: [...SEMAINE_SOIR, { jour: 6, debut: '10:00', fin: '16:00' }],
    politiqueAnnulation: 'moderee',
    assuranceControlee: true,
    verifieDepuisJours: 75,
  },
  {
    cle: 'course',
    prenom: 'Lou',
    nom: 'Démo',
    metier: 'coach_sportif',
    nomAffiche: 'Lou M. (démo)',
    accroche: 'Course à pied : du premier footing au semi-marathon.',
    presentation:
      'Fiche de démonstration. Sorties accompagnées et plan de course, en extérieur uniquement.',
    sports: ['course-a-pied', 'trail', 'marche-nordique'],
    publics: ['debutants', 'confirmes', 'competiteurs'],
    langues: ['fr', 'en'],
    tarifSeance: 4500,
    dureeSeance: 60,
    lieux: ['exterieur'],
    codeCommune: '94080',
    disponibilites: [
      { jour: 2, debut: '07:00', fin: '09:00' },
      { jour: 4, debut: '07:00', fin: '09:00' },
      ...WEEK_END,
    ],
    politiqueAnnulation: 'souple',
    verifieDepuisJours: 200,
  },
  {
    cle: 'tennis',
    prenom: 'Alix',
    nom: 'Démo',
    metier: 'coach_sportif',
    nomAffiche: 'Alix R. (démo)',
    accroche: 'Tennis et padel, technique et plaisir de jeu.',
    presentation: 'Fiche de démonstration. Leçons individuelles de tennis et de padel sur des terrains en extérieur.',
    sports: ['tennis', 'padel'],
    publics: ['debutants', 'confirmes'],
    langues: ['fr', 'it'],
    tarifSeance: 6500,
    dureeSeance: 60,
    lieux: ['exterieur'],
    codeCommune: '92012',
    disponibilites: [...SEMAINE_SOIR, ...WEEK_END],
    politiqueAnnulation: 'stricte',
    coachFondateur: true,
    verifieDepuisJours: 150,
  },
  {
    cle: 'natation',
    prenom: 'Maël',
    nom: 'Démo',
    metier: 'coach_sportif',
    nomAffiche: 'Maël T. (démo)',
    accroche: 'Natation : apprendre, reprendre, progresser.',
    presentation: 'Fiche de démonstration. Séances de natation pour adultes, rendez-vous à la piscine de ton choix.',
    sports: ['natation', 'aquagym'],
    publics: ['debutants', 'seniors'],
    langues: ['fr'],
    tarifSeance: 5000,
    dureeSeance: 45,
    lieux: ['exterieur'],
    codeCommune: '92050',
    disponibilites: SEMAINE_JOUR,
    politiqueAnnulation: 'moderee',
    verifieDepuisJours: 20,
  },
  {
    cle: 'prepa',
    prenom: 'Robin',
    nom: 'Démo',
    metier: 'coach_sportif',
    nomAffiche: 'Robin G. (démo)',
    accroche: 'Préparation physique pour sportifs confirmés.',
    presentation:
      'Fiche de démonstration. Préparation physique et cross-training, dans ta salle ou à domicile, pour les sportifs qui visent une échéance.',
    sports: ['preparation-physique', 'cross-training', 'musculation'],
    publics: ['confirmes', 'competiteurs'],
    langues: ['fr', 'en'],
    tarifSeance: 7000,
    dureeSeance: 75,
    lieux: ['salle_client', 'domicile'],
    rayonKm: 12,
    precisionsSalle: 'Salles fictives de démonstration : accord écrit de la salle pour y exercer.',
    codeCommune: '92044',
    disponibilites: [...SEMAINE_SOIR, { jour: 6, debut: '09:00', fin: '12:00' }],
    politiqueAnnulation: 'stricte',
    assuranceControlee: true,
    verifieDepuisJours: 90,
  },
  {
    cle: 'danse',
    prenom: 'Éden',
    nom: 'Démo',
    metier: 'coach_sportif',
    nomAffiche: 'Éden P. (démo)',
    accroche: 'Danse et stretching, pour bouger avec plaisir.',
    presentation: 'Fiche de démonstration. Cours particuliers de danse et de stretching, à domicile ou en visio.',
    sports: ['danse', 'stretching'],
    publics: ['debutants', 'confirmes'],
    langues: ['fr', 'pt'],
    tarifSeance: 4000,
    dureeSeance: 60,
    lieux: ['domicile', 'visio'],
    rayonKm: 5,
    codeCommune: '93055',
    disponibilites: [
      { jour: 3, debut: '14:00', fin: '20:00' },
      { jour: 6, debut: '10:00', fin: '18:00' },
    ],
    politiqueAnnulation: 'souple',
    verifieDepuisJours: 45,
  },
  {
    cle: 'dieteticienne',
    prenom: 'Charlie',
    nom: 'Démo',
    metier: 'dieteticien',
    nomAffiche: 'Charlie V. (démo)',
    accroche: 'Diététicienne : alimentation du sportif.',
    presentation:
      'Fiche de démonstration. Consultations de diététique pour les sportifs, au cabinet ou en visio.',
    sports: [],
    publics: ['debutants', 'confirmes', 'competiteurs'],
    langues: ['fr'],
    tarifSeance: 6000,
    dureeSeance: 45,
    lieux: ['cabinet', 'visio'],
    adresseCabinet: '1 rue de la Démonstration, 75005 Paris (adresse fictive)',
    numeroRpps: '00000000001',
    codeCommune: '75105',
    disponibilites: SEMAINE_JOUR,
    politiqueAnnulation: 'moderee',
    assuranceControlee: true,
    verifieDepuisJours: 60,
  },
  {
    cle: 'dieteticien',
    prenom: 'Andréa',
    nom: 'Démo',
    metier: 'dieteticien',
    nomAffiche: 'Andréa S. (démo)',
    accroche: 'Diététicien : repères simples au quotidien.',
    presentation: 'Fiche de démonstration. Consultations de diététique en visio.',
    sports: [],
    publics: ['debutants', 'seniors'],
    langues: ['fr', 'en'],
    tarifSeance: 5500,
    dureeSeance: 45,
    lieux: ['visio'],
    numeroRpps: '00000000002',
    codeCommune: '94041',
    disponibilites: [
      { jour: 1, debut: '12:00', fin: '19:00' },
      { jour: 3, debut: '12:00', fin: '19:00' },
      { jour: 5, debut: '09:00', fin: '13:00' },
    ],
    politiqueAnnulation: 'souple',
    verifieDepuisJours: 15,
  },
  {
    cle: 'psychologue',
    prenom: 'Dominique',
    nom: 'Démo',
    metier: 'psychologue',
    nomAffiche: 'Dominique F. (démo)',
    accroche: 'Psychologue du sport.',
    presentation: 'Fiche de démonstration. Consultations au cabinet ou en visio, pour les sportifs de tous niveaux.',
    sports: [],
    publics: ['confirmes', 'competiteurs'],
    langues: ['fr'],
    tarifSeance: 7000,
    dureeSeance: 50,
    lieux: ['cabinet', 'visio'],
    adresseCabinet: '2 avenue de la Démonstration, 92200 Neuilly-sur-Seine (adresse fictive)',
    numeroRpps: '00000000003',
    codeCommune: '92051',
    disponibilites: SEMAINE_JOUR,
    politiqueAnnulation: 'stricte',
    verifieDepuisJours: 100,
  },
  {
    cle: 'mental',
    prenom: 'Morgan',
    nom: 'Démo',
    metier: 'preparateur_mental',
    nomAffiche: 'Morgan C. (démo)',
    accroche: 'Préparation mentale : concentration et confiance.',
    presentation: 'Fiche de démonstration. Séances de préparation mentale en visio ou en extérieur, avant une échéance sportive.',
    sports: [],
    publics: ['confirmes', 'competiteurs'],
    langues: ['fr', 'en'],
    tarifSeance: 6500,
    dureeSeance: 60,
    lieux: ['visio', 'exterieur'],
    codeCommune: '93066',
    disponibilites: [...SEMAINE_SOIR, { jour: 6, debut: '09:00', fin: '12:00' }],
    politiqueAnnulation: 'moderee',
    verifieDepuisJours: 30,
  },
]
