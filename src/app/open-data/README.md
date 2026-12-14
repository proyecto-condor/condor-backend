# `app/open-data` · Open data

Publishes the catalog to `condor-datos`: daily export in CSV and JSON, with source and evidence.

## Planned cases

| Case | Trigger | What it does |
|---|---|---|
| `export` | job | Builds the day's export and publishes it to the data repository. |

## Depends on

- Rules: [`domain/open-data`](../../domain/open-data/)
- Stores: —
- Providers: [`github-export`](../../infra/providers/github-export/)

Each case is created with the shape described in [`app/README.md`](../README.md).

## Format

The export produces exactly what is defined by [`condor-datos/exports`](https://github.com/proyecto-condor/condor-datos/tree/main/exports): `domains.txt` (one domain per line), `threats.json` and `threats.csv`, validated against [`schema/threat.schema.json`](https://github.com/proyecto-condor/condor-datos/blob/main/schema/threat.schema.json). Cases curated by hand in `condor-datos/threats/` are also imported into the catalog.
