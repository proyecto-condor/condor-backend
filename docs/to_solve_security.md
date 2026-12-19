# Open security items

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

## `reporting/track` calls a live site with a bad certificate down

- **Where:** `src/infra/providers/reachability/index.ts`.
- **Severity:** low.
- **Date:** 2026-12-13.
- **Evidence:** the `https` probe verifies the certificate, so a phishing site with an expired or self-signed certificate fails all 3 attempts and counts as down. A full `https://` indicator has no `http` fallback, so `track` marks the threat `down` while the site still answers.
- **Proposal:** skip certificate verification in this probe only (it reads the status and sends nothing secret), with a test against a local `https` server.

## Report providers have no request timeout

- **Where:** `src/infra/providers/google-safe-browsing/index.ts`, `src/infra/providers/cloudflare/index.ts`, `createTransport` in `src/infra/providers/smtp/`.
- **Severity:** low.
- **Date:** 2026-12-13.
- **Evidence:** `fetch` has no `signal` and nodemailer keeps its defaults (up to 2 min to connect and 10 min of socket silence). A claimed report whose send hangs past the 15 min claim expiry can be claimed and sent again by another worker.
- **Proposal:** explicit timeouts well under the claim expiry (for example `AbortSignal.timeout(10_000)` and nodemailer `connectionTimeout`/`greetingTimeout`/`socketTimeout`).

## `ingestion/submit-candidates` has no per-client rate limit

- **Where:** `src/app/ingestion/submit-candidates/`.
- **Severity:** medium.
- **Date:** 2026-12-13.
- **Evidence:** the route is public and the API must not read or keep IPs ([ADR 0010](adr/0010-opt-in-candidate-intake-from-apps.md)). It is bounded only per request (50 items, 256 KiB) and globally (1,000 new candidates per hour). One client can fill the global bound, delaying real candidates for an hour, or keep updating existing rows.
- **Proposal:** a per-client limit at the edge or reverse proxy (for example a token bucket keyed by IP held only in the proxy's memory, never logged), before the HTTP layer is exposed. Later, anonymous proof of an installed app (App Attest / Play Integrity) without a stable device ID.
- **Update 2026-12-18:** [`infra/deploy/nginx-condor-api.conf`](../infra/deploy/nginx-condor-api.conf) adds an nginx `limit_req` (30 requests per minute per client, burst 20) keyed in nginx memory, with the access log off and client IPs not forwarded. It works only once installed on the server, and many clients behind one carrier NAT share a bucket. App attestation is still open.

## `staff` and `job` routes have no authentication

- **Where:** `src/infra/http/server.ts`.
- **Severity:** high once such a route exists; none exists today.
- **Date:** 2026-12-18.
- **Evidence:** the server has no auth. To stay safe it refuses to start when `src/boot/routes.ts` holds a route whose `auth` is not `public`.
- **Proposal:** build staff auth (and a job token) before the first staff route, and drop the refusal in the same change.

## nginx error log can still hold client IPs

- **Where:** `infra/deploy/nginx-condor-api.conf`.
- **Severity:** low.
- **Date:** 2026-12-18.
- **Evidence:** the location turns the access log off and raises the error log to `crit`, but the server block's own logs and any `crit` error still record the client address.
- **Proposal:** a `log_format` without `$remote_addr` for the judare.com server block, or logs to `/dev/null` for the `/condor/` paths.
