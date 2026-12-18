import type { Metadata } from 'next'

import { TexteJuridique } from '@/components/juridique/TexteJuridique'

import { SECTIONS_MENTIONS, VERSION_MENTIONS } from '../_contenu/mentions-legales'
import { metadonneesPage } from '../_contenu/site'

// Décision P09 : les brouillons juridiques ne sont jamais indexés.
export const metadata: Metadata = metadonneesPage({
  titre: 'Mentions légales',
  description: "Mentions légales du site Train Time : éditeur, hébergeur, contact. Brouillon en cours de validation.",
  chemin: '/mentions-legales',
  jamaisIndexee: true,
})

export default function MentionsLegales() {
  return <TexteJuridique titre="Mentions légales" version={VERSION_MENTIONS} sections={SECTIONS_MENTIONS} />
}
