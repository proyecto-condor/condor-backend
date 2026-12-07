# 0003 · PostgreSQL sin ORM, con stores

- **Estado:** Aceptada
- **Fecha:** 2026-12-07

## Contexto

Necesitamos búsquedas por dominio, estados, colas de trabajo y un outbox transaccional.

## Decisión

PostgreSQL. Acceso con SQL parametrizado en `infra/db/stores/*-store.ts` (`createXStore(db)`), que devuelve objetos planos de `domain/entities`. Migraciones SQL con dbmate. Toda tabla con id `prefijo_ULID`, `created_at`, `updated_at`, `deleted_at`.

## Alternativas descartadas

- **ORM**: esconde el SQL, mezcla persistencia con modelo y tienta a poner lógica en los modelos.
- **MySQL**: sirve, pero Postgres trae `SKIP LOCKED` para colas, índices sobre expresiones y `jsonb` para la evidencia.

## Consecuencias

- Todo el SQL está en un solo tipo de archivo y se revisa fácil.
- Prohibido interpolar valores en SQL (regla de lint).
