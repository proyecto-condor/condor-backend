# `providers/cloudflare`

Reports an abusive domain when the site is behind Cloudflare.

- `index.ts`: real adapter (direct POST with token).
- `fake.ts`: double selectable with `PROVIDERS_MODE=fake`.
- `docs/`: these notes.

## Configuration

- `CLOUDFLARE_ABUSE_URL`: abuse report endpoint.
- `CLOUDFLARE_TOKEN`: token with report permission.

## Rules

- Only planned when RDAP identifies Cloudflare as the hosting (see `domain/reporting/destinations.ts`).
- The raw domain and URL are sent; the human text goes separately and defanged.
- A failure leaves the report as `failed` for retry; the daily limit prevents loops.
- Tests use `fake.ts`.
