import { adresseAbsolue, NOM_DU_SITE } from './site'
import type { Question } from './questions'

/**
 * Constructeurs des données structurées (docs/seo/plan-de-contenu.md).
 * Aucune clé d'avis ni de note. Pas d'adresse, de téléphone ni de réseaux tant que la société n'existe pas.
 */

export function organisationEtSite() {
  const organisation = adresseAbsolue('/#organisation')
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': organisation,
        name: NOM_DU_SITE,
        url: adresseAbsolue('/'),
        logo: adresseAbsolue('/logo/studio-icon.png'),
        description:
          'Plateforme de mise en relation entre élèves et coachs sportifs vérifiés. Ouverture prévue en Île-de-France en septembre 2027.',
      },
      {
        '@type': 'WebSite',
        '@id': adresseAbsolue('/#site'),
        name: NOM_DU_SITE,
        url: adresseAbsolue('/'),
        inLanguage: 'fr-FR',
        publisher: { '@id': organisation },
      },
    ],
  }
}

export function pageFaq(questions: readonly Question[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map((question) => ({
      '@type': 'Question',
      name: question.question,
      acceptedAnswer: { '@type': 'Answer', text: question.reponse },
    })),
  }
}

export function filAriane(etapes: ReadonlyArray<{ nom: string; chemin: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: etapes.map((etape, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: etape.nom,
      item: adresseAbsolue(etape.chemin),
    })),
  }
}
