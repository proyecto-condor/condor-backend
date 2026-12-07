# Arquitectura de `condor-backend`

El backend detecta, analiza, distribuye y denuncia. Es TypeScript sobre Node.js, con PostgreSQL, organizado por **casos de uso** en arquitectura hexagonal ([ADR 0001](adr/0001-casos-de-uso-hexagonales.md)).

## Vista general

```mermaid
flowchart LR
    subgraph Fuentes
        CT[CT logs] & NRD[Dominios nuevos] & MF[Feeds de malware] & CM[Comunidad] & SG[Señales de apps]
    end
    subgraph Backend["condor-backend"]
        ING[ingestion] -->|candidate.found| AN[analysis]
        AN -->|threat.confirmed| TH[threats]
        TH -->|threat.listed| DI[distribution]
        TH --> SU[subscriptions]
        TH --> OD[open-data]
        AN -->|threat.confirmed| RE[reporting]
    end
    Fuentes --> ING
    DI -->|listas firmadas| APPS[Apps Cóndor]
    APPS -->|señales anónimas| DI
    RE --> EXT[Marcas · Google · Cloudflare · Registradores · Autoridades]
    SU --> EMP[Empresas suscritas]
    OD --> DATOS[condor-datos]
```

## Capas

```
src/
  app/<context>/<case>/   route.ts | job.ts, dto.ts, use-case.ts, ports.ts, deps.ts, tests/
  domain/<context>/       pure rules + entities/ + errors.ts
  infra/                  db/stores, db/migrations, providers/<provider>, events (outbox), http
  lib/                    dependency-free utilities
  config/                 getConfig(): env validated with Zod
  boot/                   one entry per process
```

| Capa | Responsabilidad | Nunca |
|---|---|---|
| `domain` | Responder preguntas del negocio con código puro | Importar IO, base de datos, HTTP o `config` |
| `app` (use case) | Orquestar: traer datos → preguntar a la regla → guardar → notificar | Decidir reglas; ver `req`/`res`; importar `infra` |
| `app` (`deps.ts`) | Elegir las implementaciones concretas de los puertos del caso | Tener lógica |
| `infra` | Hablar con Postgres y proveedores | Tener reglas de negocio; importar `app` |
| `boot` | Arrancar un proceso con su nombre | Tener lógica |

Las reglas de importación las hace cumplir `dependency-cruiser` en CI.

## Procesos

| Proceso | Qué hace |
|---|---|
| `condor-api` | HTTP: endpoints para apps, públicos y de staff. |
| `condor-worker` | Despacha el outbox y ejecuta los jobs. |
| `condor-scheduler` | Dispara trabajos periódicos. |
| `condor-ct-stream` | Conexión permanente a Certificate Transparency. |
| `browser-sandbox` | Navegador aislado para el analizador (contenedor sin red interna). |

## Flujo de una amenaza

1. `ingestion` ve `pagos-acueducto-bogota.com` en un certificado nuevo; `domain/brands/match` dice "posible Acueducto, 0,82". Se guarda el candidato y se emite `candidate.found`.
2. `analysis/inspect` lo visita en el sandbox y guarda la evidencia. `analysis/classify` concluye `phishing`, confianza 0,93, con explicación.
3. En el primer alcance, un humano lo confirma en `(review)/decide`. Se emite `threat.confirmed`.
4. `threats/confirm` lo registra. `distribution/publish-snapshot` firma una lista nueva y las apps la reciben en su próximo delta.
5. `reporting/plan` decide los destinos (marca, Google, Cloudflare, registrador) y `send` los reporta. `track` vigila hasta que el sitio cae.
6. `subscriptions/notify` avisa a los suscritos de la marca y `open-data/export` lo publica al día siguiente.

## Convenciones

- Rutas `POST /<context>/<case>`, sobre `{ ok, data, error, meta }`.
- IDs `prefijo_ULID`; `created_at`, `updated_at`, `deleted_at` en toda tabla; fechas UTC.
- El tiempo entra por `deps.now()`. Nunca `new Date()` en un caso de uso.
- Errores: `DomainError` tipado, traducido a HTTP en `infra/http`.
- Cada proceso fija `process.title`.

Las reglas completas para escribir código están en [`CLAUDE.md`](../CLAUDE.md).
