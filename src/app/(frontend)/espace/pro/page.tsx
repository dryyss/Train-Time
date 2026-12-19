import type { Metadata } from 'next'

import { BoutonComptePaiement } from '@/components/pro/BoutonComptePaiement'
import { CopierLien } from '@/components/pro/CopierLien'
import { EtatVide, LienTexte, LigneSeance, Message, Montant } from '@/components/pro/Elements'
import { EnAttenteVerification } from '@/components/pro/EnAttenteVerification'
import {
  bornesDeLaSemaine,
  etatAffiche,
  grouperParJour,
  jourRelatif,
  libelleLieu,
  prenomClient,
} from '@/components/pro/format'
import { BlocNoir, Bouton, Carte, Pastille, TitreSection } from '@/components/ui'
import { Banniere } from '@/components/ui/Banniere'
import { LIBELLES_METIER } from '@/lib/coachs'
import { formaterHeure, formaterJour } from '@/lib/creneaux'
import { reservationsDuCoach } from '@/lib/reservations'

import { CHEMIN_DOSSIER, CHEMIN_PRO, exigerPro } from './_donnees/acces'
import { lienPersonnel, lireCompteDePaiement, lireRevenus } from './_donnees/parcours'

export const metadata: Metadata = { title: 'Tableau de bord' }

