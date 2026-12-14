# CLAUDE.md · condor-backend

Rules for anyone (human or AI) writing code in this repo.

## Project in one paragraph

Proyecto Cóndor ("un mundo sin fraude") blocks phishing sites and malware downloads for ordinary people in Colombia and Ecuador, invisibly and for free, and reports every threat so it goes down for everyone. Five repos: `condor-backend` (detect, analyze, distribute, report), `condor-apps` (Android/iOS + shared Rust core), `condor-desktop` (Windows/macOS/Linux), `condor-web` (site: downloads, search, report), `condor-datos` (open threat data). Read `README.md`, then `docs/architecture.md`, then the spec in `docs/specs/` before any change.

## Non-negotiables

1. **User browsing never leaves the device, unless the person opts in.** No history, URLs, DNS queries, IPs or device IDs are sent or logged. By default the only thing that leaves a client is `{ hash, hour }` for a domain that is already listed. Only when the person turns it on (off by default, decided by the owner on 2026-12-13), the apps also send rare visited domains (registrable domain only) and links extracted from SMS (never sender or text) to `POST /ingestion/submit-candidates`; the backend never stores the client IP or anything tied to a person ([ADR 0010](docs/adr/0010-opt-in-candidate-intake-from-apps.md)).
2. **Invisible.** No new screen, setting, notification or permission without an issue that justifies it.
3. **Scope: phishing and malware only.** Anything else needs an issue first.
4. **A false positive is the worst bug.** Official brand domains are never blocked; appeals beat any other work.
5. **Never leave the user without internet.** Any failure in a client degrades to "allow and log".

## Language

See [ADR 0007](docs/adr/0007-english-for-code-and-docs.md).

- **English**: code, identifiers, file names, comments, commits, branches, PR titles and descriptions, and every doc (`README`, `docs/`, ADRs, folder READMEs, this file).
- **Neutral Spanish only for what end users read**: emails, alerts and anything rendered for people stays in neutral Spanish, kept in one place per channel; API error codes and logs are English.
- An existing Spanish doc or identifier is translated, whole, in the change that touches it.

## Design rules

- **One responsibility per function, file and folder.** If you need "and" to describe it, split it.
- **What changes together lives together.** Code used by one case stays in that case's folder. It moves to a shared place only when two or more callers need it **and** change for the same reason, not because it looks similar.
- **Don't invent layers.** No rule to extract → no domain file. No helpers/utils drawers.
- **The domain is pure.** No IO, no network, no database, no real clock. Time comes in as a parameter (`now`) or through a `Clock` port.
- **Use cases orchestrate, they don't decide.** Fetch → ask the rule → store → notify.
- **Ports are written by the use case that needs them**, with business names (no generic CRUD). Adapters implement exactly one port and contain no business `if`s.
- **The composition root is the only place that names concrete adapters.**
- **Layer rules are enforced by tooling** (dependency-cruiser / workspace dependency test), not only by prose. A new rule goes into the tool config.
- **One source of truth** for any value or convention. If two places must stay in sync, a test fails when they don't.
- **Delete, don't shim.** Remove dead code, forwarding wrappers and extension points for things that never vary. No backwards-compat shims.
- **Special cases are design smells:** an `if` for one value, a param for one caller, an empty `catch`, a retry/sleep or a skipped test. Look for the design fix first; if the case stays, comment the external reason.
- Prefer extending an existing operation over adding a near-duplicate (`update` with optional fields, `list` with optional filters). Before creating a new route/case, search for one and say what you found.

## Errors

- Typed domain errors with a `kind` (`invalid`, `notFound`, `forbidden`, `conflict`, `tooManyRequests`, `internal`), mapped to transport status in one place.
- Never expose stack traces, SQL or internals to a client.
- No empty `catch`. No silent fallbacks except the explicit "allow and log" in clients.

## Comments and docs

