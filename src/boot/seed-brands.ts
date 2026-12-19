import { resolve } from 'node:path';
import { runBrandSeed } from '@/app/brands/seed/job';
import { getApiConfig } from '@/config/api-config';
import { createDatabase } from '@/infra/db/pool';

process.title = 'condor-seed-brands';

// Read from the checkout, not the bundle: run from the repo root, like systemd's WorkingDirectory.
const BRANDS_DIR = resolve('config/brands');

const config = getApiConfig();
const database = createDatabase(config.databaseUrl, {
  applicationName: 'condor-seed-brands',
  onError: (error) => console.error('condor-seed-brands error', error),
});

try {
  const result = await runBrandSeed(database.db, BRANDS_DIR);
  console.log(`condor-seed-brands: ${result.brands} brands, ${result.domains} official domains`);
} finally {
  await database.close();
}
