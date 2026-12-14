# `domain/reporting`

Pure rules for reports. Tested with plain objects: no database, network or real clock.

## Rules

- `destinations.ts`: who to report to (brand, Google Safe Browsing, Cloudflare, registrar, hosting and authority per country) from the threat, the brand and RDAP.
- `policy.ts`: `isReportable` requires `status=confirmed` **and** `confirmedByHuman`; `canSend` applies the daily limit per destination; `MAX_SEND_ATTEMPTS` sets how many times a failed send is retried.
- `defang.ts`: defangs scheme and dots for all human text (`hxxps://…[.]…`), idempotently.
- `report-text.ts`: builds the human body of the report using only defanged text.

Each rule has its `*.unit.test.ts`.