- Avoid comments. Write one only for a non-obvious *why* (an external fact the code can't show), in 1–2 lines. No history, no ticket narratives, no restating the code.
- Every planned or real folder has a `README.md` with its purpose and rules. Keep it true.
- A change to a concept updates its doc (`docs/`, folder README, ADR) **in the same PR**.
- Decisions go in `docs/adr/NNNN-*.md`. Read the ADRs of an area before touching it.

## Tests

- A test must fail on a regression, and only then. Test behaviour, not internals. Delete tests that can't fail.
- Each use case: unit test with literal doubles for its ports. Each domain rule: unit test. Cross-boundary flows: e2e with fake providers.
- Never call real external services in tests. Never use real malware; fixtures use reserved domains (`*.test`, `example.com`) and hashes.

## Security

- Never put a secret in code, docs, tests, logs or commits. Never read `.env*` or key files. Config is validated at startup and fails fast.
- Malicious URLs are written defanged in any human text: `hxxps://fake-bank[.]com`.
- Security issues you notice but don't fix go into `docs/to_solve_security.md` (where, severity, date, evidence, proposal) and are mentioned in your final summary.

## Workflow

- Read the issue and the spec requirement IDs it references (e.g. `DI-3`) before coding; cite them in the PR.
- Small PRs. Conventional Commits in English (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`).
- Done means format + lint + typecheck + tests pass locally and in CI. Don't hand off with warnings.
- Every long-running process sets its own name (`condor-<role>`), never a bare `node` or binary default.
- Never mention AI tools in tags or release notes.

## Stack

TypeScript (strict, no `any`: use `unknown` + narrowing), Node.js 22, ESM, `pnpm` only, Zod at the edges, Vitest, oxlint (type-aware) + dependency-cruiser, PostgreSQL with plain SQL (no ORM), dbmate migrations, Playwright for the analyzer sandbox. Format: `printWidth 100`, single quotes, semicolons, 2 spaces, trailing commas `es5`. Path alias `@/*`. TS everywhere, including scripts and configs.

## Structure (see `docs/architecture.md`)

```
src/app/<context>/<case>/   route.ts | job.ts, dto.ts, use-case.ts, ports.ts, deps.ts, tests/
src/domain/<context>/       pure rules; entities/ (one plain type per table); errors.ts
src/infra/                  db/stores (all SQL), db/migrations, providers/<provider> (+ fake), events (outbox), http
src/lib/                    dependency-free utilities, no business rules
src/config/                 getConfig(): env validated with Zod
src/boot/                   one entry per process; only place with top-level await
```

Import rules (enforced by dependency-cruiser):

- `domain/` imports nothing from `app`, `infra`, `config`, HTTP or the DB.
- `use-case.ts` and `ports.ts` never import `infra/`, `config/` or the DB.
- Only `deps.ts` (and `boot/`) import `infra/`.
- `infra/` never imports `app/`. Providers never import stores.

## Conventions

- `route.ts` is always `defineRoute({ auth, schema, deps, handler })`; the handler gets plain values, never `req`/`res`. `auth`: `'public' | 'staff' | 'job'`; every public route has a one-line comment saying why it is public.
- Routes are `POST /<context>/<case>`; the URL comes from the folder path, `(groups)` stripped. No manual registration.
- Response envelope `{ ok, data, error, meta }`.
- Use cases take `(input, deps)`; `deps` is required, no default. Time is `deps.now()`, never `new Date()`.
- Stores: `createXStore(db)`, return plain `domain/entities` types, parametrized SQL only (`$1`), camelCase aliases.
- Tables: id `prefix_ULID` (`thr_`, `brd_`, `cnd_`, `rpt_`…), `created_at`, `updated_at`, `deleted_at`, UTC dates set by the app.
- Every provider adapter ships a fake selectable by config, plus `docs/` with what we know about the provider. Uncertain external results end as "retry later", never as a hard error.
- Process names: `condor-api`, `condor-worker`, `condor-scheduler`, `condor-ct-stream` (`process.title` in `boot/`).
- The analyzer's browser runs in an isolated container: no internal network, no credentials, hard timeouts.

## Commands (planned)

`pnpm dev` · `pnpm lint` · `pnpm typecheck` · `pnpm test` · `pnpm test:e2e` · `pnpm db:migrate`. Done = `pnpm lint && pnpm typecheck && pnpm test`.

## Cóndor-wide rules

From [ADR 0008](docs/adr/0008-condor-wide-working-rules.md); they apply in every Cóndor repo.

- **Honest numbers.** Every number or claim shown comes from data with a source. No estimates or placeholders; if the real figure doesn't exist, show another true one or nothing.
- **Defanged for people.** Malicious addresses in any human text are `hxxps://…[.]…`, never clickable.
- **One look.** Brand kit in `condor-web/brands/`, visual language in `condor-web/DESIGN.md`. The logo is one SVG, no tile behind it; color only with meaning.
- **See it before you hand it off.** Anything people see (any page, email or report the backend renders for people (the staff review UI, brand alerts)): render or screenshot it on phone and desktop, judge against `DESIGN.md`, fix, repeat. No help text, no decorative emoji, no exclamation marks.
- **Named processes**: every process in `src/boot/` sets `process.title = "condor-<role>"` (`condor-api`, `condor-worker`…).
- **Done**: `pnpm lint && pnpm lint:deps && pnpm typecheck && pnpm test` (and format), the same as CI.
