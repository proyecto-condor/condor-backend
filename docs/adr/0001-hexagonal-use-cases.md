# 0001 · Organize the backend by use case, in hexagonal architecture

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

The backend has eight contexts (brands, ingestion, analysis, threats, distribution, reporting, subscriptions, open data) and will be built by people with varying amounts of time. We need a change to touch few files, to be testable without infrastructure, and the dependency rule not to depend on anyone's memory. At the meeting of 7 Dec 2026 hexagonal architecture was agreed.

## Decision

- `src/app/<context>/<case>/` with `route.ts | job.ts`, `dto.ts`, `use-case.ts`, `ports.ts`, `deps.ts` and `tests/`. What changes together lives together.
- `src/domain/` only for pure rules that answer a business question and are used by more than one case.
- `src/infra/` for stores (SQL) and providers, each with its fake double.
- Contexts communicate through events with an *outbox*.
- `dependency-cruiser` enforces the rules in CI.

## Rejected alternatives

- **Global horizontal layers** (`controllers/`, `services/`, `repositories/`): a use case ends up spread over four folders.
- **A hexagon per module with `domain/application/infrastructure` inside each one**: more empty folders and invented layers where there is no rule.
- **Microservices**: a single server and a small team do not justify it.

## Consequences

- A new case is a new folder; it is tested with literal doubles.
- We must resist moving code to `_shared/` just because it looks similar.
