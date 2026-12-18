import Image from 'next/image'
import Link from 'next/link'

import { Conteneur, TitreSection } from '@/components/ui'

/** Exemples de disciplines, pour situer. Aucune n'est encore disponible. */
const EXEMPLES = [
  'Musculation',
  'Course à pied',
  'Boxe',
  'Yoga',
  'Natation',
  'Tennis',
  'Pilates',
  'Escalade',
  'Danse',
  'Arts martiaux',
] as const

const AMBIANCES = [
  { src: '/photos/sport-course.jpg', nom: 'Course à pied' },
  { src: '/photos/sport-boxe.jpg', nom: 'Boxe' },
  { src: '/photos/sport-muscu.jpg', nom: 'Musculation' },
  { src: '/photos/sport-yoga.jpg', nom: 'Yoga' },
  { src: '/photos/lieu-exterieur.jpg', nom: 'En extérieur' },
  { src: '/photos/lieu-salle.jpg', nom: 'En salle' },
] as const

export function Sports() {
  const bande = [...AMBIANCES, ...AMBIANCES]

  return (
    <section id="sports" aria-labelledby="titre-sports" className="scroll-mt-6 overflow-hidden bg-noir py-14 text-blanc sm:py-20">
      <Conteneur>
        <TitreSection
          id="titre-sports"
          surNoir
          surtitre="Du débutant au compétiteur"
          titre="Tous les sports"
          intro="Train Time est pensé pour tous les sports, y compris les disciplines rares, et pour tous les niveaux."
        />
      </Conteneur>

      <div className="rail-sports relative mt-10 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_5%,black_95%,transparent)]">
        <ul className="bande-sports flex w-max gap-3 px-4 hover:[animation-play-state:paused] sm:px-6" aria-hidden="true">
          {bande.map((photo, index) => (
            <li key={`${photo.nom}-${index}`} className="relative h-80 w-56 shrink-0 overflow-hidden rounded-carte sm:h-96 sm:w-64">
              <Image src={photo.src} alt="" fill sizes="16rem" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <p className="titre absolute inset-x-4 bottom-4 text-2xl">{photo.nom}</p>
            </li>
          ))}
        </ul>
      </div>

      <Conteneur>
        <p className="mt-4 text-sm text-brume">Images d&apos;ambiance. Aucune séance n&apos;est encore réservable.</p>
        <ul className="mt-8 flex flex-wrap gap-2">
          {EXEMPLES.map((sport) => (
            <li key={sport}>
              <Link
                href="#liste-attente"
                className="inline-flex min-h-11 items-center rounded-full border border-white/40 px-4 font-semibold hover:border-blanc hover:bg-white/10"
              >
                {sport}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="#liste-attente"
              className="inline-flex min-h-11 items-center rounded-full border border-dashed border-brume px-4 text-brume hover:border-blanc hover:text-blanc"
            >
              et ton sport
            </Link>
          </li>
        </ul>
        <p className="mt-6 max-w-2xl text-brume">
          Ce sont des exemples : aucun sport n&apos;est encore réservable. Au lancement, l&apos;effort portera sur
          quelques disciplines très demandées à Paris et en petite couronne, pour que chaque recherche renvoie
          plusieurs coachs. La liste réelle dépendra des coachs inscrits.
        </p>
        <p className="mt-3 max-w-2xl text-brume">
          Indique ton sport dans le formulaire pour être prévenu quand il sera proposé.
        </p>
      </Conteneur>
    </section>
  )
}
