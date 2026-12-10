# `tests/fixtures`

Sitios falsos de prueba, certificados de ejemplo y respuestas grabadas. Solo dominios reservados. Prohibido subir malware real.

## `sites/`

Páginas de phishing **simuladas** en HTML estático, para los flujos de `tests/flows` y para el analizador. `manifest.ts` describe cada una: dominio, marca que suplanta, veredicto esperado, gancho y datos que pide.

| Carpeta | Dominio | Veredicto | Qué simula |
|---|---|---|---|
| `bank-login` | `bancolombia-seguridad.test` | phishing | «Cuenta bloqueada»; pide usuario y clave. |
| `carrier-topup` | `claro-recargas-promo.test` | phishing | Recarga con saldo doble; pide tarjeta. |
| `parcel-fee` | `dhl-entregas-co.test` | phishing | Paquete retenido en aduana; pide tarjeta. |
| `lookalike-legit` | `claroscuro-fotografia.test` | legítimo | Nombre parecido a una marca sin suplantarla: trampa de falso positivo. |

`manifest.test.ts` garantiza que cada página:

- vive en un dominio `.test`;
- no tiene `<script>`, URLs absolutas ni formularios que envíen a otro lado (`action="#"`);
- pide exactamente los datos que declara el manifiesto;
- tiene carpeta y entrada en el manifiesto, sin sobrantes.

El caso «dominio oficial nunca es amenaza» no está aquí: un dominio oficial es real por definición. Lo cubre la prueba de regresión de `domain/brands` sobre la semilla.

Para agregar un sitio: crea `sites/<carpeta>/index.html` y su entrada en `manifest.ts`.
