/**
 * Lancement : `pnpm seed:demo` (script exécuté par `payload run`).
 * Refusé en production et sur une base qui n'est pas locale.
 */
import { chargerDonneesDemo } from './index'

const bilan = await chargerDonneesDemo()
console.log(
  `Démonstration : ${bilan.professionnelsCrees} professionnel(s) fictif(s) créé(s), ${bilan.professionnelsDejaPresents} déjà présent(s), ${bilan.sportsCrees} sport(s) créé(s).`,
)
process.exit(0)
