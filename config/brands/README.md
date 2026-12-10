# `config/brands`

Semilla de marcas vigiladas: un `<marca>.yaml` por marca con dominios oficiales, palabras clave y contacto público de seguridad. Solo información pública, con la fuente de cada dominio oficial.

Los identificadores de marca (`slug`) y dominios oficiales son los mismos de [`condor-datos/brands`](https://github.com/proyecto-condor/condor-datos/tree/main/brands). Una marca nueva se crea primero allá.

## Generación

Los archivos se generan desde `condor-datos` para no duplicar la fuente de verdad:

```sh
pnpm brands:sync
```

El script lee `../condor-datos/brands/*.yaml`, añade las palabras clave derivadas del nombre y el `slug` (sin palabras genéricas como «banco» o «colombia», que atribuirían dominios ajenos a una marca), valida cada marca y escribe `config/brands/<slug>.yaml` de forma determinista. Después se corren `pnpm lint && pnpm typecheck && pnpm test`.

Cada marca con `official_domains` debe declarar al menos una fuente pública en `official_domains_sources`. Si todavía no hay una fuente, `official_domains` queda vacío: nunca se inventa un dominio.

Las 43 marcas de Colombia tienen dominios oficiales verificados. Las de Ecuador quedan con `official_domains: []` hasta su fase; se completan con la misma regla de fuente pública.
