# `app/distribution` · Lists for the apps

Delivers the signed threat list to the apps, in small deltas, and receives anonymous block reports.

## Planned cases

| Case | Trigger | What it does |
|---|---|---|
| `publish-snapshot` | job | Generates and signs a new version when the catalog changes. |
| `delta` | public | Returns what is needed to go from version N to the latest. |
| `signal` | public | Receives an anonymous report: domain hash + country + rounded hour. No device ID and no stored IP. |

## Depends on

- Rules: [`domain/distribution`](../../domain/distribution/)
- Stores: `snapshot-store`, `signal-store`
- Providers: [`signer`](../../infra/providers/signer/)

Each case is created with the shape described in [`app/README.md`](../README.md).
