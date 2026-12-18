import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { estSpecialiste, formaterDate, formaterPrix, LIBELLES_LIEU, LIBELLES_METIER_COURT } from '@/components/recherche/libelles'
import { PhotoCoach } from '@/components/recherche/PhotoCoach'
import { expliquerAnnulation } from '@/components/reservation/annulation'
import { etatDeReservation } from '@/components/reservation/etats'
import { FormulaireAction } from '@/components/reservation/FormulaireAction'
import { FormulaireAvis } from '@/components/reservation/FormulaireAvis'
import { FormulaireLitige } from '@/components/reservation/FormulaireLitige'
import { PanneauAction } from '@/components/reservation/PanneauAction'
import { Bouton, Carte, Conteneur, Pastille, TitreSection } from '@/components/ui'
import { DESCRIPTION_LITIGE_MAX, DESCRIPTION_LITIGE_MIN } from '@/collections/Litiges'
import { COMMENTAIRE_AVIS_MAX } from '@/lib/avis'
import { exigerCompteConfirme } from '@/lib/comptes'
import { formaterHeure, formaterJour } from '@/lib/creneaux'
import { calculerRemboursement } from '@/lib/paiement/annulation'
import { lireReglages } from '@/lib/reglages'
import { lireReservation, MOTIFS_LITIGE } from '@/lib/reservations'

import { annulerMaSeance, confirmerMaSeance, payerMaReservation } from '../actions'

export const metadata: Metadata = { title: 'Ma séance' }

