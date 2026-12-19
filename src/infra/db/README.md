# `infra/db`

PostgreSQL without an ORM.

| Folder | What goes here |
|---|---|
| [`stores/`](stores/) | `createXStore(db)`: one store per table or aggregate. Returns plain objects from `domain/entities`. Today: brands, brand threats, confirmed threats, reports, subscriptions, alert deliveries and candidates. |
| [`migrations/`](migrations/) | SQL migrations (dbmate), one per change. An applied one is never edited. |

SQL only in `*-store.ts` files, always parameterized (`$1`), never interpolated. camelCase aliases.

| File | What it is |
|---|---|
| `pool.ts` | `createDatabase(url)`: a `pg` pool exposed as the stores' `Queryable`, a `ping` for `/health` and a dedicated connection for migrations. |
| `migrate.ts` | The migration runner (`pnpm db:migrate`, `dist/migrate.js`). |
| `pglite.ts` | In-memory Postgres ([PGlite](https://pglite.dev)) for tests: migrations and stores run their real SQL without a server. Never used in production. |
