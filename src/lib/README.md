# `src/lib`

Pure utilities with no business rules and no imports from the project. Today: `hash-token` (SHA-256 of a token) and `webhook-signature` (HMAC signing and verification of webhooks), each with its test next to it.

It is not a `helpers` drawer: if something answers a business question, it goes in `domain/`.
