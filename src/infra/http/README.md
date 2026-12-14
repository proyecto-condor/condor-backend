# `infra/http`

**Status (2026-12-13):** `defineRoute` and `handleRoute` exist; no server mounts routes yet ([#2](https://github.com/proyecto-condor/condor-backend/issues/2)).

- `define-route.ts`: `defineRoute({ auth, schema, maxBodyBytes, deps, handler })`. The handler receives the parsed input and its deps, never `req`/`res`. `auth`: `'public' | 'staff' | 'job'`; every public route carries a comment saying why it is public.
- `handle-route.ts`: runs a route on a raw body and returns `{ status, body }` with the envelope `{ ok, data, error, meta }`. `error` is `{ code, message }` with `code` a `DomainError` kind; this is the single place kinds become HTTP statuses. A body over `maxBodyBytes`, not JSON, or failing the schema is `invalid` (400). An unknown error is logged and goes out as `internal` (500), with no stack or SQL.

Planned: the server that reads each body up to its route's `maxBodyBytes`, mounts `src/app/<context>/<case>/route.ts` at `POST /<context>/<case>` (`(groups)` stripped) and never logs IPs or user agents.
