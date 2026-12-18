import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'

import { Bouton, Carte, Conteneur, Pastille, TitreSection } from '@/components/ui'
import { cheminRetourSur, infosConnexion, lireSession, utilisateurCourant } from '@/lib/auth'

import { seDeconnecter } from '../deconnexion/actions'
import { connecterEnDemonstration } from './actions'

export const metadata: Metadata = {
  title: 'Connexion',
  description: 'Connecte-toi à ton espace Train Time.',
  robots: { index: false, follow: false },
}

type Props = { searchParams: Promise<{ retour?: string | string[]; erreur?: string | string[] }> }

const premier = (valeur: string | string[] | undefined) => (Array.isArray(valeur) ? valeur[0] : valeur)

export default async function PageConnexion({ searchParams }: Props) {
  const parametres = await searchParams
  const retour = cheminRetourSur(premier(parametres.retour))
  const erreur = premier(parametres.erreur)

  const session = await lireSession()
  const utilisateur = session ? await utilisateurCourant() : null
  if (utilisateur) redirect(retour === '/' ? '/espace' : retour)

  const infos = infosConnexion(retour)

  return (
    <Conteneur className="max-w-3xl py-10 sm:py-16">
      <TitreSection
        niveau="h1"
        titre="Connexion"
        intro="Retrouve ton espace : tes réservations si tu cherches un coach, ton dossier si tu es professionnel."
      />

      <div className="mt-8 space-y-6">
        {session && !utilisateur ? (
          <Carte>
            <h2 className="text-lg font-semibold">Ton compte n&apos;est pas accessible pour le moment</h2>
            <p className="mt-2 text-gris">
              Il est peut-être suspendu, ou l&apos;adresse e-mail est déjà utilisée par un autre compte. Écris-nous
              pour en savoir plus. Tu peux aussi te déconnecter et choisir un autre compte.
            </p>
            <form action={seDeconnecter} className="mt-4">
              <Bouton type="submit" variante="contour">
                Me déconnecter
              </Bouton>
            </form>
          </Carte>
        ) : null}

        {erreur === 'demo' ? (
          <p role="alert" className="rounded-xl border-2 border-erreur bg-blanc px-4 py-3 font-semibold text-erreur">
            La connexion de démonstration n&apos;a pas abouti. Choisis une des identités proposées.
          </p>
        ) : null}

        {infos.fournisseur === 'auth0' ? (
          <Carte>
            <h2 className="text-lg font-semibold">Avec ton compte Train Time</h2>
            <p className="mt-2 text-gris">
              La connexion se fait sur une page sécurisée. Les comptes sont réservés aux personnes de 18 ans ou
              plus.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              {/* Balises <a> : ces adresses sont servies par le SDK Auth0, pas par une page du site. */}
              <a
                href={infos.lienConnexion}
                className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-noir bg-noir px-6 py-2.5 text-center font-semibold text-blanc hover:border-encre hover:bg-encre"
              >
                Me connecter
              </a>
              <a
                href={infos.lienInscription}
                className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-current px-6 py-2.5 text-center font-semibold hover:bg-current/10"
              >
                Créer mon compte
              </a>
            </div>
          </Carte>
        ) : null}

        {infos.fournisseur === 'demo' ? (
          <section aria-labelledby="titre-demo" className="space-y-4">
            <div className="rounded-carte border-2 border-dashed border-encre bg-blanc p-5">
              <Pastille>Démonstration</Pastille>
              <h2 id="titre-demo" className="mt-3 text-lg font-semibold">
                Connexion de démonstration, visible seulement en développement
              </h2>
              <p className="mt-1 text-gris">
                Ces identités sont fictives. Elles servent à essayer le site sans compte réel et n&apos;existent
                jamais en production.
              </p>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {infos.identites.map((identite) => (
                <Carte key={identite.cle} balise="li" className="flex flex-col">
                  <p className="font-semibold">{identite.libelle}</p>
                  <p className="mt-1 text-sm break-all text-gris">{identite.email}</p>
                  <p className="mt-1 text-sm text-gris">
                    {identite.profil === 'coach' ? 'Pour essayer le parcours professionnel.' : 'Pour essayer le parcours élève.'}
                  </p>
                  <form action={connecterEnDemonstration} className="mt-4">
                    <input type="hidden" name="identite" value={identite.cle} />
                    <input type="hidden" name="retour" value={retour} />
                    <Bouton
                      type="submit"
                      pleineLargeur
                      aria-label={`Me connecter en tant que ${identite.libelle}`}
                    >
                      Me connecter
                    </Bouton>
                  </form>
                </Carte>
              ))}
            </ul>
          </section>
        ) : null}

        {infos.fournisseur === 'aucun' ? (
          <Carte>
            <h2 className="text-lg font-semibold">La connexion n&apos;est pas encore ouverte</h2>
            <p className="mt-2 text-gris">
              Train Time est en préparation. Laisse ton adresse sur la liste d&apos;attente : on te prévient dès
              l&apos;ouverture.
            </p>
            <Bouton href="/#liste-attente" className="mt-5">
              Rejoindre la liste d&apos;attente
            </Bouton>
          </Carte>
        ) : null}

        <p className="text-sm text-gris">
          Tu veux d&apos;abord comprendre le service ?{' '}
          <Link href="/comment-ca-marche" className="font-semibold text-encre underline underline-offset-4">
            Voir comment ça marche
          </Link>
          .
        </p>
      </div>
    </Conteneur>
  )
}
