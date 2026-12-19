import Link from 'next/link'
import { Fleche } from '@/components/ui/Fleche'

const ETAPES = [
  {
    numero: '01',
    titre: 'Trouve ton coach',
    icone: <><circle cx="10" cy="10" r="7" /><path d="m15 15 6 6" /></>,
    texte:
      'Tu chercheras un coach par sport, par ville et par lieu de séance. Chaque fiche montrera les diplômes contrôlés et le prix fixé par le coach.',
  },
  {
    numero: '02',
    titre: 'Choisis ton créneau',
    icone: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4" /></>,
    texte:
      'Tu choisiras ton créneau et ton lieu, puis tu paieras en ligne. Le prix affiché sera le prix payé, sans frais ajoutés.',
  },
  {
    numero: '03',
    titre: 'Entraîne-toi',
    icone: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20M6 15h3" /></>,
    texte:
      'Le coach sera payé après la séance. Tu pourras ensuite laisser un avis, réservé aux élèves qui ont payé une séance.',
  },
] as const

export function CommentCaMarche() {
  return (
    <section id="comment-ca-marche" aria-labelledby="titre-comment" className="site-large pt-6 pb-16 sm:pb-24">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="titre-comment" className="titre text-[clamp(2rem,4vw,4.25rem)]">
          Comment ça marche<span className="text-orange"> ?</span>
        </h2>
        <Link href="/comment-ca-marche" className="flex min-h-11 items-center gap-2 border-b text-sm font-semibold hover:text-braise">
          Voir le parcours <Fleche />
        </Link>
      </div>
      <ol className="mt-7 grid gap-6 md:grid-cols-3">
        {ETAPES.map((etape) => (
          <li key={etape.numero} className="border-t border-gris/40 pt-6">
            <div aria-hidden="true" className="flex items-center justify-between text-sm font-semibold">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {etape.icone}
              </svg>
              {etape.numero}
            </div>
            <h3 className="mt-6 text-2xl font-bold sm:mt-10">{etape.titre}</h3>
            <p className="mt-3 max-w-sm text-gris">{etape.texte}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
