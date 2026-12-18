import type { Metadata } from 'next'

import { AppelListeAttente } from '@/components/contenu/AppelListeAttente'
import { Encadre } from '@/components/contenu/Encadre'
import { EnTetePage } from '@/components/contenu/EnTetePage'
import { LIEN_LISTE_ATTENTE } from '@/components/contenu/liens'
import { LigneDuTemps, type Moment } from '@/components/contenu/LigneDuTemps'
import { Section } from '@/components/contenu/Section'
import { FAMILLES_DE_SPORTS } from '@/components/contenu/sports-familles'
import { Bouton, Carte, TitreSection } from '@/components/ui'

import { metadonneesPage } from '../_contenu/site'

export const metadata: Metadata = metadonneesPage({
  titre: 'Tous les sports : les disciplines prévues',
  description:
    'Musculation, boxe, course, tennis, danse, yoga : Train Time est pensé pour tous les sports. Au lancement, quelques disciplines à Paris et en petite couronne.',
  chemin: '/sports',
})

const OUVERTURE: readonly Moment[] = [
  {
    quand: 'Au lancement',
    titre: 'Quelques disciplines, une zone resserrée',
    texte:
      "L'effort portera sur quelques disciplines très demandées, à Paris et en petite couronne, pour que chaque recherche renvoie plusieurs coachs. Ces disciplines ne sont pas encore arrêtées.",
  },
  {
    quand: 'Ensuite',
    titre: 'Plus de disciplines, plus de villes',
    texte:
      "La liste s'élargira au reste de l'Île-de-France, puis à d'autres régions, sans date ferme. Les séances en visio ne dépendront pas de ta ville.",
  },
  {
    quand: 'Au fil du temps',
    titre: 'Les disciplines rares',
    texte:
      "Elles arriveront avec les coachs. Une discipline ne sera proposée que lorsqu'un coach diplômé, dont les pièces ont été contrôlées, l'enseignera sur Train Time.",
  },
]

/** Page « Tous les sports » : familles de disciplines, sans page par sport ni par ville (décision P11). */
export default function TousLesSports() {
  return (
    <>
      <EnTetePage
        nom="Tous les sports"
        chemin="/sports"
        titre={
          <>
            Tous les <span className="texte-degrade">sports</span>
          </>
        }
        intro="Train Time est pensé pour tous les sports et tous les niveaux, du débutant au compétiteur. Aucun sport n'est encore réservable : voici les familles de disciplines que la plateforme pourra accueillir."
        actions={
          <>
            <Bouton href={LIEN_LISTE_ATTENTE} variante="blanc">
              Indiquer mon sport sur la liste d&apos;attente
            </Bouton>
            <Bouton href="#ouverture" variante="contour">
              Voir ce qui ouvrira d&apos;abord
            </Bouton>
          </>
        }
      />

      <Section id="familles">
        <TitreSection
          id="titre-familles"
          surtitre="Dix familles"
          titre="Les familles de disciplines"
          intro="Ce sont des exemples pour situer, pas un catalogue. La liste réelle dépendra des coachs inscrits."
        />
        <ol className="mt-10 grid gap-5 md:grid-cols-2">
          {FAMILLES_DE_SPORTS.map((famille, index) => (
            <Carte key={famille.id} balise="li" id={famille.id} className="scroll-mt-6">
              <div className="flex items-start gap-4">
                <span aria-hidden="true" className="titre chiffres text-4xl text-encre sm:text-5xl">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <h3 className="titre text-xl wrap-anywhere lg:text-2xl">{famille.nom}</h3>
                  <p className="mt-2 text-gris">{famille.resume}</p>
                </div>
              </div>
              <ul className="mt-5 flex flex-wrap gap-2" aria-label={`Exemples : ${famille.nom}`}>
                {famille.disciplines.map((discipline) => (
                  <li key={discipline} className="rounded-full border border-encre px-3.5 py-1.5 font-semibold">
                    {discipline}
                  </li>
                ))}
              </ul>
            </Carte>
          ))}
        </ol>
      </Section>

      <Section id="ouverture" noir>
        <TitreSection
          id="titre-ouverture"
          surNoir
          surtitre="Dans l'ordre"
          titre="D'abord resserré, puis plus large"
          intro="Mieux vaut plusieurs coachs dans quelques disciplines qu'un seul coach dans chacune. L'ouverture se fera donc par étapes."
        />
        <LigneDuTemps moments={OUVERTURE} surNoir className="mt-10" />
      </Section>

      <Section id="ton-sport">
        <div className="grid gap-10 lg:grid-cols-2">
          <TitreSection
            id="titre-ton-sport"
            surtitre="Élèves et coachs"
            titre="Ton sport n'est pas dans la liste ?"
            intro="Il a sa place. Train Time n'est pas réservé à la remise en forme."
          />
          <div className="space-y-8">
            <Encadre titre="Tu cherches un coach">
              <p>
                Indique ton sport dans le formulaire de la liste d&apos;attente. Tu seras prévenu de l&apos;ouverture,
                et ta réponse aidera à choisir les premières disciplines.
              </p>
            </Encadre>
            <Encadre titre="Tu enseignes une discipline">
              <p>
                Si tu as le diplôme et la carte professionnelle qui te permettent de l&apos;encadrer, ta discipline
                pourra être proposée, même si elle est rare.
              </p>
              <p>
                <Bouton href="/devenir-coach" variante="contour" className="mt-2">
                  Voir la page pour les coachs
                </Bouton>
              </p>
            </Encadre>
            <p className="text-gris">
              Il n&apos;existe pas encore de page par sport ni par ville. Une telle page ne sera créée que lorsqu&apos;il
              y aura de vrais coachs à y afficher.
            </p>
          </div>
        </div>
      </Section>

      <AppelListeAttente lienSecondaire={{ href: '/comment-ca-marche', libelle: 'Voir comment ça marche' }} />
    </>
  )
}
