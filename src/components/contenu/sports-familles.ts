/**
 * Familles de disciplines présentées sur la page /sports.
 * Ce sont des exemples pour situer : aucune discipline n'est encore réservable,
 * et les disciplines de lancement ne sont pas arrêtées.
 * Aucune page par sport ni par ville n'est créée à partir de cette liste (décision P11).
 */

export type FamilleDeSports = {
  /** Sert d'ancre dans la page : /sports#forme-et-musculation */
  id: string
  nom: string
  resume: string
  /** Exemples de disciplines réelles de la famille. */
  disciplines: readonly string[]
}

export const FAMILLES_DE_SPORTS: readonly FamilleDeSports[] = [
  {
    id: 'forme-et-musculation',
    nom: 'Forme et musculation',
    resume: 'Pour se renforcer, se remettre en mouvement ou préparer une saison.',
    disciplines: ['Musculation', 'Remise en forme', 'Cross-training', 'Préparation physique', 'Haltérophilie', 'Stretching'],
  },
  {
    id: 'sports-de-combat',
    nom: 'Sports de combat',
    resume: 'Boxes, arts martiaux et disciplines de préhension.',
    disciplines: ['Boxe anglaise', 'Boxe française', 'Kick-boxing', 'Judo', 'Karaté', 'Jiu-jitsu brésilien', 'Lutte', 'Escrime'],
  },
  {
    id: 'course-et-endurance',
    nom: 'Course et endurance',
    resume: 'Sur route, sur piste, sur les chemins ou à vélo.',
    disciplines: ['Course à pied', 'Trail', 'Marche nordique', 'Athlétisme', 'Cyclisme', 'Triathlon'],
  },
  {
    id: 'sports-de-raquette',
    nom: 'Sports de raquette',
    resume: 'En simple ou en double, pour débuter ou progresser en match.',
    disciplines: ['Tennis', 'Padel', 'Badminton', 'Squash', 'Tennis de table'],
  },
  {
    id: 'natation-et-sports-d-eau',
    nom: "Natation et sports d'eau",
    resume: 'En bassin ou en eau libre, selon les lieux déclarés par le coach.',
    disciplines: ['Natation', 'Aquagym', 'Aviron', 'Canoë-kayak', 'Voile'],
  },
  {
    id: 'danse',
    nom: 'Danse',
    resume: 'Des danses académiques aux danses urbaines et de couple.',
    disciplines: ['Danse classique', 'Danse contemporaine', 'Modern jazz', 'Hip-hop', 'Salsa', 'Danse de salon'],
  },
  {
    id: 'yoga-et-pratiques-douces',
    nom: 'Yoga et pratiques douces',
    resume: 'Des pratiques posées, centrées sur la posture, la souplesse et le souffle.',
    disciplines: ['Yoga', 'Pilates', 'Tai-chi', 'Qi gong', 'Gymnastique douce'],
  },
  {
    id: 'sports-collectifs',
    nom: 'Sports collectifs',
    resume: 'Un travail individuel au service du jeu en équipe.',
    disciplines: ['Football', 'Basket-ball', 'Handball', 'Volley-ball', 'Rugby'],
  },
  {
    id: 'sports-de-glisse',
    nom: 'Sports de glisse',
    resume: "Sur roues, sur l'eau ou sur la neige.",
    disciplines: ['Skateboard', 'Roller', 'Surf', 'Ski', 'Snowboard'],
  },
  {
    id: 'autres-disciplines',
    nom: 'Autres disciplines',
    resume: "Tout ce qui n'entre dans aucune case, y compris les sports rares.",
    disciplines: ['Escalade', 'Gymnastique', 'Golf', 'Équitation', "Tir à l'arc"],
  },
]
