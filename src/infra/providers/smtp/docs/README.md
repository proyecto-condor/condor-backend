# `providers/smtp`

Sends abuse reports to brands, registrars, hosting providers and authorities, subscription confirmations and brand alerts.

- `index.ts`, `subscription-mailer.ts`, `alert-mailer.ts`: real adapters over SMTP (nodemailer).
- `fake.ts`, `*-fake.ts`: doubles that record what would be sent; selected with `PROVIDERS_MODE=fake`.

## Configuration

- `SMTP_URL`: connection URL (`smtp://user:pass@host:587`).
- `SMTP_FROM`: Cóndor's visible sender.
- `SUBSCRIPTION_WEB_URL`: where the confirm and cancel links point.

Any provider with SMTP access works; changing it needs no code.

## Rules

- **Every human text is defanged**: the subject and body write the indicator and domain so nobody opens them by accident; an email never has a clickable link to a malicious site.
- A report whose destination has no email fails without retrying forever.
- An SMTP error returns a report to the queue with `last_error`; after `MAX_SEND_ATTEMPTS` it stays `failed`.
- Sending a subscription confirmation or an alert never throws.
- Tests use the fakes, never a real server.
