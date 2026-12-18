/**
 * Questions fréquentes : source unique de la page d'accueil, de la page /questions-frequentes
 * et du balisage FAQPage. Textes adaptés de docs/seo/questions-reponses.md :
 * aucun taux, aucun prix chiffré, aucune fonction non livrée (messagerie, Apple Pay, réservation pour un enfant).
 * Le service n'est pas ouvert : ce qui n'existe pas encore est écrit au futur.
 * À faire relire avant publication (droit, fiscalité) : annulation, credit-impot, donnees-personnelles,
 * sans-diplome, annulation-coach, declaration-revenus, specialistes.
 */

export type GroupeQuestion = 'eleves' | 'coachs'

export type Question = {
  /** Sert d'ancre dans la page : /questions-frequentes#ouverture */
  id: string
  groupe: GroupeQuestion
  question: string
  reponse: string
  /** Reprise sur la page d'accueil. */
  accueil?: boolean
}

export const TITRES_GROUPES: Record<GroupeQuestion, string> = {
  eleves: 'Tu cherches un coach',
  coachs: 'Tu es coach',
}

export const QUESTIONS: readonly Question[] = [
  {
    id: 'train-time',
    groupe: 'eleves',
    accueil: true,
    question: "C'est quoi, Train Time ?",
    reponse:
      "Train Time est une plateforme française qui mettra en relation des élèves et des coachs sportifs vérifiés, dans tous les sports et à tous les niveaux. Tu chercheras un coach par sport, ville et lieu, tu réserveras un créneau et tu paieras en ligne. Le coach fixera son prix. Le service n'est pas encore ouvert : la bêta est prévue en juin 2027 et l'ouverture en Île-de-France en septembre 2027.",
  },
  {
    id: 'ouverture',
    groupe: 'eleves',
    accueil: true,
    question: 'Quand est-ce que Train Time ouvre ?',
    reponse:
      "Train Time n'est pas encore ouvert. Une bêta avec les premiers coachs est prévue en juin 2027, puis l'ouverture au public en Île-de-France en septembre 2027. Ces dates sont des objectifs et peuvent évoluer. En attendant, tu peux t'inscrire sur la liste d'attente, comme élève ou comme coach, pour être prévenu de l'ouverture.",
  },
  {
    id: 'prix-seance',
    groupe: 'eleves',
    accueil: true,
    question: 'Combien coûte une séance avec un coach ?',
    reponse:
      "Sur Train Time, chaque coach fixera lui-même le prix de sa séance. Le prix affiché sur sa fiche sera le prix que tu paieras : aucun frais de service ne s'ajoutera. Comme le service n'est pas encore ouvert, il n'existe pas de prix moyen constaté sur la plateforme. À l'ouverture, tu pourras comparer les tarifs des coachs avant de réserver.",
  },
  {
    id: 'frais-de-service',
    groupe: 'eleves',
    accueil: true,
    question: 'Est-ce que je paie des frais de service en plus ?',
    reponse:
      "Non. Dans le modèle prévu, l'élève ne paiera aucun frais de service sur Train Time : le prix affiché par le coach sera le prix payé. La recherche d'un coach sera gratuite. La plateforme se rémunérera par une commission prélevée sur la part du coach. Ce modèle peut encore évoluer avant l'ouverture.",
  },
  {
    id: 'verification-des-coachs',
    groupe: 'eleves',
    accueil: true,
    question: 'Comment les coachs sont-ils vérifiés ?',
    reponse:
      "Un coach ne sera visible sur Train Time qu'après contrôle de son diplôme et de sa carte professionnelle. Son attestation d'assurance de responsabilité civile professionnelle sera aussi contrôlée, et son identité sera vérifiée par le prestataire de paiement à l'ouverture de son compte. Un coach dont le dossier n'est pas validé n'apparaîtra pas dans la recherche.",
  },
  {
    id: 'lieu-de-la-seance',
    groupe: 'eleves',
    accueil: true,
    question: 'Où se passe la séance ?',
    reponse:
      "Sur Train Time, le lieu dépendra de ce que chaque coach déclare sur sa fiche : à domicile dans sa zone de déplacement, en extérieur dans un parc ou sur un terrain, en visio, ou dans une salle où il a déclaré avoir le droit d'exercer. Un réseau de salles partenaires est à construire : il n'existe pas encore. Tu choisiras le lieu au moment de réserver.",
  },
  {
    id: 'ma-salle-de-sport',
    groupe: 'eleves',
    accueil: true,
    question: 'Est-ce que mon coach peut venir dans ma salle de sport ?',
    reponse:
      "Seulement si le coach a déclaré avoir le droit d'y exercer. Beaucoup de salles de sport refusent les coachs extérieurs, donc Train Time ne promet jamais une séance dans ta salle. Chaque coach indiquera les lieux où il peut intervenir. Si ta salle n'en fait pas partie, tu pourras choisir une séance à domicile, en extérieur ou en visio, selon ce que le coach propose.",
  },
  {
    id: 'paiement',
    groupe: 'eleves',
    accueil: true,
    question: 'Comment se passe le paiement ?',
    reponse:
      "Sur Train Time, tu paieras en ligne au moment de réserver, et le coach sera payé après la séance. La séance sera confirmée par l'élève et le coach, ou validée automatiquement au bout de 48 heures sans litige. Aucun paiement ne se fera de la main à la main.",
  },
  {
    id: 'annulation',
    groupe: 'eleves',
    question: "Que se passe-t-il si j'annule ou si le coach ne vient pas ?",
    reponse:
      "Sur Train Time, chaque coach choisira sa politique d'annulation parmi trois niveaux : souple, modérée ou stricte. Elle fixera ce qui t'est remboursé si tu annules. Si le coach ne vient pas, tu seras remboursé. En cas de désaccord, tu pourras ouvrir un litige depuis la séance, et Train Time tranchera. Le détail sera précisé dans les conditions générales, encore en cours de validation.",
  },
  {
    id: 'avis',
    groupe: 'eleves',
    question: 'Les avis sont-ils fiables ?',
    reponse:
      "Sur Train Time, seul un élève qui a payé une séance sur la plateforme pourra laisser un avis sur son coach. Le coach pourra y répondre publiquement. Comme le service n'est pas encore ouvert, il n'y a aucun avis pour l'instant, et Train Time n'en affichera jamais de faux. Les premiers avis arriveront avec les premières séances réellement payées.",
  },
  {
    id: 'sports',
    groupe: 'eleves',
    question: 'Quels sports sont proposés ?',
    reponse:
      "Train Time est pensé pour tous les sports, y compris les disciplines rares, et pour tous les niveaux, du débutant au compétiteur. Au lancement, l'effort portera sur quelques disciplines très demandées à Paris et en petite couronne, pour que chaque recherche renvoie plusieurs coachs. La liste des sports réellement disponibles dépendra des coachs vérifiés inscrits.",
  },
  {
    id: 'villes',
    groupe: 'eleves',
    question: 'Dans quelles villes Train Time sera-t-il disponible ?',
    reponse:
      "Train Time ouvrira d'abord en Île-de-France, en commençant par Paris et la petite couronne. L'ouverture au public est prévue en septembre 2027. D'autres régions sont envisagées ensuite, sans date ferme. Les séances en visio ne dépendront pas de ta ville : elles seront possibles partout dès qu'un coach en proposera.",
  },
  {
    id: 'age',
    groupe: 'eleves',
    question: "Faut-il être majeur pour s'inscrire ?",
    reponse:
      "Oui. Les comptes Train Time seront réservés aux personnes de 18 ans ou plus, et l'inscription sur la liste d'attente l'est déjà. Les séances pour les mineurs demandent un cadre juridique qui n'est pas encore arrêté : rien n'est prévu pour eux à l'ouverture.",
  },
  {
    id: 'coach-ia',
    groupe: 'eleves',
    question: 'Est-ce que Train Time propose un coach IA ?',
    reponse:
      "Pas encore. Un coach IA, assistant d'entraînement par abonnement, est prévu plus tard, après l'ouverture de Train Time. Il complétera le coach sans le remplacer et ne donnera aucun conseil médical. Son prix n'est pas fixé. Au lancement, Train Time servira à trouver, réserver et payer un coach humain vérifié.",
  },
  {
    id: 'esport',
    groupe: 'eleves',
    question: 'Est-ce que Train Time propose du coaching eSport ?',
    reponse:
      "Pas encore. Train Time eSport, la même plateforme appliquée au coaching de jeux vidéo, est un projet prévu plus tard, après le lancement du sport. Rien n'est réservable aujourd'hui en eSport. Le compte sera commun aux deux univers. Pour l'instant, Train Time se concentre sur le coaching sportif en Île-de-France.",
  },
  {
    id: 'credit-impot',
    groupe: 'eleves',
    question: "Est-ce que je peux bénéficier du crédit d'impôt ?",
    reponse:
      "Ce n'est pas confirmé. Le crédit d'impôt pour l'emploi à domicile existe pour certains services rendus chez toi, mais l'éligibilité des séances réservées sur Train Time reste à vérifier. Tant que ce point n'est pas validé, ne compte pas dessus pour calculer ton budget. Si cela devient possible, ce sera annoncé clairement sur le site.",
  },
  {
    id: 'application-mobile',
    groupe: 'eleves',
    question: 'Y a-t-il une application mobile ?',
    reponse:
      "Au lancement, Train Time sera un site web utilisable sur téléphone, que tu pourras ajouter à ton écran d'accueil. Il n'y aura pas d'application à télécharger sur l'App Store ou Google Play au départ. Des applications iOS et Android sont prévues plus tard, sans date ferme.",
  },
  {
    id: 'programme-duo',
    groupe: 'eleves',
    question: "C'est quoi, le Programme Duo ?",
    reponse:
      "Le Programme Duo est un projet de Train Time : un coach sportif et un professionnel de la nutrition suivraient le même client, avec son accord. Il n'est pas encore disponible et ses règles doivent être validées par un avocat. Aucune somme ne circulerait entre le coach et le professionnel de la nutrition. La date de lancement n'est pas fixée.",
  },
  {
    id: 'donnees-personnelles',
    groupe: 'eleves',
    question: 'Que deviennent mes données personnelles ?',
    reponse:
      "Train Time est conçu pour respecter le RGPD. Aujourd'hui, seules les informations du formulaire de la liste d'attente sont collectées, pour te prévenir de l'ouverture. Tu peux te désinscrire à tout moment. À l'ouverture, tu pourras exporter tes données et supprimer ton compte depuis ses réglages. Les textes juridiques complets sont en cours de validation et seront publiés avant l'ouverture.",
  },
  {
    id: 'cout-pour-un-coach',
    groupe: 'coachs',
    accueil: true,
    question: 'Combien coûte Train Time pour un coach ?',
    reponse:
      "Dans le modèle prévu, Train Time ne demandera pas d'abonnement pour être visible. La plateforme prendra une commission sur les séances payées, réduite quand tu amènes tes propres clients avec ton lien de réservation. Rien ne sera prélevé sans séance payée. Les taux ne sont pas encore arrêtés : ils seront annoncés avant l'ouverture.",
  },
  {
    id: 'versement',
    groupe: 'coachs',
    accueil: true,
    question: 'Quand et comment suis-je payé ?',
    reponse:
      "Sur Train Time, tu seras payé après la séance. L'élève paiera en ligne à la réservation. Une fois la séance confirmée, ou validée automatiquement après 48 heures sans litige, le montant sera versé sur ton compte bancaire, commission déduite. Les versements passeront par un prestataire de paiement, qui vérifiera ton identité à l'ouverture de ton compte.",
  },
  {
    id: 'conditions-coach',
    groupe: 'coachs',
    accueil: true,
    question: 'Quelles sont les conditions pour être coach sur Train Time ?',
    reponse:
      "Pour apparaître sur Train Time, tu devras fournir ton diplôme, ta carte professionnelle et ton attestation d'assurance de responsabilité civile professionnelle. Ton identité sera vérifiée par le prestataire de paiement. Ton profil ne sera visible par les élèves qu'une fois ces pièces contrôlées.",
  },
  {
    id: 'prix-fixes-par-le-coach',
    groupe: 'coachs',
    question: 'Est-ce que je fixe mes prix ?',
    reponse:
      "Oui. Sur Train Time, tu fixeras toi-même le prix de tes séances. Le prix que tu afficheras sera celui que l'élève paiera, sans frais ajoutés. La commission sera prélevée sur ce prix avant ton versement. Les taux seront annoncés avant l'ouverture.",
  },
  {
    id: 'commission-reduite',
    groupe: 'coachs',
    question: 'Comment fonctionne la commission réduite ?',
    reponse:
      "Sur Train Time, tu disposeras d'un lien de réservation personnel. Quand un de tes propres clients réservera et paiera avec ce lien, la commission sera réduite. La plateforme deviendra alors ton outil de gestion : agenda, encaissement, reçus. Les deux taux ne sont pas encore arrêtés : ils seront annoncés avant l'ouverture.",
  },
  {
    id: 'sans-diplome',
    groupe: 'coachs',
    question: "Est-ce que je peux m'inscrire sans diplôme ?",
    reponse:
      "Pour l'instant, non. Train Time ne rendra visibles que les coachs dont le diplôme et la carte professionnelle ont été contrôlés. Le cadre applicable aux coachs non diplômés doit être tranché par un avocat avant l'ouverture. Si une solution légale existe, elle sera annoncée. D'ici là, seuls les coachs diplômés sont prévus.",
  },
  {
    id: 'lieux-du-coach',
    groupe: 'coachs',
    question: 'Où est-ce que je peux donner mes séances ?',
    reponse:
      "Sur Train Time, tu déclareras toi-même tes lieux de séance : à domicile dans la zone de déplacement que tu choisis, en extérieur, en visio, ou dans une salle où tu as le droit d'exercer. La plateforme ne promet jamais à un élève une séance dans sa propre salle de sport. Un réseau de salles partenaires est à construire : il n'existe pas encore.",
  },
  {
    id: 'outils-du-coach',
    groupe: 'coachs',
    question: 'Quels outils sont fournis au coach ?',
    reponse:
      "La première version de Train Time prévoit pour chaque coach une page publique avec un lien de réservation, un agenda avec disponibilités et congés, le paiement en ligne, des reçus générés automatiquement, un tableau de bord et le suivi des versements. D'autres outils, comme le fichier clients ou les statistiques, sont prévus plus tard.",
  },
  {
    id: 'annulation-coach',
    groupe: 'coachs',
    question: 'Que se passe-t-il si un élève annule ?',
    reponse:
      "Sur Train Time, tu choisiras ta politique d'annulation parmi trois niveaux : souple, modérée ou stricte. Elle déterminera ce que l'élève récupère s'il annule et ce qui te revient. L'élève paiera à la réservation. Le détail de chaque niveau sera précisé dans les conditions générales, encore en cours de validation.",
  },
  {
    id: 'beta',
    groupe: 'coachs',
    question: 'Comment rejoindre la bêta ?',
    reponse:
      "Inscris-toi sur la liste d'attente de Train Time en choisissant « Je suis coach ». La bêta, prévue en juin 2027, réunira les premiers coachs, appelés coachs fondateurs, avant l'ouverture au public en Île-de-France en septembre 2027. Prépare ton diplôme, ta carte professionnelle et ton attestation d'assurance : ils seront demandés pour valider ton profil.",
  },
  {
    id: 'declaration-revenus',
    groupe: 'coachs',
    question: 'Est-ce que Train Time déclare mes revenus ?',
    reponse:
      "Il est prévu que Train Time te fournisse un relevé annuel des revenus perçus sur la plateforme. Comme les autres plateformes en ligne, Train Time devra aussi transmettre ces montants à l'administration fiscale, dans le cadre de la déclaration appelée DAC7. Tes propres obligations de déclaration ne changent pas : en cas de doute, rapproche-toi de ton comptable.",
  },
  {
    id: 'specialistes',
    groupe: 'coachs',
    question: "Je suis diététicien ou préparateur mental, est-ce que je peux m'inscrire ?",
    reponse:
      "Un espace pour les spécialistes, comme les diététiciens, les psychologues ou les préparateurs mentaux, est en préparation. Ses conditions restent à valider sur le plan juridique : aucun profil de spécialiste ne sera mis en ligne avant cette validation. Tu peux t'inscrire sur la liste d'attente pour être prévenu.",
  },
]

export const QUESTIONS_ACCUEIL: readonly Question[] = QUESTIONS.filter((question) => question.accueil)

export function questionsDuGroupe(groupe: GroupeQuestion): readonly Question[] {
  return QUESTIONS.filter((question) => question.groupe === groupe)
}
