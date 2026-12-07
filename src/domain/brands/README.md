# `domain/brands`

Reglas puras de marcas vigiladas. Se prueban con objetos planos: sin base de datos, red ni reloj real.

## Planeado

- `lookalike.ts`: genera variantes de un dominio (typosquatting, homoglifos, sufijos `-pagos`, `-co`).
- `match.ts`: dado un dominio, qué marca podría suplantar y con qué puntaje.

Cada regla tiene su `*.unit.test.ts`.
