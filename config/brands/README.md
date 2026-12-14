# `config/brands`

Seed of watched brands: one `<brand>.yaml` per brand with official domains, keywords and a public security contact. Public information only, with the source of each official domain.

Brand identifiers (`slug`) and official domains are the same as in [`condor-datos/brands`](https://github.com/proyecto-condor/condor-datos/tree/main/brands). A new brand is created there first.

## Generation

The files are generated from `condor-datos` so the source of truth is not duplicated:

```sh
pnpm brands:sync
```

The script reads `../condor-datos/brands/*.yaml`, adds keywords derived from the name and the `slug` (without generic words such as "banco" or "colombia", which would attribute unrelated domains to a brand), validates each brand and writes `config/brands/<slug>.yaml` deterministically. Afterwards run `pnpm lint && pnpm typecheck && pnpm test`.

Every brand with `official_domains` must declare at least one public source in `official_domains_sources`. If there is no source yet, `official_domains` stays empty: a domain is never invented.

As of 2026-12-13 there are 66 brands: 43 from Colombia and 23 from Ecuador. 44 have sourced official domains (all 43 Colombian ones plus Fybeca from Ecuador); the other 22 Ecuador brands have `official_domains: []` until their phase and are completed with the same public-source rule.
