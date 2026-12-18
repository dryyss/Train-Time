import type { Metadata } from 'next'
import Link from 'next/link'

import { AppelListeAttente } from '@/components/contenu/AppelListeAttente'
import { Encadre } from '@/components/contenu/Encadre'
import { EnTetePage } from '@/components/contenu/EnTetePage'
import { Etapes, type Etape } from '@/components/contenu/Etapes'
import { LIEN_LISTE_ATTENTE } from '@/components/contenu/liens'
import { Section } from '@/components/contenu/Section'
import { Bouton, Carte, Pastille, TitreSection } from '@/components/ui'

import { QUESTIONS } from '../_contenu/questions'
import { metadonneesPage } from '../_contenu/site'

export const metadata: Metadata = metadonneesPage({
  titre: 'Devenir coach sur Train Time : clients, agenda, paiement',
  description:
    "Coach sportif diplômé ? Fixe ton prix, reçois des réservations payées en ligne, gère ton agenda. Bêta prévue en juin 2027 : rejoins la liste d'attente.",
  chemin: '/devenir-coach',
})

const APPORTS: readonly Etape[] = [
  {
    titre: 'Des élèves',
    texte:
      "Les élèves te trouveront par sport, par ville et par lieu de séance. L'objectif : que tu passes moins de temps à chercher des clients sur les réseaux.",
  },
  {
    titre: 'Un agenda',
    texte:
      'Tu ouvriras tes créneaux et tu poseras tes congés. Les réservations arriveront dans ton agenda, sans échange de messages pour caler une heure.',
  },
  {
    titre: "L'encaissement",
    texte:
      "L'élève paiera en ligne à la réservation. Tu n'auras plus à réclamer un paiement : ton versement suivra la séance, avec un reçu généré automatiquement.",
  },
  {
    titre: 'Une page publique',
    texte:
      'Une page à ton nom, avec ta présentation, tes disciplines, tes lieux et ton prix. Tu pourras la partager où tu veux.',
  },
  {
    titre: 'Ton lien de réservation',
    texte:
      'Un lien personnel pour tes propres clients. Quand ils réserveront avec ce lien, la commission sera réduite : Train Time te servira alors d\'outil de gestion.',
  },
  {
    titre: "Des règles d'annulation",
    texte:
      "Tu choisiras ta règle d'annulation parmi trois niveaux : souple, modérée, stricte. Elle s'appliquera à chaque réservation, sans discussion à mener toi-même.",
  },
]

const ARGENT = [
  {
    titre: 'Tu fixes ton prix',
    texte: "Train Time ne t'imposera pas de tarif. L'élève paiera le prix que tu affiches, sans frais ajoutés.",
  },
  {
    titre: 'Une commission sur les séances',
    texte:
      "Train Time prendra une commission sur les séances payées. Elle sera réduite quand tu amènes tes propres clients avec ton lien de réservation.",
  },
  {
    titre: 'Rien sans séance payée',
    texte:
      "Dans le modèle prévu, aucun abonnement ne sera demandé pour être visible. Pas de séance payée, pas de prélèvement.",
  },
  {
    titre: 'Des taux annoncés avant',
    texte:
      "Les taux ne sont pas encore arrêtés. Ils seront annoncés avant l'ouverture, pour que tu décides en connaissant les chiffres.",
  },
] as const

const PIECES = [
  {
    titre: 'Ton diplôme',
    texte: "Le diplôme qui te permet d'encadrer ta discipline contre rémunération.",
  },
  {
    titre: 'Ta carte pro',
    texte: "Ta carte professionnelle d'éducateur sportif, en cours de validité.",
  },
  {
    titre: 'Ton assurance',
    texte: 'Ton attestation d\'assurance de responsabilité civile professionnelle, en cours de validité.',
  },
] as const

const VERIFICATION: readonly Etape[] = [
  {
    titre: 'Tu déposes tes pièces',
    texte:
      "Depuis ton espace coach, tu déposeras ton diplôme, ta carte professionnelle et ton attestation d'assurance. Elles seront rangées dans un espace privé et ne seront jamais publiques.",
  },
  {
    titre: 'Une personne les contrôle',
    texte:
      "Le contrôle sera fait par un administrateur de Train Time, pas par un programme. Il n'y aura aucune validation automatique.",
  },
  {
    titre: 'Ton profil est publié',
    texte:
      "Une fois le diplôme et la carte professionnelle contrôlés, ta fiche deviendra visible dans la recherche. Tant que le dossier n'est pas validé, elle ne l'est pas.",
  },
  {
    titre: 'Les dates sont suivies',
    texte:
      "La date de fin de validité de ta carte professionnelle et de ton assurance sera enregistrée. Si une pièce expire, ta fiche ne sera plus visible jusqu'à sa mise à jour.",
  },
]

