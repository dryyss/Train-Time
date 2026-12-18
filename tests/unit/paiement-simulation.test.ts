import { createHmac } from 'node:crypto'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  CHEMIN_PAIEMENT_SIMULE,
  ENTETE_SIGNATURE_SIMULATION,
  creerPrestataireSimule,
  referencePaiementSimule,
  signerEvenementSimule,
} from '@/lib/paiement/simulation'
import { ErreurPaiement, type CreerPaiement } from '@/lib/paiement/types'

const SECRET = 'secret-de-test-sans-valeur'

const demande: CreerPaiement = {
  reservationId: 'res-123',
  montant: 5000,
  commission: 750,
  compteCoachId: 'sim_compte_coach-1',
  libelle: 'Séance de boxe',
  emailEleve: 'eleve@exemple.test',
  urlSucces: 'http://localhost:3000/reservations/res-123?paiement=ok',
  urlAnnulation: 'http://localhost:3000/reservations/res-123?paiement=abandon',
}

beforeEach(() => {
  vi.stubEnv('NODE_ENV', 'test')
  vi.stubEnv('PAYLOAD_SECRET', SECRET)
})

afterEach(() => {
  vi.unstubAllEnvs()
})

async function codeErreur(action: () => unknown): Promise<string> {
  try {
    await action()
  } catch (erreur) {
    if (erreur instanceof ErreurPaiement) return erreur.code
    throw erreur
  }
  throw new Error('Une erreur était attendue.')
}

describe('paiement simulé : refus en production', () => {
  it('refuse de se construire en production', async () => {
    vi.stubEnv('NODE_ENV', 'production')
    expect(() => creerPrestataireSimule()).toThrow(/interdit en production/)
    expect(await codeErreur(() => creerPrestataireSimule())).toBe('configuration')
  })

  it('refuse chaque opération si la production arrive après la construction', async () => {
    const prestataire = creerPrestataireSimule()
    vi.stubEnv('NODE_ENV', 'production')

    await expect(prestataire.creerPaiement(demande)).rejects.toThrow(/interdit en production/)
    await expect(prestataire.ouvrirCompteCoach({ coachId: 'c1', email: 'c@exemple.test' })).rejects.toThrow(
      /interdit en production/,
    )
    await expect(
      prestataire.lienInscriptionCompte({ compteId: 'sim_compte_c1', urlRetour: '/a', urlReprise: '/b' }),
    ).rejects.toThrow(/interdit en production/)
    await expect(prestataire.etatCompte('sim_compte_c1')).rejects.toThrow(/interdit en production/)
    await expect(
      prestataire.libererVersement({
        reservationId: 'res-123',
        compteCoachId: 'sim_compte_c1',
        montant: 4250,
        referencePaiement: 'sim_paiement_res-123',
      }),
    ).rejects.toThrow(/interdit en production/)
    await expect(
      prestataire.rembourser({ reservationId: 'res-123', montant: 5000, referencePaiement: 'sim_paiement_res-123' }),
    ).rejects.toThrow(/interdit en production/)
    await expect(prestataire.lireEvenement({ corps: '{}', signature: 'x' })).rejects.toThrow(/interdit en production/)
  })

  it('refuse de signer un événement en production', () => {
    vi.stubEnv('NODE_ENV', 'production')
    expect(() =>
      signerEvenementSimule({
        type: 'paiement_reussi',
        reservationId: 'res-123',
        reference: 'sim_paiement_res-123',
        montant: 5000,
      }),
    ).toThrow(/interdit en production/)
  })
})

