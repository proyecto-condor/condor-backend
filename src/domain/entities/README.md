# `domain/entities`

Un tipo plano por tabla, con el mismo nombre que la tabla. Los puertos y stores usan estos tipos, nunca tipos de la base de datos.

Convenciones de todas las tablas: id `prefijo_ULID` (`thr_…`, `brd_…`, `cnd_…`), `created_at`, `updated_at`, `deleted_at` (borrado lógico), fechas en UTC puestas por la app.
