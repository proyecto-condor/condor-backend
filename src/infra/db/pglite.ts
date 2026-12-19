import { PGlite } from '@electric-sql/pglite';
import type { MigrationConnection } from './migrate';

/** In-memory Postgres for tests: the real SQL of migrations and stores, without a server. */
export async function createPgliteConnection(): Promise<MigrationConnection & { close(): Promise<void> }> {
  const pg = await PGlite.create();
  return {
    async exec(sql) {
      await pg.exec(sql);
    },
    async query<Row>(sql: string, params: readonly unknown[] = []) {
      const result = await pg.query<Row>(sql, [...params]);
      return { rows: result.rows };
    },
    close: () => pg.close(),
  };
}
