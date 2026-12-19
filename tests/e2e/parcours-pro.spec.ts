import { randomUUID } from 'node:crypto'

import { expect, test, type Page } from '@playwright/test'

import { sansDefilementHorizontal } from './aides'

/**
 * Espace de travail des professionnels (`/espace/pro`).
 *
 * Suppose la connexion de démonstration (pas de clés Auth0) et les données de démonstration
 * (`pnpm seed:demo` sur la base de test) : les deux coachs de démonstration y sont vérifiés.
 * Rejouable : aucun test ne dépend d'un état laissé par un autre, ni d'une première exécution.
 */

const COACH = 'Coach de démonstration'
const SECOND_COACH = 'Second coach de démonstration'
const ELEVE = 'Élève de démonstration'

const chemin = (page: Page): string => new URL(page.url()).pathname

/**
 * Connexion de démonstration, puis ouverture de `destination`.
 * À la toute première connexion d'une identité fictive, l'écran de bienvenue est rempli une fois.
 */
async function seConnecter(page: Page, identite: string, destination: string, profil: 'eleve' | 'coach'): Promise<void> {
  await page.context().clearCookies()
  await page.goto(`/connexion?retour=${encodeURIComponent(destination)}`)
  await page.getByRole('button', { name: `Me connecter en tant que ${identite}`, exact: true }).click()
  await page.waitForURL((url) => url.pathname !== '/connexion')
  // Un compte non confirmé est renvoyé vers l'écran de bienvenue un instant après : attendre la page affichée,
  // pas seulement le changement d'adresse.
  await expect(page.getByRole('heading', { level: 1 }).first()).not.toHaveText('Connexion', { timeout: 60_000 })

  if (chemin(page) === '/connexion/bienvenue') {
    const prenom = page.getByLabel('Ton prénom')
    if ((await prenom.inputValue()) === '') await prenom.fill('Démo')
    const nom = page.getByLabel('Ton nom', { exact: true })
    if ((await nom.inputValue()) === '') await nom.fill('Essai')
    await page.getByLabel("J'ai 18 ans ou plus").check()
    await page.getByLabel("J'accepte les conditions d'utilisation").check()
    await page
      .getByRole('radio', { name: profil === 'coach' ? /Je suis coach ou spécialiste/ : /Je cherche un coach/ })
      .check()
    await page.getByRole('button', { name: 'Ouvrir mon espace' }).click()
    await page.waitForURL((url) => url.pathname !== '/connexion/bienvenue')
    await page.goto(destination)
  }
}

/** Ouvre une page de l'espace professionnel en tant que coach de démonstration vérifié. */
async function ouvrirEnCoach(page: Page, destination: string, identite: string = COACH): Promise<void> {
  await seConnecter(page, identite, destination, 'coach')
  expect(
    chemin(page),
    `${identite} doit avoir un profil vérifié : lance « pnpm seed:demo » sur la base de test`,
  ).toBe(destination)
  await expect(page.getByRole('navigation', { name: 'Espace professionnel' })).toBeVisible()
}

test.describe('espace professionnel : accès', () => {
  test('sans session, /espace/pro renvoie à la connexion', async ({ page }) => {
    await page.context().clearCookies()
    for (const adresse of ['/espace/pro', '/espace/pro/revenus', '/espace/pro/seances']) {
      await page.goto(adresse)
      expect(chemin(page), adresse).toBe('/connexion')
      await expect(page.getByRole('navigation', { name: 'Espace professionnel' })).toHaveCount(0)
    }
  })

  test("un élève n'entre pas dans l'espace professionnel", async ({ page }) => {
    await seConnecter(page, ELEVE, '/espace/pro', 'eleve')
    for (const adresse of ['/espace/pro', '/espace/pro/revenus', '/espace/pro/paiements', '/espace/pro/lien']) {
      await page.goto(adresse)
      expect(chemin(page).startsWith('/espace/pro'), adresse).toBe(false)
      await expect(page.getByRole('navigation', { name: 'Espace professionnel' })).toHaveCount(0)
    }
  })
})

