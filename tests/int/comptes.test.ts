import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { Payload } from 'payload'

import { connecterEnDemonstration } from '@/app/(frontend)/connexion/actions'
import { confirmerMonCompte } from '@/app/(frontend)/connexion/bienvenue/actions'
import { seDeconnecter } from '@/app/(frontend)/deconnexion/actions'
import {
  chercherCommunes,
  deposerJustificatif,
  enregistrerEtapeProfil,
  envoyerMonDossier,
} from '@/app/(frontend)/espace/coach/actions'
import { etatInitial } from '@/components/espace/etat'
import { profilPourSession, utilisateurCourant } from '@/lib/auth'
import { lireMonProfilCoach, listerMesJustificatifs } from '@/lib/coachs'
import {
  VERSION_CONDITIONS,
  compteAConfirmer,
  confirmerCompte,
  destinationApresBienvenue,
  lienBienvenue,
} from '@/lib/comptes'
import { initialiserSports } from '@/lib/sports'
import type { Utilisateur } from '@/payload-types'

import { fichierPdf, supprimerComptesDeTest, unique } from './aides'
import { payloadDeTest } from './payload'

// Les actions serveur lisent la session dans les cookies et rafraîchissent le cache de Next : remplacés ici.
const magasin = new Map<string, string>()

vi.mock('next/headers', () => ({
  cookies: async () => ({
    get: (nom: string) => (magasin.has(nom) ? { name: nom, value: magasin.get(nom) } : undefined),
    set: (nom: string, valeur: string) => void magasin.set(nom, valeur),
    delete: (nom: string) => void magasin.delete(nom),
  }),
}))

vi.mock('next/cache', () => ({ revalidatePath: () => undefined }))

let payload: Payload
const suffixe = unique()

async function nouvelUtilisateur(nom: string): Promise<Utilisateur> {
  const utilisateur = await profilPourSession({
    identifiant: `test|comptes-${nom}-${suffixe}-${unique()}`,
    email: `comptes-${nom}-${suffixe}-${unique()}@test.traintime.test`,
  })
  return utilisateur!
}

const relire = (id: string) => payload.findByID({ collection: 'utilisateurs', id, depth: 0 })

const saisieComplete = { prenom: '  Camille ', nom: 'Test', majeur: true, conditions: true, profil: 'eleve' }

beforeAll(async () => {
  payload = await payloadDeTest()
})

afterAll(async () => {
  await supprimerComptesDeTest(payload, suffixe)
})

describe('retour à la page demandée après l’écran de bienvenue', () => {
  it('garde un chemin interne, jamais une adresse externe ni l’écran de bienvenue lui-même', () => {
    expect(lienBienvenue('/reserver/camille-d?creneau=1')).toBe(
      '/connexion/bienvenue?retour=%2Freserver%2Fcamille-d%3Fcreneau%3D1',
    )
    expect(destinationApresBienvenue('/reserver/camille-d?creneau=1')).toBe('/reserver/camille-d?creneau=1')

    // Le tableau de bord est la destination par défaut : inutile de le répéter dans l'adresse.
    for (const defaut of [undefined, null, '', '/', '/espace']) expect(lienBienvenue(defaut)).toBe('/connexion/bienvenue')
    expect(destinationApresBienvenue(undefined)).toBe('/espace')

    for (const dangereux of ['https://exemple.test/piege', '//exemple.test', '/\\exemple.test', 'javascript:alert(1)']) {
      expect(lienBienvenue(dangereux), dangereux).toBe('/connexion/bienvenue')
      expect(destinationApresBienvenue(dangereux), dangereux).toBe('/espace')
    }
    // Pas de boucle : la bienvenue ne renvoie jamais vers elle-même.
    expect(lienBienvenue('/connexion/bienvenue?retour=%2Fespace')).toBe('/connexion/bienvenue')
    expect(destinationApresBienvenue('/connexion/bienvenue')).toBe('/espace')
  })
})

