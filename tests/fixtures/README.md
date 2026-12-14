# `tests/fixtures`

Fake test sites, sample certificates and recorded responses. Reserved domains only. Uploading real malware is forbidden.

## `sites/`

**Simulated** phishing pages in static HTML, for the `tests/flows` flows and for the analyzer. `manifest.ts` describes each one: domain, impersonated brand, expected verdict, lure and the data it asks for. The page copy itself is in Spanish, as the real lures are.

| Folder | Domain | Verdict | What it simulates |
|---|---|---|---|
| `bank-login` | `bancolombia-seguridad.test` | phishing | "Account blocked"; asks for username and password. |
| `carrier-topup` | `claro-recargas-promo.test` | phishing | Top-up with double balance; asks for a card. |
| `parcel-fee` | `dhl-entregas-co.test` | phishing | Parcel held at customs; asks for a card. |
| `lookalike-legit` | `claroscuro-fotografia.test` | legitimate | Name similar to a brand without impersonating it: false-positive trap. |

`manifest.test.ts` guarantees that each page:

- lives on a `.test` domain;
- has no `<script>`, absolute URLs or forms that submit elsewhere (`action="#"`);
- asks for exactly the data the manifest declares;
- has a folder and a manifest entry, with no leftovers.

The "official domain is never a threat" case is not here: an official domain is real by definition. The `domain/brands` regression test over the seed covers it.

To add a site: create `sites/<folder>/index.html` and its entry in `manifest.ts`.
