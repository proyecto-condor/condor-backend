# `domain/ingestion`

Pure rules for candidate ingestion. Tested with plain objects: no database, network or real clock.

## Planned

- `candidate.ts`: deduplication and re-evaluation window (a domain does not enter twice in a row).

Each rule has its `*.unit.test.ts`.
