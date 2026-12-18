import type { Metadata } from 'next'

import { AppelListeAttente } from '@/components/contenu/AppelListeAttente'
import { Encadre } from '@/components/contenu/Encadre'
import { EnTetePage } from '@/components/contenu/EnTetePage'
import { LIEN_LISTE_ATTENTE } from '@/components/contenu/liens'
import { Section } from '@/components/contenu/Section'
import { Bouton, Carte, TitreSection } from '@/components/ui'

import { metadonneesPage } from '../_contenu/site'

export const metadata: Metadata = metadonneesPage({
  titre: 'Programme Duo : sport et nutrition, à venir',
  description:
    'Un coach sportif et un professionnel de la nutrition autour du même client : le Programme Duo de Train Time est en préparation. Découvre le principe.',
  chemin: '/programme-duo',
})

const GAINS = [
  {
    qui: 'Le client',
    gains: [
      'Un seul programme pour le sport et pour l\'alimentation.',
      'Un suivi partagé entre les deux professionnels, avec son accord.',
      'Un seul paiement.',
      'Le coach IA inclus pendant le programme, quand il existera.',
    ],
  },
  {
    qui: 'Le coach',
    gains: [
      'Des clients qui restent plus longtemps.',
      'Un badge Duo visible dans la recherche.',
      'Des clients envoyés par le professionnel de la nutrition.',
    ],
  },
  {
    qui: 'Le pro de la nutrition',
    gains: [
      'De nouveaux clients sans prospection.',
      "Un suivi coordonné avec le coach, avec l'accord du client.",
    ],
  },
  {
    qui: 'Train Time',
    gains: [
      'Des clients plus fidèles.',
      'Une offre que les simples annuaires de coachs ne proposent pas.',
    ],
  },
] as const

const REGLES = [
  {
    titre: "Aucune somme entre les deux pros",
    texte:
      "Aucune somme ne circulerait entre le coach et le professionnel de la nutrition. Chacun serait payé pour son propre travail, et aucun des deux ne serait rémunéré pour avoir envoyé un client à l'autre.",
  },
  {
    titre: "L'accord du client d'abord",
    texte:
      "Le partage du suivi demanderait l'accord du client. Sans cet accord, le coach et le professionnel de la nutrition ne verraient rien du suivi de l'autre.",
  },
] as const

const A_DECIDER = [
  'Les règles elles-mêmes : elles restent à valider par un avocat.',
  'La liste des professions de la nutrition concernées et le contrôle de leurs pièces.',
  'Le prix et la façon de payer.',
  'La date : aucune n\'est fixée, et le programme ne sera pas proposé à l\'ouverture.',
] as const

export default function ProgrammeDuo() {
  return (
    <>
      <EnTetePage
        nom="Programme Duo"
        chemin="/programme-duo"
        etat="Prévu, pas encore disponible"
        titre={
          <>
            Programme <span className="texte-degrade">Duo</span>
          </>
        }
        intro="Un coach sportif et un professionnel de la nutrition suivraient le même client, avec son accord. C'est un projet : il ne peut pas être réservé aujourd'hui."
        actions={
          <>
            <Bouton href={LIEN_LISTE_ATTENTE} variante="blanc">
              Rejoindre la liste d&apos;attente
            </Bouton>
            <Bouton href="#regles" variante="contour">
              Lire les deux règles
            </Bouton>
          </>
        }
        reperes={[
          { chiffre: '02', libelle: 'professionnels autour du même client' },
          { chiffre: '02', libelle: 'règles déjà posées, à valider' },
        ]}
      />

      <Section id="principe">
        <div className="grid gap-10 lg:grid-cols-2">
          <TitreSection
            id="titre-principe"
            surtitre="Le principe"
            titre="Deux métiers, un seul suivi"
            intro="Aujourd'hui, celui qui s'entraîne et se fait accompagner sur son alimentation a souvent deux interlocuteurs qui ne se parlent pas."
          />
          <div className="space-y-4 text-gris">
            <p className="text-lg text-encre">
              Avec le Programme Duo, un coach sportif et un professionnel de la nutrition s&apos;associeraient autour du
              même client. Chacun resterait dans son métier.
            </p>
            <p>
              Le coach s&apos;occuperait de l&apos;entraînement. Le professionnel de la nutrition s&apos;occuperait de
              l&apos;alimentation. Le client aurait un seul programme, et déciderait de ce que les deux professionnels
              partagent.
            </p>
            <p>
              Train Time ne promet aucun résultat et ne donne aucun conseil de santé. Les conseils viendraient des
              professionnels eux-mêmes, dans le cadre de leur métier.
            </p>
          </div>
        </div>
      </Section>

      <Section id="gains" noir>
        <TitreSection
          id="titre-gains"
          surNoir
          surtitre="Chacun doit y gagner"
          titre="Ce que chacun y gagnerait"
          intro="Le programme n'a de sens que si tout le monde y trouve son compte, à commencer par le client."
        />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2">
          {GAINS.map((ligne, index) => (
            <Carte key={ligne.qui} balise="li" surNoir>
              <span aria-hidden="true" className="titre chiffres text-3xl text-brume">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="titre mt-3 text-xl wrap-anywhere sm:text-2xl">{ligne.qui}</h3>
              <ul className="mt-4 space-y-2 text-brume">
                {ligne.gains.map((gain) => (
                  <li key={gain} className="flex gap-3">
                    <span aria-hidden="true" className="fond-degrade mt-2.5 h-1.5 w-4 shrink-0 rounded-full" />
                    <span>{gain}</span>
                  </li>
                ))}
              </ul>
            </Carte>
          ))}
        </ul>
      </Section>

      <Section id="regles">
        <TitreSection
          id="titre-regles"
          surtitre="Deux règles"
          titre="Les règles déjà posées"
          intro="Elles protègent le client. Elles restent à valider par un avocat avant toute mise en service."
        />
        <ol className="mt-10 grid gap-5 md:grid-cols-2">
          {REGLES.map((regle, index) => (
            <Carte key={regle.titre} balise="li">
              <span aria-hidden="true" className="titre chiffres text-6xl text-encre sm:text-7xl">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="titre mt-4 text-xl wrap-anywhere sm:text-2xl">{regle.titre}</h3>
              <p className="mt-3 text-gris">{regle.texte}</p>
            </Carte>
          ))}
        </ol>
        <div className="mt-10 grid gap-10 lg:grid-cols-2">
          <Encadre titre="Ce qui reste à décider">
            <ul className="space-y-2">
              {A_DECIDER.map((point) => (
                <li key={point} className="flex gap-3">
                  <span aria-hidden="true" className="fond-degrade mt-2.5 h-1.5 w-4 shrink-0 rounded-full" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </Encadre>
          <Encadre titre="Tu es professionnel de la nutrition ?">
            <p>
              Le Programme Duo n&apos;est pas ouvert, et il n&apos;est pas encore possible de s&apos;y inscrire. Ses
              conditions pour les professionnels de la nutrition seront précisées avant sa mise en service.
            </p>
          </Encadre>
        </div>
      </Section>

      <AppelListeAttente
        texte="Le Programme Duo viendra après l'ouverture. Laisse ton e-mail sur la liste d'attente : on t'écrira quand Train Time ouvrira. Rien d'autre."
        lienSecondaire={{ href: '/bientot', libelle: 'Voir ce qui arrivera plus tard' }}
      />
    </>
  )
}
