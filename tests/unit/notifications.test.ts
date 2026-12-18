import { describe, expect, it } from 'vitest'

import { echapperHtml, formaterEuros } from '@/lib/notifications/format'
import {
  TYPES_NOTIFICATION,
  construireMessage,
  type DonneesNotification,
  type SeanceNotifiee,
  type TypeNotification,
} from '@/lib/notifications/modeles'

/** Identités et adresses fictives. */
const ADRESSE = '12 rue des Essais, 75011 Paris'
const destinataire = { email: 'personne@test.traintime.test', prenom: 'Camille' }
const lien = 'https://exemple.test/espace/reservations/abc'

const seance = (payee: boolean): SeanceNotifiee => ({
  professionnel: 'Alex Coach (test)',
  prenomEleve: 'Camille',
  sport: 'Yoga',
  debut: '2027-01-04T08:00:00.000Z',
  fin: '2027-01-04T09:00:00.000Z',
  lieu: 'domicile',
  adresse: ADRESSE,
  payee,
})

/** Un jeu de données par modèle. `payee` dit si la réservation est payée. */
function exemples(payee: boolean): { [T in TypeNotification]: DonneesNotification[T][] } {
  const s = seance(payee)
  return {
    reservation_confirmee_eleve: [{ destinataire, lien, seance: s, montant: 4550 }],
    reservation_confirmee_pro: [{ destinataire, lien, seance: s, montantPro: 3868 }],
    paiement_non_abouti: [
      { destinataire, lien, seance: s },
      { destinataire, lien, seance: s, montantRembourse: 4550 },
    ],
    reservation_annulee: [
      { destinataire, lien, seance: s, role: 'eleve', annulePar: 'eleve', montantRembourse: 2275, etaitPayee: true },
      { destinataire, lien, seance: s, role: 'eleve', annulePar: 'coach', montantRembourse: 4550, etaitPayee: true },
      { destinataire, lien, seance: s, role: 'eleve', annulePar: 'eleve', montantRembourse: 0, etaitPayee: true },
      { destinataire, lien, seance: s, role: 'eleve', annulePar: 'eleve', montantRembourse: 0, etaitPayee: false },
      { destinataire, lien, seance: s, role: 'pro', annulePar: 'eleve', montantRembourse: 2275, etaitPayee: true },
      { destinataire, lien, seance: s, role: 'pro', annulePar: 'coach', montantRembourse: 4550, etaitPayee: true },
      { destinataire, lien, seance: s, role: 'pro', annulePar: 'eleve', montantRembourse: 0, etaitPayee: true },
    ],
    rappel_seance: [
      { destinataire, lien, seance: s, role: 'eleve' },
      { destinataire, lien, seance: s, role: 'pro' },
    ],
    seance_a_confirmer: [{ destinataire, lien, seance: s, delaiHeures: 48 }],
    invitation_avis: [{ destinataire, lien, seance: s }],
    dossier_verifie: [{ destinataire, lien }],
    dossier_refuse: [{ destinataire, lien, motif: 'La carte professionnelle est illisible.' }, { destinataire, lien }],
    dossier_suspendu: [{ destinataire, lien, motif: 'Signalements répétés.' }],
    litige_ouvert: [
      { destinataire, lien, seance: s, role: 'auteur' },
      { destinataire, lien, seance: s, role: 'autre_partie' },
    ],
    decision_litige: [
      { destinataire, lien, seance: s, role: 'eleve', decision: 'rembourser', commentaire: 'Séance non réalisée.', montantRembourse: 4550 },
      { destinataire, lien, seance: s, role: 'pro', decision: 'rembourser', commentaire: 'Séance non réalisée.' },
      { destinataire, lien, seance: s, role: 'eleve', decision: 'verser', commentaire: 'La séance a eu lieu.' },
      { destinataire, lien, seance: s, role: 'pro', decision: 'verser', commentaire: 'La séance a eu lieu.' },
      { destinataire, lien, seance: s, role: 'eleve', decision: 'rejeter', commentaire: 'Signalement sans objet.' },
      { destinataire, lien, seance: s, role: 'pro', decision: 'rejeter' },
    ],
  }
}

function tousLesMessages(payee: boolean) {
  const jeux = exemples(payee)
  return TYPES_NOTIFICATION.flatMap((type) =>
    (jeux[type] as DonneesNotification[typeof type][]).map((donnees) => ({
      type,
      message: construireMessage(type, donnees),
    })),
  )
}

describe('montants en euros', () => {
  it('écrit les centimes entiers en euros, à la française', () => {
    expect(formaterEuros(4500)).toBe('45\u00a0€')
    expect(formaterEuros(4550)).toBe('45,50\u00a0€')
    expect(formaterEuros(5)).toBe('0,05\u00a0€')
    expect(formaterEuros(0)).toBe('0\u00a0€')
    expect(formaterEuros(123456)).toBe('1\u00a0234,56\u00a0€')
  })

  it('refuse un montant qui n’est pas un nombre entier de centimes', () => {
    expect(() => formaterEuros(45.5)).toThrow(RangeError)
    expect(() => formaterEuros(-1)).toThrow(RangeError)
  })
})

