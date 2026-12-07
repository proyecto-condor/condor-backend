# `app/open-data` · Datos abiertos

Publica el catálogo en `condor-datos`: exporte diario en CSV y JSON, con fuente y evidencia.

## Casos planeados

| Caso | Disparador | Qué hace |
|---|---|---|
| `export` | job | Construye el exporte del día y lo publica en el repositorio de datos. |

## Depende de

- Reglas: [`domain/open-data`](../../domain/open-data/)
- Stores: —
- Proveedores: [`github-export`](../../infra/providers/github-export/)

Cada caso se crea con la forma descrita en [`app/README.md`](../README.md).
