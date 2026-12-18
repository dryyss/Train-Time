import Image from 'next/image'

import { Carte, Conteneur, TitreSection } from '@/components/ui'

/** Créneaux d'exemple, purement décoratifs : aucune disponibilité réelle n'est affichée. */
const CRENEAUX = ['07:00', '12:30', '18:00', '20:15'] as const

const ETAPES = [
  {
    numero: '01',
    titre: 'Je trouve',
    photo: '/photos/lieu-exterieur.jpg',
    alt: "Deux personnes à l'entraînement dans un parc.",
    texte:
      'Tu chercheras un coach par sport, par ville et par lieu de séance. Chaque fiche montrera les diplômes contrôlés et le prix fixé par le coach.',
  },
  {
    numero: '02',
    titre: 'Je réserve',
    photo: '/photos/lieu-domicile.jpg',
    alt: "Une séance de renforcement à domicile, près d'une fenêtre.",
    texte:
      'Tu choisiras ton créneau et ton lieu, puis tu paieras en ligne. Le prix affiché sera le prix payé, sans frais ajoutés.',
    creneaux: true,
  },
  {
    numero: '03',
    titre: "Je m'entraîne",
    photo: '/photos/sport-boxe.jpg',
    alt: "Un boxeur à l'entraînement sur un sac.",
    texte:
      'Le coach sera payé après la séance. Tu pourras ensuite laisser un avis, réservé aux élèves qui ont payé une séance.',
  },
] as const

export function CommentCaMarche() {
  return (
    <section id="comment-ca-marche" aria-labelledby="titre-comment" className="scroll-mt-6 py-10 sm:py-14">
      <Conteneur>
        <TitreSection
          id="titre-comment"
          surtitre="Trois temps"
          titre="Comment ça marche"
          intro="Voici comment se passera une réservation à l'ouverture."
        />
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {ETAPES.map((etape) => (
            <Carte key={etape.numero} balise="li" className="flex flex-col overflow-hidden p-0">
              <div className="relative h-52 overflow-hidden">
                <Image
                  src={etape.photo}
                  alt={etape.alt}
                  fill
                  sizes="(min-width: 768px) 30vw, 100vw"
                  className="object-cover transition duration-700 hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-7">
              <span aria-hidden="true" className="titre chiffres text-5xl text-encre">
                {etape.numero}
              </span>
              <h3 className="titre mt-4 text-2xl">{etape.titre}</h3>
              <p className="mt-3 text-gris">{etape.texte}</p>
              {'creneaux' in etape ? (
                <ul aria-hidden="true" className="chiffres mt-auto flex flex-wrap gap-2 pt-5 text-sm font-semibold">
                  {CRENEAUX.map((creneau, index) => (
                    <li
                      key={creneau}
                      className={
                        index === 2
                          ? 'creneau-actif rounded-full border-2 border-noir bg-noir px-3 py-1 text-blanc'
                          : 'rounded-full border-2 border-trait px-3 py-1 text-gris'
                      }
                    >
                      {creneau}
                    </li>
                  ))}
                </ul>
              ) : null}
              </div>
            </Carte>
          ))}
        </ol>
      </Conteneur>
    </section>
  )
}
