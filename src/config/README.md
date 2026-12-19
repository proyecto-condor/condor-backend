# `src/config`

Each function reads the environment, validates it with Zod and returns a typed object. If anything is missing or invalid, the process does not start; the error names the setting, never its value.

| File | Read by | Settings |
|---|---|---|
| `api-config.ts` | `condor-api`, `condor-migrate`, `condor-seed-brands` | `DATABASE_URL` (required), `PORT` (4300), `HOST` (127.0.0.1), `BASE_PATH` (empty), `CORS_ORIGINS` (`https://judare.com`) |
| `getConfig.ts` | reporting and subscription jobs | `PROVIDERS_MODE` (`fake` by default) and the provider settings, required only with `real` |

Secrets (signing key, provider credentials) come from the server's environment. Never in code, docs, tests or logs. `.env.example` only has names, never values.
