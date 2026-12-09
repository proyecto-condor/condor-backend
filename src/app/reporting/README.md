# `app/reporting` · Denuncias

Reporta cada amenaza confirmada a quien puede tumbarla (marca, Google, Cloudflare, registrador, hosting, autoridades) y hace seguimiento hasta que cae.

## Casos

| Caso | Disparador | Estado | Qué hace |
|---|---|---|---|
| `plan` | job | Implementado | Lee amenazas confirmadas por humano, consulta RDAP y encola destinos. Idempotente por amenaza y destino. |
| `send` | job | Implementado | Toma reportes en cola, respeta el límite diario por destino y envía por el proveedor. |
| `track` | job | Implementado | Re-verifica sitios, marca `down` y resuelve sus reportes. |

## Depende de

- Reglas: [`domain/reporting`](../../domain/reporting/)
- Stores: `report-store`
- Proveedores: [`smtp`](../../infra/providers/smtp/), [`google-safe-browsing`](../../infra/providers/google-safe-browsing/), [`cloudflare`](../../infra/providers/cloudflare/), [`rdap`](../../infra/providers/rdap/)

Cada caso se crea con la forma descrita en [`app/README.md`](../README.md).
