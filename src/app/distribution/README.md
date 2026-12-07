# `app/distribution` · Listas para las apps

Entrega a las apps la lista de amenazas firmada, en deltas pequeños, y recibe los reportes anónimos de bloqueo.

## Casos planeados

| Caso | Disparador | Qué hace |
|---|---|---|
| `publish-snapshot` | job | Genera y firma una versión nueva cuando cambia el catálogo. |
| `delta` | público | Devuelve lo necesario para pasar de la versión N a la última. |
| `signal` | público | Recibe un reporte anónimo: hash del dominio + país + hora redondeada. Sin ID de dispositivo ni IP guardada. |

## Depende de

- Reglas: [`domain/distribution`](../../domain/distribution/)
- Stores: `snapshot-store`, `signal-store`
- Proveedores: [`signer`](../../infra/providers/signer/)

Cada caso se crea con la forma descrita en [`app/README.md`](../README.md).
