import { expect, test, type Page } from '@playwright/test'

import { sansDefilementHorizontal } from './aides'

/**
 * Comptes : connexion de démonstration, première connexion, profil professionnel, justificatifs, envoi du dossier.
 *
 * Les identités de démonstration sont réutilisées d'un passage à l'autre et la base n'est pas vidée :
 * chaque étape regarde l'état laissé par le passage précédent avant d'agir. Sur une base neuve, le parcours
 * complet est joué. Ensuite, ce qui ne se rejoue pas (confirmation du compte, envoi du dossier) est vérifié
 * dans son état final. Une identité par projet : les deux projets jouent le parcours complet sur une base neuve.
 */
const IDENTITES: Record<string, string> = {
  // Des coachs sans fiche : les deux coachs de démonstration vérifiés (`pnpm seed:demo`) restent intacts
  // pour les parcours client et professionnel.
  ordinateur: 'Nouveau coach de démonstration',
  telephone: 'Second nouveau coach de démonstration',
}

const EN_ATTENTE = "Ton dossier est en cours de vérification. Tu n'es pas encore visible."

/** Petit PDF factice : aucune pièce ni identité réelle dans les tests. */
function pdfDeTest(): Buffer {
  return Buffer.from(
    [
      '%PDF-1.4',
      '1 0 obj',
      '<< /Type /Catalog >>',
      'endobj',
      'xref',
      '0 2',
      '0000000000 65535 f ',
      '0000000009 00000 n ',
      'trailer',
      '<< /Size 2 /Root 1 0 R >>',
      'startxref',
      '46',
      '%%EOF',
      '',
    ].join('\n'),
  )
}

async function seConnecter(page: Page, identite: string, retour = '/espace'): Promise<void> {
  await page.goto(`/connexion?retour=${encodeURIComponent(retour)}`)
  await expect(page.getByText('Connexion de démonstration, visible seulement en développement')).toBeVisible()
  await page.getByRole('button', { name: `Me connecter en tant que ${identite}`, exact: true }).click()
  await expect(page).not.toHaveURL(/\/connexion(\?.*)?$/, { timeout: 60_000 })
  // Arrivée dans l'espace, ou sur l'écran de bienvenue si le compte n'est pas encore confirmé.
  await expect(
    page
      .getByRole('heading', { level: 1, name: 'Bienvenue' })
      .or(page.getByRole('navigation', { name: 'Ton espace' })),
  ).toBeVisible({ timeout: 60_000 })
}

/** Première connexion : confirme la majorité et les conditions si le compte ne l'a pas encore fait. */
async function confirmerLeCompteSiBesoin(page: Page): Promise<boolean> {
  if (new URL(page.url()).pathname !== '/connexion/bienvenue') return false
  await page.getByLabel('Ton prénom').fill('Alex')
  await page.getByLabel('Ton nom', { exact: true }).fill('Démonstration')
  await page.getByLabel("J'ai 18 ans ou plus").check()
  await page.getByLabel("J'accepte les conditions d'utilisation").check()
  await page.getByLabel('Je suis coach ou spécialiste').check()
  await page.getByRole('button', { name: 'Ouvrir mon espace' }).click()
  await expect(page).toHaveURL(/\/espace\/coach\/profil\/identite/, { timeout: 60_000 })
  return true
}

async function ouvrirEspace(page: Page, identite: string, chemin: string): Promise<void> {
  await seConnecter(page, identite)
  await confirmerLeCompteSiBesoin(page)
  await page.goto(chemin)
  await expect(page).toHaveURL(new RegExp(`${chemin.replace(/[/]/g, '\\/')}(\\?.*)?$`), { timeout: 60_000 })
}

const boutonEnvoiDossier = (page: Page) =>
  page.getByRole('button', { name: /^(Envoyer|Renvoyer) mon dossier en vérification$/ })

