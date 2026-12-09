# `infra/providers`

Un folder por proveedor. Cada uno trae:

- el adaptador que implementa el puerto,
- un **doble falso** seleccionable por configuración (las pruebas nunca llaman al servicio real),
- `docs/` con lo que sabemos del proveedor (límites, formatos, errores).

Un resultado externo incierto se re-verifica y queda en espera, nunca como error definitivo. REST directo antes que un SDK pesado.

| Proveedor | Para qué |
|---|---|
| [`ct-logs`](ct-logs/) | Stream de Certificate Transparency (certificados TLS recién emitidos). |
| [`nrd`](nrd/) | Descarga de listas diarias de dominios recién registrados. |
| [`urlhaus`](urlhaus/) | Feed público de URLs que distribuyen malware. |
| [`browser-sandbox`](browser-sandbox/) | Navegador headless (Playwright) en un contenedor aislado, sin acceso a la red interna ni credenciales. |
| [`llm`](llm/) | Modelo de lenguaje para clasificar sitios. Proveedor intercambiable. |
| [`evidence-storage`](evidence-storage/) | Guarda capturas y HTML de evidencia (disco u objeto). |
| [`rdap`](rdap/) | Consulta RDAP/WHOIS: registrador, fecha de creación, contacto de abuso. **Implementado** (real + fake + docs). |
| [`signer`](signer/) | Firma Ed25519 de las listas. La llave privada vive fuera del repositorio y del servidor de la API. |
| [`smtp`](smtp/) | Envío de correos (denuncias, alertas, verificaciones). **Implementado** (real + fake + docs). |
| [`webhooks`](webhooks/) | Envío de webhooks firmados a suscriptores. |
| [`google-safe-browsing`](google-safe-browsing/) | Reporte de URLs a Google Safe Browsing. **Implementado** (real + fake + docs). |
| [`cloudflare`](cloudflare/) | Reporte de abuso a Cloudflare. **Implementado** (real + fake + docs). |
| [`reachability`](reachability/) | Comprueba si un sitio dejó de responder para el caso `reporting/track`. |
| [`github-export`](github-export/) | Publica los exportes en el repositorio `condor-datos`. |
