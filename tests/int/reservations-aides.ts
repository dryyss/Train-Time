import type { Payload } from 'payload'

import { lignes, sql } from '@/lib/reservations/sql'
import type { Coach, Sport, Utilisateur } from '@/payload-types'

import { unique } from './aides'

/**
 * Données de test pour la recherche, la réservation et les avis. Toutes les identités sont fictives
 * (domaine `test.traintime.test`). Chaque fichier de test crée son monde et le supprime à la fin.
 */

/** Vendredi 1er janvier 2027, 11 h à Paris. Les créneaux de test tombent les lundis suivants. */
export const MAINTENANT = new Date('2027-01-01T10:00:00.000Z')
/** Lundi 4 janvier 2027, 9 h, 10 h et 11 h à Paris. */
export const LUNDI_9H = new Date('2027-01-04T08:00:00.000Z')
export const LUNDI_10H = new Date('2027-01-04T09:00:00.000Z')
export const LUNDI_11H = new Date('2027-01-04T10:00:00.000Z')
/** Lundi 11 janvier 2027, 9 h à Paris. */
export const LUNDI_SUIVANT_9H = new Date('2027-01-11T08:00:00.000Z')

export const REGLAGES_DE_TEST = {
  tauxCommissionStandard: 15,
  tauxCommissionClientApporte: 5,
  tauxCommissionSpecialiste: 0,
  delaiValidationAutoHeures: 48,
  reservationDelaiMinHeures: 12,
  reservationHorizonJours: 28,
  annulation: {
    souple: { totalJusquaHeures: 24, partielJusquaHeures: 24, partielPourcentage: 0 },
    moderee: { totalJusquaHeures: 48, partielJusquaHeures: 24, partielPourcentage: 50 },
    stricte: { totalJusquaHeures: 168, partielJusquaHeures: 48, partielPourcentage: 50 },
  },
}

export const heures = (nombre: number): number => nombre * 3_600_000
export const plusTard = (date: Date, ms: number): Date => new Date(date.getTime() + ms)

type DonneesCoach = Partial<Omit<Coach, 'id' | 'utilisateur' | 'slug' | 'statut' | 'createdAt' | 'updatedAt'>>

export class Monde {
  readonly marque = unique()
  private utilisateurs: string[] = []
  private coachs: string[] = []
  private sports: string[] = []

  constructor(readonly payload: Payload) {}

  async utilisateur(prenom = 'Camille', nom = 'Essai'): Promise<Utilisateur> {
    const suffixe = unique()
    const utilisateur = await this.payload.create({
      collection: 'utilisateurs',
      data: {
        auth0Id: `test|${this.marque}-${suffixe}`,
        email: `personne-${this.marque}-${suffixe}@test.traintime.test`,
        prenom,
        nom,
        roles: ['eleve'],
      },
      depth: 0,
    })
    this.utilisateurs.push(utilisateur.id)
    return utilisateur
  }

  async sport(nom = 'Discipline de test'): Promise<Sport> {
    const suffixe = unique()
    const sport = await this.payload.create({
      collection: 'sports',
      data: { nom: `${nom} ${suffixe}`, slug: `test-${this.marque}-${suffixe}`, categorie: 'forme', univers: 'sport' },
      depth: 0,
    })
    this.sports.push(sport.id)
    return sport
  }

  /**
   * Crée un professionnel fictif. Le code applicatif ne peut créer qu'un brouillon : pour les tests,
   * le statut est écrit directement en base (en vrai, seul un administrateur vérifie un coach,
   * après contrôle des justificatifs).
   */
  async coach(
    donnees: DonneesCoach = {},
    statut: Coach['statut'] = 'verifie',
  ): Promise<{ coach: Coach; compte: Utilisateur }> {
    const compte = await this.utilisateur('Alex', 'Coach')
    const cree = await this.payload.create({
      collection: 'coachs',
      data: {
        utilisateur: compte.id,
        slug: '',
        statut: 'brouillon',
        metier: 'coach_sportif',
        nomAffiche: `Coach ${this.marque} ${unique()}`,
        tarifSeance: 5000,
        dureeSeance: 60,
        lieux: ['domicile', 'exterieur', 'visio'],
        rayonKm: 10,
        // Paris 15e arrondissement (référentiel des communes).
        ville: 'Paris 15e Arrondissement',
        codePostal: '75015',
        codeCommune: '75115',
        latitude: 48.8417,
        longitude: 2.2937,
        disponibilites: [{ jour: 1, debut: '09:00', fin: '12:00' }],
        politiqueAnnulation: 'moderee',
        ...donnees,
      },
      depth: 0,
    })
    this.coachs.push(cree.id)
    if (statut !== 'brouillon') {
      await lignes(
        this.payload,
        sql`update coachs set statut = ${statut}::enum_coachs_statut, verifie_le = now() where id = ${cree.id}::uuid`,
      )
    }
    const coach = await this.payload.findByID({ collection: 'coachs', id: cree.id, depth: 0 })
    return { coach, compte }
  }

  /** Supprime tout ce que ce monde a créé, dans l'ordre des dépendances. */
  async nettoyer(): Promise<void> {
    const payload = this.payload
    if (this.coachs.length > 0) {
      const { docs } = await payload.find({
        collection: 'reservations',
        where: { coach: { in: this.coachs } },
        pagination: false,
        depth: 0,
        select: {},
      })
      const reservations = docs.map((doc) => doc.id)
      if (reservations.length > 0) {
        await payload.delete({ collection: 'avis', where: { reservation: { in: reservations } } })
        await payload.delete({ collection: 'litiges', where: { reservation: { in: reservations } } })
        await payload.delete({ collection: 'paiements', where: { reservation: { in: reservations } } })
        await payload.delete({ collection: 'reservations', where: { id: { in: reservations } } })
      }
      await payload.delete({ collection: 'coachs', where: { id: { in: this.coachs } } })
    }
    if (this.sports.length > 0) await payload.delete({ collection: 'sports', where: { id: { in: this.sports } } })
    if (this.utilisateurs.length > 0) {
      await payload.delete({ collection: 'utilisateurs', where: { id: { in: this.utilisateurs } } })
    }
  }
}
