import type { Metadata } from 'next'

import { CommentCaMarche } from '@/components/accueil/CommentCaMarche'
import { Bientot, Confiance, ProgrammeDuo } from '@/components/accueil/Confiance'
import { QuestionsAccueil, SectionListeAttente } from '@/components/accueil/Fin'
import { Lieux } from '@/components/accueil/Lieux'
import { PartieCoachs } from '@/components/accueil/PartieCoachs'
import { Promesse } from '@/components/accueil/Promesse'
import { Sports } from '@/components/accueil/Sports'
import { JsonLd } from '@/components/seo/JsonLd'

import { organisationEtSite } from './_contenu/donnees-structurees'
import { DESCRIPTION_PAR_DEFAUT, metadonneesPage, TITRE_PAR_DEFAUT } from './_contenu/site'

export const metadata: Metadata = metadonneesPage({
  titre: TITRE_PAR_DEFAUT,
  titreAbsolu: true,
  description: DESCRIPTION_PAR_DEFAUT,
  chemin: '/',
})

export default function Accueil() {
  return (
    <>
      <JsonLd donnees={organisationEtSite()} />
      <Promesse />
      <Sports />
      <CommentCaMarche />
      <Lieux />
      <Confiance />
      <ProgrammeDuo />
      <PartieCoachs />
      <Bientot />
      <QuestionsAccueil />
      <SectionListeAttente />
    </>
  )
}
