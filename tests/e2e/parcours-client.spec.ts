import { expect, test, type Page } from '@playwright/test'

import { sansDefilementHorizontal } from './aides'

/**
 * Parcours du client : recherche, fiche, réservation, paiement simulé, annulation, avis.
 *
 * Suppose la connexion de démonstration (pas de clés Auth0), le paiement simulé (pas de clé Stripe) et
 * les données de démonstration (`pnpm seed:demo` sur la base de test).
 *
 * Rejouable : chaque test qui réserve annule sa séance à la fin, ce qui libère le créneau. Les créneaux
 * sont pris le plus loin possible dans le calendrier, là où l'annulation est remboursée en totalité.
 */

const ELEVE = 'Élève de démonstration'
/** Coach de démonstration qui a déclaré tous les lieux, dont la salle de l'élève. */
const COACH_AVEC_SALLE = 'Camille D. (démo)'
/** Coach de démonstration qui n'a déclaré que le domicile et la visio. */
const COACH_SANS_SALLE = 'Sacha L. (démo)'

const chemin = (page: Page): string => new URL(page.url()).pathname

/** Connexion de démonstration. À la première connexion de l'identité fictive, l'écran de bienvenue est rempli une fois. */
async function seConnecter(page: Page, destination: string): Promise<void> {
  await page.context().clearCookies()
  await page.goto(`/connexion?retour=${encodeURIComponent(destination)}`)
  await page.getByRole('button', { name: `Me connecter en tant que ${ELEVE}`, exact: true }).click()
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
    await page.getByRole('radio', { name: /Je cherche un coach/ }).check()
    await page.getByRole('button', { name: 'Ouvrir mon espace' }).click()
    await page.waitForURL((url) => url.pathname !== '/connexion/bienvenue')
    // Une fois le compte confirmé, l'élève revient à la page demandée avant la connexion, pas au tableau de bord.
    expect(chemin(page), 'retour à la page demandée après la bienvenue').toBe(new URL(destination, 'http://local').pathname)
  }
}

/** Adresse de la fiche d'un professionnel de démonstration, lue dans les résultats de recherche. */
async function adresseDeLaFiche(page: Page, nom: string): Promise<string> {
  await page.goto('/coachs')
  const lien = page.getByRole('link', { name: `Voir la fiche de ${nom}`, exact: true })
  await expect(lien, `${nom} doit être dans les résultats : lance « pnpm seed:demo » sur la base de test`).toBeVisible()
  const href = await lien.getAttribute('href')
  expect(href).toMatch(/^\/coachs\/[a-z0-9-]+$/)
  return href as string
}

/**
 * Réserve une séance en visio avec le coach de démonstration, sur le dernier créneau du dernier jour proposé,
 * la paie en simulation, et renvoie l'adresse de la page de la réservation.
 */
async function reserverEtPayer(page: Page): Promise<string> {
  const fiche = await adresseDeLaFiche(page, COACH_AVEC_SALLE)
  const slug = fiche.replace('/coachs/', '')
  await seConnecter(page, `/reserver/${slug}`)
  expect(chemin(page)).toBe(`/reserver/${slug}`)
  await expect(page.getByRole('heading', { level: 1, name: /Réserver avec/ })).toBeVisible()

  await page.getByLabel('Sport').selectOption({ label: 'Musculation' })
  const jour = page.getByLabel('Jour', { exact: true })
  const jours = await jour.locator('option').count()
  expect(jours, 'le coach de démonstration doit avoir des créneaux libres').toBeGreaterThan(0)
  await jour.selectOption({ index: jours - 1 })
  await page.getByRole('radiogroup', { name: /Heure de début/ }).locator('label').last().click()
  await page.getByRole('radio', { name: /En visio/ }).check()
  await page.getByLabel(/Message pour/).fill('Séance de test, à annuler.')

  const recapitulatif = page.getByRole('region', { name: 'Récapitulatif' })
  await expect(recapitulatif).toContainText('Musculation')
  await expect(recapitulatif).toContainText('En visio')
  await expect(recapitulatif).toContainText('55 €')
  await expect(recapitulatif).toContainText('Tu paies le prix affiché, sans frais ajoutés.')
  await expect(recapitulatif).toContainText('Tu es remboursé en totalité si tu annules')

  await page.getByRole('button', { name: 'Réserver et payer' }).click()
  await page.waitForURL(/\/paiement-simule\//)
  await expect(page.getByText('Paiement simulé : aucun argent n\'est débité. Cet écran n\'existe qu\'en développement.')).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)

  await page.getByRole('button', { name: 'Payer (simulation)' }).click()
  await page.waitForURL(/\/espace\/reservations\/[0-9a-f-]{36}\?paiement=ok$/)
  await expect(page.getByRole('status').filter({ hasText: 'Paiement reçu : ta séance est confirmée.' })).toBeVisible()
  return chemin(page)
}

