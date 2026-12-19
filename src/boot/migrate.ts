import { resolve } from 'node:path';
import { getApiConfig } from '@/config/api-config';
import { migrate, readMigrations } from '@/infra/db/migrate';
import { createDatabase } from '@/infra/db/pool';

process.title = 'condor-migrate';

// Read from the checkout, not the bundle: run from the repo root, like systemd's WorkingDirectory.
const MIGRATIONS_DIR = resolve('src/infra/db/migrations');

const config = getApiConfig();
const database = createDatabase(config.databaseUrl, {
  applicationName: 'condor-migrate',
  onError: (error) => console.error('condor-migrate error', error),
});

try {
  const migrations = await readMigrations(MIGRATIONS_DIR);
  const applied = await database.withConnection((connection) => migrate(connection, migrations));
  console.log(
    applied.length === 0
      ? `condor-migrate: up to date (${migrations.length} migrations)`
      : `condor-migrate: applied ${applied.join(', ')}`
  );
} finally {
  await database.close();
}