const LIEUX_COACH = [
  { titre: 'À domicile', texte: 'Dans la zone de déplacement que tu choisis.' },
  { titre: 'En extérieur', texte: 'Dans les parcs, terrains ou parcours que tu indiques.' },
  { titre: 'En visio', texte: 'À distance, avec un lien envoyé après la réservation.' },
  { titre: 'En salle', texte: "Seulement dans une salle où tu as le droit d'exercer." },
] as const

const FONDATEUR = [
  'Un badge « coach fondateur » sur ta fiche.',
  'Une mise en avant durable dans la recherche.',
  'La formule Coach Pro offerte la première année. Coach Pro sera une formule payante avec des outils en plus, prévue plus tard.',
] as const

const EN_ECHANGE = [
  'Déposer tes pièces et attendre leur contrôle.',
  'Remplir un profil complet : présentation, disciplines, zone, lieux, disponibilités, prix.',
  'Tester la plateforme pendant la bêta et dire ce qui ne va pas.',
] as const

/** Questions reprises de la source unique des questions fréquentes (pas de second balisage FAQPage ici). */
const IDS_QUESTIONS = ['cout-pour-un-coach', 'versement', 'commission-reduite', 'sans-diplome', 'annulation-coach', 'beta']
const QUESTIONS_COACHS = IDS_QUESTIONS.flatMap((id) => QUESTIONS.filter((question) => question.id === id))

