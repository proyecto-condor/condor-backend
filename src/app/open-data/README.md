# `app/open-data` · Datos abiertos

Publica el catálogo en `condor-datos`: exporte diario en CSV y JSON, con fuente y evidencia.

## Casos planeados

| Caso | Disparador | Qué hace |
|---|---|---|
| `export` | job | Construye el exporte del día y lo publica en el repositorio de datos. |

## Depende de

- Reglas: [`domain/open-data`](../../domain/open-data/)
- Stores: —
- Proveedores: [`github-export`](../../infra/providers/github-export/)

Cada caso se crea con la forma descrita en [`app/README.md`](../README.md).

## Formato

El exporte produce exactamente lo que define [`condor-datos/exports`](https://github.com/proyecto-condor/condor-datos/tree/main/exports): `domains.txt` (un dominio por línea), `threats.json` y `threats.csv`, validados contra [`schema/threat.schema.json`](https://github.com/proyecto-condor/condor-datos/blob/main/schema/threat.schema.json). Los casos curados a mano en `condor-datos/threats/` también se importan al catálogo.
