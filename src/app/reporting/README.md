# `app/reporting` · Denuncias

Reporta cada amenaza confirmada a quien puede tumbarla (marca, Google, Cloudflare, registrador, hosting, autoridades) y hace seguimiento hasta que cae.

## Casos planeados

| Caso | Disparador | Qué hace |
|---|---|---|
| `plan` | job | Decide a quién reportar según la amenaza (RDAP, IP, marca). |
| `send` | job | Envía un reporte por su canal. |
| `track` | job | Re-verifica el sitio y marca `down` cuando cae. |

## Depende de

- Reglas: [`domain/reporting`](../../domain/reporting/)
- Stores: `report-store`
- Proveedores: [`smtp`](../../infra/providers/smtp/), [`google-safe-browsing`](../../infra/providers/google-safe-browsing/), [`cloudflare`](../../infra/providers/cloudflare/), [`rdap`](../../infra/providers/rdap/)

Cada caso se crea con la forma descrita en [`app/README.md`](../README.md).
