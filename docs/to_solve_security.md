# Pendientes de seguridad

## `reporting/track` visita URLs denunciadas desde el worker

- **Dónde:** `src/infra/providers/reachability/index.ts`.
- **Severidad:** media.
- **Fecha:** 2026-12-10.
- **Evidencia:** el probe hace `GET` a `threat.indicator` desde la red del worker. Una amenaza confirmada cuya URL apunte a una IP interna (o a un nombre que resuelva a ella) haría que el worker consulte servicios internos (SSRF). Mitiga que solo se revisan amenazas confirmadas por una persona y que no se siguen redirecciones.
- **Propuesta:** resolver el host y rechazar direcciones no públicas al conectar (como el envío de webhooks de `subscriptions`), o correr el probe en el sandbox aislado del analizador.

## `reporting/send` puede enviar dos veces el mismo reporte

- **Dónde:** `nextQueued` en `src/infra/db/stores/report-store.ts`.
- **Severidad:** baja.
- **Fecha:** 2026-12-10.
- **Evidencia:** `FOR UPDATE SKIP LOCKED` corre fuera de una transacción, así que el bloqueo se suelta al terminar la consulta. Dos workers de `send` en paralelo pueden tomar el mismo reporte.
- **Propuesta:** reclamar el lote en una sola sentencia (`UPDATE … SET status = 'sending' … RETURNING`) o envolver lectura y envío en una transacción cuando exista la capa de base de datos (#3).

## `subscriptions/create` sin límite por IP

- **Dónde:** `src/app/subscriptions/create/`.
- **Severidad:** media.
- **Fecha:** 2026-12-10.
- **Evidencia:** solo se limita por destino; un mismo origen puede pedir confirmaciones para muchos destinos distintos.
- **Propuesta:** límite por IP (sin guardarla) y captcha en la ruta, cuando exista la capa HTTP.

## Secretos de suscripción en texto plano

- **Dónde:** columnas `signing_secret` y `unsubscribe_token` de `subscriptions`.
- **Severidad:** baja.
- **Fecha:** 2026-12-10.
- **Evidencia:** quien lea la base puede firmar webhooks como Cóndor o cancelar suscripciones.
- **Propuesta:** cifrar ambas columnas con una llave fuera de la base.
