import { Bouton, TitreSection } from '@/components/ui'

import { LIEN_LISTE_ATTENTE } from './liens'
import { Section } from './Section'

type Props = {
  titre?: string
  texte?: string
  bouton?: string
  /** Second lien, vers une autre page du site. */
  lienSecondaire?: { href: string; libelle: string }
}

/** Fin de page : rappel des dates prévues et lien vers le formulaire de liste d'attente de l'accueil. */
export function AppelListeAttente({
  titre = "Sois prévenu de l'ouverture",
  texte = "Laisse ton e-mail sur la liste d'attente : on t'écrira quand Train Time ouvrira. Rien d'autre.",
  bouton = "Rejoindre la liste d'attente",
  lienSecondaire,
}: Props) {
  return (
    <Section id="suite" noir>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:items-end">
        <div>
          <TitreSection id="titre-suite" surNoir surtitre="Liste d'attente" titre={titre} intro={texte} />
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Bouton href={LIEN_LISTE_ATTENTE} variante="blanc">
              {bouton}
            </Bouton>
            {lienSecondaire ? (
              <Bouton href={lienSecondaire.href} variante="contour">
                {lienSecondaire.libelle}
              </Bouton>
            ) : null}
          </div>
          <p className="mt-4 text-sm text-brume">Inscription réservée aux personnes de 18 ans ou plus.</p>
        </div>
        <dl className="grid gap-6 border-t border-gris pt-8 sm:grid-cols-2 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
          <div>
            <dt className="titre chiffres text-[clamp(1.75rem,5vw,2.5rem)]">
              <time dateTime="2027-06">Juin 2027</time>
            </dt>
            <dd className="mt-2 text-brume">Bêta prévue avec les premiers coachs</dd>
          </div>
          <div>
            <dt className="titre chiffres text-[clamp(1.75rem,5vw,2.5rem)]">
              <time dateTime="2027-09">Sept. 2027</time>
            </dt>
            <dd className="mt-2 text-brume">Ouverture prévue en Île-de-France</dd>
          </div>
          <p className="text-sm text-brume sm:col-span-2">Ces dates sont des objectifs : elles peuvent évoluer.</p>
        </dl>
      </div>
    </Section>
  )
}
