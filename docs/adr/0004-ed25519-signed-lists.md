# 0004 · Lists signed with Ed25519 and 8-byte hashes

- **Status:** Proposed
- **Date:** 2026-12-07

## Context

If someone manages to inject a fake list, they can block legitimate sites or let frauds through on thousands of phones. The list must also be small for low-end phones on prepaid data.

## Decision

- Each version of the list is signed with Ed25519. The public key is embedded in the apps; the private key lives outside the API server.
- Each domain is stored as the first 8 bytes of the SHA-256 of the normalized domain.
- Apps receive deltas; if they cannot be applied, a full snapshot.

## Rejected alternatives

- **HTTPS only**: does not protect if the server is compromised.
- **Plain-text domains**: heavier and no advantage; the list is already public in `condor-datos`.
- **Bloom filters**: smaller, but with false positives that would block legitimate sites.

## Consequences

- We need a key rotation process (runbook).
- The collision probability with 8 bytes is negligible for hundreds of thousands of domains.
