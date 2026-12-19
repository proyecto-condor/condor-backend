import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Queryable } from './types';

export interface MigrationConnection extends Queryable {
  /** Runs one or more statements without parameters. */
  exec(sql: string): Promise<void>;
}

export interface Migration {
  version: string;
  name: string;
  up: string;
}

const FILE_NAME = /^(\d+)_[\w-]+\.sql$/;
const UP_MARKER = /^-- migrate:up\b.*$/m;
const DOWN_MARKER = /^-- migrate:down\b.*$/m;

export function parseMigration(name: string, sql: string): Migration {
  const version = FILE_NAME.exec(name)?.[1];
  if (version === undefined) throw new Error(`migration ${name}: name is not <version>_<name>.sql`);

  const up = UP_MARKER.exec(sql);
  if (up === null) throw new Error(`migration ${name}: no "-- migrate:up" section`);
  if (/transaction:false/.test(up[0])) {
    throw new Error(`migration ${name}: transaction:false is not supported by this runner`);
  }

  const start = up.index + up[0].length;
  const down = DOWN_MARKER.exec(sql.slice(start));
  const body = down === null ? sql.slice(start) : sql.slice(start, start + down.index);
  return { version, name, up: body.trim() };
}

export async function readMigrations(dir: string): Promise<Migration[]> {
  const names = (await readdir(dir)).filter((name) => name.endsWith('.sql')).sort();
  return Promise.all(
    names.map(async (name) => parseMigration(name, await readFile(join(dir, name), 'utf8')))
  );
}

/**
 * Applies pending migrations in version order, each in its own transaction, recording them in
 * dbmate's `schema_migrations` table so the dbmate CLI sees the same state.
 */
export async function migrate(
  connection: MigrationConnection,
  migrations: readonly Migration[]
): Promise<string[]> {
  await connection.exec(
    'CREATE TABLE IF NOT EXISTS schema_migrations (version varchar(128) PRIMARY KEY)'
  );
  const { rows } = await connection.query<{ version: string }>(
    'SELECT version FROM schema_migrations'
  );
  const applied = new Set(rows.map((row) => row.version));

  const done: string[] = [];
  for (const migration of [...migrations].sort((a, b) => a.version.localeCompare(b.version))) {
    if (applied.has(migration.version)) continue;
    await connection.exec('BEGIN');
    try {
      await connection.exec(migration.up);
      await connection.query('INSERT INTO schema_migrations (version) VALUES ($1)', [
        migration.version,
      ]);
      await connection.exec('COMMIT');
    } catch (error) {
      await connection.exec('ROLLBACK');
      throw new Error(`migration ${migration.name} failed`, { cause: error });
    }
    done.push(migration.name);
  }
  return done;
}
