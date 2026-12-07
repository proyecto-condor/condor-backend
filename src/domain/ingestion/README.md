# `domain/ingestion`

Reglas puras de ingesta de candidatos. Se prueban con objetos planos: sin base de datos, red ni reloj real.

## Planeado

- `candidate.ts`: deduplicación y ventana de re-evaluación (un dominio no entra dos veces seguidas).

Cada regla tiene su `*.unit.test.ts`.
