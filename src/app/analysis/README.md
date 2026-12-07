# `app/analysis` · Analizador IA

Decide, con evidencia, si un candidato es phishing, malware o legítimo. Lo que no es claro va a revisión humana.

## Casos planeados

| Caso | Disparador | Qué hace |
|---|---|---|
| `inspect` | job | Visita el sitio en el sandbox y guarda la evidencia (captura, HTML, redirecciones, formularios, certificado, RDAP). |
| `classify` | job | Combina señales + LLM y produce un veredicto con confianza y explicación. |
| `(review)/list` | staff | Cola de revisión humana. |
| `(review)/decide` | staff | Un revisor confirma o descarta. |
| `reevaluate` | job | Re-visita dominios que estaban dormidos. |

## Depende de

- Reglas: [`domain/analysis`](../../domain/analysis/)
- Stores: `inspection-store`, `review-store`
- Proveedores: [`browser-sandbox`](../../infra/providers/browser-sandbox/), [`llm`](../../infra/providers/llm/), [`evidence-storage`](../../infra/providers/evidence-storage/), [`rdap`](../../infra/providers/rdap/)

Cada caso se crea con la forma descrita en [`app/README.md`](../README.md).
