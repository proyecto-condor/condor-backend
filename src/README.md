# `src`

| Carpeta | Qué va | Puede importar |
|---|---|---|
| [`app/`](app/) | Contextos del negocio: un folder por caso de uso (ruta HTTP o job). | `domain`, `lib`, sus propios `ports` |
| [`domain/`](domain/) | Reglas puras del negocio, entidades y errores. | Nada del proyecto salvo `lib` |
| [`infra/`](infra/) | Adaptadores: base de datos (stores), proveedores externos, eventos. | `domain` (tipos), `lib`, `config` |
| [`lib/`](lib/) | Utilidades sin reglas de negocio ni dependencias del proyecto. | Nada del proyecto |
| [`config/`](config/) | Variables de entorno validadas y constantes. | `lib` |
| [`boot/`](boot/) | Puntos de entrada de cada proceso. | Todo |

Las dependencias apuntan hacia adentro: `infra → app → domain`. La regla la hace cumplir `dependency-cruiser`, no solo este README.