type Props = {
  params: Promise<{ id: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const premier = (valeur: string | string[] | undefined): string => (Array.isArray(valeur) ? valeur[0] : valeur) ?? ''

const HEURE = 3_600_000

function Message({ ton, children }: { ton: 'succes' | 'information' | 'erreur'; children: React.ReactNode }) {
  const couleurs = { succes: 'border-succes', information: 'border-encre', erreur: 'border-erreur' }[ton]
  return (
    <p role={ton === 'erreur' ? 'alert' : 'status'} className={`rounded-xl border-2 bg-blanc px-4 py-3 font-semibold ${couleurs}`}>
      {children}
    </p>
  )
}

/** Détail d'une réservation de l'élève connecté. La réservation de quelqu'un d'autre : page introuvable. */
export default async function PageMaSeance({ params, searchParams }: Props) {
  const { id } = await params
  const adresse = `/espace/reservations/${id}`
  const utilisateur = await exigerCompteConfirme(adresse)

  const lue = await lireReservation(utilisateur, id)
  if (!lue.ok) {
    if (lue.code !== 'indisponible') notFound()
    return (
      <Conteneur className="max-w-3xl py-10 sm:py-14">
        <TitreSection niveau="h1" titre="Ma séance" />
        <div role="alert" className="mt-8 rounded-carte border-2 border-erreur bg-blanc p-6">
          <p className="font-semibold">Cette séance ne s&apos;affiche pas pour le moment.</p>
          <p className="mt-2 text-gris">{lue.message}</p>
        </div>
        <Bouton href="/espace/reservations" variante="contour" className="mt-6">
          Revenir à mes réservations
        </Bouton>
      </Conteneur>
    )
  }
  // La vue du professionnel sur cette réservation est dans son espace : ici, seulement celle de l'élève.
  if (lue.role !== 'eleve') notFound()
  const { reservation } = lue

  const parametres = await searchParams
  const action = premier(parametres.action)
  const maintenant = new Date()
  const specialiste = reservation.coach ? estSpecialiste(reservation.coach.metier) : false
  const nom = reservation.coach?.nomAffiche ?? 'Le professionnel'
  const professionnel = specialiste ? 'le professionnel' : 'le coach'
  const etat = etatDeReservation(reservation, nom, maintenant)

  let delaiLitigeHeures: number | null = null
  try {
    delaiLitigeHeures = (await lireReglages()).delaiValidationAutoHeures
  } catch {
    delaiLitigeHeures = null
  }

  const payee = reservation.payeeLe !== null
  const commencee = new Date(reservation.debut).getTime() <= maintenant.getTime()
  const peutPayer = etat.cle === 'a_payer'
  const peutAnnuler = (etat.cle === 'a_payer' || etat.cle === 'confirmee') && !commencee
  const peutConfirmer = etat.cle === 'a_confirmer'
  const peutNoter = reservation.statut === 'terminee' && !reservation.avis
  const peutSignaler =
    etat.cle === 'a_confirmer' ||
    (reservation.statut === 'terminee' &&
      delaiLitigeHeures !== null &&
      reservation.termineeLe !== null &&
      maintenant.getTime() - new Date(reservation.termineeLe).getTime() < delaiLitigeHeures * HEURE)

  // Montant rendu si l'élève annule maintenant, calculé avec la règle figée sur la réservation.
  const regle = reservation.regleAnnulation
  const remboursement =
    reservation.statut === 'confirmee' && !commencee
      ? calculerRemboursement({
          prix: reservation.prix,
          debut: reservation.debut,
          maintenant,
          politique: reservation.politiqueAnnulation,
          regles: { souple: regle, moderee: regle, stricte: regle },
          annulePar: 'eleve',
        })
      : null

  const paiement = premier(parametres.paiement)
  // Un panneau de confirmation est ouvert : les boutons d'action laissent la place.
  const panneauOuvert =
    (action === 'annuler' && peutAnnuler) || (action === 'confirmer' && peutConfirmer) || (action === 'signaler' && peutSignaler)
  const titre = reservation.sport ? `${reservation.sport.nom} avec ${nom}` : `Séance avec ${nom}`

  return (
    <Conteneur className="max-w-4xl py-8 sm:py-12">
      <p>
        <Link href="/espace/reservations" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
          Revenir à mes réservations
        </Link>
      </p>
      <TitreSection niveau="h1" surtitre="Ma séance" titre={titre} className="mt-2" />

      <div className="mt-8 space-y-6">
        {paiement === 'ok' && payee ? (
          <Message ton="succes">Paiement reçu : ta séance est confirmée. Ton reçu est disponible plus bas.</Message>
        ) : null}
        {paiement === 'ok' && !payee && etat.cle === 'a_payer' ? (
          <Message ton="information">
            Ton paiement est en cours de confirmation. Recharge cette page dans un instant : la séance passera à
            « Confirmée ».
          </Message>
        ) : null}
        {paiement === 'annule' && !payee ? (
          <Message ton="information">
            {etat.cle === 'a_payer'
              ? "Le paiement n'a pas été fait : rien n'a été débité. Ton créneau reste gardé encore un peu, tu peux payer ci-dessous."
              : "Le paiement n'a pas été fait : rien n'a été débité et le créneau a été libéré. Tu peux réserver à nouveau."}
          </Message>
        ) : null}
        {(paiement === 'echec' || paiement === 'a-reprendre') && !payee ? (
          <Message ton="erreur">
            {etat.cle === 'a_payer'
              ? "Le paiement n'a pas abouti : rien n'a été débité. Ton créneau reste gardé, relance le paiement ci-dessous."
              : "Le paiement n'a pas abouti : rien n'a été débité. Le créneau n'est plus gardé, tu peux réserver à nouveau."}
          </Message>
        ) : null}
        {premier(parametres.annulation) === 'ok' && etat.cle === 'annulee' ? (
          <Message ton="succes">
            Ta séance est annulée.{' '}
            {reservation.montantRembourse
              ? `${formaterPrix(reservation.montantRembourse)} te sont remboursés sur ton moyen de paiement.`
              : payee
                ? "D'après la règle d'annulation, il n'y a pas de remboursement."
                : "Rien n'avait été débité."}
          </Message>
        ) : null}
        {premier(parametres.seance) === 'validee' && reservation.statut === 'terminee' ? (
          <Message ton="succes">Merci : la séance est validée. Tu peux maintenant laisser un avis.</Message>
        ) : null}
        {premier(parametres.avis) === 'ok' && reservation.avis ? (
          <Message ton="succes">Ton avis est publié sur la fiche de {nom}. Merci.</Message>
        ) : null}
        {premier(parametres.litige) === 'ok' && reservation.statut === 'litige' ? (
          <Message ton="succes">Ton signalement est envoyé. L&apos;équipe de Train Time regarde le dossier et te répond.</Message>
        ) : null}

        <Carte>
          <div className="flex flex-wrap items-center gap-3">
            <Pastille>{etat.libelle}</Pastille>
            <p className="text-gris">{etat.resume}</p>
          </div>

          <div className="mt-6 flex items-start gap-4">
            <PhotoCoach nom={nom} photo={reservation.coach?.photo ?? null} taille={64} />
            <div className="min-w-0">
              <p className="text-lg font-bold wrap-anywhere">{nom}</p>
              {reservation.coach ? (
                <>
                  <p className="text-sm text-gris">
                    {LIBELLES_METIER_COURT[reservation.coach.metier]}
                    {reservation.coach.ville ? `, ${reservation.coach.ville}` : ''}
                  </p>
                  <Link
                    href={`/coachs/${reservation.coach.slug}`}
                    className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
                  >
                    Voir sa fiche
                  </Link>
                </>
              ) : null}
            </div>
          </div>

          <dl className="mt-4 grid gap-5 border-t border-trait pt-5 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-semibold text-gris">Date</dt>
              <dd className="first-letter:uppercase">{formaterJour(reservation.debut)}</dd>
            </div>
            <div>
              <dt className="text-sm font-semibold text-gris">Heure</dt>
              <dd className="chiffres">
                De {formaterHeure(reservation.debut)} à {formaterHeure(reservation.fin)}, heure de Paris
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-sm font-semibold text-gris">Lieu</dt>
              <dd>
                <p>{LIBELLES_LIEU[reservation.lieu]}</p>
                {reservation.lieu === 'visio' ? (
                  <p className="text-gris">
                    {payee
                      ? 'Séance à distance, par vidéo. Le lien de connexion ne s’affiche pas encore ici : cette partie du service est en préparation.'
                      : 'Séance à distance, par vidéo.'}
                  </p>
                ) : reservation.lieu === 'cabinet' ? (
                  reservation.adresse ? (
                    <p className="whitespace-pre-line wrap-anywhere">{reservation.adresse}</p>
                  ) : (
                    <p className="text-gris">L&apos;adresse du cabinet s&apos;affiche ici une fois la séance payée.</p>
                  )
                ) : reservation.adresse ? (
                  <>
                    <p className="whitespace-pre-line wrap-anywhere">{reservation.adresse}</p>
                    <p className="text-sm text-gris">
                      {payee ? `${nom} voit cette adresse.` : `${nom} ne voit cette adresse qu'une fois la séance payée.`}
                    </p>
                  </>
                ) : null}
              </dd>
            </div>
            {reservation.message ? (
              <div className="sm:col-span-2">
                <dt className="text-sm font-semibold text-gris">Ton message</dt>
                <dd className="whitespace-pre-line wrap-anywhere">{reservation.message}</dd>
              </div>
            ) : null}
            <div>
              <dt className="text-sm font-semibold text-gris">Prix</dt>
              <dd className="titre chiffres text-3xl">{formaterPrix(reservation.prix)}</dd>
              <dd className="text-sm text-gris">
                {payee && reservation.payeeLe ? `Payé le ${formaterDate(reservation.payeeLe)}` : 'Pas encore payé'}
              </dd>
            </div>
            {reservation.montantRembourse ? (
              <div>
                <dt className="text-sm font-semibold text-gris">Remboursé</dt>
                <dd className="titre chiffres text-3xl">{formaterPrix(reservation.montantRembourse)}</dd>
              </div>
            ) : null}
          </dl>

          {etat.cle === 'a_payer' || etat.cle === 'confirmee' ? (
            <div className="mt-5 border-t border-trait pt-5">
              <h2 className="font-semibold">Annulation</h2>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-gris">
                {expliquerAnnulation(regle, professionnel).map((phrase) => (
                  <li key={phrase}>{phrase}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </Carte>

        {action === 'annuler' && peutAnnuler ? (
          <PanneauAction titre="Annuler cette séance ?">
            {premier(parametres.montant) === 'change' ? (
              <Message ton="information">
                Le montant remboursé a changé depuis ton dernier passage : relis-le avant de confirmer.
              </Message>
            ) : null}
            {remboursement ? (
              <>
                <p className="text-lg">
                  Si tu annules maintenant, tu es remboursé de{' '}
                  <strong className="chiffres">{formaterPrix(remboursement.montantRembourse)}</strong> sur les{' '}
                  <span className="chiffres">{formaterPrix(reservation.prix)}</span> payés
                  {remboursement.pourcentage === 100
                    ? ' : la totalité.'
                    : remboursement.pourcentage === 0
                      ? ' : la séance est trop proche pour un remboursement.'
                      : ` (${remboursement.pourcentage} %).`}
                </p>
                <p className="text-gris">L&apos;annulation est définitive : le créneau est libéré tout de suite.</p>
              </>
            ) : (
              <p className="text-lg">
                Tu n&apos;as rien payé : rien ne sera débité. L&apos;annulation est définitive, le créneau est libéré
                tout de suite.
              </p>
            )}
            <FormulaireAction
              action={annulerMaSeance}
              champs={{
                reservationId: reservation.id,
                montantAnnonce: String(remboursement?.montantRembourse ?? 0),
              }}
              libelle="Confirmer l'annulation"
              libelleEnCours="Annulation en cours"
              renoncer={{ href: adresse, libelle: 'Garder ma séance' }}
            />
          </PanneauAction>
        ) : null}

        {action === 'confirmer' && peutConfirmer ? (
          <PanneauAction titre="Confirmer que la séance a eu lieu ?">
            <p className="text-lg">
              En confirmant, tu valides la séance : {nom} reçoit son paiement. Ce choix est définitif.
            </p>
            <p className="text-gris">
              Si la séance ne s&apos;est pas passée comme prévu, ne confirme pas : signale plutôt un problème.
            </p>
            <FormulaireAction
              action={confirmerMaSeance}
              champs={{ reservationId: reservation.id }}
              libelle="Confirmer la séance"
              libelleEnCours="Validation en cours"
              renoncer={{ href: adresse, libelle: 'Revenir à ma séance' }}
            />
          </PanneauAction>
        ) : null}

        {action === 'signaler' && peutSignaler ? (
          <PanneauAction titre="Signaler un problème">
            <p>
              Ton signalement ouvre un litige : l&apos;équipe de Train Time lit les deux versions avant de décider.
              {reservation.statut === 'confirmee' ? ` Le paiement de ${nom} est suspendu en attendant.` : ''}
            </p>
            <FormulaireLitige
              reservationId={reservation.id}
              motifs={MOTIFS_LITIGE.map((motif) => ({ valeur: motif.value, libelle: motif.label }))}
              longueurMin={DESCRIPTION_LITIGE_MIN}
              longueurMax={DESCRIPTION_LITIGE_MAX}
              retour={adresse}
            />
          </PanneauAction>
        ) : null}

        {peutNoter ? (
          <section aria-labelledby="titre-avis" className="rounded-carte border border-trait bg-blanc p-6">
            <h2 id="titre-avis" className="titre text-xl sm:text-2xl">
              Laisser un avis
            </h2>
            <p className="mt-2 mb-5 text-gris">Dis aux prochains élèves comment s&apos;est passée ta séance avec {nom}.</p>
            <FormulaireAvis reservationId={reservation.id} professionnel={nom} longueurCommentaire={COMMENTAIRE_AVIS_MAX} />
          </section>
        ) : null}
        {reservation.avis ? (
          <p className="rounded-carte border border-trait bg-blanc p-6">
            Tu as donné la note de <strong className="chiffres">{reservation.avis.note} sur 5</strong> à cette séance.
          </p>
        ) : null}
        {reservation.statut === 'confirmee' && !commencee ? (
          <p className="text-sm text-gris">Tu pourras laisser un avis une fois la séance passée et validée.</p>
        ) : null}

        {!panneauOuvert ? (
          <section aria-labelledby="titre-actions">
            <h2 id="titre-actions" className="sr-only">
              Actions
            </h2>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-start">
              {peutPayer ? (
                <FormulaireAction
                  action={payerMaReservation}
                  champs={{ reservationId: reservation.id }}
                  libelle="Payer"
                  libelleEnCours="Ouverture du paiement"
                />
              ) : null}
              {peutConfirmer ? (
                <Bouton href={`${adresse}?action=confirmer`}>Confirmer que la séance a eu lieu</Bouton>
              ) : null}
              {payee ? (
                <Bouton href={`${adresse}/recu`} variante="contour">
                  Voir le reçu
                </Bouton>
              ) : null}
              {peutSignaler ? (
                <Bouton href={`${adresse}?action=signaler`} variante="contour">
                  Signaler un problème
                </Bouton>
              ) : null}
              {peutAnnuler ? (
                <Bouton href={`${adresse}?action=annuler`} variante="contour">
                  Annuler la séance
                </Bouton>
              ) : null}
              {!etat.aVenir && reservation.coach && etat.cle !== 'a_confirmer' && etat.cle !== 'litige' ? (
                <Bouton href={`/coachs/${reservation.coach.slug}`} variante="contour">
                  Réserver à nouveau
                </Bouton>
              ) : null}
            </div>
          </section>
        ) : null}
      </div>
    </Conteneur>
  )
}
