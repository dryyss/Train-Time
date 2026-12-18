import type { Metadata } from 'next'

import { AppelListeAttente } from '@/components/contenu/AppelListeAttente'
import { Encadre } from '@/components/contenu/Encadre'
import { EnTetePage } from '@/components/contenu/EnTetePage'
import { LIEN_LISTE_ATTENTE } from '@/components/contenu/liens'
import { Section } from '@/components/contenu/Section'
import { Bouton, Carte, Pastille, TitreSection } from '@/components/ui'

import { metadonneesPage } from '../_contenu/site'

export const metadata: Metadata = metadonneesPage({
  titre: 'Bientôt : coach IA, eSport, applications mobiles',
  description:
    "Après l'ouverture de Train Time : un coach IA, Train Time eSport, des applications mobiles et des salles partenaires. Des projets, sans date ni prix.",
  chemin: '/bientot',
})

const PREMIERE_VERSION = [
  { titre: 'Trouver', texte: 'Un coach par sport, par ville et par lieu de séance.' },
  { titre: 'Réserver', texte: 'Un créneau précis, dans un lieu déclaré par le coach.' },
  { titre: 'Payer', texte: 'En ligne à la réservation. Le coach sera payé après la séance.' },
] as const

const PROJETS = [
  {
    id: 'coach-ia',
    titre: 'Coach IA',
    resume:
      "Un assistant d'entraînement et de nutrition, par abonnement, pour t'accompagner entre deux séances.",
    points: [
      "Ce sera une intelligence artificielle, et ce sera écrit clairement : tu sauras toujours que tu échanges avec un programme, pas avec une personne.",
      'Il complétera le coach sans le remplacer.',
      'Il ne donnera aucun conseil médical et ne posera aucun diagnostic.',
      'Son cadre sera relu par un avocat avant sa sortie. Son prix n\'est pas fixé.',
    ],
  },
  {
    id: 'esport',
    titre: 'Train Time eSport',
    resume: 'La même plateforme, appliquée au coaching de jeux vidéo.',
    points: [
      'Un seul compte pour le sport et pour l\'eSport.',
      'Le même principe : trouver un coach, réserver un créneau, payer en ligne.',
      "Rien n'est réservable aujourd'hui en eSport, et rien ne le sera à l'ouverture.",
    ],
  },
  {
    id: 'applications',
    titre: 'Applications mobiles',
    resume: 'Des applications pour iPhone et pour Android, après le site.',
    points: [
      'Au lancement, Train Time sera un site web pensé pour le téléphone.',
      "Tu pourras l'ajouter à ton écran d'accueil, sans rien télécharger dans une boutique d'applications.",
      'Les applications viendront ensuite.',
    ],
  },
  {
    id: 'salles-partenaires',
    titre: 'Salles partenaires',
    resume: 'De petites salles et des studios qui ouvriraient leurs heures creuses aux coachs.',
    points: [
      "Aucune salle n'est partenaire aujourd'hui : le réseau est à construire.",
      'Aucune salle ne sera affichée avant d\'avoir réellement signé.',
      'En attendant, une séance en salle ne sera proposée que si le coach a déclaré avoir le droit d\'y exercer.',
    ],
  },
] as const

export default function Bientot() {
  return (
    <>
      <EnTetePage
        nom="Bientôt"
        chemin="/bientot"
        etat="Projets prévus après l'ouverture"
        titre={
          <>
            Bientôt sur <span className="texte-degrade">Train Time</span>
          </>
        }
        intro="Quatre projets viendront après l'ouverture. Aucun ne fait partie de la première version, aucun n'a de date ni de prix. Les voici, dits simplement."
        actions={
          <>
            <Bouton href={LIEN_LISTE_ATTENTE} variante="blanc">
              Rejoindre la liste d&apos;attente
            </Bouton>
            <Bouton href="#projets" variante="contour">
              Voir les quatre projets
            </Bouton>
          </>
        }
      />

      <Section id="d-abord">
        <TitreSection
          id="titre-d-abord"
          surtitre="D'abord"
          titre="L'essentiel en premier"
          intro="La première version fera une seule chose, et devra la faire bien : mettre en relation un élève et un coach humain, dont le diplôme et la carte professionnelle ont été contrôlés."
        />
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {PREMIERE_VERSION.map((point, index) => (
            <Carte key={point.titre} balise="li">
              <span aria-hidden="true" className="titre chiffres text-5xl text-encre">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="titre mt-3 text-2xl">{point.titre}</h3>
              <p className="mt-3 text-gris">{point.texte}</p>
            </Carte>
          ))}
        </ol>
      </Section>

      <Section id="projets" noir>
        <TitreSection
          id="titre-projets"
          surNoir
          surtitre="Ensuite"
          titre="Quatre projets pour plus tard"
          intro="Ils viendront après l'ouverture, dans un ordre qui n'est pas arrêté."
        />
        <ol className="mt-10 grid gap-5 md:grid-cols-2">
          {PROJETS.map((projet, index) => (
            <Carte key={projet.id} balise="li" surNoir id={projet.id} className="scroll-mt-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span aria-hidden="true" className="titre chiffres texte-degrade block w-fit text-6xl">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <Pastille surNoir>À venir, après l&apos;ouverture</Pastille>
              </div>
              <h3 className="titre mt-4 text-xl wrap-anywhere sm:text-2xl">{projet.titre}</h3>
              <p className="mt-3 text-blanc">{projet.resume}</p>
              <ul className="mt-4 space-y-2 text-brume">
                {projet.points.map((point) => (
                  <li key={point} className="flex gap-3">
                    <span aria-hidden="true" className="fond-degrade mt-2.5 h-1.5 w-4 shrink-0 rounded-full" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </Carte>
          ))}
        </ol>
      </Section>

      <Section id="aussi-prevu">
        <div className="grid gap-10 lg:grid-cols-2">
          <TitreSection
            id="titre-aussi-prevu"
            surtitre="Aussi en préparation"
            titre="Et le Programme Duo ?"
            intro="Un coach sportif et un professionnel de la nutrition suivraient le même client, avec son accord. Lui aussi viendra après l'ouverture."
          />
          <div className="space-y-6">
            <Encadre titre="Le Programme Duo a sa page">
              <p>Le principe, ce que chacun y gagnerait et les deux règles déjà posées.</p>
              <p>
                <Bouton href="/programme-duo" variante="contour" className="mt-1">
                  Découvrir le Programme Duo
                </Bouton>
              </p>
            </Encadre>
            <Encadre titre="Pourquoi pas de dates ?">
              <p>
                Parce qu&apos;une date annoncée trop tôt est une promesse qu&apos;on ne sait pas encore tenir. Ces
                projets seront datés quand ils seront prêts à l&apos;être.
              </p>
            </Encadre>
          </div>
        </div>
      </Section>

      <AppelListeAttente lienSecondaire={{ href: '/comment-ca-marche', libelle: 'Voir comment ça marche' }} />
    </>
  )
}
