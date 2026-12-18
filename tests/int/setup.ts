/**
 * Les tests d'intégration tournent sur une base locale dédiée, jamais sur une vraie base.
 * Ce fichier est chargé avant chaque fichier de test, donc avant l'import de la configuration Payload.
 */
const url =
  process.env.TEST_DATABASE_URL ?? 'postgresql://traintime:traintime@127.0.0.1:54329/traintime_test'

const hote = new URL(url).hostname
if (!['127.0.0.1', 'localhost', 'postgres'].includes(hote)) {
  throw new Error(
    `Refus de lancer les tests sur "${hote}" : les tests d'intégration effacent des données et ne tournent que sur une base locale.`,
  )
}

process.env.DATABASE_URL = url
process.env.PAYLOAD_SECRET = process.env.PAYLOAD_SECRET ?? 'secret-de-test-sans-valeur'
// Base de test jetable : la synchronisation du schéma ne demande jamais de confirmation.
process.env.PAYLOAD_FORCE_DRIZZLE_PUSH = 'true'
