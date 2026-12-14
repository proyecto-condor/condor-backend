# `infra/db/stores`

One store per table or aggregate. Planned:

- `alert-delivery-store.ts` (implemented: queue, claim, sent, retry and failure of brand alerts)
- `appeal-store.ts`
- `brand-store.ts` (implemented: `seedUpsert`, `findBySlug`, `findByDomain`, `listAll`, `officialDomains`)
- `brand-threats-store.ts` (implemented: publishable threats of a brand; assumes the `threats` table)
- `candidate-store.ts` (implemented: upsert of app submissions with their `candidate.found` outbox event, count of new candidates)
- `confirmed-threats-store.ts` (implemented: reads confirmed threats and `markDown`; assumes the `threats` table of the `threats` context)
- `inspection-store.ts`
- `report-store.ts` (implemented: queue, send, failure, resolution and daily count)
- `review-store.ts`
- `signal-store.ts`
- `snapshot-store.ts`
- `subscription-store.ts` (implemented: create, verify and delete)
- `threat-store.ts`
