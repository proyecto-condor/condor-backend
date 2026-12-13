# `app/reporting` · Abuse reports

Reports every confirmed threat to whoever can take it down (brand, Google, Cloudflare, registrar, hosting, authorities) and follows it until it is down.

## Cases

| Case | Trigger | Status | What it does |
|---|---|---|---|
| `plan` | job | Implemented | Reads threats confirmed by a human, queries RDAP and queues destinations. Idempotent per threat and destination. |
| `send` | job | Implemented | Claims queued reports one at a time (`sending`), respects the daily limit per destination and sends through the provider. If the provider fails, the report goes back to the queue until `MAX_SEND_ATTEMPTS` attempts; then it stays `failed`. A report over the daily limit is released at the end of the run; a claim left by a dead worker is taken again after 15 min. |
| `track` | job | Implemented | Re-checks the reported URL (3 attempts, public addresses only), marks it `down` and resolves its reports. |

## Depends on

- Rules: [`domain/reporting`](../../domain/reporting/)
- Stores: `report-store`
- Providers: [`smtp`](../../infra/providers/smtp/), [`google-safe-browsing`](../../infra/providers/google-safe-browsing/), [`cloudflare`](../../infra/providers/cloudflare/), [`rdap`](../../infra/providers/rdap/), [`reachability`](../../infra/providers/reachability/)

Each case follows the shape described in [`app/README.md`](../README.md).
