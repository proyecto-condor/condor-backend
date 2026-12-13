# `providers/public-network`

Keeps outgoing requests to addresses someone else chose (a subscriber's webhook, a reported site) away from the internal network.

- `public-address.ts`: is this IP on the public internet.
- `public-lookup.ts`: a DNS lookup that refuses a host unless every address is public, and the check for IP literals.
