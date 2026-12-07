# `infra/db`

PostgreSQL sin ORM.

| Carpeta | Qué va |
|---|---|
| [`stores/`](stores/) | `createXStore(db)`: un store por tabla o agregado. Devuelve objetos planos de `domain/entities`. |
| [`migrations/`](migrations/) | Migraciones SQL (dbmate), una por cambio. Nunca se edita una ya aplicada. |

SQL solo en archivos `*-store.ts`, siempre con parámetros (`$1`), nunca interpolado. Alias en camelCase.
