# `domain/threats`

Reglas puras de catálogo de amenazas. Se prueban con objetos planos: sin base de datos, red ni reloj real.

## Planeado

- `lifecycle.ts`: estados `suspected → confirmed → down | false_positive` y transiciones válidas.

Cada regla tiene su `*.unit.test.ts`.
