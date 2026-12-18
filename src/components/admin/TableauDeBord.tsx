import type { Payload } from 'payload'

import { chiffresTableauDeBord, dateParis, euros } from '@/lib/admin/tableau-de-bord'

/**
 * Accueil de l'administration (`admin.components.beforeDashboard`) : les chiffres du moment, lus en base.
 * Composant serveur. Aucun chiffre inventé : un zéro s'affiche tel quel.
 */
type Props = { payload: Payload; user?: { collection?: string } | null }

const filtre = (champ: string, operateur: string, valeur: string) =>
  `?where[or][0][and][0][${champ}][${operateur}]=${encodeURIComponent(valeur)}`

export default async function TableauDeBord({ payload, user }: Props) {
  if (user?.collection !== 'admins') return null

  const admin = payload.config.routes.admin
  let chiffres: Awaited<ReturnType<typeof chiffresTableauDeBord>>
  try {
    chiffres = await chiffresTableauDeBord(payload)
  } catch {
    payload.logger.error('Administration : chiffres du tableau de bord illisibles')
    return (
      <section className="tt-bord" aria-label="Chiffres du moment">
        <p className="tt-bord__note">Les chiffres ne peuvent pas être lus pour le moment. Recharge la page.</p>
      </section>
    )
  }

  const cartes: { libelle: string; valeur: string; detail?: string; lien?: string; alerte?: boolean }[] = [
    {
      libelle: 'Dossiers en attente de vérification',
      valeur: String(chiffres.dossiersEnAttente),
      detail: 'Coachs et spécialistes à contrôler',
      lien: `${admin}/collections/coachs${filtre('statut', 'equals', 'en_attente')}`,
      alerte: chiffres.dossiersEnAttente > 0,
    },
    {
      libelle: 'Justificatifs à vérifier',
      valeur: String(chiffres.justificatifsAVerifier),
      detail: 'Pièces déposées, pas encore contrôlées',
      lien: `${admin}/collections/justificatifs${filtre('statut', 'equals', 'a_verifier')}`,
      alerte: chiffres.justificatifsAVerifier > 0,
    },
    {
      libelle: 'Litiges ouverts',
      valeur: String(chiffres.litigesOuverts),
      detail: 'Ouverts ou en cours',
      lien: `${admin}/collections/litiges${filtre('statut', 'in', 'ouvert,en_cours')}`,
      alerte: chiffres.litigesOuverts > 0,
    },
    {
      libelle: 'Réservations confirmées à venir',
      valeur: String(chiffres.reservationsAVenir),
      detail: 'Séances payées, pas encore commencées',
      lien: `${admin}/collections/reservations${filtre('statut', 'equals', 'confirmee')}`,
    },
    {
      libelle: 'Liste d’attente',
      valeur: String(chiffres.listeAttente.total),
      detail: `${chiffres.listeAttente.eleves} élève(s), ${chiffres.listeAttente.coachs} coach(s)`,
      lien: `${admin}/collections/liste-attente`,
    },
    {
      libelle: 'Encaissé',
      valeur: euros(chiffres.journal.encaisse),
      detail: `Remboursé : ${euros(chiffres.journal.rembourse)}. Versé aux professionnels : ${euros(chiffres.journal.verse)}.`,
      lien: `${admin}/collections/paiements`,
    },
    {
      libelle: 'Commissions',
      valeur: euros(chiffres.commissions),
      detail: 'Séances payées et non annulées',
      lien: `${admin}/collections/reservations`,
    },
  ]

  return (
    <section className="tt-bord" aria-label="Chiffres du moment">
      <h2 className="tt-bord__titre">Aujourd’hui</h2>
      <ul className="tt-bord__grille">
        {cartes.map((carte) => (
          <li key={carte.libelle} className={carte.alerte ? 'tt-carte tt-carte--alerte' : 'tt-carte'}>
            <span className="tt-carte__libelle">{carte.libelle}</span>
            <span className="tt-carte__valeur">{carte.valeur}</span>
            {carte.detail ? <span className="tt-carte__detail">{carte.detail}</span> : null}
            {carte.lien ? (
              <a className="tt-carte__lien" href={carte.lien}>
                Ouvrir la liste
              </a>
            ) : null}
          </li>
        ))}
      </ul>
      <p className="tt-bord__note">
        Chiffres lus en base le {dateParis(chiffres.calculeLe)} (heure de Paris). Montants : mouvements réussis du journal
        des paiements ({chiffres.journal.mouvements} ligne(s)), tous prestataires confondus, simulation comprise.
      </p>
    </section>
  )
}
