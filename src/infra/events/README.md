# `infra/events`

**Status (2026-12-13): not built yet.** Planned design:

- The event is stored in the `outbox` table in the same transaction as the change that causes it.
- The worker dispatches it to subscribers and marks it delivered.
- If a subscriber fails, it is retried with growing backoff. No event is lost if the process dies.
