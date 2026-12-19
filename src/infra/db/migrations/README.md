# `infra/db/migrations`

`YYYYMMDDHHMMSS_description.sql` with `-- migrate:up` / `-- migrate:down` sections (dbmate). They must apply from start to finish on an empty database; `migrate.unit.test.ts` applies them all on PGlite.

`pnpm db:migrate` runs our own runner (`../migrate.ts`), not the dbmate binary: it applies each pending `migrate:up` in its own transaction and records the version in dbmate's `schema_migrations (version varchar(128) PRIMARY KEY)`, so the dbmate CLI sees the same state and can run `down` by hand. It does not support `transaction:false`; it fails on such a file.
