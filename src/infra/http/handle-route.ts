import type { z } from 'zod';
import { DomainError, type DomainErrorKind } from '@/domain/errors';
import type { Route, RouteContext } from './define-route';

export type Envelope<Data> =
  | { ok: true; data: Data; error: null; meta: Record<string, never> }
  | {
      ok: false;
      data: null;
      error: { code: DomainErrorKind; message: string };
      meta: Record<string, never>;
    };

export interface RouteResponse<Data> {
  status: number;
  body: Envelope<Data>;
}

const STATUS: Record<DomainErrorKind, number> = {
  invalid: 400,
  forbidden: 403,
  notFound: 404,
  conflict: 409,
  tooManyRequests: 429,
  internal: 500,
};

function failure(code: DomainErrorKind, message: string): RouteResponse<never> {
  return {
    status: STATUS[code],
    body: { ok: false, data: null, error: { code, message }, meta: {} },
  };
}

function describeIssues(error: z.ZodError): string {
  const paths = error.issues.map((issue) => issue.path.join('.') || '(body)');
  return `invalid request: ${[...new Set(paths)].join(', ')}`;
}

/** Runs a route on a raw body. Unknown errors go to `logError` and out as a bare `internal`. */
export async function handleRoute<Schema extends z.ZodType, Deps, Data>(
  route: Route<Schema, Deps, Data>,
  rawBody: string,
  context: RouteContext & { logError(error: unknown): void }
): Promise<RouteResponse<Data>> {
  if (Buffer.byteLength(rawBody) > route.maxBodyBytes) return failure('invalid', 'body too large');

  let body: unknown;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return failure('invalid', 'body is not JSON');
  }

  const input = route.schema.safeParse(body);
  if (!input.success) return failure('invalid', describeIssues(input.error));

  try {
    const data = await route.handler(input.data, route.deps(context));
    return { status: 200, body: { ok: true, data, error: null, meta: {} } };
  } catch (error) {
    if (error instanceof DomainError) return failure(error.kind, error.message);
    context.logError(error);
    return failure('internal', 'internal error');
  }
}
