import type { Question } from '@/app/(frontend)/_contenu/questions'

/** Questions en `<details>` : utilisables au clavier, le texte reste dans le HTML. */
export function QuestionsRepliables({ questions }: { questions: readonly Question[] }) {
  return (
    <div className="border-t border-trait">
      {questions.map((question) => (
        <details key={question.id} className="group border-b border-trait">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-5 hover:text-braise [&::-webkit-details-marker]:hidden">
            <h3 className="text-base leading-snug font-semibold sm:text-lg">{question.question}</h3>
            <span
              aria-hidden="true"
              className="mr-2 size-2.5 shrink-0 rotate-45 border-r-2 border-b-2 transition-transform group-open:rotate-225"
            />
          </summary>
          <p className="max-w-3xl pr-10 pb-5 text-gris">{question.reponse}</p>
        </details>
      ))}
    </div>
  )
}
