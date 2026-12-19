# `infra/events`

**Status (2026-12-18):** the `outbox` table exists and `ingestion/submit-candidates`, served by `condor-api`, writes `candidate.found` to it. The dispatcher is not built yet, so those events wait unconsumed ([#2](https://github.com/proyecto-condor/condor-backend/issues/2)).

- The event is stored in the `outbox` table in the same transaction (or the same statement) as the change that causes it: `id` (`evt_ULID`), `type`, `payload`, `attempts`, `next_attempt_at`, `dispatched_at`, `last_error`.
- The worker dispatches it to subscribers and marks it delivered.
- If a subscriber fails, it is retried with growing backoff. No event is lost if the process dies.

| Event | Written by | Payload |
|---|---|---|
| `candidate.found` | `ingestion/submit-candidates` | `{ candidateId }`, once per new candidate |
