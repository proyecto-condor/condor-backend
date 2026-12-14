# `domain/threats`

Pure rules for the threat catalog. Tested with plain objects: no database, network or real clock.

## Planned

- `lifecycle.ts`: states `suspected → confirmed → down | false_positive` and valid transitions.

Each rule has its `*.unit.test.ts`.
