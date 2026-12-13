# Open security items

## `reporting/send` can send the same report twice

- **Where:** `nextQueued` in `src/infra/db/stores/report-store.ts`.
- **Severity:** low.
- **Date:** 2026-12-10.
- **Evidence:** `FOR UPDATE SKIP LOCKED` runs outside a transaction, so the lock is released when the query ends. Two `send` workers in parallel can take the same report.
- **Proposal:** claim the batch in one statement (`UPDATE … SET status = 'sending' … RETURNING`), or wrap read and send in a transaction once the database layer exists (#3).

## `subscriptions/create` has no per-IP limit

- **Where:** `src/app/subscriptions/create/`.
- **Severity:** medium.
- **Date:** 2026-12-10.
- **Evidence:** it is only limited per destination; one origin can request confirmations for many different destinations.
- **Proposal:** a per-IP limit (without storing the IP) and a captcha on the route, once the HTTP layer exists.

## Subscription secrets in plain text

- **Where:** columns `signing_secret` and `unsubscribe_token` of `subscriptions`.
- **Severity:** low.
- **Date:** 2026-12-10.
- **Evidence:** whoever reads the database can sign webhooks as Cóndor or cancel subscriptions.
- **Proposal:** encrypt both columns with a key kept outside the database.