describe('confirmation du compte à la première connexion', () => {
  it('un compte neuf est à confirmer', async () => {
    const utilisateur = await nouvelUtilisateur('neuf')
    expect(compteAConfirmer(utilisateur)).toBe(true)
  })

  it('enregistre le prénom, le nom, la majorité, les conditions et leur version', async () => {
    const utilisateur = await nouvelUtilisateur('complet')
    const avant = Date.now()
    const resultat = await confirmerCompte(utilisateur, { ...saisieComplete, profil: 'coach' })

    expect(resultat.ok).toBe(true)
    if (!resultat.ok) return
    expect(resultat.profil).toBe('coach')
    expect(compteAConfirmer(resultat.utilisateur)).toBe(false)

    const enBase = await relire(utilisateur.id)
    expect(enBase.prenom).toBe('Camille')
    expect(enBase.nom).toBe('Test')
    expect(enBase.conditionsVersion).toBe(VERSION_CONDITIONS)
    expect(new Date(enBase.majeurConfirmeLe!).getTime()).toBeGreaterThanOrEqual(avant - 1000)
    expect(new Date(enBase.conditionsAccepteesLe!).getTime()).toBeGreaterThanOrEqual(avant - 1000)
    // Choisir « je suis coach » ne donne pas le rôle : il vient avec l'enregistrement d'un profil.
    expect(enBase.roles).toEqual(['eleve'])
  })

  it('refuse sans la case de majorité, sans les conditions, sans prénom, sans nom ou sans choix', async () => {
    const utilisateur = await nouvelUtilisateur('incomplet')
    const resultat = await confirmerCompte(utilisateur, {
      prenom: ' ',
      nom: '',
      majeur: false,
      conditions: false,
      profil: '',
    })

    expect(resultat.ok).toBe(false)
    if (resultat.ok) return
    expect(Object.keys(resultat.erreurs ?? {}).sort()).toEqual(['conditions', 'majeur', 'nom', 'prenom', 'profil'])
    expect(resultat.erreurs?.majeur).toContain('18 ans')

    const enBase = await relire(utilisateur.id)
    expect(enBase.majeurConfirmeLe ?? null).toBeNull()
    expect(enBase.conditionsAccepteesLe ?? null).toBeNull()
    expect(enBase.prenom ?? null).toBeNull()
  })

  it('une case cochée ne suffit pas : les deux sont exigées', async () => {
    const utilisateur = await nouvelUtilisateur('une-case')
    const sansConditions = await confirmerCompte(utilisateur, { ...saisieComplete, conditions: false })
    const sansMajorite = await confirmerCompte(utilisateur, { ...saisieComplete, majeur: false })
    // Une valeur « vraie » qui n'est pas le booléen `true` est refusée.
    const fausseCase = await confirmerCompte(utilisateur, { ...saisieComplete, majeur: 'on' })

    expect(sansConditions.ok).toBe(false)
    expect(sansMajorite.ok).toBe(false)
    expect(fausseCase.ok).toBe(false)
    expect(compteAConfirmer(await relire(utilisateur.id))).toBe(true)
  })

  it('ne modifie que le profil de la personne connectée, même si le formulaire désigne un autre compte', async () => {
    const moi = await nouvelUtilisateur('moi')
    const autre = await nouvelUtilisateur('autre')

    const resultat = await confirmerCompte(moi, {
      ...saisieComplete,
      id: autre.id,
      email: autre.email,
      auth0Id: autre.auth0Id,
      roles: ['eleve', 'coach'],
      suspendu: false,
    })
    expect(resultat.ok).toBe(true)

    const autreEnBase = await relire(autre.id)
    expect(compteAConfirmer(autreEnBase)).toBe(true)
    expect(autreEnBase.prenom ?? null).toBeNull()

    const moiEnBase = await relire(moi.id)
    expect(moiEnBase.email).toBe(moi.email)
    expect(moiEnBase.auth0Id).toBe(moi.auth0Id)
    expect(moiEnBase.roles).toEqual(['eleve'])
  })

  it('ne réécrit pas les dates déjà enregistrées', async () => {
    const utilisateur = await nouvelUtilisateur('deux-fois')
    const premiere = await confirmerCompte(utilisateur, saisieComplete)
    expect(premiere.ok).toBe(true)
    const apresPremiere = await relire(utilisateur.id)

    const seconde = await confirmerCompte(utilisateur, { ...saisieComplete, prenom: 'Sacha' })
    expect(seconde.ok).toBe(true)
    const apresSeconde = await relire(utilisateur.id)

    expect(apresSeconde.prenom).toBe('Sacha')
    expect(apresSeconde.majeurConfirmeLe).toBe(apresPremiere.majeurConfirmeLe)
    expect(apresSeconde.conditionsAccepteesLe).toBe(apresPremiere.conditionsAccepteesLe)
  })

  it('refuse un compte suspendu, même si l’objet reçu ne le dit pas encore', async () => {
    const utilisateur = await nouvelUtilisateur('suspendu')
    await payload.update({ collection: 'utilisateurs', id: utilisateur.id, data: { suspendu: true } })

    const resultat = await confirmerCompte(utilisateur, saisieComplete)
    expect(resultat.ok).toBe(false)
    if (!resultat.ok) expect(resultat.message).toContain('suspendu')
    expect(compteAConfirmer(await relire(utilisateur.id))).toBe(true)
  })
})

