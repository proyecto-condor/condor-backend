# 0010 · Opt-in candidate intake from the apps

- **Status:** Accepted
- **Date:** 2026-12-13

## Context

Certificate Transparency and new-domain lists do not show a phishing site on an old domain or a shared host, but a person's phone can: the link arrives in an SMS, or the person lands on an unusual domain. Until now nothing but `{ hash, hour }` of an already listed domain left a device ([`CLAUDE.md`](../../CLAUDE.md), non-negotiable 1).

On 2026-12-13 the project owner decided that the apps may send more, **only when the person opts in**: links found in SMS, and rare domains the person visits. The apps record their side of the decision in their own ADR in `condor-apps`.

## Decision

`POST /ingestion/submit-candidates` (public: the apps have no accounts) receives `{ source: "sms" | "browsing", items: [{ domain, url?, hour }] }` and turns each item into a **candidate** for the analysis queue. A candidate is never a threat by itself.

- **What may arrive:** `sms` items carry the link's domain and, optionally, the link; `browsing` items carry only the domain, never a URL. Never the sender, the message text, a device or person identifier.
- **What is stored:** one row per (domain, URL or none) with the first and last hour and a report count per source. No IP, user agent, cookie or request identifier is stored or logged. Userinfo and fragment are stripped from a URL before it is stored.
- **Validation:** at most 50 items; a public hostname (no IP, single label or private suffix); `http(s)` URL on that domain or a subdomain; an hour truncated to the hour, not in the future and at most 7 days old. Anything else rejects the whole request (`invalid`, 400).
- **False positives:** an official brand domain, or a URL on one, is counted as accepted and never stored.
- **Abuse:** a body limit, 50 items per request, one report per (domain, URL) per request, and a global bound on new candidates per hour (`tooManyRequests`, 429). Rate limiting per client is left to the edge, because the API never sees nor keeps an IP ([open item](../to_solve_security.md)).
- **Hand-off:** a first-seen candidate writes `candidate.found` to the outbox in the same statement ([ADR 0006](0006-events-with-outbox.md)); `analysis` consumes it.

## Rejected alternatives

- **Sending full browsing URLs:** they carry paths, tokens and personal data; the registrable domain is enough to start an analysis.
- **Sending the SMS text or sender:** personal data of the person and of third parties, and not needed to analyze a link.
- **A per-IP limit in the API:** it means reading and keeping IPs, which the privacy requirement forbids.
- **Creating threats directly from reports:** anyone can send anything; only the analyzer and a human confirm.

## Consequences

- Non-negotiable 1 in `CLAUDE.md` and the spec's privacy row now have an opt-in exception; they must say so.
- The API answers the same count whether an item was stored or skipped, so it does not reveal which domains are official or known.
- Anyone can push domains into the queue: the global bound protects the analyzer's cost, but a flood can fill it and delay real candidates until the edge limits clients.
- The backend cannot check that a `browsing` domain is the registrable domain (no public suffix list yet); it trusts the app and stores the host it receives.
