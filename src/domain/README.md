# `src/domain`

Las preguntas del negocio, respondidas con código puro: ¿este dominio suplanta a una marca? ¿este veredicto basta para bloquear? ¿esta transición de estado es válida?

Un archivo entra aquí solo si **responde una pregunta del negocio**, lo usa **más de un caso** y se prueba con **objetos planos**. Si no hay regla que extraer, no hay archivo en `domain/`.

| Carpeta | Qué va |
|---|---|
| [`entities/`](entities/) | Tipos planos de cada tabla (`Threat`, `Brand`, `Candidate`…). Una columna nueva entra aquí primero. |
| [`errors.ts`] | Jerarquía `DomainError` (`invalid`, `notFound`, `forbidden`, `conflict`, `tooManyRequests`, `internal`). Se traduce a HTTP en un solo lugar. |
| [`brands/`](brands/) | Reglas de marcas vigiladas. |
| [`ingestion/`](ingestion/) | Reglas de ingesta de candidatos. |
| [`analysis/`](analysis/) | Reglas de analizador ia. |
| [`threats/`](threats/) | Reglas de catálogo de amenazas. |
| [`distribution/`](distribution/) | Reglas de listas para las apps. |
| [`reporting/`](reporting/) | Reglas de denuncias. |
| [`subscriptions/`](subscriptions/) | Reglas de suscripciones. |
| [`open-data/`](open-data/) | Reglas de datos abiertos. |

Prohibido importar de `app/`, `infra/`, `config/`, HTTP o la base de datos. El tiempo llega por parámetro (`now`), nunca `new Date()`.