test.describe('comptes et dossier professionnel', () => {
  test.describe.configure({ mode: 'serial' })
  test.setTimeout(240_000)

  let identite: string

  test.beforeEach(({}, testInfo) => {
    identite = IDENTITES[testInfo.project.name] ?? 'Nouveau coach de démonstration'
  })

  test("l'espace renvoie vers la connexion sans session", async ({ page }) => {
    await page.goto('/espace')
    await expect(page).toHaveURL(/\/connexion\?retour=%2Fespace$/, { timeout: 60_000 })
    await expect(page.getByRole('heading', { level: 1, name: 'Connexion' })).toBeVisible()
    await sansDefilementHorizontal(page)

    await page.goto('/espace/coach')
    await expect(page).toHaveURL(/\/connexion\?retour=/, { timeout: 60_000 })

    // Ouvrir la page de déconnexion ne fait rien d'autre qu'afficher un choix.
    await page.goto('/deconnexion')
    await expect(page.getByText("Tu n'es pas connecté.")).toBeVisible()
  })

  test('première connexion : majorité et conditions à confirmer, cases jamais cochées d’avance', async ({ page }) => {
    await seConnecter(page, identite)

    if (new URL(page.url()).pathname !== '/connexion/bienvenue') {
      // Compte déjà confirmé lors d'un passage précédent : l'écran de bienvenue ne revient plus.
      await expect(page).toHaveURL(/\/espace$/)
      await page.goto('/connexion/bienvenue')
      await expect(page).toHaveURL(/\/espace$/, { timeout: 60_000 })
      return
    }

    // Tant que le compte n'est pas confirmé, tout l'espace renvoie vers l'écran de bienvenue.
    await page.goto('/espace/coach')
    // L'écran de bienvenue garde la page demandée, pour y revenir une fois le compte confirmé.
    await expect(page).toHaveURL(/\/connexion\/bienvenue\?retour=%2Fespace%2Fcoach$/, { timeout: 60_000 })
    await expect(page.getByRole('heading', { level: 1, name: 'Bienvenue' })).toBeVisible()
    await sansDefilementHorizontal(page)

    const majeur = page.getByLabel("J'ai 18 ans ou plus")
    const conditions = page.getByLabel("J'accepte les conditions d'utilisation")
    await expect(majeur).not.toBeChecked()
    await expect(conditions).not.toBeChecked()
    await expect(page.getByText('brouillon en cours de validation par un avocat')).toBeVisible()

    await page.getByLabel('Ton prénom').fill('Alex')
    await page.getByLabel('Ton nom', { exact: true }).fill('Démonstration')
    await page.getByLabel('Je suis coach ou spécialiste').check()
    await page.getByRole('button', { name: 'Ouvrir mon espace' }).click()

    await expect(page.locator('#majeur-erreur')).toContainText('18 ans ou plus')
    await expect(page.locator('#conditions-erreur')).toContainText('conditions')
    await expect(majeur).toBeFocused()
    // Les valeurs saisies sont conservées.
    await expect(page.getByLabel('Ton prénom')).toHaveValue('Alex')
    await expect(page.getByLabel('Je suis coach ou spécialiste')).toBeChecked()
    await expect(page).toHaveURL(/\/connexion\/bienvenue\?retour=%2Fespace%2Fcoach$/)

    await majeur.check()
    await conditions.check()
    await page.getByRole('button', { name: 'Ouvrir mon espace' }).click()
    await expect(page).toHaveURL(/\/espace\/coach\/profil\/identite/, { timeout: 60_000 })
  })

  test('profil professionnel : quatre étapes, erreurs par champ, valeurs conservées', async ({ page }) => {
    await ouvrirEspace(page, identite, '/espace/coach/profil/identite')
    await expect(page.getByRole('heading', { level: 1, name: 'Métier et présentation' })).toBeVisible()
    await sansDefilementHorizontal(page)

    // Étape 1. Le métier ne se modifie plus une fois le dossier envoyé (passage précédent).
    const coachSportif = page.getByLabel('Coach sportif', { exact: true })
    if (await coachSportif.isVisible()) await coachSportif.check()
    await page.getByLabel('Nom affiché sur ta fiche').fill('Alex Démonstration')
    await page.getByLabel('Ton accroche').fill('Profil fictif utilisé par les tests automatiques.')
    await page.getByLabel('Ta présentation').fill('Profil fictif : il ne correspond à aucune personne réelle.')
    await page.getByRole('button', { name: 'Enregistrer et continuer' }).click()

    // Étape 2 : un tarif illisible est refusé, les cases cochées sont gardées.
    await expect(page).toHaveURL(/\/profil\/seances/, { timeout: 60_000 })
    await expect(page.getByRole('status')).toContainText("C'est enregistré")
    const premierSport = page.locator('#sports input[type="checkbox"]').first()
    await premierSport.check()
    await page.getByLabel('Français', { exact: true }).check()
    const tarif = page.getByLabel('Tarif de la séance, en euros')
    await tarif.fill('abc')
    await page.getByLabel('Durée de la séance').selectOption('60')
    await page.getByLabel('Souple').check()
    await page.getByRole('button', { name: 'Enregistrer et continuer' }).click()

    await expect(page.locator('#tarifSeance-erreur')).toContainText('Indique un tarif entre')
    await expect(tarif).toHaveAttribute('aria-invalid', 'true')
    await expect(tarif).toHaveAttribute('aria-describedby', /tarifSeance-erreur/)
    await expect(tarif).toBeFocused()
    await expect(tarif).toHaveValue('abc')
    await expect(premierSport).toBeChecked()
    await expect(page.getByLabel('Souple')).toBeChecked()

    await tarif.fill('45')
    await page.getByRole('button', { name: 'Enregistrer et continuer' }).click()

    // Étape 3 : la ville se choisit au clavier, la salle du client exige une précision.
    await expect(page).toHaveURL(/\/profil\/lieux/, { timeout: 60_000 })
    await sansDefilementHorizontal(page)
    const ville = page.getByRole('combobox', { name: 'Ta ville' })
    await ville.fill('Montreuil')
    await expect(page.getByRole('option').first()).toContainText('Montreuil', { timeout: 30_000 })
    await ville.press('ArrowDown')
    await ville.press('Enter')
    await expect(ville).toHaveValue('Montreuil (93100)')
    await expect(page).toHaveURL(/\/profil\/lieux/)

    await page.getByLabel('En extérieur').check()
    await page.getByLabel('Au domicile du client').uncheck()
    const salle = page.getByLabel('Dans la salle de sport du client')
    await salle.check()
    const precisions = page.getByLabel("Dans quelles salles as-tu le droit d'exercer ?")
    await expect(precisions).toBeVisible()
    await expect(
      page.getByText('Beaucoup de salles refusent les coachs extérieurs. Ne coche cette case que si tu as leur accord.'),
    ).toBeVisible()
    await precisions.fill('')
    await page.getByRole('button', { name: 'Enregistrer et continuer' }).click()

    await expect(page.locator('#precisionsSalle-erreur')).toContainText('Précise dans quelles salles')
    await expect(precisions).toHaveAttribute('aria-invalid', 'true')
    await expect(precisions).toBeFocused()
    await expect(salle).toBeChecked()
    await expect(page.getByLabel('En extérieur')).toBeChecked()
    await expect(ville).toHaveValue('Montreuil (93100)')
    await expect(page).toHaveURL(/\/profil\/lieux/)

    await precisions.fill('Salle fictive des tests, à Montreuil : accord écrit du gérant.')
    await page.getByRole('button', { name: 'Enregistrer et continuer' }).click()

    // Étape 4 : ajout et retrait de créneaux.
    await expect(page).toHaveURL(/\/profil\/disponibilites/, { timeout: 60_000 })
    await sansDefilementHorizontal(page)
    const creneaux = page.getByRole('list', { name: 'Tes créneaux de la semaine' })
    const mardi = creneaux.getByRole('listitem').filter({ hasText: 'Mardi, de 18:00 à 20:00' })
    if ((await mardi.count()) === 0) {
      await page.getByLabel('Jour', { exact: true }).selectOption({ label: 'Mardi' })
      await page.getByLabel('Début').fill('18:00')
      await page.getByLabel('Fin', { exact: true }).fill('20:00')
      await page.getByRole('button', { name: 'Ajouter ce créneau' }).click()
    }
    await expect(mardi).toHaveCount(1)

    // Un créneau qui en chevauche un autre est refusé sur place.
    await page.getByLabel('Jour', { exact: true }).selectOption({ label: 'Mardi' })
    await page.getByLabel('Début').fill('19:00')
    await page.getByLabel('Fin', { exact: true }).fill('21:00')
    await page.getByRole('button', { name: 'Ajouter ce créneau' }).click()
    await expect(page.locator('#creneau-erreur')).toContainText('chevauche')

    // Un créneau ajouté puis retiré ne reste pas.
    await page.getByLabel('Jour', { exact: true }).selectOption({ label: 'Dimanche' })
    await page.getByLabel('Début').fill('07:00')
    await page.getByLabel('Fin', { exact: true }).fill('08:00')
    await page.getByRole('button', { name: 'Ajouter ce créneau' }).click()
    const dimanche = creneaux.getByRole('listitem').filter({ hasText: 'Dimanche, de 07:00 à 08:00' })
    await expect(dimanche).toHaveCount(1)
    await dimanche.getByRole('button', { name: /Retirer/ }).click()
    await expect(dimanche).toHaveCount(0)

    await page.getByRole('button', { name: 'Enregistrer mon profil' }).click()
    await expect(page).toHaveURL(/\/espace\/coach\?enregistre=1$/, { timeout: 60_000 })
    await expect(page.getByRole('heading', { level: 1, name: 'Mon dossier' })).toBeVisible()
    await expect(page.getByText('Alex Démonstration')).toBeVisible()
    await sansDefilementHorizontal(page)
  })

  test('dossier : refusé sans les pièces, envoyé une fois les justificatifs déposés', async ({ page }) => {
    await ouvrirEspace(page, identite, '/espace/coach')
    const envoyer = boutonEnvoiDossier(page)

    if (await envoyer.isVisible()) {
      // Jamais présenté comme visible avant la vérification.
      await expect(page.getByText("Tu n'es pas visible", { exact: false }).first()).toBeVisible()

      const manque = (texte: string) => page.getByRole('link', { name: texte }).first()
      const sansDiplome = await manque('Dépose ton diplôme.').isVisible()
      const sansCarte = await manque('Dépose ta carte professionnelle.').isVisible()

      if (sansDiplome || sansCarte) {
        await envoyer.click()
        const refus = page.getByRole('alert').filter({ hasText: 'pas encore complet' })
        await expect(refus).toBeVisible({ timeout: 60_000 })
        await expect(refus).toContainText(sansDiplome ? 'Dépose ton diplôme.' : 'Dépose ta carte professionnelle.')
        await expect(page.getByText(EN_ATTENTE)).toHaveCount(0)
      }

      await page.goto('/espace/coach/justificatifs')
      await expect(page.getByRole('heading', { level: 1, name: 'Mes justificatifs' })).toBeVisible()
      await sansDefilementHorizontal(page)
      // Aucun lien vers un fichier, nulle part sur la page.
      await expect(page.locator('main a[href*="/api/"], main a[href*="justificatifs/file"]')).toHaveCount(0)

      if (sansDiplome || sansCarte) {
        // Un fichier trop lourd est arrêté dans le navigateur.
        await page.getByLabel('Type de pièce').selectOption('diplome')
        await page.getByLabel('Fichier').setInputFiles({
          name: 'trop-lourd.pdf',
          mimeType: 'application/pdf',
          buffer: Buffer.alloc(4 * 1024 * 1024 + 1024, 0x20),
        })
        await expect(page.locator('#fichier-erreur')).toContainText('dépasse 4 Mo')
        await page.getByRole('button', { name: 'Envoyer cette pièce' }).click()
        await expect(page.locator('#fichier-erreur')).toContainText('dépasse 4 Mo')
        await expect(page.getByRole('status')).toHaveCount(0)
      }

      const envoyees = page.locator('section[aria-labelledby="titre-envoyees"]')
      const pieces: Array<[boolean, string]> = [
        [sansDiplome, 'diplome'],
        [sansCarte, 'carte_professionnelle'],
      ]
      for (const [manquante, type] of pieces) {
        if (!manquante) continue
        const avant = await envoyees.getByRole('listitem').count()
        await page.getByLabel('Type de pièce').selectOption(type)
        await page.getByLabel('Fichier').setInputFiles({
          name: 'piece-de-test.pdf',
          mimeType: 'application/pdf',
          buffer: pdfDeTest(),
        })
        await page.getByRole('button', { name: 'Envoyer cette pièce' }).click()
        // La liste des pièces envoyées se met à jour sans recharger la page.
        await expect(envoyees.getByRole('listitem')).toHaveCount(avant + 1, { timeout: 60_000 })
        await expect(page.getByRole('status')).toContainText('Ta pièce est bien reçue')
      }
      await expect(envoyees.getByText('Diplôme', { exact: true }).first()).toBeVisible()
      await expect(envoyees.getByText('Carte professionnelle', { exact: true }).first()).toBeVisible()
      await expect(envoyees.getByText('À vérifier').first()).toBeVisible()
      await expect(page.locator('main a[href*="/api/"], main a[href*="justificatifs/file"]')).toHaveCount(0)

      await page.goto('/espace/coach')
      await expect(page.getByText('Ton dossier est complet.', { exact: false })).toBeVisible()
      await boutonEnvoiDossier(page).click()
      await expect(page).toHaveURL(/\/espace\/coach\?envoye=1$/, { timeout: 60_000 })
      await expect(page.getByRole('status')).toContainText('Ton dossier est envoyé')
    }

    // État final, que le dossier vienne d'être envoyé ou qu'il l'ait été lors d'un passage précédent.
    await expect(page.getByText(EN_ATTENTE)).toBeVisible()
    await expect(boutonEnvoiDossier(page)).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Voir ma fiche publique' })).toHaveCount(0)
    await expect(page.getByRole('main').getByText(/certifié/i)).toHaveCount(0)
    await sansDefilementHorizontal(page)

    // Le tableau de bord dit la même chose.
    await page.goto('/espace')
    await expect(page.getByText(EN_ATTENTE)).toBeVisible()
    const contenu = page.getByRole('main')
    await expect(contenu.getByRole('link', { name: 'Chercher un coach' })).toHaveAttribute('href', '/coachs')
    await expect(contenu.getByRole('link', { name: 'Chercher un spécialiste' })).toHaveAttribute('href', '/specialistes')
    await sansDefilementHorizontal(page)
  })

  test('déconnexion : par un bouton, puis l’espace est de nouveau fermé', async ({ page }) => {
    await ouvrirEspace(page, identite, '/espace')
    await page.getByRole('navigation', { name: 'Ton espace' }).getByRole('button', { name: 'Me déconnecter' }).click()
    await expect(page).toHaveURL(/localhost:\d+\/$/, { timeout: 60_000 })

    await page.goto('/espace')
    await expect(page).toHaveURL(/\/connexion\?retour=%2Fespace$/, { timeout: 60_000 })
  })
})
