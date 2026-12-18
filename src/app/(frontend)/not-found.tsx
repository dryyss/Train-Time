import type { Metadata } from 'next'

import { Bouton, Conteneur, TitreSection } from '@/components/ui'

export const metadata: Metadata = { title: 'Page introuvable' }

export default function PageIntrouvable() {
  return (
    <Conteneur className="max-w-3xl py-16 sm:py-24">
      <p aria-hidden="true" className="titre chiffres text-[clamp(4rem,18vw,9rem)]">
        404
      </p>
      <TitreSection
        niveau="h1"
        titre="Page introuvable"
        intro="Cette page n'existe pas ou a changé d'adresse. Vérifie l'adresse, ou repars de l'accueil."
        className="mt-4"
      />
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Bouton href="/">Revenir à l&apos;accueil</Bouton>
        <Bouton href="/questions-frequentes" variante="contour">
          Lire les questions fréquentes
        </Bouton>
      </div>
    </Conteneur>
  )
}
