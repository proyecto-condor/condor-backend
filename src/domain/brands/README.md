# `domain/brands`

Pure rules for watched brands. Tested with plain objects: no database, network or real clock.

## Rules

- `normalize-domain.ts`: lowercases, strips scheme/`www.`/port/path and converts to punycode.
- `official.ts`: `isOfficialDomain` with exact and subdomain matching. **Guarantee BR-2**: an official domain is never a threat; `match` returns `null` for it.
- `lookalike.ts`: variants of a domain (typosquatting, homoglyphs, suffixes/prefixes and alternate TLDs).
- `match.ts`: given a domain, which brand it might impersonate and with what score.

Each rule has its `*.unit.test.ts`. `isOfficialDomain` is the guard that `ingestion`, `threats` and `distribution` must use before flagging or publishing a domain.
