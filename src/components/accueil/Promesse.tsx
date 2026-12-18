import Image from 'next/image'

import { Bouton, Conteneur, Pastille } from '@/components/ui'

const JALONS = [
  { quand: 'Juin 2027', datetime: '2027-06', quoi: 'Bêta prévue avec les premiers coachs' },
  { quand: 'Sept. 2027', datetime: '2027-09', quoi: 'Ouverture prévue en Île-de-France' },
] as const

export function Promesse() {
  return (
    <section aria-labelledby="titre-promesse" className="relative isolate -mt-[var(--entete)] bg-noir text-blanc lg:min-h-svh">
      <div className="relative h-[46svh] min-h-72 overflow-hidden sm:h-[52svh] lg:absolute lg:inset-0 lg:h-auto lg:min-h-0">
        <Image
          src="/photos/hero-entrainement.jpg"
          alt="Une coureuse en plein effort, au crépuscule."
          fill
          priority
          sizes="100vw"
          className="photo-derive object-cover object-[center_40%] lg:object-[42%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-noir via-black/15 to-black/25 lg:bg-gradient-to-t lg:from-black lg:via-black/45 lg:to-black/15" />
      </div>

      <Conteneur className="relative flex flex-col justify-end py-10 sm:py-12 lg:min-h-svh lg:py-0 lg:pt-[calc(var(--entete)+1.25rem)] lg:pb-10">
        <div className="entree max-w-3xl">
          <Pastille surNoir>Le service n&apos;est pas encore ouvert</Pastille>
          <h1 id="titre-promesse" className="titre mt-5 text-[clamp(2.05rem,6.2vh,4.75rem)] lg:mt-6">
            Le bon coach, au bon créneau, <span className="texte-degrade texte-vivant">au bon endroit</span>
          </h1>
          <p className="entree mt-5 max-w-xl text-base text-blanc/90 sm:text-lg lg:mt-6 [animation-delay:120ms]">
            Train Time mettra en relation des élèves et des coachs sportifs dont le diplôme et la carte
            professionnelle sont contrôlés, dans tous les sports. Tu réserveras ton créneau et tu paieras en ligne.
            Inscris-toi pour être prévenu de l&apos;ouverture.
          </p>
          <div className="entree mt-6 flex flex-col gap-3 sm:flex-row lg:mt-8 [animation-delay:220ms]">
            <Bouton href="#liste-attente" variante="blanc">
              Rejoindre la liste d&apos;attente
            </Bouton>
            <Bouton href="#comment-ca-marche" variante="contour">
              Voir comment ça marche
            </Bouton>
          </div>
        </div>

        <dl className="entree mt-8 grid max-w-xl gap-5 border-t border-white/20 pt-5 sm:grid-cols-2 sm:gap-6 lg:mt-8 lg:pt-5 [animation-delay:320ms]">
          {JALONS.map((jalon) => (
            <div key={jalon.datetime}>
              <dt className="titre chiffres text-[clamp(1.5rem,4vw,2.75rem)]">
                <time dateTime={jalon.datetime}>{jalon.quand}</time>
              </dt>
              <dd className="mt-1.5 text-sm text-blanc/75 sm:mt-2 sm:text-base">{jalon.quoi}</dd>
            </div>
          ))}
        </dl>
      </Conteneur>
    </section>
  )
}
