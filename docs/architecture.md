# Arquitectura de `condor-backend`

The backend detects, analyzes, distributes and reports. It is TypeScript on Node.js, with PostgreSQL, organized by **use case** in hexagonal architecture ([ADR 0001](adr/0001-hexagonal-use-cases.md)).

## Status (2026-12-13)

This document describes the target design. What exists on `main`:

| Context | Status |
|---|---|
| `brands` | `seed` use case, brand store, `domain/brands` rules (match, lookalike, official domains). Staff cases not built. |
| `reporting` | `plan`, `send` and `track` use cases with real and fake providers (RDAP, SMTP, Google Safe Browsing, Cloudflare, reachability). Not scheduled yet. |
| `subscriptions` | `create`, `verify`, `delete`, `notify` and `feed` use cases with SMTP and webhook providers. No HTTP routes, not scheduled yet. |
| `ingestion` | `submit-candidates`: opt-in intake of SMS links and rare domains from the apps, into the `candidates` table with a `candidate.found` outbox event ([ADR 0010](adr/0010-opt-in-candidate-intake-from-apps.md)). CT, NRD, feeds and community not built. |
| `analysis`, `threats`, `distribution`, `open-data` | Planned: only folder READMEs. |

Cross-cutting pieces: `infra/http` has `defineRoute` and `handleRoute` (envelope and error mapping) but no server; `infra/events` has the `outbox` table but no dispatcher. **Not built yet**: `boot/` (no process starts), the HTTP server, the database connection and migration runner (there are SQL migrations and stores, but nothing connects them), the outbox dispatcher, `infra/docker|compose|deploy`, `tests/flows` and a CI workflow. Today the contexts talk through direct calls in tests, not through the outbox. `dependency-cruiser` runs through `pnpm lint:deps`.

## Overview

```mermaid
flowchart LR
    subgraph Sources
        CT[CT logs] & NRD[New domains] & MF[Malware feeds] & CM[Community] & SG[App signals] & AC[Opt-in app candidates]
    end
    subgraph Backend["condor-backend"]
        ING[ingestion] -->|candidate.found| AN[analysis]
        AN -->|threat.confirmed| TH[threats]
        TH -->|threat.listed| DI[distribution]
        TH --> SU[subscriptions]
        TH --> OD[open-data]
        AN -->|threat.confirmed| RE[reporting]
    end
    Sources --> ING
    DI -->|signed lists| APPS[Cóndor apps]
    APPS -->|anonymous signals| DI
    RE --> EXT[Brands · Google · Cloudflare · Registrars · Authorities]
    SU --> EMP[Subscribed companies]
    OD --> DATOS[condor-datos]
```

## Layers

```
src/
  app/<context>/<case>/   route.ts | job.ts, dto.ts, use-case.ts, ports.ts, deps.ts, tests/
  domain/<context>/       pure rules + entities/ + errors.ts
  infra/                  db/stores, db/migrations, providers/<provider>, events (outbox), http
  lib/                    dependency-free utilities
  config/                 getConfig(): env validated with Zod
  boot/                   one entry per process
```

| Layer | Responsibility | Never |
|---|---|---|
| `domain` | Answer business questions with pure code | Import IO, database, HTTP or `config` |
| `app` (use case) | Orchestrate: fetch data → ask the rule → store → notify | Decide rules; see `req`/`res`; import `infra` |
| `app` (`deps.ts`) | Pick the concrete implementations of the case's ports | Contain logic |
| `infra` | Talk to Postgres and providers | Contain business rules; import `app` |
| `boot` | Start a process with its name | Contain logic |

Import rules are enforced by `dependency-cruiser` (`pnpm lint:deps`).

## Processes (planned)

| Process | What it does |
|---|---|
| `condor-api` | HTTP: endpoints for apps, public and staff. |
| `condor-worker` | Dispatches the outbox and runs jobs. |
| `condor-scheduler` | Triggers periodic jobs. |
| `condor-ct-stream` | Permanent connection to Certificate Transparency. |
| `browser-sandbox` | Isolated browser for the analyzer (container with no internal network). |

## Life of a threat (target flow)

1. `ingestion` sees `pagos-acueducto-bogota.com` in a new certificate; `domain/brands/match` says "possibly Acueducto, 0.82". The candidate is stored and `candidate.found` is emitted.
2. `analysis/inspect` visits it in the sandbox and stores the evidence. `analysis/classify` concludes `phishing`, confidence 0.93, with an explanation.
3. In the first scope a human confirms it in `(review)/decide`. `threat.confirmed` is emitted.
4. `threats/confirm` records it. `distribution/publish-snapshot` signs a new list and the apps receive it in their next delta.
5. `reporting/plan` decides the destinations (brand, Google, Cloudflare, registrar) and `send` reports them. `track` watches until the site goes down.
6. `subscriptions/notify` alerts the brand's subscribers and `open-data/export` publishes it the next day.

Steps 1–4 and the export are not built; `reporting` (step 5) and `subscriptions/notify` (step 6) are.

## Conventions

- Routes `POST /<context>/<case>`, over `{ ok, data, error, meta }`.
- IDs `prefix_ULID`; `created_at`, `updated_at`, `deleted_at` on every table; UTC dates.
- Time comes in through `deps.now()`. Never `new Date()` in a use case.
- Errors: typed `DomainError`, translated to HTTP in `infra/http`.
- Every process sets `process.title`.

The full rules for writing code are in [`CLAUDE.md`](../CLAUDE.md).
