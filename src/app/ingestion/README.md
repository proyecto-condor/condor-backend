# `app/ingestion` · Candidate ingestion

Finds domains and URLs that *could* be fraud, as early as possible, and registers them as candidates for the analyzer.

## Planned cases

| Case | Trigger | What it does |
|---|---|---|
| `(sources)/ct-log` | job | Processes the Certificate Transparency stream. |
| `(sources)/nrd` | job | Processes the daily list of newly registered domains. |
| `(sources)/malware-feed` | job | Takes URLs from public feeds relevant to CO/EC. |
| `(sources)/community` | public | Receives a community report (with captcha and a per-IP limit). |
| `(sources)/app-signal` | job | Turns anonymous app signals into candidates. |

## Depends on

- Rules: [`domain/ingestion`](../../domain/ingestion/)
- Stores: `candidate-store`
- Providers: [`ct-logs`](../../infra/providers/ct-logs/), [`nrd`](../../infra/providers/nrd/), [`urlhaus`](../../infra/providers/urlhaus/)

Each case is created with the shape described in [`app/README.md`](../README.md).