/** `redirect()` de Next.js lève une erreur qui porte l'adresse dans `digest`. Renvoie l'adresse, ou une chaîne vide. */
async function redirection(action: () => Promise<unknown>): Promise<string> {
  try {
    await action()
  } catch (erreur) {
    const digest = (erreur as { digest?: unknown }).digest
    if (typeof digest === 'string' && digest.startsWith('NEXT_REDIRECT')) return digest.split(';')[2] ?? ''
    throw erreur
  }
  return ''
}

function formulaire(champs: Record<string, string | string[] | File>): FormData {
  const donnees = new FormData()
  for (const [nom, valeur] of Object.entries(champs)) {
    if (Array.isArray(valeur)) valeur.forEach((element) => donnees.append(nom, element))
    else donnees.append(nom, valeur)
  }
  return donnees
}

describe('parcours par les actions serveur, avec la connexion de démonstration', () => {
  // Identité de démonstration réutilisée : remise à zéro avant et après, dans la base de ce fichier seulement.
  const MARQUEUR = 'demo|coach-bis'
  const etape = (nom: string, champs: Record<string, string | string[] | File>) =>
    enregistrerEtapeProfil(nom, etatInitial(), formulaire(champs))
  let sportId: string

  const moi = async () => (await utilisateurCourant())!
  const monCoach = async () => (await lireMonProfilCoach(await moi()))!

  beforeAll(async () => {
    magasin.clear()
    await supprimerComptesDeTest(payload, MARQUEUR)
    await initialiserSports()
    const { docs } = await payload.find({ collection: 'sports', where: { slug: { equals: 'musculation' } } })
    sportId = docs[0]!.id
  })

  afterAll(async () => {
    await supprimerComptesDeTest(payload, MARQUEUR)
  })

  it('sans session, une action renvoie vers la connexion', async () => {
    expect(await redirection(() => etape('identite', { metier: 'coach_sportif', nomAffiche: 'Sans Session' }))).toBe(
      '/connexion?retour=%2Fespace%2Fcoach%2Fprofil%2Fidentite',
    )
    expect(await redirection(() => envoyerMonDossier({ statut: 'initial' }))).toBe(
      '/connexion?retour=%2Fespace%2Fcoach',
    )
  })

  it('la connexion de démonstration ne suit qu’un chemin interne', async () => {
    expect(
      await redirection(() => connecterEnDemonstration(formulaire({ identite: 'inconnue', retour: '/espace' }))),
    ).toBe('/connexion?erreur=demo')
    expect(magasin.size).toBe(0)

    expect(
      await redirection(() =>
        connecterEnDemonstration(formulaire({ identite: 'coach-bis', retour: 'https://exemple.test/piege' })),
      ),
    ).toBe('/espace')
    expect(magasin.size).toBe(1)

    expect(
      await redirection(() =>
        connecterEnDemonstration(formulaire({ identite: 'coach-bis', retour: '/espace/coach/justificatifs' })),
      ),
    ).toBe('/espace/coach/justificatifs')
  })

  it('tant que le compte n’est pas confirmé, les actions de l’espace renvoient vers la bienvenue', async () => {
    // L'écran de bienvenue garde la page demandée, pour y revenir une fois le compte confirmé.
    expect(await redirection(() => etape('identite', { metier: 'coach_sportif', nomAffiche: 'Trop Tôt' }))).toBe(
      '/connexion/bienvenue?retour=%2Fespace%2Fcoach%2Fprofil%2Fidentite',
    )
    expect(await lireMonProfilCoach(await moi())).toBeNull()
  })

  it('bienvenue : cases obligatoires, valeurs conservées, puis orientation vers le profil professionnel', async () => {
    const refus = await confirmerMonCompte(
      etatInitial(),
      formulaire({ prenom: 'Alex', nom: 'Démonstration', profil: 'coach' }),
    )
    expect(refus.statut).toBe('erreur')
    expect(Object.keys(refus.erreurs).sort()).toEqual(['conditions', 'majeur'])
    expect(refus.valeurs).toMatchObject({ prenom: ['Alex'], nom: ['Démonstration'], profil: ['coach'] })
    expect(compteAConfirmer(await moi())).toBe(true)

    expect(
      await redirection(() =>
        confirmerMonCompte(
          etatInitial(),
          formulaire({ prenom: 'Alex', nom: 'Démonstration', majeur: 'on', conditions: 'on', profil: 'coach' }),
        ),
      ),
    ).toBe('/espace/coach/profil')
    expect(compteAConfirmer(await moi())).toBe(false)
  })

  it('étape 1 : le métier se choisit, puis le profil est créé en brouillon', async () => {
    const sansMetier = await etape('identite', { nomAffiche: 'Alex Démonstration', accroche: '', presentation: '' })
    expect(sansMetier.statut).toBe('erreur')
    expect(sansMetier.erreurs.metier).toBeDefined()
    expect(sansMetier.valeurs.nomAffiche).toEqual(['Alex Démonstration'])
    expect(await lireMonProfilCoach(await moi())).toBeNull()

    expect(
      await redirection(() =>
        etape('identite', {
          metier: 'coach_sportif',
          numeroRpps: '',
          nomAffiche: 'Alex Démonstration',
          accroche: 'Profil fictif des tests.',
          presentation: 'Profil fictif : aucune personne réelle.',
        }),
      ),
    ).toBe('/espace/coach/profil/seances?enregistre=1')

    const coach = await monCoach()
    expect(coach).toMatchObject({ statut: 'brouillon', metier: 'coach_sportif', nomAffiche: 'Alex Démonstration' })
    expect((await moi()).roles).toContain('coach')
  })

  it('étape 2 : tarif en euros converti en centimes, tarif illisible refusé', async () => {
    const champs = {
      sports: [sportId],
      publics: ['debutants'],
      langues: ['fr'],
      dureeSeance: '60',
      politiqueAnnulation: 'souple',
    }
    const refus = await etape('seances', { ...champs, tarifSeance: 'abc' })
    expect(refus.statut).toBe('erreur')
    expect(refus.erreurs.tarifSeance).toContain('Indique un tarif entre')
    expect(refus.valeurs).toMatchObject({ tarifSeance: ['abc'], sports: [sportId], politiqueAnnulation: ['souple'] })

    const tropBas = await etape('seances', { ...champs, tarifSeance: '1' })
    expect(tropBas.erreurs.tarifSeance).toBeDefined()

    expect(await redirection(() => etape('seances', { ...champs, tarifSeance: '45,50 €' }))).toBe(
      '/espace/coach/profil/lieux?enregistre=1',
    )
    const coach = await monCoach()
    expect(coach).toMatchObject({ tarifSeance: 4550, dureeSeance: 60, politiqueAnnulation: 'souple' })
    expect(coach.sports).toEqual([sportId])
  })

  it('étape 3 : salle du client refusée sans précision, ville choisie dans le référentiel', async () => {
    const sansPrecision = await etape('lieux', {
      codeCommune: '93048',
      communeTexte: 'Montreuil (93100)',
      lieux: ['exterieur', 'salle_client'],
      rayonKm: '',
      precisionsSalle: '  ',
    })
    expect(sansPrecision.statut).toBe('erreur')
    expect(sansPrecision.erreurs.precisionsSalle).toContain('Précise dans quelles salles')
    expect(sansPrecision.valeurs).toMatchObject({ lieux: ['exterieur', 'salle_client'], codeCommune: ['93048'] })
    expect((await monCoach()).lieux ?? []).toEqual([])

    const sansRayon = await etape('lieux', { codeCommune: '93048', communeTexte: '', lieux: ['domicile'], rayonKm: '' })
    expect(sansRayon.erreurs.rayonKm).toBeDefined()

    const villeInconnue = await etape('lieux', { codeCommune: '', communeTexte: 'Zzzzville', lieux: ['visio'] })
    expect(villeInconnue.erreurs.codeCommune).toBe('Choisis ta ville dans la liste proposée.')

    // Sans choix dans la liste, un nom exact suffit.
    expect(
      await redirection(() =>
        etape('lieux', {
          codeCommune: '',
          communeTexte: 'montreuil',
          lieux: ['exterieur', 'salle_client'],
          rayonKm: '12',
          precisionsSalle: 'Salle fictive des tests : accord écrit du gérant.',
          adresseCabinet: 'Ne doit pas être gardée',
        }),
      ),
    ).toBe('/espace/coach/profil/disponibilites?enregistre=1')

    const coach = await monCoach()
    expect(coach).toMatchObject({ ville: 'Montreuil', codeCommune: '93048', lieux: ['exterieur', 'salle_client'] })
    // Un texte ou un rayon dont le lieu n'est pas coché n'est pas gardé.
    expect(coach.rayonKm ?? null).toBeNull()
    expect(coach.adresseCabinet ?? null).toBeNull()
  })

  it('étape 4 : créneaux enregistrés, chevauchement refusé', async () => {
    const chevauchement = await etape('disponibilites', { disponibilite: ['2|18:00|20:00', '2|19:00|21:00'] })
    expect(chevauchement.statut).toBe('erreur')
    expect(chevauchement.erreurs.disponibilites).toContain('chevauchent')

    expect(
      await redirection(() => etape('disponibilites', { disponibilite: ['2|18:00|20:00', '6|09:00|12:00'] })),
    ).toBe('/espace/coach?enregistre=1')
    expect((await monCoach()).disponibilites?.map(({ jour, debut, fin }) => ({ jour, debut, fin }))).toEqual([
      { jour: 2, debut: '18:00', fin: '20:00' },
      { jour: 6, debut: '09:00', fin: '12:00' },
    ])

    expect(await redirection(() => etape('inconnue', {}))).toBe('/espace/coach')
  })

  it('le dossier ne part pas sans les pièces', async () => {
    const refus = await envoyerMonDossier({ statut: 'initial' })
    expect(refus.statut).toBe('erreur')
    expect(refus.manquants?.map((manquant) => manquant.cle)).toEqual(['diplome', 'carte_professionnelle'])
    expect((await monCoach()).statut).toBe('brouillon')
  })

  it('justificatifs : 4 Mo au plus, types limités, puis dépôt accepté', async () => {
    const depot = (champs: Record<string, string | File>) => deposerJustificatif(etatInitial(), formulaire(champs))

    const tropLourd = await depot({
      type: 'diplome',
      fichier: new File([new Uint8Array(4 * 1024 * 1024 + 1)], 'lourd.pdf', { type: 'application/pdf' }),
    })
    expect(tropLourd.erreurs.fichier).toContain('dépasse 4 Mo')

    const mauvaisFormat = await depot({ type: 'diplome', fichier: new File(['texte'], 'note.txt', { type: 'text/plain' }) })
    expect(mauvaisFormat.erreurs.fichier).toContain('PDF')

    const sansFichier = await depot({ type: 'diplome' })
    expect(sansFichier.erreurs.fichier).toBe('Choisis le fichier à envoyer.')

    const typeInconnu = await depot({ type: 'passeport', fichier: fichierPdf() })
    expect(typeInconnu.erreurs.type).toBeDefined()
    expect(await listerMesJustificatifs(await moi())).toHaveLength(0)

    for (const type of ['diplome', 'carte_professionnelle']) {
      const resultat = await depot({ type, fichier: fichierPdf() })
      expect(resultat).toMatchObject({ statut: 'succes', erreurs: {} })
    }
    const pieces = await listerMesJustificatifs(await moi())
    expect(pieces.map((piece) => piece.type).sort()).toEqual(['carte_professionnelle', 'diplome'])
    expect(pieces.every((piece) => piece.statut === 'a_verifier')).toBe(true)
  })

  it('le dossier complet part en vérification, sans devenir visible', async () => {
    expect(await redirection(() => envoyerMonDossier({ statut: 'initial' }))).toBe('/espace/coach?envoye=1')
    const coach = await monCoach()
    expect(coach.statut).toBe('en_attente')

    const publics = await payload.find({
      collection: 'coachs',
      where: { id: { equals: coach.id } },
      overrideAccess: false,
    })
    expect(publics.totalDocs).toBe(0)

    const second = await envoyerMonDossier({ statut: 'initial' })
    expect(second.statut).toBe('erreur')
    expect(second.message).toContain('déjà en cours de vérification')
  })

  it('une fois le dossier envoyé, le métier ne change plus mais le reste du profil se modifie', async () => {
    const refus = await etape('identite', { metier: 'psychologue', nomAffiche: 'Alex Démonstration' })
    expect(refus.erreurs.metier).toBeDefined()

    // Le formulaire n'envoie plus le métier : le reste s'enregistre.
    expect(
      await redirection(() => etape('identite', { nomAffiche: 'Alex Démonstration', accroche: 'Nouvelle accroche.' })),
    ).toBe('/espace/coach/profil/seances?enregistre=1')
    expect(await monCoach()).toMatchObject({ metier: 'coach_sportif', accroche: 'Nouvelle accroche.', statut: 'en_attente' })
  })

  it('recherche de commune : par nom ou code postal, rien pour une saisie trop courte', async () => {
    expect((await chercherCommunes('montr'))[0]).toEqual({ code: '93048', nom: 'Montreuil', cp: '93100' })
    expect((await chercherCommunes('93100')).map((commune) => commune.code)).toContain('93048')
    expect(await chercherCommunes('m')).toEqual([])
  })

  it('la déconnexion ferme la session et revient à l’accueil', async () => {
    expect(await redirection(() => seDeconnecter())).toBe('/')
    expect(magasin.size).toBe(0)
    expect(await utilisateurCourant()).toBeNull()
  })
})
