# `app/brands` · Marcas vigiladas

La lista de marcas que Cóndor protege: dominios oficiales (nunca se bloquean), palabras clave, variantes sospechosas y contacto de seguridad.

## Casos

| Caso | Disparador | Estado | Qué hace |
|---|---|---|---|
| `seed` | job | Implementado | Carga `config/brands/*.yaml`, normaliza los dominios y hace un upsert idempotente. |
| `create` | staff | Planeado | Registra una marca. |
| `update` | staff | Planeado | Edita una marca (todos los campos opcionales). |
| `list` | staff | Planeado | Lista marcas con filtros opcionales. |

## Depende de

- Reglas: [`domain/brands`](../../domain/brands/)
- Stores: `brand-store`
- Proveedores: —

Cada caso se crea con la forma descrita en [`app/README.md`](../README.md).
