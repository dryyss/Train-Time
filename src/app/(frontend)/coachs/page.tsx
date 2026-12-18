import type { Metadata } from 'next'

import { lireCriteres, type ParametresAdresse } from '@/components/recherche/criteres'
import { PageRecherche } from '@/components/recherche/PageRecherche'

import { metadonneesPage } from '../_contenu/site'

type Props = { searchParams: Promise<ParametresAdresse> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const criteres = lireCriteres('coachs', await searchParams)
  return metadonneesPage({
    titre: 'Trouver un coach sportif en Île-de-France',
    description:
      'Cherche un coach sportif par sport, par ville et par lieu de séance : à domicile, en extérieur, dans une salle ou en visio. Diplôme et carte professionnelle contrôlés par Train Time.',
    chemin: '/coachs',
    // Une page de résultats filtrés n'est jamais indexée : seule la recherche sans filtre a une adresse canonique.
    jamaisIndexee: criteres.filtree,
  })
}

/** Recherche de coachs sportifs. Formulaire en GET : il marche sans JavaScript et l'adresse se partage. */
export default async function PageCoachs({ searchParams }: Props) {
  return <PageRecherche mode="coachs" parametres={await searchParams} />
}
