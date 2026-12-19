export const groups = {
  'Avant l’ouverture': {
    accueil: 'Accueil',
    sports: 'Les sports',
    concept: 'Le concept',
    coachs: 'Devenir coach',
    confiance: 'Confiance et sécurité',
    faq: 'Questions fréquentes',
    attente: 'Liste d’attente',
    bienvenue: 'Confirmation d’inscription',
    mentions: 'Mentions légales',
    conditions: 'Conditions générales',
    confidentialite: 'Confidentialité',
    cookies: 'Cookies',
  },
  Élève: {
    recherche: 'Trouver un coach',
    carte: 'Carte',
    favoris: 'Favoris',
    fiche: 'Fiche coach',
    reservation: 'Réserver',
    paiement: 'Paiement',
    confirmation: 'Confirmation',
    seances: 'Mes séances',
    detail: 'Détail de la séance',
    report: 'Déplacer la séance',
    annulation: 'Annulation',
    historique: 'Historique',
    recu: 'Reçu',
    avis: 'Donner mon avis',
    messages: 'Messages',
    signalement: 'Signaler un problème',
    suivi: 'Suivi du litige',
  },
  Coach: {
    candidature: 'Candidature',
    justificatifs: 'Justificatifs',
    verification: 'Suivi du dossier',
    tableau: 'Vue d’ensemble',
    agenda: 'Agenda',
    disponibilites: 'Disponibilités',
    planning: 'Mes séances coach',
    demandes: 'Demandes',
    tarifs: 'Tarifs',
    vitrine: 'Profil public',
    invitation: 'Lien de réservation',
    revenus: 'Revenus',
    versements: 'Versements',
    factures: 'Facturation',
    banque: 'Compte de paiement',
    conversations: 'Messagerie coach',
    retours: 'Avis reçus',
  },
  Compte: {
    connexion: 'Connexion',
    inscription: 'Créer mon compte',
    telephone: 'Vérifier mon numéro',
    profil: 'Mon profil',
    notifications: 'Notifications',
    reglages: 'Réglages',
    donnees: 'Données personnelles',
    aide: 'Centre d’aide',
  },
  Plateforme: {
    pilotage: 'Pilotage',
    dossiers: 'Contrôle des pièces',
    moderation: 'Modération',
    litiges: 'Litiges et remboursements',
    finances: 'Suivi financier',
    commissions: 'Commissions',
    catalogue: 'Disciplines',
    comptes: 'Gestion des comptes',
    inscrits: 'Liste d’attente interne',
    export: 'Relevé DAC7',
  },
}
export const titles = {
  ...groups['Avant l’ouverture'],
  ...groups.Élève,
  ...groups.Coach,
  ...groups.Compte,
  ...groups.Plateforme,
  demo: 'Explorer la démo',
  plan: 'Plan des écrans',
  introuvable: 'Page introuvable',
}
export type Page = keyof typeof titles
export const pages = Object.keys(titles) as Page[]
export const groupOf = (page: Page) =>
  Object.keys(groups).find((group) => Object.hasOwn(groups[group as keyof typeof groups], page))
export const address = (page: Page, param = '') =>
  `#/${page}${param ? `/${encodeURIComponent(param)}` : ''}`
export function decode(hash: string): [Page, string] {
  const [, key, param = ''] = hash.split('/')
  if (!hash) return ['accueil', '']
  try {
    if (pages.includes(key as Page)) return [key as Page, decodeURIComponent(param)]
  } catch {
    /* adresse incomplète */
  }
  return ['introuvable', '']
}
export function go(page: Page, param = '') {
  location.hash = address(page, param)
}

export const sports = [
  ['Boxe', 'boxe'],
  ['Tennis', 'tennis'],
  ['Musculation', 'musculation'],
  ['Yoga', 'yoga'],
  ['Running', 'course'],
]
export const places = ['En extérieur', 'À domicile', 'En visio', 'En salle partenaire']
export const days = ['Lun. 6', 'Mar. 7', 'Mer. 8', 'Jeu. 9', 'Ven. 10', 'Sam. 11', 'Dim. 12']
export const hours = ['08:00', '10:00', '12:30', '15:00', '18:00', '19:30']
export const coaches = [
  {
    id: 'ines',
    name: 'Inès M.',
    sports: ['Running', 'Musculation'],
    city: 'Paris 12e',
    area: 'Bois de Vincennes',
    places: [0, 1, 2],
    times: [0, 2, 4],
    lang: 'Anglais',
    public: 'Débutants',
    desc: 'On part de ton allure, pas du chrono. On alterne course et renforcement pour que tu te sentes à l’aise, même sur tes premières sorties.',
  },
  {
    id: 'malik',
    name: 'Malik D.',
    sports: ['Boxe', 'Musculation'],
    city: 'Montreuil',
    area: 'Parc Montreau',
    places: [0, 1],
    times: [1, 3, 5],
    lang: 'Espagnol',
    public: 'Compétiteurs',
    desc: 'Placement, jeu de jambes et précision. On décompose chaque mouvement avant de le mettre en pratique sur les pattes d’ours.',
  },
  {
    id: 'theo',
    name: 'Théo L.',
    sports: ['Tennis'],
    city: 'Paris 15e',
    area: 'Terrain extérieur, secteur Balard',
    places: [0],
    times: [0, 3, 4],
    lang: 'Anglais',
    public: 'Compétiteurs',
    desc: 'On travaille un coup à la fois, puis on le teste en échange. Apporte ta raquette, je m’occupe des balles.',
  },
  {
    id: 'maya',
    name: 'Maya S.',
    sports: ['Yoga'],
    city: 'Vincennes',
    area: 'Vincennes',
    places: [1, 2, 0],
    times: [1, 2, 5],
    lang: 'Italien',
    public: 'Seniors',
    desc: 'Des postures simples, un rythme adapté et une attention particulière au souffle. Prévois un tapis et une tenue confortable.',
  },
]
export type Coach = (typeof coaches)[number]
export const money = (n: number) =>
  n.toLocaleString('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
export const defaultFilters = {
  sport: '',
  city: '',
  place: '',
  max: '',
  time: '',
  lang: '',
  public: '',
}
export type Filters = typeof defaultFilters
export function matches(c: Coach, f: Filters, price: number) {
  return (
    (!f.sport || c.sports.includes(f.sport)) &&
    c.city.toLowerCase().includes(f.city.trim().toLowerCase()) &&
    (!f.place || c.places.includes(places.indexOf(f.place))) &&
    (!f.max || price <= Number(f.max)) &&
    (!f.time || c.times.includes(hours.indexOf(f.time))) &&
    (!f.lang || f.lang === 'Français' || c.lang === f.lang) &&
    (!f.public || f.public === c.public)
  )
}
export type Booking = {
  id: string
  sport: string
  day: number
  time: number
  place: number
  price: number
  invited: boolean
  status: 'À venir' | 'Terminée' | 'Annulée' | 'En litige' | 'Remboursée'
}
export function draft(c: Coach, price: number, sport = '', invited = false): Booking {
  return {
    id: c.id,
    sport: c.sports.includes(sport) ? sport : c.sports[0],
    day: 0,
    time: c.times[0],
    place: c.places[0],
    price,
    invited,
    status: 'À venir',
  }
}
export function net(b: Booking, rates: number[]) {
  return Math.round(b.price * (100 - rates[b.invited ? 1 : 0])) / 100
}
