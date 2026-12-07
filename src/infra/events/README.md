# `infra/events`

- El evento se guarda en la tabla `outbox` en la misma transacción que el cambio que lo origina.
- El worker lo despacha a los suscriptores y lo marca como entregado.
- Si un suscriptor falla, se reintenta con espera creciente. Así no se pierden eventos si el proceso cae.
