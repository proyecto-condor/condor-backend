# `domain/ingestion`

Pure rules for candidate ingestion, shared by more than one case. Tested with plain objects: no database, network or real clock.

The rules of `submit-candidates` (domain, URL and hour checks, merging) live in its folder because only that case uses them.

## Planned

- `candidate.ts`: deduplication and re-evaluation window (a domain does not enter twice in a row).

Each rule has its `*.unit.test.ts`.
