# `ingestion/submit-candidates`

`POST /ingestion/submit-candidates` · `public` (the apps have no accounts). Receives candidate domains and SMS links from apps whose person opted in ([ADR 0010](../../../../docs/adr/0010-opt-in-candidate-intake-from-apps.md)).

## Contract

Request:

```json
{
  "source": "sms",
  "items": [
    { "domain": "pagos-banco.test", "url": "https://pagos-banco.test/pago", "hour": "2026-12-13T14:00:00Z" }
  ]
}
```

| Field | Rule |
|---|---|
| `source` | `sms` or `browsing`. |
| `items` | 1 to 50. No other fields, here or at the top level. |
| `domain` | Hostname, at most 253 characters, stored as lowercase punycode. No IP, single label, path, port or private suffix (`.local`, `.internal`, `.lan`, `.home.arpa`…). |
| `url` | Optional, only with `sms` (absent or `null` with `browsing`). `http`/`https`, at most 2048 characters, its host is `domain` or a subdomain. Userinfo and fragment are stripped. |
| `hour` | ISO 8601 truncated to the hour, at most 10 min ahead of the server clock and at most 7 days before the current hour. |

Response, also when items were skipped:

```json
{ "ok": true, "data": { "accepted": 1 }, "error": null, "meta": {} }
```

Errors: `invalid` (400) for any rule above or a body over 256 KiB, rejecting the whole request; `tooManyRequests` (429) when the global bound of new candidates per hour is full: retry later.

## What it does

1. Rejects the request if an hour is out of the window.
2. Skips items on an official brand domain, or with a URL on one: counted as accepted, never stored.
3. Refuses with `tooManyRequests` if 1,000 candidates were created in the last hour.
4. Merges repeated items of the request and upserts one `candidates` row per (domain, URL or none): first and last hour, and one more report for the source.
5. A row created for the first time writes `candidate.found` to the outbox in the same statement.

## Privacy

Only the item is stored. No IP, user agent, cookie or request ID is read, stored or logged.

## Files

`dto.ts` (Zod contract), `candidate-domain.ts`, `candidate-url.ts`, `candidate-hour.ts` (item rules), `merge-submissions.ts`, `use-case.ts`, `ports.ts`, `deps.ts`, `route.ts`, `tests/`.
