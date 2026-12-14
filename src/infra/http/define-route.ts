import type { z } from 'zod';
import type { Queryable } from '../db/types';

export type RouteAuth = 'public' | 'staff' | 'job';

export interface RouteContext {
  db: Queryable;
}

export interface Route<Schema extends z.ZodType, Deps, Data> {
  auth: RouteAuth;
  schema: Schema;
  /** The server stops reading a body past this size. */
  maxBodyBytes: number;
  deps(context: RouteContext): Deps;
  handler(input: z.output<Schema>, deps: Deps): Promise<Data>;
}

export function defineRoute<Schema extends z.ZodType, Deps, Data>(
  route: Route<Schema, Deps, Data>
): Route<Schema, Deps, Data> {
  return route;
}