/** Annule la séance ouverte, en vérifiant le montant annoncé avant la confirmation. */
async function annuler(page: Page, adresse: string): Promise<void> {
  await page.goto(adresse)
  await page.getByRole('link', { name: 'Annuler la séance' }).click()
  const panneau = page.getByRole('region', { name: 'Annuler cette séance ?' })
  await expect(panneau).toBeVisible()
  // Le montant est annoncé AVANT de valider : la séance est loin, la règle rend la totalité.
  await expect(panneau).toContainText(/tu es remboursé de\s+55\s€ sur les\s+55\s€ payés\s+: la totalité\./)
  await panneau.getByRole('button', { name: "Confirmer l'annulation" }).click()
  await page.waitForURL(/annulation=ok/)
  await expect(page.getByRole('status').filter({ hasText: 'Ta séance est annulée.' })).toContainText(
    /55\s€ te sont remboursés/,
  )
}

test.describe('parcours client : recherche et fiche', () => {
  test('la recherche trouve les coachs de démonstration', async ({ page }) => {
    await page.goto('/coachs?sport=musculation&ville=Paris+11e&lieu=domicile')
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 1, name: /Trouve ton coach/i })).toBeVisible()
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)

    // Les filtres de l'adresse sont repris dans le formulaire.
    await expect(page.getByLabel('Sport')).toHaveValue('musculation')
    await expect(page.getByLabel('Lieu de la séance')).toHaveValue('domicile')
    await expect(page.getByRole('combobox', { name: 'Ville' })).toHaveValue(/Paris/)

    const carte = page.getByRole('listitem').filter({ hasText: COACH_AVEC_SALLE })
    await expect(carte).toBeVisible()
    await expect(carte).toContainText('Musculation')
    await expect(carte).toContainText(/à (moins de 1|\d+) km/)
    await expect(carte).toContainText('55 €')
    await expect(carte).toContainText('Diplôme et carte professionnelle contrôlés')
    // Aucune note inventée : les données de démonstration n'ont pas d'avis au départ.
    await expect(carte.getByText(/sur 5|Pas encore d'avis/)).toBeVisible()
    await sansDefilementHorizontal(page)
  })

  test('le champ ville propose des communes au clavier', async ({ page }) => {
    await page.goto('/coachs')
    const ville = page.getByRole('combobox', { name: 'Ville' })
    await ville.fill('Montr')
    await expect(page.getByRole('option', { name: /Montreuil/ }).first()).toBeVisible()
    await ville.press('ArrowDown')
    await ville.press('Enter')
    await expect(ville).toHaveValue('Montreuil (93100)')
    await page.getByRole('button', { name: 'Chercher un coach' }).click()
    await page.waitForURL(/commune=93048/)
    await expect(page.getByRole('combobox', { name: 'Ville' })).toHaveValue('Montreuil (93100)')
  })

  test('une recherche sans résultat propose de l’élargir', async ({ page }) => {
    await page.goto('/coachs?sport=golf&lieu=visio')
    await expect(page.getByRole('heading', { level: 2, name: /Aucun coach ne correspond pour l.instant/i })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Chercher dans tous les sports' })).toHaveAttribute('href', '/coachs?lieu=visio')
    await expect(page.getByRole('link', { name: 'Chercher dans tous les lieux' })).toHaveAttribute('href', '/coachs?sport=golf')
    await expect(page.getByRole('main').getByRole('link', { name: "Rejoindre la liste d'attente" })).toHaveAttribute(
      'href',
      '/#liste-attente',
    )
    await sansDefilementHorizontal(page)
  })

  test('la recherche dans une salle rappelle la déclaration du coach', async ({ page }) => {
    await page.goto('/coachs?lieu=salle_client')
    await expect(page.getByText(/Seuls les coachs qui ont déclaré avoir le droit d'exercer dans la salle/)).toBeVisible()
    await expect(page.getByRole('link', { name: `Voir la fiche de ${COACH_AVEC_SALLE}`, exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: `Voir la fiche de ${COACH_SANS_SALLE}`, exact: true })).toHaveCount(0)
  })

  test('les spécialistes ont leur recherche, sans promesse de soin', async ({ page }) => {
    await page.goto('/specialistes?metier=psychologue')
    await expect(page.getByRole('heading', { level: 1, name: /Trouve un spécialiste/i })).toBeVisible()
    await expect(
      page.getByText("Train Time ne remplace pas un avis médical. En cas d'urgence, appelle le 15 ou le 112."),
    ).toBeVisible()
    await expect(page.getByLabel('Métier')).toHaveValue('psychologue')
    await expect(page.getByLabel('Lieu du rendez-vous').locator('option')).toHaveText([
      'Tous les lieux',
      'Au cabinet',
      'En visio',
      'À domicile',
    ])
    await sansDefilementHorizontal(page)
  })

  test('la fiche montre les badges, les créneaux et le bouton Réserver', async ({ page }) => {
    const fiche = await adresseDeLaFiche(page, COACH_AVEC_SALLE)
    await page.goto(fiche)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 1, name: COACH_AVEC_SALLE })).toBeVisible()
    await expect(page.getByText('Train Time a contrôlé le diplôme et la carte professionnelle de ce coach')).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'Prochains créneaux libres' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'Annulation' })).toBeVisible()
    // Un seul bouton Réserver visible à la fois : barre du bas au téléphone, bloc de droite sur ordinateur.
    const reserver = page.getByRole('link', { name: 'Réserver', exact: true })
    await expect(reserver).toHaveCount(1)
    await expect(reserver).toBeInViewport()
    await page.mouse.wheel(0, 1500)
    await expect(reserver).toBeInViewport()

    const blocs = await page.locator('script[type="application/ld+json"]').allTextContents()
    const profil = blocs.map((bloc) => JSON.parse(bloc) as Record<string, unknown>).find((bloc) => bloc['@type'] === 'ProfilePage')
    expect(profil, 'données structurées ProfilePage').toBeTruthy()
    expect(JSON.stringify(profil)).not.toMatch(/aggregateRating|"review"/)
    await sansDefilementHorizontal(page)
  })

  test("une fiche inconnue ou non vérifiée n'existe pas (404)", async ({ page }) => {
    // `lireCoachPublic` ne renvoie que les professionnels vérifiés : toute autre adresse donne la même page 404.
    const reponse = await page.goto('/coachs/fiche-qui-n-existe-pas')
    expect(reponse?.status()).toBe(404)
    await expect(page.getByRole('heading', { level: 1, name: 'Page introuvable' })).toBeVisible()
  })
})

