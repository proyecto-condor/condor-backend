# `infra/http`

**Status (2026-12-18):** the server runs in `condor-api` and mounts every route in `src/boot/routes.ts`. Only `public` routes can be mounted: the server refuses to start with a `staff` or `job` route until their auth exists.

- `define-route.ts`: `defineRoute({ auth, schema, maxBodyBytes, deps, handler })`. The handler receives the parsed input and its deps, never `req`/`res`. `auth`: `'public' | 'staff' | 'job'`; every public route carries a comment saying why it is public.
- `handle-route.ts`: runs a route on a raw body and returns `{ status, body }` with the envelope `{ ok, data, error, meta }`. `error` is `{ code, message }` with `code` a `DomainError` kind; this is the single place kinds become HTTP statuses. A body over `maxBodyBytes`, not JSON, or failing the schema is `invalid` (400). An unknown error is logged and goes out as `internal` (500), with no stack or SQL.

- `mount-route.ts`: closes over a route's types so routes of different shapes share one registry.
- `server.ts`: `createApiServer` on `node:http`. `POST /<context>/<case>` (`(groups)` stripped) and `GET /health` (`{ status: 'ok' | 'degraded', db: 'ok' | 'down' }`, 503 when the database is down). Transport answers in the same envelope: unknown path 404 `notFound`, wrong method 405, not `application/json` 415, body over the route's `maxBodyBytes` 413 (it stops reading). Security headers and `Cache-Control: no-store` on every answer. Strips `BASE_PATH` when the proxy forwards it.
- `cors.ts`: CORS headers only for the configured origins.
- `read-body.ts`: reads a body up to a limit.

Logs are one line per request with method, path and status. Never the IP, user agent, query string or body.
