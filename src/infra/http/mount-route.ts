import type { z } from 'zod';
import type { Route, RouteAuth, RouteContext } from './define-route';
import { handleRoute, type RouteResponse } from './handle-route';

/** A route with its types closed over, so routes of different shapes share one registry. */
export interface MountedRoute {
  auth: RouteAuth;
  maxBodyBytes: number;
  run(
    rawBody: string,
    context: RouteContext & { logError(error: unknown): void }
  ): Promise<RouteResponse<unknown>>;
}

export function mountRoute<Schema extends z.ZodType, Deps, Data>(
  route: Route<Schema, Deps, Data>
): MountedRoute {
  return {
    auth: route.auth,
    maxBodyBytes: route.maxBodyBytes,
    run: (rawBody, context) => handleRoute(route, rawBody, context),
  };
}
