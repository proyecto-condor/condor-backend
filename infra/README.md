# `infra` (despliegue)

No confundir con `src/infra` (adaptadores de código). Aquí vive cómo se corre el backend.

| Carpeta | Qué va |
|---|---|
| [`docker/`](docker/) | Un Dockerfile por proceso + uno para el navegador aislado. Imágenes mínimas, usuario no root. |
| [`compose/`](compose/) | `compose.dev.yml` (todo en local con proveedores falsos) y `compose.prod.yml`. |
| [`deploy/`](deploy/) | Despliegue, respaldos y restauración. Sin IPs ni credenciales. |
