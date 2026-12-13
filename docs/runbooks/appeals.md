# Appeals

A legitimate owner says their site is blocked. Requirement: TH-3 ([spec](../specs/0001-backend-primer-alcance.md)). **Appeals come before any other work.**

**Target: resolved in under 24 hours.**

## Where they arrive

Today: a [false positive issue](https://github.com/proyecto-condor/condor-datos/issues/new?template=falso-positivo.yml) in `condor-datos` ([ADR 0005](https://github.com/proyecto-condor/condor-datos/blob/main/docs/adr/0005-apelaciones-y-falsos-positivos.md)). The public form (`threats/(appeals)`) is not built yet.

The issue is public: never ask for passwords or ID documents there.

## Steps

1. Answer that it was received.
2. Take a reviewer who did not confirm the record.
3. Check **who is asking** (ownership).
4. Check **what the site does** (legitimacy).
5. Decide, write why, and close.

## Ownership is not legitimacy

Whoever runs a phishing site also controls its domain. Proving control only shows who is asking; it never clears a record by itself.

Ownership (proposal), any one of:

- A DNS `TXT` record with a value we give them.
- An official profile or page of a known company that links to the domain.
- Public registration data that matches the company.

Legitimacy, check all:

- The original source: does it really name this address?
- The brand's `official_domains`.
- The captured evidence, plus the registration date and registrar.
- Whether the site was compromised: a legitimate domain may have hosted a fake page. That is not a false positive: confirm it is clean before removing it, and list only the URL if part of it is still bad.

## Outcome

| Result | Do |
|---|---|
| Legitimate | Mark `false_positive` (never delete), add the appeal link and the reason. It leaves the lists in the next publication. Add the domain to the brand's `official_domains` if it is a watched brand, with its source. |
| Still fraudulent | Answer with the evidence, defanged. |
| Not enough to tell | Ask for what is missing. (Proposal) If the only support for the record is weak, remove it: a wrongly blocked site is worse than a late block. |

## Afterwards

If it was our mistake, note which rule of [human review](human-review.md) failed and fix it.
