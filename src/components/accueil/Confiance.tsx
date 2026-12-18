import Image from 'next/image'

import { Carte, Conteneur, Pastille, TitreSection } from '@/components/ui'

const POINTS = [
  {
    titre: 'Diplôme et carte professionnelle contrôlés',
    texte:
      "Un coach ne sera visible qu'après contrôle de son diplôme et de sa carte professionnelle. Son attestation d'assurance sera aussi contrôlée.",
  },
  {
    titre: 'Tu paies en ligne, le coach est payé après la séance',
    texte: 'Aucun paiement de la main à la main. Tu paieras au moment de réserver.',
  },
  {
    titre: 'Le prix affiché est le prix payé',
    texte:
      "Chaque coach fixera son prix. Aucun frais ne s'ajoutera pour l'élève : Train Time prendra une commission sur les séances, à la charge du coach.",
  },
  {
    titre: 'Des avis réservés aux séances payées',
    texte:
      "Seul un élève qui a payé une séance pourra laisser un avis. Il n'y en a aucun pour l'instant, et on n'en inventera pas.",
  },
] as const

export function Confiance() {
  return (
    <section id="confiance" aria-labelledby="titre-confiance" className="scroll-mt-6 py-10 sm:py-14">
      <Conteneur>
        <TitreSection
          id="titre-confiance"
          surtitre="Avant la première séance"
          titre="La confiance d'abord"
          intro="Ce qui sera contrôlé, payé et affiché, dit simplement."
        />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2">
          {POINTS.map((point) => (
            <Carte key={point.titre} balise="li" className="relative overflow-hidden">
              <span aria-hidden="true" className="fond-degrade absolute inset-x-0 top-0 h-1" />
              <h3 className="text-xl leading-snug font-bold">{point.titre}</h3>
              <p className="mt-3 text-gris">{point.texte}</p>
            </Carte>
          ))}
        </ul>
      </Conteneur>
    </section>
  )
}

export function ProgrammeDuo() {
  return (
    <section id="programme-duo" aria-labelledby="titre-duo" className="scroll-mt-6 py-10 sm:py-14">
      <Conteneur>
        <Carte className="grid overflow-hidden p-0 lg:grid-cols-2 lg:items-stretch">
          <div className="relative min-h-64">
            <Image
              src="/photos/sport-yoga.jpg"
              alt="Une séance au sol, dans une pièce claire."
              fill
              sizes="(min-width: 1024px) 36vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="p-6 sm:p-10">
            <Pastille>Prévu, pas encore disponible</Pastille>
            <TitreSection id="titre-duo" titre="Le Programme Duo" className="mt-5" />
            <div className="mt-5 space-y-4 text-gris">
            <p className="text-lg text-encre">
              Un coach sportif et un professionnel de la nutrition suivraient le même client, avec son accord.
            </p>
            <p>
              Le Programme Duo est un projet. Il ne peut pas être réservé aujourd&apos;hui et il ne sera pas proposé à
              l&apos;ouverture. Ses règles doivent d&apos;abord être validées par un avocat, et aucune date n&apos;est
              fixée.
            </p>
            <p>Deux principes sont déjà posés : aucune somme ne circulerait entre le coach et le professionnel de la nutrition, et le partage du suivi demanderait l&apos;accord du client.</p>
            </div>
          </div>
        </Carte>
      </Conteneur>
    </section>
  )
}

const A_VENIR = [
  {
    titre: 'Coach IA',
    texte:
      "Un assistant d'entraînement par abonnement. Il complétera le coach sans le remplacer et ne donnera aucun conseil médical.",
  },
  {
    titre: 'Train Time eSport',
    texte:
      "La même plateforme, appliquée au coaching de jeux vidéo, avec un seul compte pour les deux univers. Rien n'est réservable aujourd'hui.",
  },
] as const

export function Bientot() {
  return (
    <section id="bientot" aria-labelledby="titre-bientot" className="scroll-mt-6 py-10 sm:py-14">
      <Conteneur>
        <TitreSection
          id="titre-bientot"
          surtitre="Après l'ouverture"
          titre="Bientôt"
          intro="Deux projets prévus plus tard. Ils ne font pas partie de la première version."
        />
        <ul className="mt-10 grid gap-5 sm:grid-cols-2">
          {A_VENIR.map((projet) => (
            <Carte key={projet.titre} balise="li">
              <Pastille>À venir, plus tard</Pastille>
              <h3 className="titre mt-5 text-2xl">{projet.titre}</h3>
              <p className="mt-3 text-gris">{projet.texte}</p>
            </Carte>
          ))}
        </ul>
      </Conteneur>
    </section>
  )
}
