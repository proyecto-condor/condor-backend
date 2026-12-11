# `domain/subscriptions` · Reglas de suscripciones

- `verification.ts`: vencimiento (48 h), reenvío (cada 10 min) y máximo de pendientes por destino.
- `pending-key.ts`: por qué se cuenta ese máximo (host del webhook o buzón sin `+etiqueta`).
- `webhook-url.ts`: qué URL se acepta como webhook (solo `https` público, sin IP ni puerto).
- `public-threat.ts`: qué amenazas se publican y con qué campos.
