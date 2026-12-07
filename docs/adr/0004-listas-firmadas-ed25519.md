# 0004 · Listas firmadas con Ed25519 y hashes de 8 bytes

- **Estado:** Propuesta
- **Fecha:** 2026-12-07

## Contexto

Si alguien logra inyectar una lista falsa, puede bloquear sitios legítimos o dejar pasar fraudes en miles de teléfonos. Además, la lista debe ser pequeña para celulares de gama baja con datos prepago.

## Decisión

- Cada versión de la lista se firma con Ed25519. La llave pública va embebida en las apps; la privada vive fuera del servidor de la API.
- Cada dominio se guarda como los primeros 8 bytes del SHA-256 del dominio normalizado.
- Las apps reciben deltas; si no se pueden aplicar, un snapshot completo.

## Alternativas descartadas

- **Solo HTTPS**: no protege si el servidor se ve comprometido.
- **Dominios en texto plano**: más pesado y sin ventaja; la lista ya es pública en `condor-datos`.
- **Filtros de Bloom**: más pequeños, pero con falsos positivos que bloquearían sitios legítimos.

## Consecuencias

- Hay que tener un proceso de rotación de llaves (runbook).
- La probabilidad de colisión con 8 bytes es despreciable para cientos de miles de dominios.
