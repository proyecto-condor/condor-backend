# `app/ingestion` · Candidate ingestion

Finds domains and URLs that *could* be fraud, as early as possible, and registers them as candidates for the analyzer. A candidate is never a threat by itself.

## Cases

| Case | Trigger | Status | What it does |
|---|---|---|---|
| [`submit-candidates`](submit-candidates/) | public | Served by `condor-api` at `POST /ingestion/submit-candidates` | Receives SMS links and rare domains from apps whose person opted in ([ADR 0010](../../../docs/adr/0010-opt-in-candidate-intake-from-apps.md)). |
| `(sources)/ct-log` | job | Planned | Processes the Certificate Transparency stream. |
| `(sources)/nrd` | job | Planned | Processes the daily list of newly registered domains. |
| `(sources)/malware-feed` | job | Planned | Takes URLs from public feeds relevant to CO/EC. |
| `(sources)/community` | public | Planned | Receives a community report (with captcha and a per-IP limit). |
| `(sources)/app-signal` | job | Planned | Turns anonymous app signals into candidates. |

## Depends on

- Rules: [`domain/brands/official`](../../domain/brands/) (official domains are never stored)
- Stores: `candidate-store`, `brand-store`
- Events: writes `candidate.found` to the outbox for each new candidate
- Providers: [`ct-logs`](../../infra/providers/ct-logs/), [`nrd`](../../infra/providers/nrd/), [`urlhaus`](../../infra/providers/urlhaus/) (planned)

Each case follows the shape described in [`app/README.md`](../README.md).
