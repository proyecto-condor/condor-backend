# `domain/distribution`

Reglas puras de listas para las apps. Se prueban con objetos planos: sin base de datos, red ni reloj real.

## Planeado

- `snapshot.ts`: formato de la lista (hashes de dominios), versión y cálculo de deltas.
- `signal.ts`: qué se acepta en una señal y qué se descarta (privacidad por diseño).

Cada regla tiene su `*.unit.test.ts`.
