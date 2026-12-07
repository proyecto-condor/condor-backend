# `src/infra`

El único lugar que habla con el mundo real.

| Carpeta | Qué va |
|---|---|
| [`db/`](db/) | Conexión, migraciones y *stores* (todo el SQL del proyecto). |
| [`providers/`](providers/) | Un adaptador por servicio externo, con su doble falso para pruebas. |
| [`events/`](events/) | Outbox y despachador de eventos entre contextos. |
| [`http/`](http/) | `defineRoute`, sobre de respuesta y traducción de `DomainError` a HTTP. |

Un adaptador implementa un puerto y nada más. Si aparece un `if` de negocio aquí, va en `domain/`.