describe('paiement simulé : opérations', () => {
  it('s’annonce comme une simulation', () => {
    const prestataire = creerPrestataireSimule()
    expect(prestataire.nom).toBe('simulation')
    expect(prestataire.enteteSignature).toBe(ENTETE_SIGNATURE_SIMULATION)
  })

  it('crée un paiement avec une référence sim_ et une adresse interne', async () => {
    const { reference, url } = await creerPrestataireSimule().creerPaiement(demande)

    expect(reference).toBe('sim_paiement_res-123')
    expect(reference).toBe(referencePaiementSimule('res-123'))

    const adresse = new URL(url, 'http://localhost:3000')
    expect(url.startsWith(`${CHEMIN_PAIEMENT_SIMULE}/`)).toBe(true)
    expect(adresse.pathname).toBe('/paiement-simule/sim_paiement_res-123')
    expect(adresse.searchParams.get('reservation')).toBe('res-123')
    expect(adresse.searchParams.get('succes')).toBe(demande.urlSucces)
    expect(adresse.searchParams.get('annulation')).toBe(demande.urlAnnulation)
  })

  it('redonne la même référence pour la même réservation', async () => {
    const prestataire = creerPrestataireSimule()
    const premier = await prestataire.creerPaiement(demande)
    const second = await creerPrestataireSimule().creerPaiement(demande)
    expect(second).toEqual(premier)
  })

  it('refuse une demande incohérente', async () => {
    const prestataire = creerPrestataireSimule()
    expect(await codeErreur(() => prestataire.creerPaiement({ ...demande, commission: 5001 }))).toBe('demande_invalide')
    expect(await codeErreur(() => prestataire.creerPaiement({ ...demande, montant: 0 }))).toBe('demande_invalide')
    expect(await codeErreur(() => prestataire.creerPaiement({ ...demande, montant: 49.9 }))).toBe('demande_invalide')
    expect(await codeErreur(() => prestataire.creerPaiement({ ...demande, reservationId: '' }))).toBe(
      'demande_invalide',
    )
    expect(
      await codeErreur(() =>
        prestataire.rembourser({ reservationId: 'res-123', montant: 0, referencePaiement: 'sim_paiement_res-123' }),
      ),
    ).toBe('demande_invalide')
  })

  it('ouvre un compte coach actif tout de suite', async () => {
    const prestataire = creerPrestataireSimule()
    const { compteId } = await prestataire.ouvrirCompteCoach({ coachId: 'coach-1', email: 'coach@exemple.test' })
    expect(compteId).toBe('sim_compte_coach-1')
    expect(await prestataire.etatCompte(compteId)).toEqual({
      paiementsActifs: true,
      versementsActifs: true,
      informationsManquantes: false,
    })
    expect(
      await prestataire.lienInscriptionCompte({ compteId, urlRetour: '/coach/paiement', urlReprise: '/coach/reprise' }),
    ).toEqual({ url: '/coach/paiement' })
  })

  it('renvoie des références déterministes pour le versement et le remboursement', async () => {
    const prestataire = creerPrestataireSimule()
    const versement = {
      reservationId: 'res-123',
      compteCoachId: 'sim_compte_coach-1',
      montant: 4250,
      referencePaiement: 'sim_paiement_res-123',
    }
    expect(await prestataire.libererVersement(versement)).toEqual({ reference: 'sim_versement_res-123' })
    expect(await prestataire.libererVersement(versement)).toEqual({ reference: 'sim_versement_res-123' })

    const remboursement = { reservationId: 'res-123', montant: 2500, referencePaiement: 'sim_paiement_res-123' }
    expect(await prestataire.rembourser(remboursement)).toEqual({ reference: 'sim_remboursement_res-123_2500' })
    expect(await prestataire.rembourser(remboursement)).toEqual({ reference: 'sim_remboursement_res-123_2500' })
  })
})

