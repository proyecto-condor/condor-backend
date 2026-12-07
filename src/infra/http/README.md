# `infra/http`

- `defineRoute({ auth, schema, deps, handler })`: el handler recibe valores planos y devuelve un DTO; nunca ve `req`/`res`.
- `auth`: `'public' | 'staff' | 'job'`. Toda ruta pública lleva un comentario que dice por qué lo es.
- Sobre de respuesta único: `{ ok, data, error, meta }`.
- Un error desconocido se registra y sale como `internal` 500, sin stack ni SQL.
