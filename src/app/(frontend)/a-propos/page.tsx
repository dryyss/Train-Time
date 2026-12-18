import type { Metadata } from 'next'

import { AppelListeAttente } from '@/components/contenu/AppelListeAttente'
import { Encadre } from '@/components/contenu/Encadre'
import { EnTetePage } from '@/components/contenu/EnTetePage'
import { LIEN_LISTE_ATTENTE } from '@/components/contenu/liens'
import { LigneDuTemps, type Moment } from '@/components/contenu/LigneDuTemps'
import { Section } from '@/components/contenu/Section'
import { Bouton, Carte, TitreSection } from '@/components/ui'

import { metadonneesPage } from '../_contenu/site'

export const metadata: Metadata = metadonneesPage({
  titre: 'À propos : le projet et son calendrier',
  description:
    'Pourquoi Train Time et pour qui : le besoin des élèves et des coachs, la promesse, le calendrier. Bêta prévue en juin 2027, ouverture prévue en septembre 2027.',
  chemin: '/a-propos',
})

const BESOINS = [
  {
    qui: 'Côté élève',
    points: [
      "Difficile de savoir d'un coup d'œil si un coach est diplômé et en règle.",
      'Des prix et des disponibilités peu lisibles, souvent réglés par messages.',
      'Un paiement de la main à la main, sans recours simple si la séance n\'a pas lieu.',
      'La question du lieu : toutes les salles n\'acceptent pas les coachs extérieurs.',
    ],
  },
  {
    qui: 'Côté coach',
    points: [
      'Trouver des clients prend du temps et passe par les réseaux sociaux.',
      'Des annulations de dernière minute et des impayés.',
      "Pas d'outil simple pour l'agenda, l'encaissement et les reçus.",
    ],
  },
] as const

const PROMESSE = [
  {
    titre: 'Le bon coach',
    texte: 'Un coach dont le diplôme et la carte professionnelle ont été contrôlés avant la mise en ligne, dans le sport que tu cherches.',
  },
  {
    titre: 'Au bon créneau',
    texte: "Un agenda à jour : tu réserveras une heure précise, sans aller-retour de messages.",
  },
  {
    titre: 'Au bon endroit',
    texte: 'À domicile, en extérieur, en visio ou en salle, selon ce que le coach a déclaré.',
  },
] as const

const CALENDRIER: readonly Moment[] = [
  {
    quand: 'Fin 2026',
    datetime: '2026-12',
    titre: 'Le site et la liste d\'attente',
    texte: "Aujourd'hui, le service n'est pas ouvert. Ce site présente le projet et permet de s'inscrire pour être prévenu.",
  },
  {
    quand: 'Juin 2027',
    datetime: '2027-06',
    titre: 'La bêta',
    texte: 'Une période de test prévue avec les premiers coachs et les premiers élèves, pour régler la plateforme.',
  },
  {
    quand: 'Sept. 2027',
    datetime: '2027-09',
    titre: "L'ouverture en Île-de-France",
    texte: "L'ouverture au public est prévue en Île-de-France, en commençant par Paris et la petite couronne.",
  },
  {
    quand: 'Plus tard',
    titre: "D'autres régions, puis l'eSport",
    texte: "D'autres régions sont envisagées ensuite. Train Time eSport, pour le coaching de jeux vidéo, viendra plus tard.",
  },
]

const ENGAGEMENTS = [
  {
    titre: 'Pas de faux chiffres',
    texte: "Aucun compteur de coachs ou d'élèves tant qu'il n'y en a pas. Aucun avis inventé, aucun partenaire affiché sans signature.",
  },
  {
    titre: 'Des coachs contrôlés',
    texte: "Un coach ne sera visible qu'après contrôle de son diplôme et de sa carte professionnelle. Pas d'exception.",
  },
  {
    titre: 'Le moins de données possible',
    texte: "La liste d'attente ne sert qu'à te prévenir de l'ouverture. Aucun traceur publicitaire n'est posé sur ce site.",
  },
] as const