export default function DevenirCoach() {
  return (
    <>
      <EnTetePage
        nom="Devenir coach"
        chemin="/devenir-coach"
        etat="Bêta prévue en juin 2027"
        titre={
          <>
            Des clients, un agenda, <span className="texte-degrade">un paiement en ligne</span>
          </>
        }
        intro="Tu es coach sportif diplômé ? Train Time t'amènera des élèves et te servira d'outil pour tes propres clients. Le service n'est pas encore ouvert : inscris-toi pour faire partie des premiers coachs."
        actions={
          <>
            <Bouton href={LIEN_LISTE_ATTENTE} variante="blanc">
              Rejoindre la liste d&apos;attente coach
            </Bouton>
            <Bouton href="#conditions" variante="contour">
              Voir les conditions
            </Bouton>
          </>
        }
        reperes={[
          { chiffre: 'Juin 2027', libelle: 'Bêta prévue avec les premiers coachs' },
          { chiffre: 'Sept. 2027', libelle: 'Ouverture prévue en Île-de-France' },
        ]}
      />

      <Section id="apports">
        <TitreSection
          id="titre-apports"
          surtitre="Ce qui est prévu"
          titre="Ce que Train Time t'apportera"
          intro="Voici ce que la première version prévoit pour chaque coach. Rien de tout cela n'est encore en service."
        />
        <Etapes etapes={APPORTS} colonnes={3} className="mt-10" />
      </Section>

      <Section id="argent" noir>
        <TitreSection
          id="titre-argent"
          surNoir
          surtitre="Parlons d'argent"
          titre="Ce que ça te coûtera"
          intro="Le coach fixe son prix, l'élève paie le prix affiché, Train Time prend une commission sur les séances."
        />
        <ul className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
          {ARGENT.map((point) => (
            <li key={point.titre} className="border-t border-gris pt-5">
              <h3 className="titre text-xl wrap-anywhere">{point.titre}</h3>
              <p className="mt-3 text-brume">{point.texte}</p>
            </li>
          ))}
        </ul>
        <Encadre titre="Ce qu'on ne te promet pas" surNoir className="mt-10">
          <p>
            Ni un nombre d&apos;élèves, ni un revenu. Train Time n&apos;est pas lancé : il n&apos;y a encore ni élèves,
            ni avis, ni chiffres à te montrer. Au début, il y aura peu de réservations. La bêta servira à régler la
            plateforme avec les premiers coachs avant l&apos;ouverture au public.
          </p>
        </Encadre>
      </Section>

      <Section id="conditions">
        <TitreSection
          id="titre-conditions"
          surtitre="Trois pièces"
          titre="Les conditions pour être référencé"
          intro="Un coach ne sera visible qu'après contrôle de son diplôme et de sa carte professionnelle. La règle sera la même pour tout le monde, sans exception."
        />
        <ul className="mt-10 grid gap-5 lg:grid-cols-3">
          {PIECES.map((piece, index) => (
            <Carte key={piece.titre} balise="li">
              <span aria-hidden="true" className="titre chiffres text-4xl text-encre">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="titre mt-3 text-xl wrap-anywhere sm:text-2xl lg:text-xl xl:text-2xl">{piece.titre}</h3>
              <p className="mt-3 text-gris">{piece.texte}</p>
            </Carte>
          ))}
        </ul>
        <div className="mt-8 max-w-3xl space-y-3 text-gris">
          <p>
            Ton identité sera aussi vérifiée par le prestataire de paiement, au moment d&apos;ouvrir ton compte de
            versement. Les comptes seront réservés aux personnes de 18 ans ou plus.
          </p>
          <p>
            Pour l&apos;instant, seuls les coachs diplômés sont prévus. Le cas des coachs sans diplôme doit d&apos;abord
            être tranché par un avocat.
          </p>
        </div>

        <h3 id="lieux" className="titre mt-14 scroll-mt-6 text-[clamp(1.4rem,4.2vw,2.25rem)]">
          Tu déclares tes lieux
        </h3>
        <p className="mt-4 max-w-3xl text-lg text-gris">
          C&apos;est toi qui indiqueras où tu as le droit d&apos;exercer. Les élèves ne pourront réserver que dans ces
          lieux.
        </p>
        <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {LIEUX_COACH.map((lieu) => (
            <li key={lieu.titre} className="border-t border-encre pt-4">
              <p className="titre text-lg">{lieu.titre}</p>
              <p className="mt-2 text-gris">{lieu.texte}</p>
            </li>
          ))}
        </ul>
        <Encadre titre="Et la salle de sport de ton client ?" className="mt-10">
          <p>
            Beaucoup de salles refusent les coachs extérieurs. Train Time ne promettra donc jamais à un élève une
            séance dans sa propre salle. Un réseau de salles partenaires est en projet : aucune salle n&apos;a signé
            aujourd&apos;hui.
          </p>
        </Encadre>
      </Section>

      <Section id="verification" noir>
        <TitreSection
          id="titre-verification"
          surNoir
          surtitre="Quatre temps"
          titre="Comment se passera le contrôle"
          intro="Le contrôle se fera une fois, avant la mise en ligne de ta fiche, puis à chaque renouvellement de pièce."
        />
        <Etapes etapes={VERIFICATION} surNoir className="mt-10" />
      </Section>

      <Section id="coach-fondateur">
        <Carte className="sm:p-10">
          <Pastille>Prévu, à confirmer avant la bêta</Pastille>
          <div className="mt-5 grid gap-10 lg:grid-cols-2">
            <div>
              <TitreSection
                id="titre-coach-fondateur"
                titre="Le programme coach fondateur"
                intro="Les premiers coachs de la bêta seront appelés coachs fondateurs. Ils aideront à régler la plateforme avant l'ouverture au public."
              />
            </div>
            <div className="space-y-8">
              <div>
                <h3 className="text-lg font-bold">Ce qui est prévu pour eux</h3>
                <ul className="mt-3 space-y-2 text-gris">
                  {FONDATEUR.map((avantage) => (
                    <li key={avantage} className="flex gap-3">
                      <span aria-hidden="true" className="fond-degrade mt-2.5 h-1.5 w-4 shrink-0 rounded-full" />
                      <span>{avantage}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-lg font-bold">Ce qui te sera demandé</h3>
                <ul className="mt-3 space-y-2 text-gris">
                  {EN_ECHANGE.map((demande) => (
                    <li key={demande} className="flex gap-3">
                      <span aria-hidden="true" className="fond-degrade mt-2.5 h-1.5 w-4 shrink-0 rounded-full" />
                      <span>{demande}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <p className="text-gris">
                Ces avantages sont prévus, pas acquis : ils seront confirmés par écrit avant l&apos;ouverture de la
                bêta. Rien d&apos;autre n&apos;est promis, ni zone réservée, ni nombre d&apos;élèves.
              </p>
            </div>
          </div>
        </Carte>
      </Section>

      <Section id="questions-coachs" className="pt-0 sm:pt-0">
        <TitreSection
          id="titre-questions-coachs"
          surtitre="Réponses courtes"
          titre="Questions de coachs"
          intro="Les questions qui reviennent le plus. Les réponses décrivent ce qui est prévu."
        />
        <div className="mt-8 max-w-4xl border-t border-encre">
          {QUESTIONS_COACHS.map((question) => (
            <article key={question.id} className="border-b border-encre py-6">
              <h3 className="text-xl leading-snug font-bold">{question.question}</h3>
              <p className="mt-3 text-gris">{question.reponse}</p>
            </article>
          ))}
        </div>
        <p className="mt-6">
          <Link
            href="/questions-frequentes"
            className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
          >
            Lire toutes les questions fréquentes
          </Link>
        </p>
      </Section>

      <AppelListeAttente
        titre="Fais partie des premiers coachs"
        texte="Inscris-toi sur la liste d'attente en choisissant « Je suis coach ». On t'écrira pour te prévenir de l'ouverture. Rien d'autre."
        bouton="Rejoindre la liste d'attente coach"
        lienSecondaire={{ href: '/comment-ca-marche', libelle: 'Voir comment ça marche' }}
      />
    </>
  )
}
