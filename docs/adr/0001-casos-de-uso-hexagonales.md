# 0001 · Organizar el backend por casos de uso, en arquitectura hexagonal

- **Estado:** Aceptada
- **Fecha:** 2026-12-07

## Contexto

El backend tiene ocho contextos (marcas, ingesta, análisis, amenazas, distribución, denuncias, suscripciones, datos abiertos) y lo van a construir personas con tiempo variable. Necesitamos que un cambio toque pocos archivos, que se pueda probar sin infraestructura y que la regla de dependencias no dependa de la memoria de nadie. En la reunión del 7 dic 2026 se acordó arquitectura hexagonal.

## Decisión

- `src/app/<context>/<case>/` con `route.ts | job.ts`, `dto.ts`, `use-case.ts`, `ports.ts`, `deps.ts` y `tests/`. Lo que cambia junto vive junto.
- `src/domain/` solo para reglas puras que responden una pregunta del negocio y usa más de un caso.
- `src/infra/` para stores (SQL) y proveedores, cada uno con su doble falso.
- Los contextos se comunican por eventos con *outbox*.
- `dependency-cruiser` hace cumplir las reglas en CI.

## Alternativas descartadas

- **Capas horizontales globales** (`controllers/`, `services/`, `repositories/`): un caso de uso queda repartido en cuatro carpetas.
- **Hexágono por módulo con `domain/application/infrastructure` dentro de cada uno**: más carpetas vacías y capas inventadas donde no hay regla.
- **Microservicios**: un solo servidor y un equipo pequeño no lo justifican.

## Consecuencias

- Un caso nuevo es un folder nuevo; se prueba con dobles literales.
- Hay que resistir mover código a `_shared/` solo porque se parece.
