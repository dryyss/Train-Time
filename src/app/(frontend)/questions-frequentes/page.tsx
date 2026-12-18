import type { Metadata } from 'next'

import { JsonLd } from '@/components/seo/JsonLd'
import { Bouton, Conteneur, TitreSection } from '@/components/ui'

import { filAriane, pageFaq } from '../_contenu/donnees-structurees'
import { QUESTIONS, questionsDuGroupe, TITRES_GROUPES, type GroupeQuestion } from '../_contenu/questions'
import { FAITS_A_JOUR_AU, metadonneesPage } from '../_contenu/site'

export const metadata: Metadata = metadonneesPage({
  titre: 'Questions fréquentes : coachs, prix, paiement, ouverture',
  description:
    "Prix, vérification des coachs, lieux de séance, paiement, date d'ouverture : les réponses courtes aux questions des élèves et des coachs sur Train Time.",
  chemin: '/questions-frequentes',
})

const GROUPES: readonly GroupeQuestion[] = ['eleves', 'coachs']

export default function QuestionsFrequentes() {
  return (
    <Conteneur className="max-w-4xl py-8 sm:py-12">
      <JsonLd donnees={pageFaq(QUESTIONS)} />
      <JsonLd
        donnees={filAriane([
          { nom: 'Accueil', chemin: '/' },
          { nom: 'Questions fréquentes', chemin: '/questions-frequentes' },
        ])}
      />
      <TitreSection
        niveau="h1"
        titre="Questions fréquentes"
        intro="Train Time n'est pas encore ouvert. Ces réponses décrivent ce qui est prévu : les dates sont des objectifs et certains points peuvent encore évoluer."
      />
      <p className="mt-4 text-sm text-gris">Réponses à jour au {FAITS_A_JOUR_AU}.</p>

      {GROUPES.map((groupe) => (
        <section key={groupe} aria-labelledby={`groupe-${groupe}`} className="mt-12">
          <h2 id={`groupe-${groupe}`} className="titre text-[clamp(1.4rem,4.6vw,2.25rem)]">
            {TITRES_GROUPES[groupe]}
          </h2>
          <div className="mt-6 border-t border-encre">
            {questionsDuGroupe(groupe).map((question) => (
              <article key={question.id} id={question.id} className="scroll-mt-6 border-b border-encre py-6">
                <h3 className="text-xl leading-snug font-bold">{question.question}</h3>
                <p className="mt-3 text-gris">{question.reponse}</p>
              </article>
            ))}
          </div>
        </section>
      ))}

      <div className="mt-12">
        <Bouton href="/#liste-attente">Rejoindre la liste d&apos;attente</Bouton>
      </div>
    </Conteneur>
  )
}
