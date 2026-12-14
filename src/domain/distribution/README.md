# `domain/distribution`

Pure rules for the lists for the apps. Tested with plain objects: no database, network or real clock.

## Planned

- `snapshot.ts`: list format (domain hashes), version and delta computation.
- `signal.ts`: what is accepted in a signal and what is discarded (privacy by design).

Each rule has its `*.unit.test.ts`.
