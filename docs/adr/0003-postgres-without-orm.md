# 0003 · PostgreSQL without an ORM, with stores

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

We need lookups by domain, statuses, work queues and a transactional outbox.

## Decision

PostgreSQL. Access through parameterized SQL in `infra/db/stores/*-store.ts` (`createXStore(db)`), which returns plain objects from `domain/entities`. SQL migrations with dbmate. Every table has an id `prefix_ULID`, `created_at`, `updated_at`, `deleted_at`.

## Rejected alternatives

- **ORM**: hides the SQL, mixes persistence with the model and tempts people to put logic in the models.
- **MySQL**: works, but Postgres brings `SKIP LOCKED` for queues, expression indexes and `jsonb` for the evidence.

## Consequences

- All the SQL is in a single kind of file and is easy to review.
- Interpolating values into SQL is forbidden (lint rule).
