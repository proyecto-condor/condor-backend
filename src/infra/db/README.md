# `infra/db`

PostgreSQL without an ORM.

| Folder | What goes here |
|---|---|
| [`stores/`](stores/) | `createXStore(db)`: one store per table or aggregate. Returns plain objects from `domain/entities`. Today: brands, brand threats, confirmed threats, reports, subscriptions, alert deliveries and candidates. |
| [`migrations/`](migrations/) | SQL migrations (dbmate), one per change. An applied one is never edited. |

SQL only in `*-store.ts` files, always parameterized (`$1`), never interpolated. camelCase aliases.

Status (2026-12-13): stores and migrations exist, but there is no connection or migration runner yet ([#2](https://github.com/proyecto-condor/condor-backend/issues/2)).
