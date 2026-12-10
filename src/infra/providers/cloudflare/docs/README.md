# `providers/cloudflare`

Reporta un dominio abusivo cuando el sitio está detrás de Cloudflare.

- `index.ts`: adaptador real (POST directo con token).
- `fake.ts`: doble seleccionable con `PROVIDERS_MODE=fake`.
- `docs/`: estas notas.

## Configuración

- `CLOUDFLARE_ABUSE_URL`: endpoint de reporte de abuso.
- `CLOUDFLARE_TOKEN`: token con permiso de reporte.

## Reglas

- Solo se planifica cuando RDAP identifica a Cloudflare como hosting (ver `domain/reporting/destinations.ts`).
- Se envía el dominio y la URL crudos; el texto humano va aparte y desactivado.
- Un fallo deja el reporte en `failed` para reintento; el límite diario evita bucles.
- Las pruebas usan `fake.ts`.
