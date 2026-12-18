import { describe, expect, it } from 'vitest'

import { estUnRobot, lireChamps, validerInscription } from '@/lib/liste-attente/validation'

const valide = {
  role: 'eleve',
  prenom: 'Camille',
  email: 'camille@exemple.test',
  consentement: 'on',
}

describe("validation de l'inscription à la liste d'attente", () => {
  it('accepte une inscription complète et met l’e-mail en minuscules', () => {
    const resultat = validerInscription({
      ...valide,
      prenom: '  Camille ',
      email: ' Camille@Exemple.TEST ',
      ville: 'Montreuil',
      sport: 'Boxe',
    })
    expect(resultat).toEqual({
      ok: true,
      donnees: {
        role: 'eleve',
        prenom: 'Camille',
        email: 'camille@exemple.test',
        ville: 'Montreuil',
        sport: 'Boxe',
        coachGaming: false,
      },
    })
  })

  it('accepte true, "on" et "true" comme accord', () => {
    for (const consentement of [true, 'on', 'true']) {
      expect(validerInscription({ ...valide, consentement }).ok).toBe(true)
    }
  })

  it('refuse sans accord, avec le texte prévu par le brouillon juridique', () => {
    for (const consentement of [undefined, false, '', 'off', 'non', 1]) {
      const resultat = validerInscription({ ...valide, consentement })
      expect(resultat.ok).toBe(false)
      if (!resultat.ok) {
        expect(resultat.erreurs.consentement).toBe(
          'Coche la case pour confirmer ton accord. Sans lui, on ne peut pas te prévenir.',
        )
      }
    }
  })

  it('exige le rôle, le prénom et un e-mail valide, avec un message par champ', () => {
    const resultat = validerInscription({ consentement: 'on', email: 'pas-une-adresse' })
    expect(resultat.ok).toBe(false)
    if (!resultat.ok) {
      expect(resultat.message).toMatch(/à revoir/)
      expect(resultat.erreurs.role).toBe('Dis-nous si tu es élève ou coach.')
      expect(resultat.erreurs.prenom).toBe('Indique ton prénom.')
      expect(resultat.erreurs.email).toMatch(/prenom@exemple\.fr/)
      expect(resultat.erreurs.consentement).toBeUndefined()
    }
  })

  it('refuse un rôle inconnu', () => {
    const resultat = validerInscription({ ...valide, role: 'admin' })
    expect(resultat.ok).toBe(false)
  })

  it('borne les longueurs : prénom 60, e-mail 255, ville et sport 100', () => {
    expect(validerInscription({ ...valide, prenom: 'a'.repeat(60) }).ok).toBe(true)
    const resultat = validerInscription({
      ...valide,
      prenom: 'a'.repeat(61),
      email: `${'a'.repeat(250)}@exemple.test`,
      ville: 'v'.repeat(101),
      sport: 's'.repeat(101),
    })
    expect(resultat.ok).toBe(false)
    if (!resultat.ok) {
      expect(Object.keys(resultat.erreurs).sort()).toEqual(['email', 'prenom', 'sport', 'ville'])
    }
  })

  it('traite une ville ou un sport vide comme absent', () => {
    const resultat = validerInscription({ ...valide, ville: '   ', sport: '' })
    expect(resultat).toEqual({
      ok: true,
      donnees: { role: 'eleve', prenom: 'Camille', email: 'camille@exemple.test', coachGaming: false },
    })
  })

  it('ne garde la case « coach gaming » que pour un coach', () => {
    const eleve = validerInscription({ ...valide, coachGaming: 'on' })
    const coach = validerInscription({ ...valide, role: 'coach', coachGaming: 'on' })
    const coachSansCase = validerInscription({ ...valide, role: 'coach' })
    expect(eleve.ok && eleve.donnees.coachGaming).toBe(false)
    expect(coach.ok && coach.donnees.coachGaming).toBe(true)
    expect(coachSansCase.ok && coachSansCase.donnees.coachGaming).toBe(false)
  })

  it('ne blâme pas la personne et tutoie dans tous les messages', () => {
    const resultat = validerInscription({ prenom: 'a'.repeat(61), email: 'x', ville: 'v'.repeat(101) })
    expect(resultat.ok).toBe(false)
    if (!resultat.ok) {
      const textes = [resultat.message, ...Object.values(resultat.erreurs)].join(' ')
      expect(textes).not.toMatch(/invalide|incorrect|erreur|vous|votre|—/i)
    }
  })
})

describe('lecture des champs du formulaire', () => {
  it('lit un FormData', () => {
    const formulaire = new FormData()
    formulaire.set('role', 'coach')
    formulaire.set('prenom', 'Sacha')
    formulaire.set('email', 'sacha@exemple.test')
    formulaire.set('consentement', 'on')
    expect(validerInscription(lireChamps(formulaire)).ok).toBe(true)
  })

  it('renvoie un objet vide pour une entrée inattendue', () => {
    expect(lireChamps(null)).toEqual({})
    expect(lireChamps('texte')).toEqual({})
    expect(lireChamps(['a'])).toEqual({})
  })
})

describe('piège à robots', () => {
  const maintenant = 1_800_000_000_000

  it('détecte le champ caché rempli', () => {
    expect(estUnRobot({ siteWeb: 'https://spam.test' }, maintenant)).toBe(true)
    expect(estUnRobot({ siteWeb: '' }, maintenant)).toBe(false)
    expect(estUnRobot({ siteWeb: '   ' }, maintenant)).toBe(false)
  })

  it('détecte un envoi moins de 2 secondes après l’affichage', () => {
    expect(estUnRobot({ afficheA: String(maintenant - 500) }, maintenant)).toBe(true)
    expect(estUnRobot({ afficheA: maintenant - 1_999 }, maintenant)).toBe(true)
    expect(estUnRobot({ afficheA: String(maintenant - 2_000) }, maintenant)).toBe(false)
    expect(estUnRobot({ afficheA: String(maintenant - 60_000) }, maintenant)).toBe(false)
  })

  it('laisse passer un horodatage absent, illisible ou dans le futur', () => {
    expect(estUnRobot({}, maintenant)).toBe(false)
    expect(estUnRobot({ afficheA: '' }, maintenant)).toBe(false)
    expect(estUnRobot({ afficheA: 'bientôt' }, maintenant)).toBe(false)
    expect(estUnRobot({ afficheA: String(maintenant + 5_000) }, maintenant)).toBe(false)
  })
})
