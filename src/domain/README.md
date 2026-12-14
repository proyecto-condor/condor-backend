# `src/domain`

Business questions, answered with pure code: does this domain impersonate a brand? Is this verdict enough to block? Is this state transition valid?

A file goes here only if it **answers a business question**, is used by **more than one case** and is tested with **plain objects**. If there is no rule to extract, there is no file in `domain/`.

| Folder | What goes in it |
|---|---|
| [`entities/`](entities/) | Plain types for each table (`Threat`, `Brand`, `Candidate`…). A new column goes here first. |
| [`errors.ts`] | `DomainError` hierarchy (`invalid`, `notFound`, `forbidden`, `conflict`, `tooManyRequests`, `internal`). Translated to HTTP in a single place. |
| [`brands/`](brands/) | Rules for watched brands. |
| [`ingestion/`](ingestion/) | Rules for candidate ingestion. |
| [`analysis/`](analysis/) | Rules for the AI analyzer. |
| [`threats/`](threats/) | Rules for the threat catalog. |
| [`distribution/`](distribution/) | Rules for the lists for the apps. |
| [`reporting/`](reporting/) | Rules for reports. |
| [`subscriptions/`](subscriptions/) | Rules for subscriptions. |
| [`open-data/`](open-data/) | Rules for open data. |

Importing from `app/`, `infra/`, `config/`, HTTP or the database is forbidden. Time comes in as a parameter (`now`), never `new Date()`.
