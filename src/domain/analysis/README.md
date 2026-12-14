# `domain/analysis`

Pure rules for the AI analyzer. Tested with plain objects: no database, network or real clock.

## Planned

- `verdict.ts`: thresholds (high → confirm, medium → review, low → discard) and the "no report without human review" rule in the first scope.
- `signals.ts`: objective signals (domain age, credential/OTP/card forms, brand similarity, `.apk`/`.exe` downloads).

Each rule has its `*.unit.test.ts`.
