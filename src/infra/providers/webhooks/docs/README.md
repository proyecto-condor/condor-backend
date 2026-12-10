# Webhooks de suscripción

`POST` con cuerpo JSON a la URL del suscriptor.

## Cabeceras

- `x-condor-timestamp`: segundos unix del envío.
- `x-condor-signature`: `sha256=<hex>` de `HMAC-SHA256(secreto, "<timestamp>.<cuerpo>")`.

El receptor recalcula la firma sobre el cuerpo tal como llegó y descarta mensajes antiguos.

## Verificación

Al suscribirse llega `{ type: "subscription.verify", brand, verifyToken, unsubscribeToken, signingSecret }`. La suscripción se activa al enviar `verifyToken` a `POST /subscriptions/verify`.

## Límites

- Solo `https`, a direcciones IP públicas, comprobadas al conectar.
- No se siguen redirecciones. Tiempo máximo: 10 s.
- Cualquier respuesta fuera de 2xx es un fallo; el envío nunca lanza excepción.
