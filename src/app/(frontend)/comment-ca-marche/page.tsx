import type { Metadata } from 'next'

import { AppelListeAttente } from '@/components/contenu/AppelListeAttente'
import { Encadre } from '@/components/contenu/Encadre'
import { EnTetePage } from '@/components/contenu/EnTetePage'
import { Etapes, type Etape } from '@/components/contenu/Etapes'
import { LIEN_LISTE_ATTENTE } from '@/components/contenu/liens'
import { LigneDuTemps, type Moment } from '@/components/contenu/LigneDuTemps'
import { Section } from '@/components/contenu/Section'
import { Bouton, Carte, Pastille, TitreSection } from '@/components/ui'

import { metadonneesPage } from '../_contenu/site'

export const metadata: Metadata = metadonneesPage({
  titre: "Comment ça marche : trouver, réserver, s'entraîner",
  description:
    'Chercher un coach par sport, ville et lieu, réserver un créneau, payer en ligne : le fonctionnement prévu de Train Time. Le coach sera payé après la séance.',
  chemin: '/comment-ca-marche',
})

const ETAPES_ELEVE: readonly Etape[] = [
  {
    titre: 'Je trouve',
    texte:
      'Tu chercheras un coach par sport, par ville et par lieu de séance. Tu compareras les fiches avant de choisir.',
    points: [
      'Le diplôme et la carte professionnelle contrôlés avant la mise en ligne.',
      'Le prix de la séance, fixé par le coach.',
      'Les lieux où le coach a déclaré pouvoir exercer.',
    ],
  },
  {
    titre: 'Je réserve',
    texte:
      "Tu choisiras ton créneau et ton lieu, puis tu paieras en ligne. Avant de payer, tu verras le coach, la date, l'heure, le lieu, le prix et la règle d'annulation.",
    creneaux: ['07:00', '12:30', '18:00', '20:15'],
  },
  {
    titre: "Je m'entraîne",
    texte:
      "La séance aura lieu à l'endroit et à l'heure réservés. Pour une séance à domicile, ton adresse ne sera montrée au coach qu'après la réservation.",
  },
  {
    titre: 'Je donne mon avis',
    texte:
      'Après la séance, tu pourras laisser un avis sur ton coach. Les avis seront réservés aux élèves qui ont payé une séance, et le coach pourra y répondre publiquement.',
  },
]

const ETAPES_COACH: readonly Etape[] = [
  {
    titre: 'Je crée mon profil',
    texte:
      'Tu rempliras ta présentation, tes disciplines, ton prix, ta zone de déplacement et les lieux où tu as le droit de donner tes séances.',
  },
  {
    titre: 'Je fais contrôler mes pièces',
    texte:
      "Tu déposeras ton diplôme, ta carte professionnelle d'éducateur sportif et ton attestation d'assurance. Ton profil ne sera visible qu'une fois ces pièces contrôlées.",
  },
  {
    titre: "J'ouvre mes créneaux",
    texte:
      "Tu indiqueras tes disponibilités et tes congés dans ton agenda. Les élèves ne pourront réserver que les créneaux que tu as ouverts.",
  },
  {
    titre: 'Je suis payé après la séance',
    texte:
      "L'élève paiera en ligne à la réservation. Une fois la séance passée et confirmée, le montant sera versé sur ton compte bancaire, commission déduite.",
  },
]

const LIEUX = [
  {
    titre: 'À domicile',
    texte:
      "Le coach se déplacera chez toi, dans la zone de déplacement qu'il a indiquée sur sa fiche. Si ton adresse est en dehors de cette zone, la séance à domicile ne te sera pas proposée.",
    precision: "Ton adresse ne sera transmise au coach qu'après la réservation.",
  },
  {
    titre: 'En extérieur',
    texte:
      "Dans un parc, sur un terrain ou sur un parcours. Le point de rendez-vous sera convenu entre toi et le coach, parmi les secteurs qu'il a déclarés.",
    precision: 'Le lieu dépendra de la discipline et de la météo.',
  },
  {
    titre: 'En salle partenaire',
    texte:
      "De petites salles et des studios pourront ouvrir leurs heures creuses aux coachs. Ce lieu ne sera proposé que lorsqu'une salle aura réellement signé.",
    precision: "Aucune salle n'est partenaire aujourd'hui.",
    etat: 'Réseau à construire',
  },
  {
    titre: 'En visio',
    texte:
      'La séance se fera à distance, depuis chez toi. Le lien sera envoyé après la réservation. Ce lieu ne dépendra pas de ta ville.',
    precision: 'Possible dès qu\'un coach le proposera.',
  },
] as const

const PAIEMENT: readonly Moment[] = [
  {
    quand: 'Avant',
    titre: 'Tu paies en ligne, à la réservation',
    texte:
      "Tu paieras au moment de réserver. Le prix affiché sur la fiche du coach sera le prix payé : aucun frais ne s'ajoutera à la dernière étape.",
  },
  {
    quand: 'Pendant',
    titre: 'La séance a lieu',
    texte:
      "Aucun paiement de la main à la main. L'élève et le coach n'auront pas à parler d'argent le jour de la séance.",
  },
  {
    quand: 'Après',
    titre: 'Le coach est payé',
    texte:
      "Le coach sera payé après la séance, une fois celle-ci confirmée. Train Time prendra sa commission sur la part du coach, pas sur l'élève.",
  },
]

const NIVEAUX_ANNULATION = [
  {
    titre: 'Souple',
    texte: "Le niveau le plus arrangeant pour l'élève : il laissera le plus de temps pour annuler et être remboursé.",
  },
  {
    titre: 'Modérée',
    texte: "Un niveau intermédiaire, qui partagera l'effort entre l'élève et le coach.",
  },
  {
    titre: 'Stricte',
    texte: 'Le niveau qui protégera le plus le temps réservé par le coach en cas d\'annulation tardive.',
  },
] as const

