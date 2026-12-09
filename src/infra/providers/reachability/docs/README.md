# `providers/reachability`

Comprueba si un dominio dejó de responder, para el caso `reporting/track`.

- `index.ts`: hace `GET https://<dominio>` con timeout. Cuenta como caído si la petición falla o responde `404`/`410`.
- `fake.ts`: conjunto de dominios caídos configurable para pruebas.

## Reglas

- Nunca se visita un sitio malicioso para documentarlo; este probe corre sobre amenazas ya confirmadas y solo mira disponibilidad.
- Un `502/503` transitorio no se toma como caída: el sitio puede estar vivo.
- Se usa `PROVIDERS_MODE=fake` en pruebas y desarrollo.