test.describe('parcours client : réservation', () => {
  test.describe.configure({ mode: 'serial' })
  test.setTimeout(240_000)

  test('sans session, /reserver renvoie à la connexion puis revient au même endroit', async ({ page }) => {
    await page.context().clearCookies()
    await page.goto('/reserver/camille-d-demo?creneau=2027-01-01T10%3A00%3A00.000Z')
    expect(chemin(page)).toBe('/connexion')
    const retour = new URL(page.url()).searchParams.get('retour')
    expect(retour).toBe('/reserver/camille-d-demo?creneau=2027-01-01T10%3A00%3A00.000Z')

    await page.goto('/espace/reservations')
    expect(chemin(page)).toBe('/connexion')
  })

  test("la salle de l'élève n'est proposée que chez le coach qui l'a déclarée", async ({ page }) => {
    const sans = (await adresseDeLaFiche(page, COACH_SANS_SALLE)).replace('/coachs/', '/reserver/')
    await seConnecter(page, sans)
    const lieux = page.getByRole('radiogroup', { name: 'Lieu' })
    await expect(lieux.getByRole('radio', { name: /À domicile/ })).toBeVisible()
    await expect(lieux.getByRole('radio', { name: /En visio/ })).toBeVisible()
    await expect(lieux.getByRole('radio', { name: /Dans ta salle/ })).toHaveCount(0)
    await expect(lieux.getByRole('radio')).toHaveCount(2)

    const avec = (await adresseDeLaFiche(page, COACH_AVEC_SALLE)).replace('/coachs/', '/reserver/')
    await page.goto(avec)
    await expect(page.getByRole('radiogroup', { name: 'Lieu' }).getByRole('radio', { name: /Dans ta salle/ })).toBeVisible()
  })

  test('les erreurs sont dites par champ et les valeurs sont conservées', async ({ page }) => {
    const adresse = (await adresseDeLaFiche(page, COACH_AVEC_SALLE)).replace('/coachs/', '/reserver/')
    await seConnecter(page, adresse)
    await page.getByRole('radio', { name: /À domicile/ }).check()
    await page.getByLabel(/Message pour/).fill('Je garde ce message.')
    await page.getByRole('button', { name: 'Réserver et payer' }).click()

    const sport = page.getByLabel('Sport')
    await expect(sport).toHaveAttribute('aria-invalid', 'true')
    await expect(sport).toBeFocused()
    await expect(page.getByText('Choisis le sport de la séance.')).toBeVisible()
    await expect(page.getByText('Choisis un jour, puis une heure de début.')).toBeVisible()
    await expect(page.getByText("Indique l'adresse où le coach doit venir.")).toBeVisible()
    await expect(page.getByRole('radio', { name: /À domicile/ })).toBeChecked()
    await expect(page.getByLabel(/Message pour/)).toHaveValue('Je garde ce message.')
    await expect(page.getByText("N’indique aucune information de santé.", { exact: false })).toBeVisible()
    expect(chemin(page)).toBe(adresse)
    await sansDefilementHorizontal(page)
  })

  test('réservation complète avec paiement simulé : la séance est confirmée', async ({ page }) => {
    const adresse = await reserverEtPayer(page)

    await page.goto(adresse)
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
    await expect(page.getByText('Confirmée', { exact: true })).toBeVisible()
    await sansDefilementHorizontal(page)

    // Le reçu s'appelle « reçu », jamais « facture ».
    await page.getByRole('link', { name: 'Voir le reçu' }).click()
    // Première ouverture de la page : le serveur de test la compile à la demande.
    await expect(page.getByRole('heading', { level: 1, name: 'Reçu de paiement' })).toBeVisible({ timeout: 60_000 })
    await expect(page.getByRole('article')).toContainText('55 €')
    await expect(page.getByRole('article')).toContainText('ne vaut pas facture')

    // La séance apparaît dans « À venir ».
    await page.goto('/espace/reservations')
    await expect(page.getByRole('heading', { level: 1, name: 'Mes réservations' })).toBeVisible()
    const aVenir = page.getByRole('region', { name: 'À venir' })
    await expect(aVenir.getByRole('listitem').filter({ hasText: COACH_AVEC_SALLE }).first()).toContainText('Confirmée')

    await annuler(page, adresse)
  })

  test("une séance d'un autre élève est introuvable", async ({ page }) => {
    await seConnecter(page, '/espace/reservations')
    const reponse = await page.goto('/espace/reservations/00000000-0000-4000-8000-000000000000')
    expect(reponse?.status()).toBe(404)
  })

  test('annulation : le montant remboursé est annoncé avant de valider', async ({ page }) => {
    const adresse = await reserverEtPayer(page)
    await annuler(page, adresse)

    await page.goto(adresse)
    await expect(page.getByText('Annulée', { exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Annuler la séance' })).toHaveCount(0)
  })

  test("pas d'avis possible avant la fin de la séance", async ({ page }) => {
    const adresse = await reserverEtPayer(page)

    await page.goto(adresse)
    await expect(page.getByRole('heading', { name: 'Laisser un avis' })).toHaveCount(0)
    await expect(page.getByRole('radio', { name: '5 sur 5' })).toHaveCount(0)
    await expect(page.getByRole('link', { name: 'Confirmer que la séance a eu lieu' })).toHaveCount(0)
    await expect(page.getByText('Tu pourras laisser un avis une fois la séance passée et validée.')).toBeVisible()

    await annuler(page, adresse)
  })

  test('la page de paiement simulé ne suit aucune adresse passée en paramètre', async ({ page }) => {
    const adresse = (await adresseDeLaFiche(page, COACH_AVEC_SALLE)).replace('/coachs/', '/reserver/')
    await seConnecter(page, adresse)
    await page.getByLabel('Sport').selectOption({ label: 'Musculation' })
    const jour = page.getByLabel('Jour', { exact: true })
    await jour.selectOption({ index: (await jour.locator('option').count()) - 1 })
    await page.getByRole('radiogroup', { name: /Heure de début/ }).locator('label').last().click()
    await page.getByRole('radio', { name: /En visio/ }).check()
    await page.getByRole('button', { name: 'Réserver et payer' }).click()
    await page.waitForURL(/\/paiement-simule\//)

    // Même page, avec des adresses de retour externes dans les paramètres : elles sont ignorées.
    const simule = new URL(page.url())
    simule.searchParams.set('succes', 'https://exemple.test/piege')
    simule.searchParams.set('annulation', 'https://exemple.test/piege')
    await page.goto(simule.toString())
    await page.getByRole('button', { name: 'Refuser le paiement' }).click()
    await page.waitForURL(/\/espace\/reservations\/[0-9a-f-]{36}\?paiement=annule$/)
    expect(new URL(page.url()).host).toBe(new URL(simule.toString()).host)
    // Rien n'a été débité, et le créneau est libéré : le test suivant peut le reprendre.
    await expect(page.getByRole('status').filter({ hasText: "rien n'a été débité" })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Voir le reçu' })).toHaveCount(0)
  })
})
