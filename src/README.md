# `src`

| Folder | What goes in it | May import |
|---|---|---|
| [`app/`](app/) | Business contexts: one folder per use case (HTTP route or job). | `domain`, `lib`, its own `ports` |
| [`domain/`](domain/) | Pure business rules, entities and errors. | Nothing from the project except `lib` |
| [`infra/`](infra/) | Adapters: database (stores), external providers, events. | `domain` (types), `lib`, `config` |
| [`lib/`](lib/) | Utilities with no business rules and no project dependencies. | Nothing from the project |
| [`config/`](config/) | Validated environment variables and constants. | `lib` |
| [`boot/`](boot/) | Entry points of each process. | Everything |

Dependencies point inward: `infra → app → domain`. `dependency-cruiser` enforces the rule, not only this README.
