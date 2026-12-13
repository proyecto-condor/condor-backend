# 0009 · Send email through Resend

- **Status:** Proposed
- **Date:** 2026-12-12

## Context

The backend sends abuse reports, subscription confirmations and brand alerts by email over SMTP (`SMTP_URL`, `SMTP_FROM`). No provider is chosen, so nothing is delivered yet.

## Decision

Use [Resend](https://resend.com) on its free plan, through SMTP. No code or dependency changes: only configuration.

```
SMTP_URL=smtps://resend:<API key>@smtp.resend.com:465
SMTP_FROM=<sender on a domain verified in Resend>
```

The user is always `resend` and the password is the API key: a secret that lives in the server's environment, never in a repo ([sending with SMTP](https://resend.com/docs/send-with-smtp)).

## Discarded alternatives

- **Amazon SES, Brevo, Mailgun, Postmark**: all work over SMTP too; not compared in depth.
- **Resend's HTTP API**: a second way of sending to build and maintain, with no need for it today.
- **Our own mail server**: more to operate, and hard to keep out of spam.

## Consequences

- The free plan allows 100 emails a day and 3,000 a month; the Pro plan is USD 20 a month for 50,000 with no daily cap ([quotas](https://resend.com/docs/knowledge-base/account-quotas-and-limits), [pricing](https://resend.com/pricing), read 2026-12-12).
- Past the daily cap, sends fail. A brand with many subscribers, or a busy day of reports, would reach it.
- The sender's domain must be decided and verified (SPF and DKIM) before anything is sent.
- Changing provider later is a change of configuration.
