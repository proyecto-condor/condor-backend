# 0006 · Comunicación entre contextos con eventos y outbox

- **Estado:** Aceptada
- **Fecha:** 2026-12-07

## Contexto

El flujo es una cadena (candidato → análisis → amenaza → lista, denuncias, suscripciones, datos). Si un paso falla, no se puede perder el evento ni repetir trabajo caro (visitar sitios, llamar al LLM).

## Decisión

Cada cambio guarda su evento en la tabla `outbox` en la misma transacción. Un worker los despacha con `SELECT … FOR UPDATE SKIP LOCKED` y reintentos con espera creciente. Los consumidores son idempotentes.

## Alternativas descartadas

- **Cola externa (Redis, RabbitMQ)**: otra pieza que operar en un solo servidor, sin ganancia a este volumen.
- **Llamadas directas en cadena**: un fallo a mitad deja datos inconsistentes.

## Consecuencias

- Una sola base de datos que respaldar.
- Si el volumen crece mucho, se puede cambiar el despachador sin tocar los casos de uso.
