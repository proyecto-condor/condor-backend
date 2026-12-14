# `providers/rdap`

RDAP lookup to decide who to report to: registrar, abuse contact and Cloudflare hints.

- `index.ts`: real adapter over RDAP (HTTP + JSON, no SDK).
- `fake.ts`: double with a configurable result for tests and development.
- `docs/`: these notes.

## Configuration

- `RDAP_BASE_URL`: service base (default `https://rdap.org/domain`).

## Rules

- A failure, a timeout or a `4xx/5xx` returns `null`: the report stays **on hold** and is retried; it is never turned into a final error.
- Only public data is extracted from the response: registrar name, abuse email and whether the infrastructure is Cloudflare. No personal data is stored.
- Hosting does not always come in RDAP; if it is not there, it is not invented.
- Tests use `fake.ts`, never the real service.
