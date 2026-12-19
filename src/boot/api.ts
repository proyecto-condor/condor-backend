import { getApiConfig } from '@/config/api-config';
import { createDatabase } from '@/infra/db/pool';
import { createApiServer } from '@/infra/http/server';
import { routes } from './routes';

process.title = 'condor-api';

const SHUTDOWN_GRACE_MS = 10_000;
const HEALTH_TIMEOUT_MS = 2_000;

const log = (line: string) => console.log(`condor-api ${line}`);
const logError = (error: unknown) => console.error('condor-api error', error);

const config = getApiConfig();
const database = createDatabase(config.databaseUrl, {
  applicationName: 'condor-api',
  onError: logError,
});

const server = createApiServer({
  routes,
  context: { db: database.db },
  health: () => database.ping(HEALTH_TIMEOUT_MS),
  corsOrigins: config.corsOrigins,
  basePath: config.basePath,
  log,
  logError,
});

server.listen(config.port, config.host, () => {
  log(`listening on ${config.host}:${config.port}, base path "${config.basePath}"`);
  log(`routes: GET /health, ${Object.keys(routes).map((path) => `POST ${path}`).join(', ')}`);
  log(`CORS origins: ${config.corsOrigins.join(', ')}`);
});

const db = await database.ping(HEALTH_TIMEOUT_MS);
log(`database: ${db}`);

function shutdown(signal: string): void {
  log(`${signal}: closing`);
  setTimeout(() => process.exit(1), SHUTDOWN_GRACE_MS).unref();
  server.close(() => {
    database.close().then(
      () => process.exit(0),
      (error: unknown) => {
        logError(error);
        process.exit(1);
      }
    );
  });
  server.closeIdleConnections();
}

process.once('SIGTERM', () => shutdown('SIGTERM'));
process.once('SIGINT', () => shutdown('SIGINT'));
