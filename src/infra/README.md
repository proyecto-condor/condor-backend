# `src/infra`

The only place that talks to the real world.

| Folder | What goes here | Status (2026-12-13) |
|---|---|---|
| [`db/`](db/) | Connection, migrations and *stores* (all the project's SQL). | Stores and migrations; no connection. |
| [`providers/`](providers/) | One adapter per external service, with its fake for tests. | RDAP, SMTP, webhooks, Google Safe Browsing, Cloudflare and reachability built; the rest planned. |
| [`events/`](events/) | Outbox and event dispatcher between contexts. | Not built. |
| [`http/`](http/) | `defineRoute`, response envelope and `DomainError`-to-HTTP translation. | Not built. |

An adapter implements a port and nothing else. If a business `if` shows up here, it goes in `domain/`.
