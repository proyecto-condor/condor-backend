# `app/brands` · Marcas vigiladas

La lista de marcas que Cóndor protege: dominios oficiales (nunca se bloquean), palabras clave, variantes sospechosas y contacto de seguridad.

## Casos planeados

| Caso | Disparador | Qué hace |
|---|---|---|
| `create` | staff | Registra una marca. |
| `update` | staff | Edita una marca (todos los campos opcionales). |
| `list` | staff | Lista marcas con filtros opcionales. |
| `seed` | job | Carga `config/brands/*.yaml`. |

## Depende de

- Reglas: [`domain/brands`](../../domain/brands/)
- Stores: `brand-store`
- Proveedores: —

Cada caso se crea con la forma descrita en [`app/README.md`](../README.md).
