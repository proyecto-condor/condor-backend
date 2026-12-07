# `domain/analysis`

Reglas puras de analizador ia. Se prueban con objetos planos: sin base de datos, red ni reloj real.

## Planeado

- `verdict.ts`: umbrales (alta → confirma, media → revisión, baja → descarta) y regla de "ninguna denuncia sin revisión humana" en el primer alcance.
- `signals.ts`: señales objetivas (edad del dominio, formularios de credenciales/OTP/tarjeta, parecido con la marca, descargas `.apk`/`.exe`).

Cada regla tiene su `*.unit.test.ts`.
