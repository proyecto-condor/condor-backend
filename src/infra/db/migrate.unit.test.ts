import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import { migrate, parseMigration, readMigrations } from './migrate';
import { createPgliteConnection } from './pglite';

const MIGRATIONS_DIR = fileURLToPath(new URL('./migrations', import.meta.url));

describe('parseMigration', () => {
  it('keeps only the up section', () => {
    const sql = '-- migrate:up\nCREATE TABLE a (id int);\n\n-- migrate:down\nDROP TABLE a;\n';
    expect(parseMigration('20260101000000_a.sql', sql)).toEqual({
      version: '20260101000000',
      name: '20260101000000_a.sql',
      up: 'CREATE TABLE a (id int);',
    });
  });

  it.each([
    ['a name without a version', 'a.sql', '-- migrate:up\nSELECT 1;'],
    ['a file without an up section', '1_a.sql', 'SELECT 1;'],
    ['a migration outside a transaction', '1_a.sql', '-- migrate:up transaction:false\nSELECT 1;'],
  ])('rejects %s', (_name, file, sql) => {
    expect(() => parseMigration(file, sql)).toThrow(/migration/);
  });
});

describe('migrate', () => {
  let close: (() => Promise<void>) | undefined;
  afterEach(async () => close?.());

  async function connect() {
    const connection = await createPgliteConnection();
    close = connection.close;
    return connection;
  }

  it('applies every migration in the repo once, recorded like dbmate', async () => {
    const connection = await connect();
    const migrations = await readMigrations(MIGRATIONS_DIR);

    const first = await migrate(connection, migrations);
    const second = await migrate(connection, migrations);

    expect(first).toEqual(migrations.map((migration) => migration.name));
    expect(second).toEqual([]);
    const { rows } = await connection.query<{ version: string }>(
      'SELECT version FROM schema_migrations ORDER BY version'
    );
    expect(rows.map((row) => row.version)).toEqual(migrations.map((m) => m.version));
  });

  it('rolls back a failed migration and keeps the ones before it', async () => {
    const connection = await connect();
    const migrations = [
      parseMigration('1_ok.sql', '-- migrate:up\nCREATE TABLE ok (id int);'),
      parseMigration('2_bad.sql', '-- migrate:up\nCREATE TABLE half (id int);\nSELECT nope;'),
    ];

    await expect(migrate(connection, migrations)).rejects.toThrow(/2_bad\.sql failed/);

    const { rows } = await connection.query<{ name: string }>(
      `SELECT table_name AS name FROM information_schema.tables
       WHERE table_name IN ('ok', 'half') ORDER BY table_name`
    );
    expect(rows).toEqual([{ name: 'ok' }]);
    const versions = await connection.query('SELECT version FROM schema_migrations');
    expect(versions.rows).toEqual([{ version: '1' }]);
  });
});
