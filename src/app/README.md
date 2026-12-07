# `src/app`

Un folder por **contexto**; dentro, un folder por **caso de uso**. Lo que cambia junto vive junto.

```
app/<context>/<case>/
  route.ts      # only file that knows HTTP: defineRoute({ auth, schema, deps, handler })
  dto.ts        # Zod request/response schemas
  use-case.ts   # orchestrates: fetch → ask the rule → store → notify. Does not decide.
  ports.ts      # interfaces this use case needs, written by it
  deps.ts       # composition root of the case: the only file that imports infra/
  tests/        # use-case.unit.test.ts (literal doubles) + e2e.test.ts
```

- Los jobs usan la misma forma con `job.ts` en vez de `route.ts`.
- Rutas: `POST /<context>/<case>`. La URL sale del path; los `(grupos)` no entran en la URL.
- Código que usa un solo caso se queda en su folder. Sube a `_shared/` del contexto solo si dos casos lo necesitan **y** cambian por la misma razón.
- Antes de crear un caso nuevo, busca uno existente que se pueda extender (`update` con campos opcionales, `list` con filtros).

| Contexto | Qué resuelve |
|---|---|
| [`brands`](brands/) | Marcas vigiladas |
| [`ingestion`](ingestion/) | Ingesta de candidatos |
| [`analysis`](analysis/) | Analizador IA |
| [`threats`](threats/) | Catálogo de amenazas |
| [`distribution`](distribution/) | Listas para las apps |
| [`reporting`](reporting/) | Denuncias |
| [`subscriptions`](subscriptions/) | Suscripción pública de marcas |
| [`open-data`](open-data/) | Datos abiertos |

## Cómo se hablan los contextos

Por **eventos** guardados en un *outbox* (misma transacción que el cambio), despachados por el worker:

```
ingestion ──candidate.found──▶ analysis ──threat.confirmed──▶ threats ──threat.listed──▶ distribution
                                                                 │                    ├──▶ subscriptions
                                                                 └──▶ reporting       └──▶ open-data
```
