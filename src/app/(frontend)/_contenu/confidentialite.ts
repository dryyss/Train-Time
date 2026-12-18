import type { SectionJuridique } from '@/components/juridique/TexteJuridique'

/**
 * Politique de confidentialité : reprise de docs/juridique/politique-de-confidentialite.md,
 * sans les notes internes. Brouillon à valider par un avocat.
 * Les champs [À COMPLÉTER : ...] et [À CONFIRMER ...] restent visibles : rien n'est inventé.
 */

export const VERSION_CONFIDENTIALITE =
  'Version de travail du 18 décembre 2026. Les champs « À COMPLÉTER » dépendent de la société à créer, des contrats signés avec les prestataires ou de choix à confirmer. Les durées sont des propositions.'

export const SECTIONS_CONFIDENTIALITE: readonly SectionJuridique[] = [
  {
    titre: 'En bref',
    blocs: [
      {
        type: 'liste',
        elements: [
          "Aujourd'hui, Train Time n'est pas ouvert. Nous collectons seulement ce que tu donnes dans le formulaire de la liste d'attente, pour te prévenir de l'ouverture.",
          "À l'ouverture, nous traiterons les données nécessaires à ton compte, aux réservations, aux paiements et aux avis.",
          "Nous ne vendons pas tes données. Nous n'utilisons ni publicité ciblée ni mesure d'audience.",
          'Nous ne collectons aucune donnée de santé. Les comptes sont réservés aux personnes majeures.',
          "Tu peux à tout moment demander l'accès à tes données, leur correction ou leur suppression.",
        ],
      },
    ],
  },
  {
    titre: '1. Qui est responsable de tes données',
    blocs: [
      { type: 'p', texte: 'Le responsable du traitement est :' },
      {
        type: 'liste',
        elements: [
          '[À COMPLÉTER : raison sociale, forme juridique]',
          '[À COMPLÉTER : adresse du siège]',
          "[À COMPLÉTER : numéro d'immatriculation]",
          'Contact pour tes données : [À COMPLÉTER : adresse e-mail dédiée]',
        ],
      },
      {
        type: 'p',
        texte: "[À COMPLÉTER : coordonnées du délégué à la protection des données, s'il en est désigné un]",
      },
    ],
  },
  {
    titre: "2. Liste d'attente (aujourd'hui)",
    blocs: [
      { type: 'h3', texte: 'Ce que nous collectons' },
      {
        type: 'tableau',
        entetes: ['Donnée', "D'où elle vient"],
        lignes: [
          ['Ton rôle : élève ou coach', 'Formulaire'],
          ['Ton prénom', 'Formulaire'],
          ['Ton e-mail', 'Formulaire'],
          ['Ta ville', 'Formulaire'],
          ['Ton sport', 'Formulaire'],
          ['La case « coach gaming », si tu es coach et que tu la coches', 'Formulaire'],
          ['Ton accord, sa date et la version du texte que tu as accepté', 'Enregistrés automatiquement'],
          ['Une empreinte technique de ton adresse IP', 'Calculée automatiquement'],
        ],
      },
      {
        type: 'p',
        texte:
          'Nous ne gardons pas ton adresse IP en clair. Nous calculons une empreinte (un hachage avec un sel secret) qui sert uniquement à repérer les envois répétés ou automatisés.',
      },
      { type: 'h3', texte: 'Pourquoi, et sur quelle base' },
      {
        type: 'tableau',
        entetes: ['Finalité', 'Base légale'],
        lignes: [
          [
            "Te prévenir par e-mail de l'ouverture de Train Time dans ta ville et pour ton sport",
            'Ton accord (consentement), donné en cochant la case du formulaire',
          ],
          [
            'Savoir dans quelles villes et pour quels sports ouvrir en premier, à partir de chiffres globaux',
            "Ton accord [À CONFIRMER par l'avocat : accord ou intérêt légitime]",
          ],
          ['Garder la preuve de ton accord', 'Obligation de pouvoir démontrer le consentement'],
          ['Limiter les envois abusifs du formulaire', 'Notre intérêt légitime à protéger le service'],
        ],
      },
      {
        type: 'p',
        texte:
          "Nous n'utilisons pas ces informations pour autre chose. Pas de lettre d'information, pas d'offres commerciales, pas de partage avec des partenaires.",
      },
      { type: 'h3', texte: 'Combien de temps' },
      {
        type: 'tableau',
        entetes: ['Donnée', 'Durée proposée'],
        lignes: [
          [
            'Informations du formulaire',
            "Jusqu'à ta désinscription, et au plus tard 3 ans après ton inscription [À CONFIRMER]",
          ],
          [
            'Preuve de ton accord et de ton retrait',
            '[À COMPLÉTER : durée, proposition 3 ans après la désinscription, en accès restreint]',
          ],
          [
            "Empreinte de l'adresse IP",
            '[À COMPLÉTER : durée réellement appliquée dans le code, proposition 30 jours au plus]',
          ],
        ],
      },
      { type: 'h3', texte: 'Te désinscrire' },
      {
        type: 'p',
        texte:
          'Tu peux retirer ton accord à tout moment, sans avoir à te justifier : par le lien présent dans chaque e-mail, ou en écrivant à [À COMPLÉTER : adresse de contact]. Nous retirons alors tes informations de la liste.',
      },
    ],
  },
  {
    titre: "3. Comptes et réservations (à l'ouverture)",
    blocs: [
      {
        type: 'p',
        texte:
          "Cette partie décrit ce qui est prévu quand le service ouvrira. Elle sera mise à jour avant l'ouverture.",
      },
      { type: 'h3', texte: 'Ce que nous collecterons' },
      {
        type: 'tableau',
        entetes: ['Situation', 'Données'],
        lignes: [
          [
            'Tu crées un compte',
            'Identifiant de connexion, e-mail, prénom, nom, rôle (élève, coach). La connexion passe par notre prestataire Auth0 : nous ne connaissons pas ton mot de passe',
          ],
          ['Tu es élève', 'Sports recherchés, ville, réservations, avis que tu publies'],
          [
            'Tu es coach : ta fiche publique',
            "Prénom, présentation, photo, sports, prix, lieux d'exercice, disponibilités",
          ],
          [
            'Tu es coach : ton dossier de vérification',
            "Identité, diplôme, carte professionnelle, attestation d'assurance. Ces pièces ne sont visibles que des administrateurs de Train Time, jamais du public ni des élèves",
          ],
          ['Tu réserves une séance', 'Coach, date, heure, lieu, prix, statut de la séance'],
          [
            'Tu paies ou tu es payé',
            'Montant, date, statut du paiement, identifiants techniques du paiement. Les numéros de carte sont saisis chez Stripe : nous ne les voyons pas et ne les stockons pas. Pour verser leurs revenus aux coachs, Stripe leur demande directement les informations nécessaires (identité, coordonnées bancaires)',
          ],
          ['Tu laisses un avis', 'Note, texte, date, séance concernée, réponse éventuelle du coach'],
          ['Tu nous écris ou tu fais un signalement', 'Le contenu de ton message et nos échanges'],
          ['Tu utilises le site', 'Journaux techniques (date, page, erreurs), cookies strictement nécessaires'],
        ],
      },
      { type: 'h3', texte: 'Ce que nous ne collectons pas' },
      {
        type: 'liste',
        elements: [
          "**Aucune donnée de santé.** Nous ne te demandons ni ton poids, ni tes blessures, ni ton état de santé. Évite d'en écrire dans les champs libres (présentation, avis, messages).",
          '**Aucune donnée sur des mineurs à travers un compte.** Les comptes sont réservés aux personnes de 18 ans ou plus.',
        ],
      },
      { type: 'h3', texte: 'Pourquoi, et sur quelle base' },
      {
        type: 'tableau',
        entetes: ['Finalité', 'Base légale'],
        lignes: [
          [
            "Créer et gérer ton compte, permettre la réservation et le paiement d'une séance",
            "L'exécution du contrat (les conditions d'utilisation que tu acceptes)",
          ],
          [
            "Vérifier le diplôme, la carte professionnelle et l'assurance des coachs avant de les rendre visibles",
            "L'exécution du contrat avec le coach et notre intérêt légitime à protéger les élèves [À CONFIRMER par l'avocat]",
          ],
          [
            "Publier les avis et permettre au coach d'y répondre",
            "L'exécution du contrat et notre intérêt légitime à informer les élèves",
          ],
          [
            "Établir les factures et les reçus, tenir la comptabilité, déclarer chaque année à l'administration fiscale les revenus perçus par les coachs",
            'Nos obligations légales',
          ],
          [
            "Traiter les litiges, les signalements et les demandes d'exercice de droits",
            'Nos obligations légales et notre intérêt légitime',
          ],
          ['Sécuriser le service, prévenir la fraude et les abus', 'Notre intérêt légitime'],
          [
            "T'envoyer les e-mails liés à tes séances (confirmation, rappel, annulation)",
            "L'exécution du contrat",
          ],
        ],
      },
      { type: 'p', texte: "Nous ne t'envoyons pas de messages commerciaux sans ton accord." },
      { type: 'h3', texte: 'Combien de temps' },
      {
        type: 'p',
        texte: "Ces durées sont des propositions [À CONFIRMER par l'avocat et l'expert-comptable].",
      },
      {
        type: 'tableau',
        entetes: ['Donnée', 'Durée proposée'],
        lignes: [
          [
            'Compte et profil',
            "Tant que le compte existe. Suppression à ta demande, ou après 2 ans sans connexion et un e-mail d'avertissement",
          ],
          [
            'Pièces justificatives du coach',
            'Tant que le coach est actif, avec remplacement à chaque renouvellement. Suppression [À COMPLÉTER : délai] après la fermeture du compte. Suppression rapide si la candidature est refusée [À COMPLÉTER : délai, proposition 3 mois]',
          ],
          [
            'Réservations et séances',
            'Durée du compte, puis archivage limité pour les besoins de preuve [À COMPLÉTER : durée]',
          ],
          ['Factures et pièces comptables', '10 ans'],
          ["Données déclarées à l'administration fiscale", '[À COMPLÉTER : durée légale]'],
          [
            'Avis',
            'Tant que la fiche du coach est en ligne. Si tu supprimes ton compte, ton avis est supprimé ou rendu anonyme [À CONFIRMER]',
          ],
          ['Litiges et signalements', '[À COMPLÉTER : durée, proposition 5 ans après la clôture]'],
          ['Journaux techniques', '[À COMPLÉTER : durée, proposition 6 mois]'],
        ],
      },
    ],
  },
  {
    titre: '4. Qui reçoit tes données',
    blocs: [
      { type: 'h3', texte: 'Au sein de Train Time' },
      {
        type: 'p',
        texte:
          'Seules les personnes qui administrent le service y ont accès, pour ce qui est nécessaire à leur mission.',
      },
      { type: 'h3', texte: 'Entre élèves et coachs' },
      {
        type: 'liste',
        elements: [
          'Le public voit la fiche publique du coach.',
          "Le coach voit le prénom de l'élève qui réserve et les informations de la séance.",
          "L'élève voit les informations pratiques de la séance après la réservation.",
        ],
      },
      { type: 'h3', texte: 'Nos prestataires (sous-traitants)' },
      {
        type: 'tableau',
        entetes: ['Prestataire', 'Rôle', 'Où'],
        lignes: [
          [
            'Vercel Inc. (États-Unis)',
            'Hébergement du site et stockage des fichiers',
            "[À COMPLÉTER : région d'exécution et de stockage retenue]",
          ],
          [
            'Neon [À COMPLÉTER : entité contractante exacte]',
            'Base de données PostgreSQL',
            "Région située dans l'Union européenne [À COMPLÉTER : région]",
          ],
          [
            "Auth0, service d'Okta, Inc. (États-Unis) [À COMPLÉTER : entité contractante exacte]",
            "Connexion aux comptes (à l'ouverture)",
            "[À COMPLÉTER : région du locataire, prévue dans l'Union européenne]",
          ],
          [
            'Stripe [À COMPLÉTER : entité contractante exacte, en principe une société irlandaise du groupe]',
            "Paiements et versements aux coachs (à l'ouverture)",
            'Union européenne et États-Unis',
          ],
          [
            "[À COMPLÉTER : prestataire d'envoi d'e-mails, aucun n'est retenu à ce jour]",
            'Envoi des e-mails',
            '[À COMPLÉTER]',
          ],
        ],
      },
      {
        type: 'p',
        texte:
          "Stripe agit aussi pour son propre compte sur certains traitements (vérification d'identité des coachs, lutte contre la fraude, obligations propres aux services de paiement). Pour ces traitements, sa propre politique de confidentialité s'applique [À CONFIRMER par l'avocat : répartition exacte des rôles].",
      },
      { type: 'h3', texte: 'Les autorités' },
      {
        type: 'p',
        texte:
          "Nous transmettons des données aux autorités quand la loi nous y oblige. En particulier, les plateformes doivent déclarer chaque année à l'administration fiscale les revenus perçus par les coachs.",
      },
      { type: 'p', texte: 'Nous ne vendons ni ne louons tes données à personne.' },
    ],
  },
  {
    titre: "5. Transferts hors de l'Union européenne",
    blocs: [
      {
        type: 'p',
        texte:
          "Nous choisissons des régions d'hébergement situées dans l'Union européenne quand le prestataire le permet. Plusieurs de nos prestataires sont toutefois des sociétés américaines, et certaines opérations (assistance, sécurité, administration) peuvent impliquer un accès depuis les États-Unis.",
      },
      {
        type: 'p',
        texte:
          "Ces transferts sont encadrés par les garanties prévues par le RGPD : la décision d'adéquation de la Commission européenne pour les sociétés certifiées au titre du cadre de protection des données entre l'Union européenne et les États-Unis, ou les clauses contractuelles types de la Commission européenne.",
      },
      {
        type: 'p',
        texte:
          '[À COMPLÉTER : pour chaque prestataire, la garantie réellement applicable, à lire sur le contrat de sous-traitance signé]',
      },
      { type: 'p', texte: 'Tu peux demander une copie de ces garanties en nous écrivant.' },
    ],
  },
  {
    titre: '6. Tes droits',
    blocs: [
      { type: 'p', texte: 'Tu peux à tout moment :' },
      {
        type: 'liste',
        elements: [
          '**accéder** à tes données et en recevoir une copie ;',
          'les faire **corriger** ;',
          'les faire **supprimer** ;',
          "demander la **limitation** d'un traitement ;",
          "t'**opposer** à un traitement fondé sur notre intérêt légitime ;",
          "**retirer ton accord** quand le traitement repose dessus (par exemple la liste d'attente) ;",
          'récupérer tes données dans un format réutilisable (**portabilité**) ;',
          'donner des **directives** sur le sort de tes données après ton décès.',
        ],
      },
      { type: 'p', texte: 'Comment faire :' },
      {
        type: 'liste',
        elements: [
          "pour la liste d'attente : le lien de désinscription, ou un e-mail à [À COMPLÉTER : adresse de contact] ;",
          "à l'ouverture, depuis les réglages de ton compte : export de tes données et suppression du compte ;",
          'dans tous les cas : un e-mail à [À COMPLÉTER : adresse de contact].',
        ],
      },
      {
        type: 'p',
        texte:
          'Nous te répondons dans un délai d\'un mois. Si nous avons un doute sérieux sur ton identité, nous pouvons te demander de la confirmer, sans exiger plus que nécessaire.',
      },
      {
        type: 'p',
        texte:
          'Certaines données ne peuvent pas être supprimées tout de suite quand la loi nous impose de les garder (les factures, par exemple).',
      },
    ],
  },
  {
    titre: '7. Réclamation auprès de la CNIL',
    blocs: [
      {
        type: 'p',
        texte:
          "Si tu estimes que tes droits ne sont pas respectés, tu peux nous écrire d'abord, puis saisir la Commission nationale de l'informatique et des libertés (CNIL) : en ligne sur [cnil.fr](https://www.cnil.fr), ou par courrier à CNIL, 3 place de Fontenoy, TSA 80715, 75334 Paris Cedex 07.",
      },
    ],
  },
  {
    titre: '8. Cookies',
    blocs: [
      {
        type: 'p',
        texte:
          "Le site ne dépose **aucun traceur publicitaire** et **aucun outil de mesure d'audience**. Il n'y a donc pas de bandeau de consentement : il n'y a rien à accepter ou à refuser.",
      },
      { type: 'p', texte: 'Seuls des cookies strictement nécessaires sont utilisés :' },
      {
        type: 'tableau',
        entetes: ['Cookie', 'À quoi il sert', 'Durée'],
        lignes: [
          [
            '[À COMPLÉTER par les développeurs : nom]',
            "Garder ta session ouverte après connexion (à l'ouverture des comptes)",
            '[À COMPLÉTER]',
          ],
          ['[À COMPLÉTER : nom]', 'Sécuriser les formulaires et la connexion', '[À COMPLÉTER]'],
          [
            '[À COMPLÉTER : cookies déposés par Stripe sur les pages de paiement]',
            "Sécuriser le paiement et prévenir la fraude (à l'ouverture des paiements)",
            '[À COMPLÉTER]',
          ],
        ],
      },
      {
        type: 'p',
        texte:
          "Si nous ajoutons un jour un outil de mesure d'audience ou un autre traceur non indispensable, nous te demanderons ton accord avant de le déposer, et tu pourras refuser aussi simplement qu'accepter.",
      },
    ],
  },
  {
    titre: '9. Sécurité',
    blocs: [
      {
        type: 'p',
        texte:
          "Les échanges avec le site sont chiffrés. L'accès aux données est limité aux personnes qui en ont besoin. Les pièces justificatives des coachs sont stockées dans un espace privé, accessible aux seuls administrateurs. Aucun numéro de carte bancaire n'est stocké chez nous.",
      },
      {
        type: 'p',
        texte: 'Si une violation de données présentait un risque élevé pour toi, nous te préviendrions.',
      },
    ],
  },
  {
    titre: '10. Modification de cette politique',
    blocs: [
      {
        type: 'p',
        texte:
          "Nous mettrons cette politique à jour avant l'ouverture des comptes et à chaque changement important. La date de dernière mise à jour figure en haut de la page. Si un changement modifie l'usage de tes données de la liste d'attente, nous te demanderons un nouvel accord.",
      },
    ],
  },
]
