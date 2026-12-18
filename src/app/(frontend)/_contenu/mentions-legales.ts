import type { SectionJuridique } from '@/components/juridique/TexteJuridique'

/**
 * Mentions légales : reprise de la partie 1 de docs/juridique/mentions-legales.md.
 * Brouillon à valider par un avocat. Les champs [À COMPLÉTER : ...] restent visibles : rien n'est inventé.
 */

export const VERSION_MENTIONS =
  "Version de travail du 18 décembre 2026. La société qui exploitera Train Time n'est pas encore créée : tout ce qui en dépend est laissé en champ « À COMPLÉTER »."

export const SECTIONS_MENTIONS: readonly SectionJuridique[] = [
  {
    titre: 'Éditeur du site',
    blocs: [
      { type: 'p', texte: 'Le site Train Time est édité par :' },
      {
        type: 'liste',
        elements: [
          'Dénomination sociale : [À COMPLÉTER : raison sociale]',
          'Forme juridique : [À COMPLÉTER : forme, par exemple SAS ou SASU]',
          'Capital social : [À COMPLÉTER : montant du capital]',
          'Siège social : [À COMPLÉTER : adresse du siège]',
          'Immatriculation : [À COMPLÉTER : numéro RCS et ville du greffe]',
          'SIRET : [À COMPLÉTER : numéro SIRET]',
          "Numéro de TVA intracommunautaire : [À COMPLÉTER : numéro de TVA, ou mention de la franchise en base si elle s'applique]",
          'Adresse e-mail : [À COMPLÉTER : adresse de contact]',
          'Téléphone : [À COMPLÉTER : numéro de téléphone]',
        ],
      },
    ],
  },
  {
    titre: 'Directeur de la publication',
    blocs: [
      {
        type: 'p',
        texte:
          '[À COMPLÉTER : prénom et nom du directeur de la publication, en principe le représentant légal de la société]',
      },
    ],
  },
  {
    titre: 'Hébergeur',
    blocs: [
      { type: 'p', texte: 'Le site est hébergé par :' },
      {
        type: 'liste',
        elements: [
          'Vercel Inc.',
          '440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis',
          "Téléphone : [À COMPLÉTER : numéro de téléphone de l'hébergeur, non trouvé sur ses pages publiques]",
          'Site : [vercel.com](https://vercel.com)',
        ],
      },
      {
        type: 'p',
        texte:
          "La base de données est hébergée par [À COMPLÉTER : entité contractante exacte du service Neon], dans une région située dans l'Union européenne [À COMPLÉTER : région retenue].",
      },
    ],
  },
  {
    titre: 'Activité du site',
    blocs: [
      {
        type: 'p',
        texte:
          "Train Time est un service en ligne de mise en relation entre des élèves et des coachs sportifs indépendants. À ce jour, le service n'est pas ouvert : le site présente le projet et permet de s'inscrire sur une liste d'attente.",
      },
      {
        type: 'p',
        texte:
          "[À COMPLÉTER à l'ouverture : rappel du rôle de Train Time (intermédiaire, et non prestataire de la séance), renvoi vers les conditions générales et vers la page d'information sur le classement des coachs]",
      },
    ],
  },
  {
    titre: 'Propriété intellectuelle',
    blocs: [
      {
        type: 'p',
        texte:
          "Le nom Train Time, le logo, les textes, la charte graphique et le code du site appartiennent à l'éditeur ou sont utilisés avec les autorisations nécessaires. Toute reproduction sans accord écrit est interdite.",
      },
      {
        type: 'p',
        texte:
          '[À COMPLÉTER : mention du dépôt de marque (numéro et classes) une fois la marque déposée. Ne pas écrire « marque déposée » avant le dépôt.]',
      },
      {
        type: 'p',
        texte: 'Les polices Archivo et Inter sont utilisées sous licence libre (SIL Open Font License).',
      },
    ],
  },
  {
    titre: 'Données personnelles',
    blocs: [
      {
        type: 'p',
        texte:
          "Les informations sur l'utilisation de tes données et sur tes droits figurent dans la [politique de confidentialité](/confidentialite).",
      },
      {
        type: 'p',
        texte: 'Pour toute question : [À COMPLÉTER : adresse de contact dédiée aux données personnelles].',
      },
    ],
  },
  {
    titre: 'Cookies',
    blocs: [
      {
        type: 'p',
        texte:
          "Le site n'utilise ni traceur publicitaire ni outil de mesure d'audience. Seuls des cookies strictement nécessaires au fonctionnement du service sont déposés. Le détail figure dans la politique de confidentialité.",
      },
    ],
  },
  {
    titre: 'Signaler un contenu',
    blocs: [
      {
        type: 'p',
        texte:
          'Pour signaler un contenu que tu estimes illicite ou un problème sur le site : [À COMPLÉTER : adresse de contact ou lien vers le formulaire de signalement].',
      },
    ],
  },
  {
    titre: 'Médiation de la consommation',
    blocs: [
      {
        type: 'p',
        texte:
          "[À COMPLÉTER à l'ouverture des réservations : nom, adresse postale et site internet du médiateur de la consommation choisi. Ne rien écrire tant qu'aucun médiateur n'est désigné.]",
      },
    ],
  },
  {
    titre: 'Droit applicable',
    blocs: [{ type: 'p', texte: 'Le site est soumis au droit français.' }],
  },
]
