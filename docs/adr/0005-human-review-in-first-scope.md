# 0005 · Mandatory human review in the first scope

- **Status:** Proposed
- **Date:** 2026-12-07

## Context

Blocking or reporting a legitimate business is the worst mistake Cóndor can make: it harms a third party and destroys trust. We do not yet know how accurate the analyzer is.

## Decision

Until we measure the false positive rate, no threat enters the lists or is reported without a person confirming it in the review queue.

## Rejected alternatives

- **Automate from day one**: faster, but with no data to back the threshold.

## Consequences

- A rotation of reviewers is needed; detection time depends on it.
- Every human decision is stored and used to measure and calibrate the analyzer. When accuracy justifies it, a new ADR will define the automatic threshold.
