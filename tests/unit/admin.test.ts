import { describe, expect, it } from 'vitest'

import { estAdminConnecte, refusSiNonAdmin } from '@/lib/admin/acces'
import { celluleCsv, neutraliserCellule, versCsv } from '@/lib/admin/csv'
import { dateParis, euros } from '@/lib/admin/tableau-de-bord'
import { etatDossier } from '@/lib/admin/verification'

describe('CSV : neutralisation des formules', () => {
  it.each(['=1+1', '+33612345678', '-2+3', '@SUM(A1)', '\t=1', '\r=1', '  =HYPERLINK("http://x")'])(
    'préfixe %j d’une apostrophe',
    (valeur) => {
      expect(neutraliserCellule(valeur)).toBe(`'${valeur}`)
    },
  )

  it('laisse un texte ordinaire intact', () => {
    expect(neutraliserCellule('Camille')).toBe('Camille')
    expect(neutraliserCellule('camille@test.traintime.test')).toBe('camille@test.traintime.test')
    expect(neutraliserCellule('Saint-Denis')).toBe('Saint-Denis')
  })

  it('met entre guillemets les cellules qui contiennent un séparateur, un guillemet ou un saut de ligne', () => {
    expect(celluleCsv('a;b')).toBe('"a;b"')
    expect(celluleCsv('dit "oui"')).toBe('"dit ""oui"""')
    expect(celluleCsv('ligne\nsuivante')).toBe('"ligne\nsuivante"')
    expect(celluleCsv(null)).toBe('')
    expect(celluleCsv(undefined)).toBe('')
    expect(celluleCsv(true)).toBe('true')
  })

  it('neutralise puis protège : une formule avec un point-virgule reste du texte', () => {
    expect(celluleCsv('=A1;B1')).toBe(`"'=A1;B1"`)
  })

  it('écrit un fichier lisible par un tableur : marque d’ordre, point-virgule, CRLF', () => {
    expect(versCsv(['Prénom', 'Ville'], [['Camille', '=Paris']])).toBe("\uFEFFPrénom;Ville\r\nCamille;'=Paris\r\n")
  })
})

describe('état d’un dossier', () => {
  it('coach sportif : diplôme ET carte professionnelle validés', () => {
    expect(etatDossier({ metier: 'coach_sportif' }, []).validable).toBe(false)
    const partiel = etatDossier({ metier: 'coach_sportif' }, [
      { type: 'diplome', statut: 'valide' },
      { type: 'carte_professionnelle', statut: 'a_verifier' },
    ])
    expect(partiel.validable).toBe(false)
    expect(partiel.manquants).toHaveLength(1)
    expect(partiel.pieces.map((piece) => piece.etat)).toEqual(['valide', 'a_verifier'])

    const complet = etatDossier({ metier: 'coach_sportif' }, [
      { type: 'diplome', statut: 'refuse' },
      { type: 'diplome', statut: 'valide' },
      { type: 'carte_professionnelle', statut: 'valide' },
    ])
    expect(complet.validable).toBe(true)
    expect(complet.manquants).toEqual([])
  })

  it('une pièce refusée ne compte pas, une assurance ne remplace rien', () => {
    const etat = etatDossier({ metier: 'coach_sportif' }, [
      { type: 'diplome', statut: 'valide' },
      { type: 'carte_professionnelle', statut: 'refuse' },
      { type: 'assurance', statut: 'valide' },
    ])
    expect(etat.validable).toBe(false)
    expect(etat.pieces[1]?.etat).toBe('refuse')
  })

  it('titre protégé : diplôme validé ET numéro RPPS de 11 chiffres', () => {
    const pieces = [{ type: 'diplome' as const, statut: 'valide' as const }]
    expect(etatDossier({ metier: 'dieteticien', numeroRpps: null }, pieces).validable).toBe(false)
    expect(etatDossier({ metier: 'psychologue', numeroRpps: '123' }, pieces).validable).toBe(false)
    const etat = etatDossier({ metier: 'psychologue', numeroRpps: '10000000001' }, pieces)
    expect(etat.validable).toBe(true)
    expect(etat.rppsExige).toBe(true)
  })

  it('préparateur mental : un justificatif de formation validé suffit, sans RPPS', () => {
    const etat = etatDossier({ metier: 'preparateur_mental' }, [{ type: 'diplome', statut: 'valide' }])
    expect(etat.validable).toBe(true)
    expect(etat.rppsExige).toBe(false)
  })
})

describe('accès de l’administration', () => {
  it('401 sans session, 403 pour un compte qui n’est pas un administrateur', () => {
    expect(refusSiNonAdmin({ user: null })?.status).toBe(401)
    const eleve = { user: { id: 'x', collection: 'utilisateurs' } } as unknown as Parameters<typeof refusSiNonAdmin>[0]
    expect(refusSiNonAdmin(eleve)?.status).toBe(403)
    expect(estAdminConnecte(eleve)).toBe(false)
    const admin = { user: { id: 'y', collection: 'admins' } } as unknown as Parameters<typeof refusSiNonAdmin>[0]
    expect(refusSiNonAdmin(admin)).toBeNull()
    expect(estAdminConnecte(admin)).toBe(true)
  })
})

describe('affichage', () => {
  it('montants en euros à partir des centimes', () => {
    expect(euros(4500).replace(/\s/g, ' ')).toBe('45,00 €')
    expect(euros(0).replace(/\s/g, ' ')).toBe('0,00 €')
    expect(euros(null).replace(/\s/g, ' ')).toBe('0,00 €')
  })

  it('dates en heure de Paris', () => {
    expect(dateParis('2027-01-04T08:00:00.000Z')).toContain('09:00')
    expect(dateParis(null)).toBe('-')
    expect(dateParis('pas une date')).toBe('-')
  })
})