export default function CommentCaMarche() {
  return (
    <>
      <EnTetePage
        nom="Comment ça marche"
        chemin="/comment-ca-marche"
        titre={
          <>
            Je trouve, je réserve, <span className="texte-degrade">je m&apos;entraîne</span>
          </>
        }
        intro="Train Time n'est pas encore ouvert. Voici, étape par étape, comment se passera une séance : pour toi si tu cherches un coach, et pour toi si tu es coach."
        actions={
          <>
            <Bouton href={LIEN_LISTE_ATTENTE} variante="blanc">
              Rejoindre la liste d&apos;attente
            </Bouton>
            <Bouton href="#cote-coach" variante="contour">
              Voir le parcours du coach
            </Bouton>
          </>
        }
        reperes={[
          { chiffre: '01', libelle: 'Trouver un coach' },
          { chiffre: '02', libelle: 'Réserver et payer en ligne' },
          { chiffre: '03', libelle: "S'entraîner" },
          { chiffre: '04', libelle: 'Donner son avis' },
        ]}
      />

      <Section id="cote-eleve">
        <TitreSection
          id="titre-cote-eleve"
          surtitre="Tu cherches un coach"
          titre="Quatre temps côté élève"
          intro="De la recherche à l'avis, tout se passera au même endroit. Les comptes seront réservés aux personnes de 18 ans ou plus."
        />
        <Etapes etapes={ETAPES_ELEVE} className="mt-10" />
      </Section>

      <Section id="cote-coach" noir>
        <TitreSection
          id="titre-cote-coach"
          surNoir
          surtitre="Tu es coach"
          titre="Quatre temps côté coach"
          intro="Tu fixeras ton prix, tes lieux et tes horaires. Train Time s'occupera de la réservation et de l'encaissement."
        />
        <Etapes etapes={ETAPES_COACH} surNoir className="mt-10" />
        <Bouton href="/devenir-coach" variante="blanc" className="mt-8">
          Voir la page pour les coachs
        </Bouton>
      </Section>

      <Section id="lieux">
        <TitreSection
          id="titre-lieux"
          surtitre="Quatre lieux"
          titre="Où se passera la séance"
          intro="Le lieu sera toujours déclaré par le coach. Tu choisiras parmi ses lieux au moment de réserver."
        />
        <ul className="mt-10 grid gap-5 md:grid-cols-2">
          {LIEUX.map((lieu, index) => (
            <Carte key={lieu.titre} balise="li" className="grid gap-x-6 gap-y-3 sm:grid-cols-[auto_minmax(0,1fr)]">
              <span aria-hidden="true" className="titre chiffres text-5xl text-encre">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className="titre text-xl sm:text-2xl">{lieu.titre}</h3>
                <p className="mt-3 text-gris">{lieu.texte}</p>
                <p className="mt-3 font-semibold text-encre">{lieu.precision}</p>
                {'etat' in lieu ? <Pastille className="mt-4">{lieu.etat}</Pastille> : null}
              </div>
            </Carte>
          ))}
        </ul>
        <Encadre titre="Et dans ta salle de sport ?" className="mt-10">
          <p>
            Beaucoup de salles refusent les coachs extérieurs. Train Time ne promettra donc jamais une séance dans ta
            salle. Une séance dans une salle ne sera proposée que si le coach a déclaré avoir le droit d&apos;y exercer.
            Sinon, tu pourras choisir le domicile, l&apos;extérieur ou la visio, selon ce que le coach propose.
          </p>
        </Encadre>
      </Section>

      <Section id="paiement" noir>
        <TitreSection
          id="titre-paiement"
          surNoir
          surtitre="Trois moments"
          titre="Le paiement"
          intro="Tu paies en ligne à la réservation, le coach est payé après la séance."
        />
        <LigneDuTemps moments={PAIEMENT} surNoir className="mt-10" />
        <Encadre titre="Qui paie quoi ?" surNoir className="mt-10">
          <p>
            Le coach fixera son prix. L&apos;élève paiera le prix affiché, sans frais ajoutés. Train Time prendra une
            commission sur les séances, réduite quand le coach amène ses propres clients. Les taux seront annoncés avant
            l&apos;ouverture.
          </p>
        </Encadre>
      </Section>

      <Section id="annulation">
        <TitreSection
          id="titre-annulation"
          surtitre="Trois niveaux"
          titre="Les règles d'annulation"
          intro="La règle d'annulation sera choisie par le coach parmi trois niveaux : souple, modérée, stricte. Tu la verras sur sa fiche et avant de payer."
        />
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {NIVEAUX_ANNULATION.map((niveau, index) => (
            <Carte key={niveau.titre} balise="li">
              <span aria-hidden="true" className="titre chiffres text-4xl text-encre">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="titre mt-3 text-2xl">{niveau.titre}</h3>
              <p className="mt-3 text-gris">{niveau.texte}</p>
            </Carte>
          ))}
        </ul>
        <div className="mt-8 max-w-3xl space-y-3 text-gris">
          <p>
            Le niveau choisi fixera ce qui te sera remboursé si tu annules. Si le coach ne vient pas, tu seras remboursé.
            En cas de désaccord, tu pourras ouvrir un litige depuis la séance.
          </p>
          <p>
            Le détail de chaque niveau sera écrit dans les conditions générales. Elles sont encore en cours de
            validation : rien n&apos;est arrêté.
          </p>
        </div>
      </Section>

      <AppelListeAttente lienSecondaire={{ href: '/questions-frequentes', libelle: 'Lire les questions fréquentes' }} />
    </>
  )
}
