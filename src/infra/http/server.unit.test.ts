import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { afterEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import type { Queryable } from '../db/types';
import { defineRoute } from './define-route';
import { mountRoute } from './mount-route';
import { createApiServer, type ApiServerOptions } from './server';

const db: Queryable = { query: async () => ({ rows: [] }) };

const echo = mountRoute(
  defineRoute({
    // Public: test route.
    auth: 'public',
    schema: z.strictObject({ name: z.string() }),
    maxBodyBytes: 64,
    deps: () => ({}),
    handler: async (input) => ({ hello: input.name }),
  })
);

let server: Server | undefined;
afterEach(() => new Promise<void>((resolve) => (server ? server.close(() => resolve()) : resolve())));

async function start(overrides: Partial<ApiServerOptions> = {}) {
  const lines: string[] = [];
  server = createApiServer({
    routes: { '/demo/echo': echo },
    context: { db },
    health: async () => 'ok',
    corsOrigins: ['https://judare.com'],
    basePath: '',
    log: (line) => lines.push(line),
    logError: () => {},
    ...overrides,
  });
  await new Promise<void>((resolve) => server?.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  const call = (path: string, init: RequestInit = {}) =>
    fetch(`http://127.0.0.1:${port}${path}`, init);
  return { call, lines };
}

const json = { 'Content-Type': 'application/json' };

describe('createApiServer', () => {
  it('runs a route and answers its envelope', async () => {
    const { call } = await start();
    const response = await call('/demo/echo', { method: 'POST', headers: json, body: '{"name":"a"}' });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      ok: true,
      data: { hello: 'a' },
      error: null,
      meta: {},
    });
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(response.headers.get('cache-control')).toBe('no-store');
  });

  it.each([
    ['an unknown path', '/demo/nope', { method: 'POST', headers: json, body: '{}' }, 404, 'notFound'],
    ['a GET on a route', '/demo/echo', { method: 'GET' }, 405, 'invalid'],
    ['a body that fails the schema', '/demo/echo', { method: 'POST', headers: json, body: '{}' }, 400, 'invalid'],
    ['a body that is not JSON', '/demo/echo', { method: 'POST', headers: json, body: '{' }, 400, 'invalid'],
    ['a body over the limit', '/demo/echo', { method: 'POST', headers: json, body: 'x'.repeat(65) }, 413, 'invalid'],
    ['a body that is not declared JSON', '/demo/echo', { method: 'POST', body: '{"name":"a"}' }, 415, 'invalid'],
  ])('answers %s with its status and envelope', async (_name, path, init, status, code) => {
    const { call } = await start();
    const response = await call(path, init);

    expect(response.status).toBe(status);
    expect(await response.json()).toMatchObject({ ok: false, data: null, error: { code } });
  });

  it('tells which method a route allows', async () => {
    const { call } = await start();
    expect((await call('/demo/echo')).headers.get('allow')).toBe('POST');
  });

  it.each([
    ['ok', 200, 'ok'],
    ['down', 503, 'degraded'],
  ] as const)('reports health with the database %s', async (db, status, label) => {
    const { call } = await start({ health: async () => db });
    const response = await call('/health');

    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({
      ok: true,
      data: { status: label, db },
      error: null,
      meta: {},
    });
  });

  it('strips the base path when the proxy forwards it', async () => {
    const { call } = await start({ basePath: '/condor/api' });

    expect((await call('/condor/api/health')).status).toBe(200);
    expect((await call('/health')).status).toBe(404);
  });

  it('lets only listed origins read responses', async () => {
    const { call } = await start();
    const preflight = await call('/demo/echo', {
      method: 'OPTIONS',
      headers: { Origin: 'https://judare.com' },
    });
    const other = await call('/health', { headers: { Origin: 'https://evil.example' } });

    expect(preflight.status).toBe(204);
    expect(preflight.headers.get('access-control-allow-origin')).toBe('https://judare.com');
    expect(preflight.headers.get('access-control-allow-headers')).toBe('Content-Type');
    expect(other.headers.get('access-control-allow-origin')).toBeNull();
    expect(other.headers.get('vary')).toBe('Origin');
  });

  it('logs method, path and status, never the query or body', async () => {
    const { call, lines } = await start();
    await call('/demo/echo?u=secret', { method: 'POST', headers: json, body: '{"name":"bob"}' });

    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatch(/^POST \/demo\/echo 200 \d+ms$/);
  });

  it('hides an unexpected failure behind internal', async () => {
    const errors: unknown[] = [];
    const { call } = await start({
      health: async () => {
        throw new Error('boom');
      },
      logError: (error) => errors.push(error),
    });
    const response = await call('/health');

    expect(response.status).toBe(500);
    expect(await response.json()).toMatchObject({ error: { code: 'internal', message: 'internal error' } });
    expect(errors).toHaveLength(1);
  });

  it('refuses to start with a route that needs auth it does not have', () => {
    const staff = { ...echo, auth: 'staff' as const };
    expect(() =>
      createApiServer({
        routes: { '/demo/staff': staff },
        context: { db },
        health: async () => 'ok',
        corsOrigins: [],
        basePath: '',
        log: () => {},
        logError: () => {},
      })
    ).toThrow(/staff auth/);
  });
});
