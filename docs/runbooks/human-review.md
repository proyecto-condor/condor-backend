# Human review

When to confirm that a site is phishing or malware. Requirements: AN-4, TH-1 ([spec](../specs/0001-backend-primer-alcance.md)), [ADR 0005](../adr/0005-revision-humana-en-el-primer-alcance.md).

Nothing is listed or reported until a person confirms it. A false positive is the worst bug: **when in doubt, don't confirm.**

> The review queue (`analysis/(review)`) is not built yet. Until it is, the same checks apply to pull requests in [`condor-datos`](https://github.com/proyecto-condor/condor-datos).

## Never

- Open the site in your own browser or phone. Use the captured evidence or the public source.
- Write a live address anywhere a person reads it: `hxxps://fake-bank[.]test`, never a link.
- Confirm a domain listed in a brand's `official_domains`, or one of its subdomains.
- List a whole shared platform (`vercel.app`, `blogspot.com`…): only the full subdomain or the URL.
- Copy personal data of a victim into the record.

## Evidence required

Confirm only with at least one of:

1. An official alert that names the address: the impersonated brand, a CSIRT or an authority.
2. Evidence captured by the analyzer (AN-1) showing **both**: it passes itself off as a brand or public entity, **and** it asks for something (credentials, card, one-time code, ID, a transfer or installing a file).

Signals such as a recent registration, a look-alike name or a free certificate are reasons to look, never enough to confirm. A domain missing from `official_domains` proves nothing: the list may be incomplete.

A community report, a news story or an automatic verdict alone keeps the record as not confirmed ([condor-datos ADR 0006](https://github.com/proyecto-condor/condor-datos/blob/main/docs/adr/0006-fuentes-estados-y-fechas.md)).

## Examples

| Case | Decision |
|---|---|
| `bank-rewards.test` copies a bank's login and asks for the password and a one-time code. | Confirm. |
| A CSIRT alert names `tax-refund.test`; the site is already down. | Confirm from the alert, then mark it down. |
| `bank-deals.test` uses a bank's name but only shows ads; it asks for nothing. | Don't confirm. Re-check later (AN-5). |
| A domain registered yesterday with a parking page. | Don't confirm. Re-check in 24 h, 72 h and 7 days (AN-5). |
| A store sells goods at suspicious prices, with no source saying it is fraud. | Don't confirm. Ask a second reviewer. |
| A form on a shared platform asks for card data in a brand's name. | Confirm the URL, not the platform. |

## Record of the decision

Say who reviewed, when, and what evidence decided it. Never state a check that did not happen.

## Weekly rotation (proposal)

- One reviewer on duty and one backup, changing every Monday.
- Appeals go first, before the queue.
- Doubtful cases need the backup's agreement; if they disagree, don't confirm.
- Whoever confirmed a record does not resolve its appeal.
