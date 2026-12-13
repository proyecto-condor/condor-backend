# `providers/webhooks`

Sends signed webhooks to subscribers.

- `index.ts`: real sender (public addresses only).
- `verification.ts`, `alert.ts`: the body and headers of each kind of message.
- `fake.ts`: double for tests and local development.
- `docs/`: what a receiver needs to know.
