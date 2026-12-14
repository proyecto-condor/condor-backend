# `app/brands` · Watched brands

The list of brands Cóndor protects: official domains (never blocked), keywords, suspicious variants and security contact.

## Cases

| Case | Trigger | Status | What it does |
|---|---|---|---|
| `seed` | job | Implemented | Loads `config/brands/*.yaml`, normalizes the domains and does an idempotent upsert. |
| `create` | staff | Planned | Registers a brand. |
| `update` | staff | Planned | Edits a brand (all fields optional). |
| `list` | staff | Planned | Lists brands with optional filters. |

## Depends on

- Rules: [`domain/brands`](../../domain/brands/)
- Stores: `brand-store`
- Providers: —

Each case is created with the shape described in [`app/README.md`](../README.md).
