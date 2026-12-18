import type { Question } from '@/app/(frontend)/_contenu/questions'

/** Questions en `<details>` : utilisables au clavier, le texte reste dans le HTML. */
export function QuestionsRepliables({ questions }: { questions: readonly Question[] }) {
  return (
    <div className="border-t border-encre">
      {questions.map((question) => (
        <details key={question.id} className="group border-b border-encre">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 [&::-webkit-details-marker]:hidden">
            <h3 className="text-lg leading-snug font-bold">{question.question}</h3>
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full border-2 border-encre text-xl leading-none font-bold transition-transform group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="max-w-3xl pr-10 pb-5 text-gris">{question.reponse}</p>
        </details>
      ))}
    </div>
  )
}
