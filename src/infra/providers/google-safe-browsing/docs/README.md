# `providers/google-safe-browsing`

Reports the raw URL to Google Safe Browsing.

- `index.ts`: real adapter (direct POST, no SDK).
- `fake.ts`: double selectable with `PROVIDERS_MODE=fake`.
- `docs/`: these notes.

## Configuration

- `GOOGLE_SAFE_BROWSING_URL`: report endpoint.
- `GOOGLE_SAFE_BROWSING_KEY`: API key.

## Rules

- The API receives the **raw indicator** (`threat.indicator`): it is a machine-to-machine consumer.
- The human text of the report goes separately and is always defanged.
- A `5xx` or timeout returns `ok: false`; the report stays `failed` and is retried by the worker, never turned into a final error.
- Tests use `fake.ts`, never the real API.
