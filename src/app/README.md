# `src/app`

One folder per **context**; inside it, one folder per **use case**. What changes together lives together.

```
app/<context>/<case>/
  route.ts      # only file that knows HTTP: defineRoute({ auth, schema, deps, handler })
  dto.ts        # Zod request/response schemas
  use-case.ts   # orchestrates: fetch → ask the rule → store → notify. Does not decide.
  ports.ts      # interfaces this use case needs, written by it
  deps.ts       # composition root of the case: the only file that imports infra/
  tests/        # use-case.unit.test.ts (literal doubles) + e2e.test.ts
```

- Jobs use the same shape with `job.ts` instead of `route.ts`.
- Routes: `POST /<context>/<case>`. The URL comes from the path; `(groups)` do not enter the URL.
- Code used by a single case stays in its folder. It moves up to the context's `_shared/` only if two cases need it **and** change for the same reason.
- Before creating a new case, look for an existing one that can be extended (`update` with optional fields, `list` with filters).

| Context | What it solves |
|---|---|
| [`brands`](brands/) | Watched brands |
| [`ingestion`](ingestion/) | Candidate ingestion |
| [`analysis`](analysis/) | AI analyzer |
| [`threats`](threats/) | Threat catalog |
| [`distribution`](distribution/) | Lists for the apps |
| [`reporting`](reporting/) | Reports |
| [`subscriptions`](subscriptions/) | Public brand subscriptions |
| [`open-data`](open-data/) | Open data |

## How contexts talk to each other

Through **events** stored in an *outbox* (same transaction as the change), dispatched by the worker:

```
ingestion ──candidate.found──▶ analysis ──threat.confirmed──▶ threats ──threat.listed──▶ distribution
                                                                 │                    ├──▶ subscriptions
                                                                 └──▶ reporting       └──▶ open-data
```
