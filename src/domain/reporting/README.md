# `domain/reporting`

Reglas puras de denuncias. Se prueban con objetos planos: sin base de datos, red ni reloj real.

## Reglas

- `destinations.ts`: a quién reportar (marca, Google Safe Browsing, Cloudflare, registrador, hosting y autoridad por país) a partir de la amenaza, la marca y RDAP.
- `policy.ts`: `isReportable` exige `status=confirmed` **y** `confirmedByHuman`; `canSend` aplica el límite diario por destino; `MAX_SEND_ATTEMPTS` fija cuántas veces se reintenta un envío fallido.
- `defang.ts`: desactiva esquema y puntos para todo texto humano (`hxxps://…[.]…`), de forma idempotente.
- `report-text.ts`: arma el cuerpo humano de la denuncia usando solo texto desactivado.

Cada regla tiene su `*.unit.test.ts`.
