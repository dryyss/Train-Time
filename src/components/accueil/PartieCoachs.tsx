import Image from 'next/image'

import { Bouton, TitreSection } from '@/components/ui'
import { Fleche } from '@/components/ui/Fleche'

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
    <section id="coachs" aria-labelledby="titre-coachs" className="bg-noir text-blanc">
      <div className="grid md:grid-cols-2">
        <div className="relative min-h-72">
          <Image src="/photos/studio/duo.webp" alt="Une coach et un coureur sur une piste." fill unoptimized className="object-cover" />
        </div>
        <div className="px-[5.5vw] py-12 lg:py-[7vw]">
          <TitreSection
            id="titre-coachs"
            surNoir
            surtitre="Côté coach"
            titre="Plus de temps sur le terrain"
            intro="Fixe ton prix, ouvre tes créneaux et retrouve tes paiements au même endroit."
          />
          <p className="mt-5 max-w-xl text-brume">
            Ton profil ne sera visible qu’après contrôle de ton diplôme, de ta carte professionnelle et de ton attestation d’assurance.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Bouton href="/devenir-coach" variante="blanc">Découvrir l’espace coach <Fleche /></Bouton>
            <Bouton href="#liste-attente" variante="contour">Rejoindre la liste d&apos;attente coach</Bouton>
          </div>
        </div>
      </div>
      <ul className="site-large grid gap-7 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {POINTS.map((point) => (
          <li key={point.titre} className="border-t border-gris pt-5">
            <h3 className="text-xl font-bold">{point.titre}</h3>
            <p className="mt-3 text-brume">{point.texte}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
