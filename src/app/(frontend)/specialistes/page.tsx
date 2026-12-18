import type { Metadata } from 'next'

import { lireCriteres, type ParametresAdresse } from '@/components/recherche/criteres'
import { PageRecherche } from '@/components/recherche/PageRecherche'

import { metadonneesPage } from '../_contenu/site'

type Props = { searchParams: Promise<ParametresAdresse> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const criteres = lireCriteres('specialistes', await searchParams)
  return metadonneesPage({
    titre: 'Trouver un diététicien, un psychologue ou un préparateur mental',
    description:
      'Cherche un diététicien, un psychologue ou un préparateur mental par métier, par ville et par lieu de rendez-vous : au cabinet, en visio ou à domicile. Justificatifs contrôlés par Train Time.',
    chemin: '/specialistes',
    jamaisIndexee: criteres.filtree,
  })
}

/** Recherche de spécialistes : diététiciens, psychologues, préparateurs mentaux. Aucune promesse de soin. */
export default async function PageSpecialistes({ searchParams }: Props) {
  return <PageRecherche mode="specialistes" parametres={await searchParams} />
}
