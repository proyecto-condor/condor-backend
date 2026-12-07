# `app/threats` · Catálogo de amenazas

La fuente de verdad: cada amenaza, su estado, evidencia e historia. Atiende las apelaciones de falsos positivos.

## Casos planeados

| Caso | Disparador | Qué hace |
|---|---|---|
| `confirm` | job | Registra una amenaza confirmada por el analizador. |
| `mark-down` | job | Marca que el sitio dejó de responder. |
| `get` | público | Consulta pública de una amenaza. |
| `list` | público | Búsqueda pública con filtros opcionales. |
| `(appeals)/create` | público | Un dueño legítimo pide desbloquear su sitio. |
| `(appeals)/resolve` | staff | Resuelve la apelación; un falso positivo sale de las listas de inmediato. |

## Depende de

- Reglas: [`domain/threats`](../../domain/threats/)
- Stores: `threat-store`, `appeal-store`
- Proveedores: —

Cada caso se crea con la forma descrita en [`app/README.md`](../README.md).

## Datos abiertos

Los campos y estados del catálogo son los del esquema público de [`condor-datos`](https://github.com/proyecto-condor/condor-datos/blob/main/schema/threat.schema.json) (`reported`, `confirmed`, `down`, `false_positive`). Las apelaciones siguen el [ADR 0005 de condor-datos](https://github.com/proyecto-condor/condor-datos/tree/main/docs/adr).
