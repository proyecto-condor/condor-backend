# `app/subscriptions` · Suscripción pública de marcas

Cualquier empresa o proveedor se suscribe a las alertas de una marca y las recibe por correo, webhook o feed.

## Casos planeados

| Caso | Disparador | Qué hace |
|---|---|---|
| `create` | público | Pide una suscripción (correo o webhook). Implementado, sin ruta HTTP. |
| `verify` | público | Confirma el correo o el webhook. Implementado, sin ruta HTTP. |
| `delete` | público | Cancela la suscripción. Implementado, sin ruta HTTP. |
| `notify` | job | Avisa a los suscriptores cuando se confirma una amenaza de su marca. |
| `feed` | público | Feed JSON por marca: dominios confirmados, sin la URL completa. Implementado, sin ruta HTTP. |

## Depende de

- Reglas: [`domain/subscriptions`](../../domain/subscriptions/)
- Stores: `subscription-store`, `brand-store`
- Proveedores: [`smtp`](../../infra/providers/smtp/), [`webhooks`](../../infra/providers/webhooks/)

Cada caso se crea con la forma descrita en [`app/README.md`](../README.md).

## Cómo se protege

- La respuesta de `create` es siempre igual, para no revelar quién está suscrito.
- El token de confirmación se guarda como huella, vence en 48 h y se reenvía como mucho cada 10 min.
- Máximo 5 confirmaciones pendientes por receptor en 24 h: el host del webhook o el buzón sin `+etiqueta`.
- Un webhook solo puede apuntar a un host público.
- El secreto de firma y el token de cancelación de un webhook solo se entregan en la respuesta de `verify`, nunca en el `POST` de verificación, que cualquiera podría imitar.
