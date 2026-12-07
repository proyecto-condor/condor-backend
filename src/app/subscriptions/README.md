# `app/subscriptions` · Suscripción pública de marcas

Cualquier empresa o proveedor se suscribe a las alertas de una marca y las recibe por correo, webhook o feed.

## Casos planeados

| Caso | Disparador | Qué hace |
|---|---|---|
| `create` | público | Pide una suscripción (correo o webhook). |
| `verify` | público | Confirma el correo o el webhook. |
| `delete` | público | Cancela la suscripción. |
| `notify` | job | Avisa a los suscriptores cuando se confirma una amenaza de su marca. |
| `feed` | público | Feed público por marca (JSON/RSS). |

## Depende de

- Reglas: [`domain/subscriptions`](../../domain/subscriptions/)
- Stores: `subscription-store`
- Proveedores: [`smtp`](../../infra/providers/smtp/), [`webhooks`](../../infra/providers/webhooks/)

Cada caso se crea con la forma descrita en [`app/README.md`](../README.md).
