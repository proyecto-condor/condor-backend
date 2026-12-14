# `infra/http`

**Status (2026-12-13): not built yet.** Planned design:

- `defineRoute({ auth, schema, deps, handler })`: the handler receives plain values and returns a DTO; it never sees `req`/`res`.
- `auth`: `'public' | 'staff' | 'job'`. Every public route carries a comment saying why it is public.
- A single response envelope: `{ ok, data, error, meta }`.
- An unknown error is logged and goes out as `internal` 500, with no stack or SQL.
