# `providers/smtp`

Envía correos de denuncia a marcas, registradores, hosting y autoridades.

- `index.ts`: adaptador real sobre SMTP (nodemailer).
- `fake.ts`: doble que registra los envíos; seleccionable con `PROVIDERS_MODE=fake`.
- `docs/`: estas notas.

## Configuración

- `SMTP_URL`: URL de conexión (`smtp://user:pass@host:587`).
- `SMTP_FROM`: remitente visible de Cóndor.

## Reglas

- **Todo texto humano va desactivado**: `renderReportText` usa `defang` para el indicador y el dominio. El correo nunca contiene una URL clicable al sitio malicioso.
- Si el destino no trae correo, el envío falla sin reintento infinito.
- Un error del servidor SMTP deja el reporte en `failed` con `last_error`; el límite diario evita reintentos masivos.
- Las pruebas usan `fake.ts`, nunca un servidor real.
