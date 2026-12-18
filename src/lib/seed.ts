/**
 * Données de départ. Lancement : `pnpm seed` (script exécuté par `payload run`).
 * Idempotent. N'écrit aucune donnée personnelle : seulement le catalogue des disciplines.
 */
import { initialiserSports } from './sports'

const { crees, dejaPresents } = await initialiserSports()
console.log(`Sports : ${crees} créé(s), ${dejaPresents} déjà présent(s).`)