describe('paiement simulé : événements signés', () => {
  const evenement = {
    type: 'paiement_reussi',
    reservationId: 'res-123',
    reference: 'sim_paiement_res-123',
    montant: 5000,
  } as const

  it('accepte un événement signé et le rend tel quel, avec un identifiant stable', async () => {
    const { corps, signature, entete } = signerEvenementSimule(evenement)
    expect(entete).toBe(ENTETE_SIGNATURE_SIMULATION)

    const lu = await creerPrestataireSimule().lireEvenement({ corps, signature })
    expect(lu).toEqual({ ...evenement, evenementId: 'sim_evt_paiement_reussi_sim_paiement_res-123' })

    // Le même événement signé une seconde fois porte le même identifiant : il ne sera traité qu'une fois.
    const rejoue = await creerPrestataireSimule().lireEvenement(signerEvenementSimule(evenement))
    expect(rejoue).toEqual(lu)
  })

  it('garde l’identifiant fourni', async () => {
    const lu = await creerPrestataireSimule().lireEvenement(
      signerEvenementSimule({ ...evenement, evenementId: 'sim_evt_perso' }),
    )
    expect(lu.evenementId).toBe('sim_evt_perso')
  })

  it('lit tous les types d’événements métier', async () => {
    const prestataire = creerPrestataireSimule()

    expect(
      await prestataire.lireEvenement(
        signerEvenementSimule({ type: 'paiement_expire', reservationId: 'res-1', reference: 'sim_paiement_res-1' }),
      ),
    ).toEqual({
      type: 'paiement_expire',
      evenementId: 'sim_evt_paiement_expire_sim_paiement_res-1',
      reservationId: 'res-1',
      reference: 'sim_paiement_res-1',
    })

    expect(
      await prestataire.lireEvenement(
        signerEvenementSimule({
          type: 'paiement_rembourse',
          reservationId: 'res-1',
          reference: 'sim_paiement_res-1',
          montantRembourse: 2500,
          integral: false,
        }),
      ),
    ).toMatchObject({ type: 'paiement_rembourse', montantRembourse: 2500, integral: false })

    expect(
      await prestataire.lireEvenement(
        signerEvenementSimule({
          type: 'compte_mis_a_jour',
          compteId: 'sim_compte_coach-1',
          etat: { paiementsActifs: true, versementsActifs: true, informationsManquantes: false },
        }),
      ),
    ).toEqual({
      type: 'compte_mis_a_jour',
      evenementId: 'sim_evt_compte_mis_a_jour_sim_compte_coach-1',
      compteId: 'sim_compte_coach-1',
      etat: { paiementsActifs: true, versementsActifs: true, informationsManquantes: false },
    })
  })

  it('refuse un corps modifié après la signature', async () => {
    const { corps, signature } = signerEvenementSimule(evenement)
    const falsifie = corps.replace('5000', '1')
    expect(falsifie).not.toBe(corps)
    expect(await codeErreur(() => creerPrestataireSimule().lireEvenement({ corps: falsifie, signature }))).toBe(
      'signature_invalide',
    )
  })

  it('refuse une signature absente, vide ou fausse', async () => {
    const prestataire = creerPrestataireSimule()
    const { corps, signature } = signerEvenementSimule(evenement)

    expect(await codeErreur(() => prestataire.lireEvenement({ corps, signature: null }))).toBe('signature_invalide')
    expect(await codeErreur(() => prestataire.lireEvenement({ corps, signature: '' }))).toBe('signature_invalide')
    expect(await codeErreur(() => prestataire.lireEvenement({ corps, signature: 'abc' }))).toBe('signature_invalide')
    const inversee = signature.slice(0, -1) + (signature.endsWith('0') ? '1' : '0')
    expect(await codeErreur(() => prestataire.lireEvenement({ corps, signature: inversee }))).toBe('signature_invalide')
  })

  it('refuse un événement signé avec un autre secret', async () => {
    const { corps, signature } = signerEvenementSimule(evenement)
    vi.stubEnv('PAYLOAD_SECRET', 'un-autre-secret')
    expect(await codeErreur(() => creerPrestataireSimule().lireEvenement({ corps, signature }))).toBe(
      'signature_invalide',
    )
  })

  it('refuse un HMAC du corps seul : la signature est propre au paiement simulé', async () => {
    const { corps } = signerEvenementSimule(evenement)
    const autreUsage = createHmac('sha256', SECRET).update(corps).digest('hex')
    expect(await codeErreur(() => creerPrestataireSimule().lireEvenement({ corps, signature: autreUsage }))).toBe(
      'signature_invalide',
    )
  })

  it('ignore un événement bien signé mais de forme inconnue', async () => {
    const corps = JSON.stringify({ type: 'autre_chose', evenementId: 'sim_evt_bizarre' })
    const signature = createHmac('sha256', SECRET).update(`paiement-simule:${corps}`).digest('hex')
    expect(await creerPrestataireSimule().lireEvenement({ corps, signature })).toEqual({
      type: 'ignore',
      evenementId: 'sim_evt_bizarre',
      raison: 'evenement_simule_inconnu',
    })
  })

  it('refuse de signer un événement mal formé', () => {
    expect(() =>
      signerEvenementSimule({ type: 'paiement_reussi', reservationId: '', reference: 'sim_x', montant: 5000 }),
    ).toThrow()
    expect(() =>
      signerEvenementSimule({ type: 'paiement_reussi', reservationId: 'res-1', reference: 'sim_x', montant: -5 }),
    ).toThrow()
  })
})
