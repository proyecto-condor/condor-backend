# `src/boot`

One file per process. It loads the configuration, wires dependencies and starts. It is the only place with a top-level `await` and, with `deps.ts`, the only place that names concrete adapters.

| File | `process.title` | What it starts | Built to |
|---|---|---|---|
| `api.ts` | `condor-api` | HTTP API: `GET /health` and every route in `routes.ts`. | `dist/server.js` |
| `migrate.ts` | `condor-migrate` | Applies pending `src/infra/db/migrations` and exits. | `dist/migrate.js` |
| `seed-brands.ts` | `condor-seed-brands` | Loads `config/brands` into `brands`/`brand_domains` and exits. | `dist/seed-brands.js` |
| `routes.ts` | — | The route registry; a test fails if it and the `route.ts` folders disagree. | — |

`pnpm build` bundles each entry with esbuild (dependencies stay in `node_modules`). The one-shot entries read `src/infra/db/migrations` and `config/brands` from the current directory, so run them from the repo root.

**Planned** ([#2](https://github.com/proyecto-condor/condor-backend/issues/2)): `worker.ts` (`condor-worker`, outbox dispatcher and jobs), `scheduler.ts` (`condor-scheduler`) and `ct-stream.ts` (`condor-ct-stream`).
