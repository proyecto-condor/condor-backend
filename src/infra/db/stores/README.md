# `infra/db/stores`

Un folder por contexto con sus stores. Planeados:

- `appeal-store.ts`
- `brand-store.ts` (implementado: `seedUpsert`, `findBySlug`, `findByDomain`, `listAll`, `officialDomains`)
- `brand-threats-store.ts` (implementado: amenazas publicables de una marca; asume la tabla `threats`)
- `candidate-store.ts`
- `confirmed-threats-store.ts` (implementado: lectura de amenazas confirmadas y `markDown`; asume la tabla `threats` del contexto `threats`)
- `inspection-store.ts`
- `report-store.ts` (implementado: cola, envío, fallo, resolución y conteo diario)
- `review-store.ts`
- `signal-store.ts`
- `snapshot-store.ts`
- `subscription-store.ts` (implementado: alta, verificación y baja)
- `threat-store.ts`
