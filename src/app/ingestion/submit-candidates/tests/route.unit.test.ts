import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { runBrandSeed } from '@/app/brands/seed/job';
import { migrate, readMigrations } from '@/infra/db/migrate';
import { createPgliteConnection } from '@/infra/db/pglite';
import { handleRoute } from '@/infra/http/handle-route';
import route from '../route';

const MIGRATIONS_DIR = fileURLToPath(new URL('../../../../infra/db/migrations', import.meta.url));
const BRANDS_DIR = fileURLToPath(new URL('../../../../../config/brands', import.meta.url));

describe('POST /ingestion/submit-candidates on the real schema', () => {
  let connection: Awaited<ReturnType<typeof createPgliteConnection>>;

  beforeAll(async () => {
    connection = await createPgliteConnection();
    await migrate(connection, await readMigrations(MIGRATIONS_DIR));
    await runBrandSeed(connection, BRANDS_DIR);
  });
  afterAll(() => connection.close());

  it('stores new candidates with their outbox event and skips official domains', async () => {
    const hour = new Date();
    hour.setUTCMinutes(0, 0, 0);
    const body = JSON.stringify({
      source: 'sms',
      items: [
        { domain: 'pagos-banco.test', url: 'https://pagos-banco.test/pago', hour },
        { domain: 'bancolombia.com', url: null, hour },
      ],
    });

    const first = await handleRoute(route, body, { db: connection, logError: () => {} });
    const again = await handleRoute(route, body, { db: connection, logError: () => {} });

    expect(first).toMatchObject({ status: 200, body: { ok: true, data: { accepted: 2 } } });
    expect(again.status).toBe(200);
    const candidates = await connection.query(
      'SELECT domain, url, sms_reports_count AS sms FROM candidates'
    );
    expect(candidates.rows).toEqual([
      { domain: 'pagos-banco.test', url: 'https://pagos-banco.test/pago', sms: 2 },
    ]);
    const events = await connection.query("SELECT type FROM outbox WHERE type = 'candidate.found'");
    expect(events.rows).toHaveLength(1);
  });
});
