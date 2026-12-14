# `src/config`

`getConfig()`: reads the environment once, validates it with Zod and returns a typed object. If anything required is missing, the process does not start.

Secrets (signing key, provider credentials) come from the server's environment. Never in code, docs, tests or logs. `.env.example` only has names, never values.
