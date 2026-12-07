# `app/ingestion` · Ingesta de candidatos

Encuentra dominios y URLs que *podrían* ser fraude, lo antes posible, y los registra como candidatos para el analizador.

## Casos planeados

| Caso | Disparador | Qué hace |
|---|---|---|
| `(sources)/ct-log` | job | Procesa el stream de Certificate Transparency. |
| `(sources)/nrd` | job | Procesa la lista diaria de dominios recién registrados. |
| `(sources)/malware-feed` | job | Toma URLs de feeds públicos relevantes para CO/EC. |
| `(sources)/community` | público | Recibe un reporte de la comunidad (con captcha y límite por IP). |
| `(sources)/app-signal` | job | Convierte señales anónimas de las apps en candidatos. |

## Depende de

- Reglas: [`domain/ingestion`](../../domain/ingestion/)
- Stores: `candidate-store`
- Proveedores: [`ct-logs`](../../infra/providers/ct-logs/), [`nrd`](../../infra/providers/nrd/), [`urlhaus`](../../infra/providers/urlhaus/)

Cada caso se crea con la forma descrita en [`app/README.md`](../README.md).
