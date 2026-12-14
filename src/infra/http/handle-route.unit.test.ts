import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { DomainError } from '@/domain/errors';
import type { Queryable } from '../db/types';
import { defineRoute } from './define-route';
import { handleRoute } from './handle-route';

const db: Queryable = { query: async () => ({ rows: [] }) };

function route(handler: (input: { name: string }) => Promise<unknown>) {
  return defineRoute({
    auth: 'public',
    schema: z.strictObject({ name: z.string().min(1) }),
    maxBodyBytes: 64,
    deps: () => ({}),
    handler: (input) => handler(input),
  });
}

function run(body: string, handler: (input: { name: string }) => Promise<unknown>) {
  const logged: unknown[] = [];
  const response = handleRoute(route(handler), body, { db, logError: (e) => void logged.push(e) });
  return { response, logged };
}

describe('handleRoute', () => {
  it('wraps the handler result in the envelope', async () => {
    const { response } = run('{"name":"a"}', async (input) => ({ hello: input.name }));
    await expect(response).resolves.toEqual({
      status: 200,
      body: { ok: true, data: { hello: 'a' }, error: null, meta: {} },
    });
  });

  it.each([
    ['a body over the limit', JSON.stringify({ name: 'a'.repeat(64) }), 'body too large'],
    ['a body that is not JSON', '{name', 'body is not JSON'],
    ['a body that fails the schema', '{"name":""}', 'invalid request: name'],
  ])('answers invalid 400 to %s', async (_name, body, message) => {
    const { response } = run(body, async () => ({}));
    await expect(response).resolves.toEqual({
      status: 400,
      body: { ok: false, data: null, error: { code: 'invalid', message }, meta: {} },
    });
  });

  it('maps a domain error to its status', async () => {
    const { response } = run('{"name":"a"}', async () => {
      throw new DomainError('tooManyRequests', 'retry later');
    });
    await expect(response).resolves.toMatchObject({
      status: 429,
      body: { error: { code: 'tooManyRequests', message: 'retry later' } },
    });
  });

  it('logs an unknown error and hides it from the client', async () => {
    const failure = new Error('relation "candidates" does not exist');
    const { response, logged } = run('{"name":"a"}', async () => {
      throw failure;
    });
    await expect(response).resolves.toEqual({
      status: 500,
      body: {
        ok: false,
        data: null,
        error: { code: 'internal', message: 'internal error' },
        meta: {},
      },
    });
    expect(logged).toEqual([failure]);
  });
});
