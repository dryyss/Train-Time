import Image from 'next/image'

import { Bouton, Conteneur, TitreSection } from '@/components/ui'

const POINTS = [
  {
    titre: 'Tu fixes ton prix',
    texte: "L'élève paiera le prix que tu affiches, sans frais ajoutés.",
  },
  {
    titre: 'Une commission sur les séances',
    texte:
      'Train Time prendra une commission sur les séances payées, réduite quand tu amènes tes propres clients. Les taux seront annoncés avant l\'ouverture.',
  },
  {
    titre: 'Payé après la séance',
    texte: "L'élève paiera en ligne à la réservation. Ton versement suivra la séance.",
  },
  {
    titre: 'Tes outils',
    texte: 'Sont prévus : une page publique avec ton lien de réservation, un agenda, le paiement en ligne et des reçus.',
  },
] as const

export function PartieCoachs() {
  return (
    <section id="coachs" aria-labelledby="titre-coachs" className="scroll-mt-6 bg-noir py-14 text-blanc sm:py-20">
      <Conteneur>
          <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center">
            <div>
              <div className="relative mb-8 aspect-[4/3] overflow-hidden rounded-carte">
                <Image
                  src="/photos/lieu-salle.jpg"
                  alt="Un coach accompagne un élève dans un studio."
                  fill
                  sizes="(min-width: 1024px) 36vw, 100vw"
                  className="object-cover"
                />
              </div>
              <TitreSection
                id="titre-coachs"
                surNoir
                surtitre="Bêta prévue en juin 2027"
                titre="Tu es coach ?"
                intro="Train Time t'amènera des élèves et te servira d'outil pour tes propres clients."
              />
              <p className="mt-5 text-brume">
                Pour être visible, tu devras fournir ton diplôme, ta carte professionnelle et ton attestation
                d&apos;assurance. Ton profil ne sera publié qu&apos;une fois ces pièces contrôlées.
              </p>
              <Bouton href="#liste-attente" variante="blanc" className="mt-8">
                Rejoindre la liste d&apos;attente coach
              </Bouton>
            </div>
            <ul className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
              {POINTS.map((point) => (
                <li key={point.titre} className="border-t border-gris pt-5">
                  <h3 className="titre text-xl">{point.titre}</h3>
                  <p className="mt-3 text-brume">{point.texte}</p>
                </li>
              ))}
            </ul>
          </div>
      </Conteneur>
    </section>
  )
}
