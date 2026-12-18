import Image from 'next/image'

import { Carte, Conteneur, Pastille, TitreSection } from '@/components/ui'

const LIEUX = [
  {
    titre: 'À domicile',
    texte: "Le coach se déplacera dans la zone qu'il a indiquée.",
    photo: '/photos/lieu-domicile.jpg',
    alt: 'Séance de renforcement dans un appartement.',
  },
  {
    titre: 'En extérieur',
    texte: 'Dans un parc ou sur un terrain, à convenir ensemble.',
    photo: '/photos/lieu-exterieur.jpg',
    alt: 'Échauffement à deux, dans un parc.',
  },
  {
    titre: 'En salle partenaire',
    texte:
      "De petites salles et des studios pourront ouvrir leurs heures creuses. Ce réseau est à construire : il n'existe pas encore.",
    etat: 'Réseau à construire',
    photo: '/photos/lieu-salle.jpg',
    alt: 'Entraînement dans un petit studio.',
  },
  {
    titre: 'En visio',
    texte: 'Le lien sera envoyé après la réservation.',
    photo: '/photos/lieu-visio.jpg',
    alt: 'Séance suivie depuis chez soi, sur un écran.',
  },
] as const

export function Lieux() {
  return (
    <section id="lieux" aria-labelledby="titre-lieux" className="scroll-mt-6 border-t border-white/10 bg-noir py-14 text-blanc sm:py-20">
      <Conteneur>
          <TitreSection
            id="titre-lieux"
            surNoir
            surtitre="Quatre lieux"
            titre="Là où tu t'entraînes"
            intro="Le lieu de la séance sera déclaré par le coach. Tu le choisiras au moment de réserver."
          />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2">
            {LIEUX.map((lieu, index) => (
              <Carte key={lieu.titre} balise="li" surNoir className="overflow-hidden p-0">
                <div className="relative h-56 sm:h-64">
                  <Image src={lieu.photo} alt={lieu.alt} fill sizes="(min-width: 640px) 45vw, 100vw" className="object-cover" />
                </div>
                <div className="p-6">
                <span aria-hidden="true" className="titre chiffres text-3xl text-brume">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="titre mt-3 text-xl">{lieu.titre}</h3>
                <p className="mt-3 text-brume">{lieu.texte}</p>
                {'etat' in lieu ? (
                  <Pastille surNoir className="mt-4">
                    {lieu.etat}
                  </Pastille>
                ) : null}
                </div>
              </Carte>
            ))}
          </ul>
          <div className="mt-10 max-w-3xl border-l-4 border-blanc pl-5">
            <h3 className="font-semibold text-blanc">Et dans ta salle de sport ?</h3>
            <p className="mt-2 text-brume">
              Beaucoup de salles refusent les coachs extérieurs. Train Time ne promet donc jamais une séance dans ta
              salle : une séance dans une salle ne sera proposée que si le coach a déclaré avoir le droit d&apos;y
              exercer.
            </p>
          </div>
      </Conteneur>
    </section>
  )
}
