# `providers/rdap`

Consulta RDAP para decidir a quién denunciar: registrador, contacto de abuso e indicios de Cloudflare.

- `index.ts`: adaptador real sobre RDAP (HTTP + JSON, sin SDK).
- `fake.ts`: doble con resultado configurable para pruebas y desarrollo.
- `docs/`: estas notas.

## Configuración

- `RDAP_BASE_URL`: base del servicio (por defecto `https://rdap.org/domain`).

## Reglas

- Un fallo, un timeout o un `4xx/5xx` devuelven `null`: la denuncia queda **en espera** y se reintenta; nunca se convierte en error definitivo.
- De la respuesta solo se extraen datos públicos: nombre del registrador, correo de abuso y si la infraestructura es Cloudflare. No se guardan datos personales.
- El hosting no siempre viene en RDAP; si no está, no se inventa.
- Las pruebas usan `fake.ts`, nunca el servicio real.
