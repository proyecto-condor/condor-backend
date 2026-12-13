# `providers/reachability`

Checks whether a reported site (the exact URL, not just the domain's root) stopped answering, for `reporting/track`.

- `index.ts`: `GET`s the reported address with a timeout and without following redirects (a redirect counts as up). It is down only if all 3 attempts fail or answer `404`/`410`; one timeout is not enough. A domain indicator is tried over `https` and `http`.
- `fake.ts`: a configurable set of down sites, for tests.

## Rules

- A malicious site is never visited to document it; this probe runs on confirmed threats and only looks at availability.
- A passing `502/503` is not a takedown: the site may be up.
- An address that is not public, or not `http`/`https`, is never requested and never counted as down, so the threat stays listed ([`public-network`](../../public-network/)).
- Tests and development use `PROVIDERS_MODE=fake`.
