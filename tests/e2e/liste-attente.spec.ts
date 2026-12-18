import { expect, test } from '@playwright/test'

import { attendreDelaiHumain, boutonEnvoi, emailUnique, formulaire, ipFictive, ouvrirFormulaire } from './aides'

const ACCORD = /J'accepte que Train Time utilise les informations de ce formulaire/

/** Le premier envoi fait compiler l'action et démarrer Payload sur le serveur de développement. */
const ATTENTE_SERVEUR = { timeout: 30_000 }

test.describe("formulaire de liste d'attente", () => {
  test.beforeEach(async ({ page }) => {
    // Lue par l'action serveur (première valeur de x-forwarded-for).
    await page.setExtraHTTPHeaders({ 'x-forwarded-for': ipFictive() })
    // Sans défilement doux ni animation, les clics visent un élément immobile.
    await page.emulateMedia({ reducedMotion: 'reduce' })
  })

  test("inscription réussie d'un élève", async ({ page }) => {
    await ouvrirFormulaire(page)
    const form = formulaire(page)
    await expect(form.getByLabel(ACCORD)).not.toBeChecked()

    await form.getByLabel('Je cherche un coach').check()
    await form.getByLabel('Ton prénom').fill('Camille')
    await form.getByLabel('Ton adresse e-mail').fill(emailUnique('eleve'))
    await form.getByLabel('Ta ville').fill('Paris')
    await form.getByLabel('Ton sport').fill('Course à pied')
    await form.getByLabel(ACCORD).check()
    await attendreDelaiHumain(page)
    await boutonEnvoi(page).click()

    const confirmation = page.locator('#liste-attente').getByRole('status')
    await expect(confirmation).toContainText("C'est noté", ATTENTE_SERVEUR)
    await expect(confirmation).toContainText('On te prévient par e-mail dès que Train Time ouvre près de chez toi.')
    await expect(confirmation).toBeFocused()
    await expect(formulaire(page)).toHaveCount(0)
  })

  test("inscription réussie d'un coach, avec la case jeux vidéo", async ({ page }) => {
    await ouvrirFormulaire(page)
    const form = formulaire(page)
    const gaming = form.getByLabel(/Je coache aussi des jeux vidéo/)

    await expect(gaming).toBeHidden()
    await form.getByLabel('Je cherche un coach').check()
    await expect(gaming).toBeHidden()
    await form.getByLabel('Je suis coach').check()
    await expect(gaming).toBeVisible()
    await expect(gaming).not.toBeChecked()
    await gaming.check()

    await form.getByLabel('Ton prénom').fill('Alex')
    await form.getByLabel('Ton adresse e-mail').fill(emailUnique('coach'))
    await form.getByLabel(ACCORD).check()
    await attendreDelaiHumain(page)
    await boutonEnvoi(page).click()

    await expect(page.locator('#liste-attente').getByRole('status')).toContainText("C'est noté", ATTENTE_SERVEUR)
  })

  test("erreurs affichées quand le prénom, l'e-mail et l'accord manquent", async ({ page }) => {
    await ouvrirFormulaire(page)
    const form = formulaire(page)
    await form.getByLabel('Je cherche un coach').check()
    await attendreDelaiHumain(page)
    await boutonEnvoi(page).click()

    await expect(form.locator('#prenom-erreur')).toHaveText('Indique ton prénom.', ATTENTE_SERVEUR)
    await expect(form.locator('#email-erreur')).toHaveText('Indique ton adresse e-mail.', ATTENTE_SERVEUR)
    await expect(form.locator('#consentement-erreur')).toContainText('Coche la case pour confirmer ton accord.')
    await expect(form.locator('#prenom-erreur')).toHaveAttribute('role', 'alert')

    const prenom = form.getByLabel('Ton prénom')
    await expect(prenom).toHaveAttribute('aria-invalid', 'true')
    await expect(prenom).toHaveAttribute('aria-describedby', /prenom-erreur/)
    // Le focus revient sur le premier champ en erreur.
    await expect(prenom).toBeFocused()
    await expect(page.locator('#liste-attente').getByRole('status')).toHaveCount(0)
  })

  test('erreur sur le rôle quand rien n’est choisi', async ({ page }) => {
    await ouvrirFormulaire(page)
    const form = formulaire(page)
    await form.getByLabel('Ton prénom').fill('Sam')
    await form.getByLabel('Ton adresse e-mail').fill(emailUnique('role'))
    await form.getByLabel(ACCORD).check()
    await attendreDelaiHumain(page)
    await boutonEnvoi(page).click()

    await expect(form.locator('#role-erreur')).toHaveText('Dis-nous si tu es élève ou coach.', ATTENTE_SERVEUR)
    await expect(form.locator('#role-eleve')).toBeFocused()
  })

  test('les valeurs saisies sont conservées après une erreur', async ({ page }) => {
    await ouvrirFormulaire(page)
    const form = formulaire(page)
    await form.getByLabel('Je suis coach').check()
    await form.getByLabel(/Je coache aussi des jeux vidéo/).check()
    await form.getByLabel('Ton prénom').fill('Jordan')
    await form.getByLabel('Ton adresse e-mail').fill('jordan-sans-arobase')
    await form.getByLabel('Ta ville').fill('Montreuil')
    await form.getByLabel('Ton sport').fill('Boxe')
    await form.getByLabel(ACCORD).check()
    await attendreDelaiHumain(page)
    await boutonEnvoi(page).click()

    await expect(form.locator('#email-erreur')).toContainText('ne semble pas complète', ATTENTE_SERVEUR)
    await expect(form.getByLabel('Ton adresse e-mail')).toBeFocused()
    await expect(form.getByLabel('Je suis coach')).toBeChecked()
    await expect(form.getByLabel(/Je coache aussi des jeux vidéo/)).toBeChecked()
    await expect(form.getByLabel('Ton prénom')).toHaveValue('Jordan')
    await expect(form.getByLabel('Ton adresse e-mail')).toHaveValue('jordan-sans-arobase')
    await expect(form.getByLabel('Ta ville')).toHaveValue('Montreuil')
    await expect(form.getByLabel('Ton sport')).toHaveValue('Boxe')
    await expect(form.getByLabel(ACCORD)).toBeChecked()

    // Une fois l'adresse corrigée, l'inscription passe.
    await form.getByLabel('Ton adresse e-mail').fill(emailUnique('corrige'))
    await boutonEnvoi(page).click()
    await expect(page.locator('#liste-attente').getByRole('status')).toContainText("C'est noté", ATTENTE_SERVEUR)
  })

  test('le piège à robots est caché et la mention sous le formulaire est complète', async ({ page }) => {
    await ouvrirFormulaire(page)
    const form = formulaire(page)
    const piege = form.locator('input[name="siteWeb"]')
    await expect(piege).toHaveAttribute('tabindex', '-1')
    await expect(piege).toHaveAttribute('autocomplete', 'off')
    await expect(piege).not.toBeInViewport()
    await expect(form.locator('div[aria-hidden="true"]:has(input[name="siteWeb"])')).toHaveCount(1)

    await expect(form).toContainText('Inscription réservée aux personnes de 18 ans ou plus.')
    await expect(form).toContainText('Elles ne sont ni vendues ni utilisées pour de la publicité.')
    await expect(form.getByRole('link', { name: 'politique de confidentialité' })).toHaveAttribute(
      'href',
      '/confidentialite',
    )
  })

  test('le formulaire fonctionne sans JavaScript', async ({ browser, baseURL }) => {
    const contexte = await browser.newContext({
      javaScriptEnabled: false,
      reducedMotion: 'reduce',
      baseURL,
      extraHTTPHeaders: { 'x-forwarded-for': ipFictive() },
    })
    const page = await contexte.newPage()
    await page.goto('/')
    const form = formulaire(page)

    // Premier envoi incomplet : les erreurs reviennent dans la page, les valeurs sont gardées.
    await form.getByLabel('Je cherche un coach').check()
    await form.getByLabel('Ton prénom').fill('Nour')
    await boutonEnvoi(page).click()
    await expect(form.locator('#email-erreur')).toHaveText('Indique ton adresse e-mail.', ATTENTE_SERVEUR)
    await expect(form.getByLabel('Ton prénom')).toHaveValue('Nour')
    await expect(form.getByLabel('Je cherche un coach')).toBeChecked()

    await form.getByLabel('Ton adresse e-mail').fill(emailUnique('sans-js'))
    await form.getByLabel(ACCORD).check()
    await boutonEnvoi(page).click()
    await expect(page.locator('#liste-attente').getByRole('status')).toContainText("C'est noté", ATTENTE_SERVEUR)
    await contexte.close()
  })
})
