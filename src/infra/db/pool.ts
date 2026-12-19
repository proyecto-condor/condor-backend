import pg from 'pg';
import type { MigrationConnection } from './migrate';
import type { Queryable } from './types';

export interface Database {
  db: Queryable;
  /** `ok` when Postgres answers within `timeoutMs`. */
  ping(timeoutMs: number): Promise<'ok' | 'down'>;
  /** One dedicated connection, so a migration and its version row share a transaction. */
  withConnection<T>(work: (connection: MigrationConnection) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

export interface DatabaseOptions {
  /** Shown in `pg_stat_activity`, like the process title. */
  applicationName: string;
  onError(error: Error): void;
}

export function createDatabase(databaseUrl: string, options: DatabaseOptions): Database {
  const pool = new pg.Pool({
    connectionString: databaseUrl,
    max: 10,
    connectionTimeoutMillis: 5_000,
    idleTimeoutMillis: 30_000,
    statement_timeout: 15_000,
    application_name: options.applicationName,
  });
  // An idle client losing its connection must not crash the process.
  pool.on('error', options.onError);

  return {
    db: {
      async query<Row>(sql: string, params: readonly unknown[] = []) {
        const result = await pool.query(sql, [...params]);
        return { rows: result.rows as Row[] };
      },
    },

    async ping(timeoutMs) {
      const timeout = new Promise<'down'>((resolve) => {
        setTimeout(() => resolve('down'), timeoutMs).unref();
      });
      const query = pool.query('SELECT 1').then(
        () => 'ok' as const,
        () => 'down' as const
      );
      return Promise.race([query, timeout]);
    },

    async withConnection(work) {
      const client = await pool.connect();
      try {
        return await work({
          async exec(sql) {
            await client.query(sql);
          },
          async query<Row>(sql: string, params: readonly unknown[] = []) {
            const result = await client.query(sql, [...params]);
            return { rows: result.rows as Row[] };
          },
        });
      } finally {
        client.release();
      }
    },

    close: () => pool.end(),
  };
}
