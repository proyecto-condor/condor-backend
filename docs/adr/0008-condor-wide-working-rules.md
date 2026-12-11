# 0008 · Cóndor-wide working rules

- **Status:** Accepted
- **Date:** 2026-12-10

## Context

Building `condor-web` (December 2026) left lessons that hold for every Cóndor repo: what we publish must be true, every surface must look like one product, and "done" must mean the same everywhere.

## Decision

1. **Honest numbers and claims.** Every number, count or claim we show (UI, README, exports, ads) comes from data with a source. No estimates, placeholders or "illustrative" figures. If the real figure doesn't exist yet, show another true one or nothing. (Example: "frauds prevented" waits until the apps report real blocks.)
2. **Malicious addresses are defanged for people** (`hxxps://pagos-emcali[.]st`), never clickable. The raw form exists only in fields meant for machines.
3. **One look.** The brand kit is `condor-web/brands/` (logo, colors, pieces) and the visual language is `condor-web/DESIGN.md`: calm, lots of white, ink and grays, color only with meaning (red fraud, green safe), the logo as one SVG with no tile behind it. Here that covers any page, email or report the backend renders for people (the staff review UI, brand alerts).
4. **Review what people see with your own eyes.** Render or screenshot it (phone and desktop where it applies), judge it against `DESIGN.md`, fix, repeat. No help text that the design should make unnecessary, no decorative emoji, no exclamation marks.
5. **What changes together lives together.** Code used by one case stays with it; it moves to a shared place only when two callers need it and change for the same reason. Layer rules are enforced by tooling, not prose.
6. **Named processes.** Every process in `src/boot/` sets `process.title = "condor-<role>"` (`condor-api`, `condor-worker`…). Never a bare `node`, `python` or binary default.
7. **Done is the same locally and in CI**: `pnpm lint && pnpm lint:deps && pnpm typecheck && pnpm test` (and format), the same as CI. No warnings handed off.
8. **Small changes, Conventional Commits in English** (`feat:`, `fix:`, `docs:`…); a change to a concept updates its doc in the same change.

## Consequences

- Anything that can't be backed by data doesn't ship, even if a design slot waits for it.
- A new screen, piece or README section starts from the brand kit and `DESIGN.md`, not from scratch.
