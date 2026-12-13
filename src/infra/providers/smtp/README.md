# `providers/smtp`

Sends email: abuse reports, subscription verifications and brand alerts.

- `index.ts`, `subscription-mailer.ts`, `alert-mailer.ts`: real adapters, one per kind of message.
- `fake.ts`, `*-fake.ts`: doubles for tests and local development.
- `docs/`: provider notes.
