import * as migration_20261218_223645_initiale from './20261218_223645_initiale';

export const migrations = [
  {
    up: migration_20261218_223645_initiale.up,
    down: migration_20261218_223645_initiale.down,
    name: '20261218_223645_initiale'
  },
];
