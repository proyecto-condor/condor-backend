# `src/boot`

One file per process. It loads the configuration, wires dependencies and starts. It is the only place with a top-level `await`.

**Status (2026-12-13): not built yet.** No entry point exists, so nothing can be started. Planned files:

| File | `process.title` | What it starts |
|---|---|---|
| `api.ts` | `condor-api` | HTTP API (public, staff and apps). |
| `worker.ts` | `condor-worker` | Dispatches the outbox and runs the contexts' jobs. |
| `scheduler.ts` | `condor-scheduler` | Triggers the periodic jobs (NRD, re-evaluation, tracking, daily export). |
| `ct-stream.ts` | `condor-ct-stream` | Permanent connection to the Certificate Transparency stream. |

Tracked in [#2](https://github.com/proyecto-condor/condor-backend/issues/2).
