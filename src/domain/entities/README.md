# `domain/entities`

One plain type per table, with the same name as the table. Ports and stores use these types, never database types.

Conventions for all tables: id `prefix_ULID` (`thr_…`, `brd_…`, `cnd_…`), `created_at`, `updated_at`, `deleted_at` (soft delete), UTC dates set by the app.