describe('modèles des e-mails', () => {
  it('couvre tous les types de notification', () => {
    const jeux = exemples(true)
    for (const type of TYPES_NOTIFICATION) expect(jeux[type].length).toBeGreaterThan(0)
  })

  it('donne un objet, un texte brut et un HTML à chaque message, avec le prénom et le lien', () => {
    for (const { message } of tousLesMessages(true)) {
      expect(message.sujet.trim()).not.toBe('')
      expect(message.texte).toContain('Bonjour Camille,')
      expect(message.texte).toContain(lien)
      expect(message.texte).toContain('L’équipe Train Time')
      expect(message.html.startsWith('<!doctype html>')).toBe(true)
      expect(message.html).toContain(`href="${lien}"`)
    }
  })

  it('n’emploie ni tiret cadratin, ni « certifié », ni les mots écartés, ni « facture », ni vouvoiement', () => {
    for (const { type, message } of [...tousLesMessages(true), ...tousLesMessages(false)]) {
      const tout = `${message.sujet}\n${message.texte}\n${message.html}`
      expect(tout, type).not.toMatch(/[\u2014\u2013]/)
      expect(tout, type).not.toMatch(/certifi/i)
      expect(tout, type).not.toMatch(/séquestre|garanti|tiers de confiance|facture/i)
      expect(tout, type).not.toMatch(/\b(vous|votre|vos)\b/i)
    }
  })

  it('ne met aucun nom dans l’objet du message', () => {
    for (const { message } of tousLesMessages(true)) {
      expect(message.sujet).not.toContain('Camille')
      expect(message.sujet).not.toContain('Alex')
    }
  })

  it('écrit les montants en euros, jamais en centimes', () => {
    const confirmee = construireMessage('reservation_confirmee_eleve', exemples(true).reservation_confirmee_eleve[0]!)
    expect(confirmee.texte).toContain('45,50\u00a0€')
    expect(confirmee.texte).not.toContain('4550')

    const pro = construireMessage('reservation_confirmee_pro', exemples(true).reservation_confirmee_pro[0]!)
    expect(pro.texte).toContain('38,68\u00a0€')

    const annulee = construireMessage('reservation_annulee', exemples(true).reservation_annulee[0]!)
    expect(annulee.texte).toContain('22,75\u00a0€')
    expect(annulee.html).toContain('22,75\u00a0€')

    const litige = construireMessage('decision_litige', exemples(true).decision_litige[0]!)
    expect(litige.texte).toContain('45,50\u00a0€')
    expect(litige.texte).toContain('Séance non réalisée.')
  })

  it('n’écrit l’adresse de la séance qu’après le paiement, et seulement dans la confirmation et le rappel', () => {
    const avecAdresse: TypeNotification[] = ['reservation_confirmee_eleve', 'reservation_confirmee_pro', 'rappel_seance']
    for (const { type, message } of tousLesMessages(true)) {
      const contient = message.texte.includes(ADRESSE) || message.html.includes(ADRESSE)
      expect(contient, type).toBe(avecAdresse.includes(type))
    }
    // Réservation non payée : jamais d'adresse, quel que soit le modèle.
    for (const { type, message } of tousLesMessages(false)) {
      expect(message.texte, type).not.toContain(ADRESSE)
      expect(message.html, type).not.toContain(ADRESSE)
    }
  })

  it('dit quand rien n’est remboursé et quand rien n’avait été encaissé', () => {
    const jeux = exemples(true).reservation_annulee
    expect(construireMessage('reservation_annulee', jeux[2]!).texte).toContain('aucun remboursement n’est dû')
    expect(construireMessage('reservation_annulee', jeux[3]!).texte).toContain('Rien n’avait été encaissé')
    expect(construireMessage('paiement_non_abouti', exemples(false).paiement_non_abouti[0]!).texte).toContain(
      'rien n’a été encaissé',
    )
  })

  it('échappe le HTML des textes libres (motif, commentaire, nom)', () => {
    const message = construireMessage('dossier_refuse', {
      destinataire: { email: 'personne@test.traintime.test', prenom: '<b>Camille</b>' },
      lien,
      motif: '<script>alert(1)</script>',
    })
    expect(message.html).not.toContain('<script>')
    expect(message.html).toContain('&lt;script&gt;')
    expect(message.html).not.toContain('<b>Camille</b>')
    expect(echapperHtml(`a&b<c>"d"'e'`)).toBe('a&amp;b&lt;c&gt;&quot;d&quot;&#39;e&#39;')
  })

  it('salue sans prénom quand il manque', () => {
    const message = construireMessage('dossier_verifie', { destinataire: { email: 'personne@test.traintime.test' }, lien })
    expect(message.texte.startsWith('Bonjour,')).toBe(true)
  })
})
