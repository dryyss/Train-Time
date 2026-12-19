import Image from 'next/image'
import Link from 'next/link'

import { Fleche } from '@/components/ui/Fleche'

const AMBIANCES = [
  { photo: 'boxe', nom: 'Boxe anglaise', slug: 'boxe-anglaise' },
  { photo: 'tennis', nom: 'Tennis', slug: 'tennis' },
  { photo: 'musculation', nom: 'Musculation', slug: 'musculation' },
  { photo: 'yoga', nom: 'Yoga', slug: 'yoga' },
  { photo: 'course', nom: 'Running', slug: 'course-a-pied' },
] as const

export function Sports() {
  return (
    <section id="sports" aria-labelledby="titre-sports" className="site-large py-[clamp(39px,4.4vw,80px)]">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <h2 id="titre-sports" className="titre text-[clamp(27px,7.4vw,42px)] md:text-[clamp(39px,4vw,72px)]">
          Choisis ton sport<span className="text-orange">.</span>
        </h2>
        <Link href="/sports" className="flex min-h-11 items-center gap-1 border-b text-xs font-semibold hover:text-braise sm:gap-3 sm:text-sm">
          Tous les sports <Fleche />
        </Link>
      </div>
      <ul className="flex snap-x snap-mandatory gap-[clamp(12px,1.3vw,26px)] overflow-x-auto pb-2 max-[900px]:-mr-[4vw] max-[900px]:pr-[4vw] min-[901px]:grid min-[901px]:grid-cols-5">
        {AMBIANCES.map(({ nom, slug, photo }) => (
          <li key={slug} className="shrink-0 snap-start max-[901px]:w-[clamp(180px,53vw,250px)]">
            <Link
              href={`/coachs?sport=${slug}`}
              className="group relative isolate flex aspect-[0.87] items-end overflow-hidden rounded-carte bg-noir p-[clamp(14px,1.45vw,28px)] text-blanc focus-visible:outline-offset-[-5px]"
            >
              <Image
                src={`/photos/studio/${photo}.webp`}
                alt=""
                fill
                unoptimized
                className="absolute -z-10 object-cover object-[76%_center] transition-transform duration-700 motion-safe:group-hover:scale-105"
              />
              <span className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 to-transparent to-60%" />
              <span className="absolute top-4 right-4 grid size-9 place-items-center rounded-full border border-white/50 bg-black/20 backdrop-blur-sm group-hover:bg-orange group-hover:text-noir">
                <Fleche />
              </span>
              <span className="titre text-[clamp(21px,1.9vw,34px)]">{nom}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-gris">
        Ouverture prévue en septembre 2027 en Île-de-France. Ton sport manque ?{' '}
        <Link href="#liste-attente" className="font-semibold underline underline-offset-4">Indique-le sur la liste d’attente.</Link>
      </p>
    </section>
  )
}
