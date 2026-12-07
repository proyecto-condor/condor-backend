# `domain/reporting`

Reglas puras de denuncias. Se prueban con objetos planos: sin base de datos, red ni reloj real.

## Planeado

- `destinations.ts`: reglas de a quién reportar.
- `policy.ts`: límites por destino y revisión humana obligatoria en el primer alcance.

Cada regla tiene su `*.unit.test.ts`.
