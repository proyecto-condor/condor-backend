# `app/analysis` · AI analyzer

Decides, with evidence, whether a candidate is phishing, malware or legitimate. Anything unclear goes to human review.

## Planned cases

| Case | Trigger | What it does |
|---|---|---|
| `inspect` | job | Visits the site in the sandbox and stores the evidence (screenshot, HTML, redirects, forms, certificate, RDAP). |
| `classify` | job | Combines signals + LLM and produces a verdict with confidence and explanation. |
| `(review)/list` | staff | Human review queue. |
| `(review)/decide` | staff | A reviewer confirms or discards. |
| `reevaluate` | job | Re-visits domains that were dormant. |

## Depends on

- Rules: [`domain/analysis`](../../domain/analysis/)
- Stores: `inspection-store`, `review-store`
- Providers: [`browser-sandbox`](../../infra/providers/browser-sandbox/), [`llm`](../../infra/providers/llm/), [`evidence-storage`](../../infra/providers/evidence-storage/), [`rdap`](../../infra/providers/rdap/)

Each case is created with the shape described in [`app/README.md`](../README.md).
