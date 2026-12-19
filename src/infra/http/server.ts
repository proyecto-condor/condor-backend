import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { DomainErrorKind } from '@/domain/errors';
import type { RouteContext } from './define-route';
import { corsHeaders } from './cors';
import type { Envelope } from './handle-route';
import type { MountedRoute } from './mount-route';
import { readBody } from './read-body';

export interface ApiServerOptions {
  /** Path (`/<context>/<case>`) to route. Only `public` routes exist until staff auth is built. */
  routes: Readonly<Record<string, MountedRoute>>;
  context: RouteContext;
  health(): Promise<'ok' | 'down'>;
  corsOrigins: readonly string[];
  /** Prefix to strip when the proxy forwards it; empty when the proxy strips it. */
  basePath: string;
  log(line: string): void;
  logError(error: unknown): void;
}

const SECURITY_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
  'Cross-Origin-Resource-Policy': 'same-site',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
};

function failure(code: DomainErrorKind, message: string): Envelope<never> {
  return { ok: false, data: null, error: { code, message }, meta: {} };
}

function isJson(request: IncomingMessage): boolean {
  const type = request.headers['content-type'] ?? '';
  return type.split(';')[0]?.trim().toLowerCase() === 'application/json';
}

export function createApiServer(options: ApiServerOptions): Server {
  for (const [path, route] of Object.entries(options.routes)) {
    if (route.auth !== 'public') {
      throw new Error(`route ${path} needs ${route.auth} auth, which the server does not have yet`);
    }
  }

  async function respond(
    request: IncomingMessage,
    path: string
  ): Promise<{ status: number; body: unknown; headers?: Record<string, string> }> {
    if (path === '/health') {
      if (request.method !== 'GET') {
        return { status: 405, body: failure('invalid', 'method not allowed'), headers: { Allow: 'GET' } };
      }
      const db = await options.health();
      const status = db === 'ok' ? 'ok' : 'degraded';
      return {
        status: db === 'ok' ? 200 : 503,
        body: { ok: true, data: { status, db }, error: null, meta: {} },
      };
    }

    const route = Object.hasOwn(options.routes, path) ? options.routes[path] : undefined;
    if (route === undefined) return { status: 404, body: failure('notFound', 'no such route') };
    if (request.method !== 'POST') {
      return { status: 405, body: failure('invalid', 'method not allowed'), headers: { Allow: 'POST' } };
    }
    if (!isJson(request)) {
      return { status: 415, body: failure('invalid', 'content type must be application/json') };
    }

    const read = await readBody(request, route.maxBodyBytes);
    if (read.kind === 'tooLarge') {
      return { status: 413, body: failure('invalid', 'body too large'), headers: { Connection: 'close' } };
    }
    return route.run(read.body, { ...options.context, logError: options.logError });
  }

  function pathOf(request: IncomingMessage): string | null {
    const path = new URL(request.url ?? '/', 'http://localhost').pathname;
    if (options.basePath === '') return path;
    if (path === options.basePath) return '/';
    return path.startsWith(`${options.basePath}/`) ? path.slice(options.basePath.length) : null;
  }

  async function handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const startedAt = performance.now();
    const path = pathOf(request);
    const cors = corsHeaders(request.headers.origin, options.corsOrigins);

    let result: { status: number; body: unknown; headers?: Record<string, string> };
    if (request.method === 'OPTIONS') {
      result = { status: 204, body: null };
    } else if (path === null) {
      result = { status: 404, body: failure('notFound', 'no such route') };
    } else {
      try {
        result = await respond(request, path);
      } catch (error) {
        options.logError(error);
        result = { status: 500, body: failure('internal', 'internal error') };
      }
    }

    response.writeHead(result.status, { ...SECURITY_HEADERS, ...cors, ...result.headers });
    response.end(result.body === null ? undefined : JSON.stringify(result.body));
    // Method, path and status only: never the IP, user agent, query string or body.
    const ms = Math.round(performance.now() - startedAt);
    options.log(`${request.method ?? '-'} ${path ?? '(outside base path)'} ${result.status} ${ms}ms`);
  }

  const server = createServer((request, response) => {
    handle(request, response).catch(options.logError);
  });
  server.requestTimeout = 15_000;
  server.headersTimeout = 10_000;
  server.keepAliveTimeout = 5_000;
  return server;
}