test.describe('espace professionnel : activité', () => {
  test("tableau de bord d'un coach de démonstration", async ({ page }) => {
    await ouvrirEnCoach(page, '/espace/pro')

    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 1, name: 'Tableau de bord' })).toBeVisible()

    const sousMenu = page.getByRole('navigation', { name: 'Espace professionnel' })
    for (const [nom, href] of [
      ['Tableau de bord', '/espace/pro'],
      ['Séances', '/espace/pro/seances'],
      ['Revenus', '/espace/pro/revenus'],
      ['Compte de paiement', '/espace/pro/paiements'],
      ['Avis', '/espace/pro/avis'],
      ['Mon lien', '/espace/pro/lien'],
    ] as const) {
      await expect(sousMenu.getByRole('link', { name: nom, exact: true })).toHaveAttribute('href', href)
    }
    await expect(sousMenu.getByRole('link', { name: 'Tableau de bord', exact: true })).toHaveAttribute(
      'aria-current',
      'page',
    )

    // Un coach sportif parle de « séance », jamais de « consultation ».
    await expect(page.getByRole('heading', { name: 'Prochaine séance' })).toBeAttached()
    for (const titre of ['Cette semaine', 'En attente de paiement', 'Revenus', 'Compte de paiement', 'Mon lien de réservation']) {
      await expect(page.getByRole('heading', { level: 2, name: titre, exact: true })).toBeVisible()
    }
    await expect(page.getByText("Tu es payé après la séance, une fois qu'elle est confirmée.")).toBeVisible()
    await expect(page.locator('#contenu').getByText(/certifié|séquestre|garantie/i)).toHaveCount(0)
    await sansDefilementHorizontal(page)
  })

  test('la page des revenus affiche les quatre totaux en euros', async ({ page }) => {
    await ouvrirEnCoach(page, '/espace/pro/revenus')

    await expect(page.getByRole('heading', { level: 1, name: 'Mes revenus' })).toBeVisible()
    await expect(page.getByText("Tu es payé après la séance, une fois qu'elle est confirmée.")).toBeVisible()
    for (const total of ['À venir', 'En attente de versement', 'Versés', 'Commissions Train Time']) {
      const ligne = page.locator('dl > div', { has: page.locator('dt', { hasText: new RegExp(`^${total}$`) }) })
      await expect(ligne, total).toHaveCount(1)
      // Un montant en euros, avec deux décimales : « 0,00 € » tant qu'il n'y a pas de séance.
      await expect(ligne.locator('dd').first()).toHaveText(/^\d[\d\s\u202f\u00a0]*,\d{2}\s€$/)
    }
    await expect(page.getByRole('heading', { level: 2, name: 'Séance par séance' })).toBeVisible()
    await sansDefilementHorizontal(page)
  })

  test("le compte de paiement s'ouvre en simulation", async ({ page }) => {
    await ouvrirEnCoach(page, '/espace/pro/paiements')

    await expect(page.getByRole('heading', { level: 1, name: 'Mon compte de paiement' })).toBeVisible()
    await expect(page.getByText("Paiement simulé : aucun vrai compte n'est créé.")).toBeVisible()
    await expect(page.getByText(/vérification d'identité est faite par le prestataire de paiement/)).toBeVisible()

    // Première exécution : le compte est à ouvrir. Les suivantes : il est déjà actif.
    const ouvrir = page.getByRole('button', { name: 'Ouvrir mon compte de paiement' })
    const actif = page.getByRole('heading', { level: 2, name: 'Ton compte de paiement est actif' })
    await expect(ouvrir.or(actif)).toBeVisible()
    if (await ouvrir.isVisible()) {
      await expect(page.getByRole('heading', { level: 2, name: "Tu n'as pas encore de compte de paiement" })).toBeVisible()
      await ouvrir.click()
    }
    await expect(actif).toBeVisible()
    expect(chemin(page)).toBe('/espace/pro/paiements')
    await expect(ouvrir).toHaveCount(0)
    await sansDefilementHorizontal(page)
  })

  test('le lien de réservation personnel est affiché et copiable', async ({ page }) => {
    await ouvrirEnCoach(page, '/espace/pro/lien')

    await expect(page.getByRole('heading', { level: 1, name: 'Mon lien de réservation' })).toBeVisible()
    const champ = page.getByLabel('Ton lien de réservation')
    await expect(champ).toHaveAttribute('readonly', '')
    await expect(champ).toHaveValue(/^https?:\/\/[^/]+\/reserver\/[a-z0-9-]+\?code=[\w-]{8,}$/)
    await expect(page.getByRole('button', { name: 'Copier le lien' })).toBeVisible()
    // Coach sportif : commission réduite annoncée, sans aucun taux chiffré.
    await expect(page.getByText("Le taux sera annoncé avant l'ouverture.", { exact: false })).toBeVisible()
    await expect(page.locator('#contenu').getByText(/\d\s?%/)).toHaveCount(0)
    await sansDefilementHorizontal(page)
  })

  test("le lien d'un coach n'est pas celui d'un autre", async ({ page }) => {
    await ouvrirEnCoach(page, '/espace/pro/lien')
    const premier = await page.getByLabel('Ton lien de réservation').inputValue()
    await ouvrirEnCoach(page, '/espace/pro/lien', SECOND_COACH)
    const second = await page.getByLabel('Ton lien de réservation').inputValue()
    expect(second).not.toBe(premier)
    expect(new URL(second).searchParams.get('code')).not.toBe(new URL(premier).searchParams.get('code'))
  })
})

test.describe('espace professionnel : cloisonnement', () => {
  test("une séance d'un autre coach renvoie 404", async ({ page }) => {
    // Une séance du second coach, s'il en a une.
    await ouvrirEnCoach(page, '/espace/pro/seances', SECOND_COACH)
    const liens = page.locator('a[href^="/espace/pro/seances/"]')
    const seanceDUnAutre = (await liens.count()) > 0 ? await liens.first().getAttribute('href') : null

    await ouvrirEnCoach(page, '/espace/pro/seances')
    const adresses = [`/espace/pro/seances/${randomUUID()}`, '/espace/pro/seances/pas-un-identifiant']
    if (seanceDUnAutre) adresses.unshift(seanceDUnAutre)
    else test.info().annotations.push({ type: 'note', description: "Le second coach n'a aucune séance : seules des adresses inconnues sont essayées." })

    for (const adresse of adresses) {
      const reponse = await page.goto(adresse)
      expect(reponse?.status(), adresse).toBe(404)
      await expect(page.getByRole('heading', { level: 1, name: 'Page introuvable' })).toBeVisible()
      await expect(page.getByText('Ta part')).toHaveCount(0)
    }
  })
})