export default function APropos() {
  return (
    <>
      <EnTetePage
        nom="À propos"
        chemin="/a-propos"
        titre={
          <>
            Le projet <span className="texte-degrade">Train Time</span>
          </>
        }
        intro="Train Time mettra en relation des élèves et des coachs sportifs dont le diplôme et la carte professionnelle sont contrôlés, dans tous les sports. Voici d'où vient le projet, et où il en est."
        actions={
          <>
            <Bouton href={LIEN_LISTE_ATTENTE} variante="blanc">
              Rejoindre la liste d&apos;attente
            </Bouton>
            <Bouton href="#calendrier" variante="contour">
              Voir le calendrier
            </Bouton>
          </>
        }
      />

      <Section id="besoin">
        <TitreSection
          id="titre-besoin"
          surtitre="Le point de départ"
          titre="Un besoin des deux côtés"
          intro="Trouver un coach de confiance reste compliqué. Et pour un coach indépendant, trouver des clients l'est tout autant."
        />
        <ul className="mt-10 grid gap-5 md:grid-cols-2">
          {BESOINS.map((besoin, index) => (
            <Carte key={besoin.qui} balise="li">
              <span aria-hidden="true" className="titre chiffres text-5xl text-encre">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="titre mt-3 text-2xl">{besoin.qui}</h3>
              <ul className="mt-4 space-y-2 text-gris">
                {besoin.points.map((point) => (
                  <li key={point} className="flex gap-3">
                    <span aria-hidden="true" className="fond-degrade mt-2.5 h-1.5 w-4 shrink-0 rounded-full" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </Carte>
          ))}
        </ul>
      </Section>

      <Section id="promesse" noir>
        <TitreSection
          id="titre-promesse"
          surNoir
          surtitre="La promesse"
          titre="Le bon coach, au bon créneau, au bon endroit"
          intro="L'élève réservera et paiera en ligne. Le coach fixera son prix et sera payé après la séance. Train Time prendra une commission sur les séances."
        />
        <ol className="mt-10 grid gap-x-8 gap-y-8 md:grid-cols-3">
          {PROMESSE.map((point, index) => (
            <li key={point.titre} className="border-t border-gris pt-5">
              <span aria-hidden="true" className="titre chiffres texte-degrade block w-fit text-6xl">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="titre mt-3 text-xl wrap-anywhere sm:text-2xl">{point.titre}</h3>
              <p className="mt-3 text-brume">{point.texte}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="calendrier">
        <TitreSection
          id="titre-calendrier"
          surtitre="Dans l'ordre"
          titre="Le calendrier prévu"
          intro="Ces dates sont des objectifs. Elles peuvent évoluer : mieux vaut décaler une ouverture que l'ouvrir avec des recherches qui ne renvoient personne."
        />
        <LigneDuTemps moments={CALENDRIER} className="mt-10" />
      </Section>

      <Section id="porteur" noir>
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <TitreSection
              id="titre-porteur"
              surNoir
              surtitre="Un développeur indépendant"
              titre="Qui porte le projet"
              intro="Train Time est porté par un développeur web indépendant, qui construit lui-même la plateforme."
            />
            <div className="mt-5 space-y-3 text-brume">
              <p>
                Il n&apos;y a pas de grande équipe derrière ce site. La personne qui écrit le code est aussi celle qui
                échange avec les coachs et qui répondra aux premiers utilisateurs.
              </p>
              <p>
                La société qui exploitera le service n&apos;est pas encore créée. Les mentions légales seront
                complétées à sa création, et les textes juridiques seront relus par un avocat avant l&apos;ouverture.
              </p>
            </div>
          </div>
          <ul className="grid gap-y-7">
            {ENGAGEMENTS.map((engagement) => (
              <li key={engagement.titre} className="border-t border-gris pt-5">
                <h3 className="titre text-xl wrap-anywhere">{engagement.titre}</h3>
                <p className="mt-3 text-brume">{engagement.texte}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="suite-du-projet">
        <div className="grid gap-10 lg:grid-cols-2">
          <TitreSection
            id="titre-suite-du-projet"
            surtitre="Pour aller plus loin"
            titre="La suite"
            intro="Le détail du fonctionnement, la page pour les coachs et les projets prévus après l'ouverture."
          />
          <div className="space-y-6">
            <Encadre titre="Tu veux comprendre le fonctionnement">
              <p>
                <Bouton href="/comment-ca-marche" variante="contour" className="mt-1">
                  Voir comment ça marche
                </Bouton>
              </p>
            </Encadre>
            <Encadre titre="Tu es coach">
              <p>
                <Bouton href="/devenir-coach" variante="contour" className="mt-1">
                  Voir la page pour les coachs
                </Bouton>
              </p>
            </Encadre>
            <Encadre titre="Tu veux savoir ce qui viendra ensuite">
              <p>
                <Bouton href="/bientot" variante="contour" className="mt-1">
                  Voir ce qui arrivera plus tard
                </Bouton>
              </p>
            </Encadre>
          </div>
        </div>
      </Section>

      <AppelListeAttente lienSecondaire={{ href: '/questions-frequentes', libelle: 'Lire les questions fréquentes' }} />
    </>
  )
}
