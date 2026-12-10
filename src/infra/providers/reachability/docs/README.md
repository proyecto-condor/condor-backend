# `providers/reachability`

Comprueba si el sitio denunciado (la URL exacta, no solo la raíz del dominio) dejó de responder, para el caso `reporting/track`.

- `index.ts`: hace `GET <url denunciada>` con timeout y sin seguir redirecciones (una redirección cuenta como vivo). Solo cuenta como caído si los 3 intentos fallan o responden `404`/`410`; un timeout aislado no basta.
- `fake.ts`: conjunto de dominios caídos configurable para pruebas.

## Reglas

- Nunca se visita un sitio malicioso para documentarlo; este probe corre sobre amenazas ya confirmadas y solo mira disponibilidad.
- Un `502/503` transitorio no se toma como caída: el sitio puede estar vivo.
- Se usa `PROVIDERS_MODE=fake` en pruebas y desarrollo.