export default async function PageTableauDeBordPro() {
  const pro = await exigerPro(CHEMIN_PRO)
  if (!pro.verifie) {
    return <EnAttenteVerification statut={pro.coach.statut} mots={pro.mots} cheminDossier={CHEMIN_DOSSIER} />
  }
  const { mots, coach, utilisateur } = pro

  const [lues, revenus, compte, lien] = await Promise.all([
    reservationsDuCoach(utilisateur),
    lireRevenus(utilisateur),
    lireCompteDePaiement(utilisateur),
    lienPersonnel(coach),
  ])

  const maintenant = new Date()
  const reservations = lues.ok ? lues.reservations : []
  // De la plus proche à la plus lointaine.
  const parDate = [...reservations].sort((a, b) => a.debut.localeCompare(b.debut))

  const prochaine = parDate.find((reservation) => etatAffiche(reservation, maintenant) === 'a_venir') ?? null
  const semaine = bornesDeLaSemaine(maintenant)
  const cetteSemaine = parDate.filter((reservation) => {
    const debut = new Date(reservation.debut).getTime()
    const etat = etatAffiche(reservation, maintenant)
    const payee = etat === 'a_venir' || etat === 'a_confirmer' || etat === 'terminee' || etat === 'litige'
    return payee && debut >= semaine.debut.getTime() && debut < semaine.fin.getTime()
  })
  const enAttente = parDate.filter((reservation) => etatAffiche(reservation, maintenant) === 'en_attente_paiement')
  const relatif = prochaine ? jourRelatif(prochaine.debut, maintenant) : null

  return (
    <div className="space-y-10 sm:space-y-14">
      <Banniere photo="court">
        <TitreSection
          niveau="h1"
          surNoir
          surtitre={`${coach.nomAffiche}, ${LIBELLES_METIER[coach.metier].toLowerCase()}`}
          titre="Tableau de bord"
        />
        <Bouton href={`${CHEMIN_PRO}/seances`} className="mt-6">
          Voir mes {mots.seances}
        </Bouton>
      </Banniere>

      {!lues.ok ? <Message type="erreur">{lues.message}</Message> : null}

      <section aria-labelledby="titre-prochaine">
        <BlocNoir className="lg:px-12 lg:py-12">
          <h2 id="titre-prochaine" className="sr-only">
            Prochaine {mots.seance}
          </h2>
          {prochaine ? (
            <div className="grid gap-8 lg:grid-cols-[auto_1fr] lg:items-end lg:gap-14">
              <div>
                <Pastille surNoir>Prochaine {mots.seance}</Pastille>
                <p className="mt-6 text-lg text-brume">
                  {relatif ? <span className="font-semibold text-blanc capitalize">{relatif}, </span> : null}
                  <span className={relatif ? undefined : 'inline-block first-letter:uppercase'}>{formaterJour(prochaine.debut)}</span>
                </p>
                <p className="titre chiffres texte-degrade mt-2 text-[clamp(4rem,23vw,8.5rem)] leading-none">
                  <time dateTime={prochaine.debut}>{formaterHeure(prochaine.debut)}</time>
                </p>
                <p className="chiffres mt-2 text-brume">Jusqu&apos;à {formaterHeure(prochaine.fin)}</p>
              </div>
              <div>
                <dl className="grid gap-4 border-t border-gris pt-6 sm:grid-cols-2 lg:border-t-0 lg:pt-0">
                  <div>
                    <dt className="text-sm text-brume">Client</dt>
                    <dd className="text-xl font-semibold wrap-anywhere">{prenomClient(prochaine)}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-brume">Lieu</dt>
                    <dd className="text-xl font-semibold">{libelleLieu(prochaine.lieu)}</dd>
                    {prochaine.adresse ? <dd className="mt-1 text-brume wrap-anywhere">{prochaine.adresse}</dd> : null}
                  </div>
                  {prochaine.sport ? (
                    <div>
                      <dt className="text-sm text-brume">Sport</dt>
                      <dd className="text-xl font-semibold">{prochaine.sport.nom}</dd>
                    </div>
                  ) : null}
                </dl>
                <Bouton href={`${CHEMIN_PRO}/seances/${prochaine.id}`} variante="blanc" className="mt-8">
                  Voir la {mots.seance}
                </Bouton>
              </div>
            </div>
          ) : (
            <div>
              <Pastille surNoir>Prochaine {mots.seance}</Pastille>
              <p className="titre mt-6 text-[clamp(1.75rem,7vw,3.25rem)]">Aucune {mots.seance} payée à venir</p>
              <p className="mt-4 max-w-2xl text-lg text-brume">
                Dès qu&apos;un client réserve et paie, sa {mots.seance} s&apos;affiche ici avec le jour, l&apos;heure et
                le lieu. Pour en recevoir, envoie ton lien de réservation à tes clients.
              </p>
              <Bouton href={`${CHEMIN_PRO}/lien`} variante="blanc" className="mt-8">
                Voir mon lien de réservation
              </Bouton>
            </div>
          )}
        </BlocNoir>
      </section>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-8">
        <section aria-labelledby="titre-semaine">
          <h2 id="titre-semaine" className="titre text-xl sm:text-2xl">
            Cette semaine
          </h2>
          <div className="mt-5 space-y-6">
            {cetteSemaine.length === 0 ? (
              <EtatVide
                titre={`Aucune ${mots.seance} payée cette semaine`}
                action={{ href: `${CHEMIN_PRO}/seances`, libelle: `Voir toutes mes ${mots.seances}` }}
              >
                <p>Tes {mots.seances} payées du lundi au dimanche apparaissent ici, jour par jour.</p>
              </EtatVide>
            ) : (
              <>
                {grouperParJour(cetteSemaine).map((jour) => (
                  <div key={jour.cle}>
                    <h3 className="font-semibold first-letter:uppercase">{formaterJour(jour.premierDebut)}</h3>
                    <ul className="mt-2 space-y-3">
                      {jour.seances.map((reservation) => (
                        <LigneSeance key={reservation.id} reservation={reservation} maintenant={maintenant} />
                      ))}
                    </ul>
                  </div>
                ))}
                <LienTexte href={`${CHEMIN_PRO}/seances`}>Voir toutes mes {mots.seances}</LienTexte>
              </>
            )}
          </div>
        </section>

        <section aria-labelledby="titre-attente">
          <h2 id="titre-attente" className="titre text-xl sm:text-2xl">
            En attente de paiement
          </h2>
          <div className="mt-5 space-y-6">
            {enAttente.length === 0 ? (
              <EtatVide titre="Aucune demande en attente">
                <p>
                  Quand un client choisit un créneau, il a un court délai pour payer. Tant qu&apos;il n&apos;a pas
                  payé, sa demande s&apos;affiche ici et le créneau lui est gardé.
                </p>
              </EtatVide>
            ) : (
              <>
                <p className="text-gris">
                  Ces clients ont choisi un créneau et n&apos;ont pas encore payé. Sans paiement, le créneau se libère
                  tout seul : tu n&apos;as rien à faire.
                </p>
                {grouperParJour(enAttente).map((jour) => (
                  <div key={jour.cle}>
                    <h3 className="font-semibold first-letter:uppercase">{formaterJour(jour.premierDebut)}</h3>
                    <ul className="mt-2 space-y-3">
                      {jour.seances.map((reservation) => (
                        <LigneSeance key={reservation.id} reservation={reservation} maintenant={maintenant} />
                      ))}
                    </ul>
                  </div>
                ))}
              </>
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
        <section aria-labelledby="titre-revenus">
          <Carte className="h-full">
            <h2 id="titre-revenus" className="titre text-xl sm:text-2xl">
              Revenus
            </h2>
            {revenus.ok ? (
              <dl className="mt-5 grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-sm text-gris">À venir</dt>
                  <dd className="titre text-[clamp(1.5rem,6vw,2.25rem)]">
                    <Montant centimes={revenus.totaux.aVenir} />
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-gris">Versés</dt>
                  <dd className="titre text-[clamp(1.5rem,6vw,2.25rem)]">
                    <Montant centimes={revenus.totaux.verses} />
                  </dd>
                </div>
              </dl>
            ) : (
              <p className="mt-3 text-gris">{revenus.message}</p>
            )}
            <p className="mt-4 text-gris">Tu es payé après la {mots.seance}, une fois qu&apos;elle est confirmée.</p>
            <LienTexte href={`${CHEMIN_PRO}/revenus`} className="mt-2">
              Voir le détail de mes revenus
            </LienTexte>
          </Carte>
        </section>

        <section aria-labelledby="titre-compte">
          <Carte className="h-full">
            <h2 id="titre-compte" className="titre text-xl sm:text-2xl">
              Compte de paiement
            </h2>
            {!compte.ok ? (
              <>
                <p className="mt-3 text-gris">{compte.message}</p>
                <LienTexte href={`${CHEMIN_PRO}/paiements`} className="mt-2">
                  Voir mon compte de paiement
                </LienTexte>
              </>
            ) : compte.etat === 'actif' ? (
              <>
                <Pastille className="mt-4">Actif</Pastille>
                <p className="mt-3 text-gris">Tes clients peuvent payer en ligne et tes versements peuvent partir.</p>
                <LienTexte href={`${CHEMIN_PRO}/paiements`} className="mt-2">
                  Voir mon compte de paiement
                </LienTexte>
              </>
            ) : (
              <>
                <Pastille className="mt-4">{compte.etat === 'absent' ? 'À ouvrir' : 'À compléter'}</Pastille>
                <p className="mt-3 text-encre">
                  {compte.etat === 'absent'
                    ? `Sans compte de paiement, aucun client ne peut payer une ${mots.seance} avec toi.`
                    : 'Il manque des informations : tant que ton dossier de paiement est incomplet, tu ne peux pas être payé.'}
                </p>
                <div className="mt-5">
                  <BoutonComptePaiement
                    libelle={compte.etat === 'absent' ? 'Ouvrir mon compte de paiement' : 'Compléter mon dossier'}
                  />
                </div>
              </>
            )}
          </Carte>
        </section>
      </div>

      <section aria-labelledby="titre-lien">
        <Carte>
          <h2 id="titre-lien" className="titre text-xl sm:text-2xl">
            Mon lien de réservation
          </h2>
          {lien ? (
            <>
              <p className="mt-3 max-w-2xl text-gris">
                Envoie ce lien à tes clients : ils choisissent un créneau et paient dans l&apos;application.
              </p>
              <div className="mt-5">
                <CopierLien lien={lien} />
              </div>
              <LienTexte href={`${CHEMIN_PRO}/lien`}>Comprendre comment marche mon lien</LienTexte>
            </>
          ) : (
            <>
              <p className="mt-3 text-gris">
                Ton lien n&apos;a pas pu être préparé pour le moment. Réessaie dans quelques minutes.
              </p>
              <LienTexte href={`${CHEMIN_PRO}/lien`} className="mt-2">
                Ouvrir la page de mon lien
              </LienTexte>
            </>
          )}
        </Carte>
      </section>
    </div>
  )
}
