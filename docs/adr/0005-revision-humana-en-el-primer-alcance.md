# 0005 · Revisión humana obligatoria en el primer alcance

- **Estado:** Propuesta
- **Fecha:** 2026-12-07

## Contexto

Bloquear o denunciar un negocio legítimo es el peor error que puede cometer Cóndor: daña a un tercero y destruye la confianza. Todavía no sabemos qué tan preciso es el analizador.

## Decisión

Mientras no midamos la tasa de falsos positivos, ninguna amenaza entra a las listas ni se denuncia sin que una persona la confirme en la cola de revisión.

## Alternativas descartadas

- **Automatizar desde el día uno**: más rápido, pero sin datos que respalden el umbral.

## Consecuencias

- Hace falta una rotación de revisores; el tiempo de detección depende de ella.
- Cada decisión humana queda guardada y sirve para medir y calibrar el analizador. Cuando la precisión lo justifique, una ADR nueva definirá el umbral automático.
