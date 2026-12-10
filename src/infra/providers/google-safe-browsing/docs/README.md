# `providers/google-safe-browsing`

Reporta la URL cruda a Google Safe Browsing.

- `index.ts`: adaptador real (POST directo, sin SDK).
- `fake.ts`: doble seleccionable con `PROVIDERS_MODE=fake`.
- `docs/`: estas notas.

## Configuración

- `GOOGLE_SAFE_BROWSING_URL`: endpoint de reporte.
- `GOOGLE_SAFE_BROWSING_KEY`: API key.

## Reglas

- A la API se le envía el **indicador crudo** (`threat.indicator`): es un consumidor machine-to-machine.
- El texto humano de la denuncia va aparte y siempre desactivado.
- Un `5xx` o timeout devuelve `ok: false`; el reporte queda `failed` y se reintenta con el worker, nunca se convierte en error definitivo.
- Las pruebas usan `fake.ts`, nunca la API real.
