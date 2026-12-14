# 0006 · Communication between contexts with events and an outbox

- **Status:** Accepted
- **Date:** 2026-12-07

## Context

The flow is a chain (candidate → analysis → threat → list, reports, subscriptions, data). If a step fails, the event must not be lost nor expensive work repeated (visiting sites, calling the LLM).

## Decision

Each change stores its event in the `outbox` table in the same transaction. A worker dispatches them with `SELECT … FOR UPDATE SKIP LOCKED` and retries with increasing backoff. Consumers are idempotent.

## Rejected alternatives

- **External queue (Redis, RabbitMQ)**: another piece to operate on a single server, with no gain at this volume.
- **Chained direct calls**: a failure midway leaves inconsistent data.

## Consequences

- A single database to back up.
- If volume grows a lot, the dispatcher can be swapped without touching the use cases.
