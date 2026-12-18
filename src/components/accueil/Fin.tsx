import Link from 'next/link'

import { QUESTIONS_ACCUEIL } from '@/app/(frontend)/_contenu/questions'
import { QuestionsRepliables } from '@/components/faq/QuestionsRepliables'
import { FormulaireListeAttente } from '@/components/liste-attente/FormulaireListeAttente'
import { BlocNoir, Carte, Conteneur, TitreSection } from '@/components/ui'

export function QuestionsAccueil() {
  return (
    <section id="questions" aria-labelledby="titre-questions" className="scroll-mt-6 py-10 sm:py-14">
      <Conteneur>
        <TitreSection
          id="titre-questions"
          surtitre="Réponses courtes"
          titre="Questions fréquentes"
          intro="Les questions qui reviennent le plus, côté élèves et côté coachs."
        />
        <div className="mt-10">
          <QuestionsRepliables questions={QUESTIONS_ACCUEIL} />
        </div>
        <p className="mt-6">
          <Link
            href="/questions-frequentes"
            className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
          >
            Lire toutes les questions fréquentes
          </Link>
        </p>
      </Conteneur>
    </section>
  )
}

export function SectionListeAttente() {
  return (
    <section id="liste-attente" aria-labelledby="titre-liste" className="scroll-mt-6 py-8 sm:py-12">
      <Conteneur>
        <BlocNoir className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
          <div>
            <TitreSection
              id="titre-liste"
              surNoir
              surtitre="Être prévenu de l'ouverture"
              titre="Rejoins la liste d'attente"
              intro="Laisse ton e-mail : on t'écrira quand Train Time ouvrira. Rien d'autre."
            />
            <ul className="mt-8 space-y-3 text-brume">
              <li>
                <span className="chiffres font-semibold text-blanc">Juin 2027 :</span> bêta prévue avec les premiers
                coachs.
              </li>
              <li>
                <span className="chiffres font-semibold text-blanc">Septembre 2027 :</span> ouverture prévue en
                Île-de-France.
              </li>
              <li>Ces dates sont des objectifs : elles peuvent évoluer.</li>
            </ul>
          </div>
          <Carte className="border-blanc">
            <FormulaireListeAttente />
          </Carte>
        </BlocNoir>
      </Conteneur>
    </section>
  )
}
