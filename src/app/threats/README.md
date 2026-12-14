# `app/threats` · Threat catalog

The source of truth: each threat, its status, evidence and history. Handles false-positive appeals.

## Planned cases

| Case | Trigger | What it does |
|---|---|---|
| `confirm` | job | Registers a threat confirmed by the analyzer. |
| `mark-down` | job | Marks that the site stopped responding. |
| `get` | public | Public lookup of a threat. |
| `list` | public | Public search with optional filters. |
| `(appeals)/create` | public | A legitimate owner asks to unblock their site. |
| `(appeals)/resolve` | staff | Resolves the appeal; a false positive leaves the lists immediately. |

## Depends on

- Rules: [`domain/threats`](../../domain/threats/)
- Stores: `threat-store`, `appeal-store`
- Providers: —

Each case is created with the shape described in [`app/README.md`](../README.md).

## Open data

The catalog's fields and statuses are those of the public schema of [`condor-datos`](https://github.com/proyecto-condor/condor-datos/blob/main/schema/threat.schema.json) (`reported`, `confirmed`, `down`, `false_positive`). Appeals follow [ADR 0005 of condor-datos](https://github.com/proyecto-condor/condor-datos/tree/main/docs/adr).
