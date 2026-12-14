# 0002 · Backend in TypeScript on Node.js

- **Status:** Proposed
- **Date:** 2026-12-07

## Context

The meeting settled on Rust for the clients and hexagonal architecture for the backend, but not the backend language. Almost the whole team already works in TypeScript daily with this same architecture. The analyzer needs to drive a headless browser, and the most mature ecosystem for that is Playwright.

## Decision

Strict TypeScript on Node.js 22, ESM, `pnpm`, Zod to validate at the edge, Vitest for tests, oxlint + dependency-cruiser.

## Rejected alternatives

- **Rust**: one language across all of Cóndor, but it would slow the team down in the backend, where the bottleneck is not the CPU but the network and the LLM.
- **Python**: good data ecosystem, but the team has less practice with the agreed architecture in that language.

## Consequences

- Fast start: the team already masters the stack.
- The list format (`u64` hash, Ed25519 signature) must be documented and tested on both sides, because the client is Rust.
