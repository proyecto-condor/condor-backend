<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/banner-dark.png">
    <img src=".github/assets/banner.png" width="830" alt="Proyecto Cóndor · condor-backend: Detects, analyzes, distributes and reports">
  </picture>
</p>

<p align="center">
  <b>Un mundo sin fraude.</b><br>
  Invisible, free protection against phishing and malware,<br>
  for the people nobody else protects.
</p>

<p align="center">
  <img alt="MIT license" src="https://img.shields.io/badge/license-MIT-E4484A?style=flat-square">
  <img alt="Status: early build" src="https://img.shields.io/badge/status-early%20build-2B2B2E?style=flat-square">
  <img alt="Colombia and Ecuador" src="https://img.shields.io/badge/starting%20in-Colombia%20%C2%B7%20Ecuador-F59792?style=flat-square">
  <img alt="Built with TypeScript" src="https://img.shields.io/badge/built%20with-TypeScript-18181A?style=flat-square&logo=typescript">
  <img alt="PRs welcome" src="https://img.shields.io/badge/PRs-welcome-2EA043?style=flat-square">
</p>

<p align="center">
  <a href="#project-status">Project status</a> ·
  <a href="#why">Why</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#ecosystem">Ecosystem</a> ·
  <a href="#roadmap">Roadmap</a> ·
  <a href="#join-in">Join in</a>
</p>

---

## Project status

**As of 2026-12-18:** Proyecto Cóndor is in an early build: the open threat data has public releases, while the apps, the site and the desktop client are still under construction and have no releases. `condor-backend` is partly built: the `brands`, `reporting`, `subscriptions` and part of `ingestion` contexts exist as tested use cases with fake providers, and the `condor-api` process runs with Postgres, serving `GET /health` and `POST /ingestion/submit-candidates`. There is no worker, scheduler or outbox dispatcher yet.

**Works today** (verified on `main` on 2026-12-18: `pnpm test` passes 263 tests in 40 files; `pnpm typecheck`, `pnpm lint`, `pnpm lint:deps` and `pnpm build` pass, also in CI):

- The `condor-api` HTTP server on `node:http` with a `pg` pool, CORS, security headers, `GET /health` and graceful shutdown; request logs never hold IPs, queries or bodies ([`src/boot`](src/boot/), [`infra/http`](src/infra/http/)).
- `pnpm db:migrate` (dbmate-compatible runner) and `pnpm brands:seed` ([`infra/db`](src/infra/db/)).
- Deploy files for one Ubuntu server with systemd and nginx at `https://judare.com/condor/api/` ([`infra/deploy`](infra/deploy/)).
- CI: lint, layer rules, typecheck, tests, build and gitleaks ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).

- Brand matching: lookalike and typosquatting rules, and a guarantee that official domains are never flagged ([`domain/brands`](src/domain/brands/), [`app/brands`](src/app/brands/)).
- A seed of 66 brands (43 Colombia, 23 Ecuador; 44 with sourced official domains), generated from `condor-datos` with `pnpm brands:sync` ([`config/brands`](config/brands/)).
- Abuse reporting use cases `plan`, `send` and `track`, with RDAP, SMTP, Google Safe Browsing, Cloudflare and reachability providers, each with a fake ([`app/reporting`](src/app/reporting/)).
- Brand subscriptions: `create`, `verify`, `delete`, `notify` and a public per-brand `feed`, with signed webhooks ([`app/subscriptions`](src/app/subscriptions/)).
- Opt-in candidate intake from the apps: `submit-candidates` validates SMS links and rare domains, never stores official brand domains, and queues `candidate.found` in the outbox ([`app/ingestion`](src/app/ingestion/), [ADR 0010](docs/adr/0010-opt-in-candidate-intake-from-apps.md)). Served at `POST /ingestion/submit-candidates`.
- Simulated phishing fixture sites on reserved `.test` domains ([`tests/fixtures`](tests/fixtures/)).
- Runbooks for [human review](docs/runbooks/human-review.md) and [appeals](docs/runbooks/appeals.md).
- Layer rules enforced by `dependency-cruiser` ([`.dependency-cruiser.cjs`](.dependency-cruiser.cjs)).

**In progress** (open issues; the merged work covers only part of each, see the context READMEs):

- [#10 `reporting`](https://github.com/proyecto-condor/condor-backend/issues/10), [#11 `subscriptions`](https://github.com/proyecto-condor/condor-backend/issues/11), [#4 `brands`](https://github.com/proyecto-condor/condor-backend/issues/4) and [#5 brand seed](https://github.com/proyecto-condor/condor-backend/issues/5): use cases merged; HTTP routes, scheduling, staff cases and the real wiring are still pending.
- [#13 end-to-end tests](https://github.com/proyecto-condor/condor-backend/issues/13): the fixture sites are merged; `tests/flows` is still empty.
- [#6 `ingestion`](https://github.com/proyecto-condor/condor-backend/issues/6): opt-in app intake merged; CT logs, new domains, malware feeds and community reports are still pending.
- [#2 skeleton](https://github.com/proyecto-condor/condor-backend/issues/2): config, HTTP server, database, migrations, `condor-api` and CI are built; the outbox dispatcher, `condor-worker` and `condor-scheduler` are not.
- Open [security items](docs/to_solve_security.md) and [ADR 0009](docs/adr/0009-send-email-with-resend.md) (Resend for email, proposed).

**Not started / next:**

- [#7 `analysis`](https://github.com/proyecto-condor/condor-backend/issues/7) (sandbox, LLM classification, human review queue).
- [#8 `threats`](https://github.com/proyecto-condor/condor-backend/issues/8) (lifecycle and appeals).
- [#9 `distribution`](https://github.com/proyecto-condor/condor-backend/issues/9) (signed lists, deltas, anonymous signals).
- [#12 `open-data`](https://github.com/proyecto-condor/condor-backend/issues/12) (daily export to `condor-datos`).
- [#3 infrastructure](https://github.com/proyecto-condor/condor-backend/issues/3) (docker compose, isolated sandbox, backups).

**Try it today:** run the checks, or the API against a local Postgres:

```sh
pnpm install
pnpm test        # unit tests, all providers fake; migrations run on in-memory PGlite
pnpm typecheck
pnpm lint && pnpm lint:deps
pnpm brands:sync # needs a checkout of condor-datos next to this repo

cp .env.example .env   # set DATABASE_URL to a local Postgres 16+
pnpm db:migrate && pnpm brands:seed
pnpm dev               # condor-api on http://127.0.0.1:4300
curl -s http://127.0.0.1:4300/health
```

Production: `pnpm build && pnpm start` (`dist/server.js`); see [`infra/deploy`](infra/deploy/). Requires Node 22 or newer and pnpm.

| Repo | Status as of 2026-12-13 |
|---|---|
| [`condor-datos`](https://github.com/proyecto-condor/condor-datos) | Released: [v0.2.0](https://github.com/proyecto-condor/condor-datos/releases/tag/v0.2.0) lists 368 phishing sites in Colombia and Ecuador. No open issues. |
| [`condor-backend`](https://github.com/proyecto-condor/condor-backend) | This repo: use cases and tests for brands, reporting, subscriptions and opt-in candidate intake; the `condor-api` process runs (health and candidate intake); no release. |
| [`condor-apps`](https://github.com/proyecto-condor/condor-apps) | Rust workspace with domain matching, DNS query parsing and a block-signal engine, with Rust CI; Android and iOS apps are open issues ([#5](https://github.com/proyecto-condor/condor-apps/issues/5), [#8](https://github.com/proyecto-condor/condor-apps/issues/8)). No release. |
| [`condor-web`](https://github.com/proyecto-condor/condor-web) | Site under construction: guides, security headers and a downloads page merged; search, report and company pages are open issues. No release. |
| [`condor-desktop`](https://github.com/proyecto-condor/condor-desktop) | Early: only the initial docs are merged; resolver, service, block page and installer are open issues ([#2](https://github.com/proyecto-condor/condor-desktop/issues/2) to [#5](https://github.com/proyecto-condor/condor-desktop/issues/5)). No release. |

---

## This repository: `condor-backend`

The brain of Cóndor: it detects, analyzes, distributes and reports.

```mermaid
flowchart TB
    subgraph IN["Input adapters"]
        I1["Domain and certificate<br/>registries"]
        I2["Anonymous reports<br/>from the apps"]
        I3["Community reports"]
    end
    subgraph Domain["Core (hexagonal)"]
        D1[Ingestion]
        D2[Analysis]
        D3[Threat list]
        D4[Reporting]
    end
    subgraph OUT["Output adapters"]
        O1["List API<br/>for the apps"]
        O2["Notifications to brands<br/>and subscribers"]
        O3["Cloudflare · Google<br/>Prosecutors"]
        O4["Open data"]
    end
    I1 & I2 & I3 --> D1 --> D2 --> D3
    D3 --> D4
    D3 --> O1 & O4
    D4 --> O2 & O3
```

| Module | Responsibility |
|---|---|
| **Ingestion** | Finds newly registered domains that impersonate brands and receives reports. |
| **AI analyzer** | Visits each suspicious site in an isolated environment and decides, with evidence, whether it is fraud or malware. |
| **Threat list** | Keeps the database and delivers it to the apps in small, signed updates. |
| **Reporting** | Notifies brands, providers and authorities, and manages public company subscriptions. |
| **Open data** | Publishes the database with source and evidence for anyone to use. |

**Hexagonal architecture:** the core knows nothing about databases, HTTP or providers; everything external goes in and out through ports. Each piece is tested alone and swapped without breaking the rest.

**Documentation:** [architecture](docs/architecture.md) · [first-scope spec](docs/specs/) · [decisions (ADR)](docs/adr/) · [code rules](CLAUDE.md)

<a id="why"></a>

## Why it exists

Attacking has never been this cheap.

Today, an open-source tool with a language model takes a URL and finds on its own how to break in. Cloning a bank's page takes minutes. Registering a fake domain for the water utility, the power company or a digital wallet costs less than a lunch, and the same day it is already reaching people over WhatsApp.

Before, the time, effort and money an attack required did not pay off. **With AI, the math always favors the criminal.**

Companies have security teams, firewalls and insurance. Your mom does not. Neither do your grandfather, the corner shopkeeper or the young person buying their first phone. They are the easiest target, and they are who we want to protect.

**Proyecto Cóndor is that: a group of people who want to reduce fraud.**

<p align="center">
  <i>The Andean condor is the national bird of Colombia and Ecuador.<br>It flies high, sees far and looks after its territory.</i>
</p>

<a id="how-it-works"></a>

## How it works

Cóndor acts on two fronts at once.

```mermaid
flowchart LR
    A["New domains<br/>and reports"] --> B["Ingestion"]
    B --> C["AI analyzer"]
    C --> D[("Open threat<br/>database")]
    D --> E["Cóndor apps<br/>Android · iOS · PC"]
    D --> F["Automatic reports<br/>brands · Cloudflare · Google · prosecutors"]
    E -. "blocked domain<br/>(anonymous)" .-> B
```

| **Direct shield** | **Indirect effect** |
|---|---|
| A free app for Android, iOS and desktop that runs in the background. | Every detected threat is reported automatically. |
| Blocks phishing pages before they load. | The impersonated brand is notified. |
| Blocks downloads of viruses, trojans and fake installers. | It is reported to providers such as Cloudflare and Google so they block it at DNS and browser level. |
| Asks for nothing. Shows nothing. It just works. | A formal complaint is sent to the prosecutor's office. |

**We do not need millions of users.** With only a few people running Cóndor, every site we block for them is reported and ends up going down for everyone, with or without the app.

## Principles

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>Invisible</h3>
      Install it and forget it. No buttons, no panels, no scary alerts. The best protection is the one you do not have to understand.
    </td>
    <td width="50%" valign="top">
      <h3>Free, forever</h3>
      No subscriptions, no "premium" version, no ads. Nobody makes money from this.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h3>Your browsing is yours</h3>
      Checking happens on your device. Your history never leaves it; only the blocked malicious domain is reported, anonymously. If you opt in, the app also sends links from your SMS and unusual domains for review: never the message, the sender or the full address you visited.
    </td>
    <td valign="top">
      <h3>Open data</h3>
      Every blocked domain has a public source and evidence. Any internet provider, bank or company can use the database to protect their own people.
    </td>
  </tr>
  <tr>
    <td valign="top">
      <h3>Lightweight</h3>
      Built in Rust on the device to save battery, memory and data. Designed for the low-end phone, not the latest model.
    </td>
    <td valign="top">
      <h3>Focused</h3>
      Phishing and malware. Nothing else. Do one thing and do it very well.
    </td>
  </tr>
</table>

## Scope

| We do | We do not do (for now) |
|---|---|
| Block phishing sites | Fact-check news or fight disinformation |
| Block URLs that download viruses, trojans or fake APKs | Be a full antivirus |
| Report every threat automatically | Parental control or ad blocking |
| Publish the threat database, open and with evidence | Sell data, subscriptions or ads |
| Start in Colombia and Ecuador | Ask the user to do anything |

<a id="ecosystem"></a>

## The ecosystem

| Repository | What it holds | |
|---|---|---|
| [`condor-apps`](https://github.com/proyecto-condor/condor-apps) | Mobile apps for Android and iOS | |
| [`condor-desktop`](https://github.com/proyecto-condor/condor-desktop) | Desktop app for Windows, macOS and Linux | |
| [`condor-web`](https://github.com/proyecto-condor/condor-web) | Website: downloads, fraudulent site search, reports and companies | |
| [`condor-backend`](https://github.com/proyecto-condor/condor-backend) | Ingestion, AI analyzer, API and reporting system | **you are here** |
| [`condor-datos`](https://github.com/proyecto-condor/condor-datos) | The open threat database: every site with brand, date and source | |

<a id="roadmap"></a>

## Roadmap

Stages as of 2026-12-13. A box is checked only when it is finished and verifiable; "partial" lines say what exists.

- [ ] **Stage 0 · Foundations.** Technical spec, GitHub organization, repositories, rules and assigned issues. *Partial: spec, ADRs, rules and issues exist; the backend skeleton (boot, HTTP, database, CI) is not built ([#2](https://github.com/proyecto-condor/condor-backend/issues/2)).*
- [ ] **Stage 1 · Ingestion.** Detect newly registered domains that impersonate brands and store them in a central repository. *Partial: brand matching and the brand seed exist; no ingestion yet ([#6](https://github.com/proyecto-condor/condor-backend/issues/6)).*
- [ ] **Stage 2 · AI analyzer.** Visit each suspicious site and decide, with evidence, whether it is fraud or malware. *Not started ([#7](https://github.com/proyecto-condor/condor-backend/issues/7)).*
- [ ] **Stage 3 · Shield.** Apps for Android, iOS and desktop that block in the background, and a site to download them and check links. *Partial: shared Rust core in [`condor-apps`](https://github.com/proyecto-condor/condor-apps) and the site in [`condor-web`](https://github.com/proyecto-condor/condor-web) are being built; no app release. Signed lists are not built ([#9](https://github.com/proyecto-condor/condor-backend/issues/9)).*
- [ ] **Stage 4 · Reporting.** Automatic reports to brands, providers and authorities, and a public subscription so any company receives its brand's alerts. *Partial: reporting and subscription use cases are merged with fake providers; no routes or scheduling yet ([#10](https://github.com/proyecto-condor/condor-backend/issues/10), [#11](https://github.com/proyecto-condor/condor-backend/issues/11)).*
- [ ] **Stage 5 · Allies.** Companies, internet providers and institutions that integrate the open database. *Not started. The open data itself is published in [`condor-datos`](https://github.com/proyecto-condor/condor-datos).*

<a id="join-in"></a>

## Join in

- **Code.** Pick an issue labeled `bienvenida` and read the [project rules](CONTRIBUTING.md) (in Spanish).
- **Report a fake site.** Open an issue in [`condor-datos`](https://github.com/proyecto-condor/condor-datos/issues/new/choose) with the defanged URL: `hxxps://sitio-falso[.]com`.
- **Is your company impersonated?** You will soon be able to subscribe to your brand's alerts. Meanwhile, open an issue and we will contact you.
- **Spread the word.** Tell someone. The next victim may be in your family.

## Security

Found a vulnerability? Do not open a public issue: follow our [security policy](SECURITY.md).

## License

[MIT](LICENSE). Use it, improve it and share it.

---

<p align="center">
  <img src=".github/assets/logo.svg" width="96" alt="Cóndor"><br>
  <sub>Made in the Andes by people who believe in <b>un mundo sin fraude</b>.</sub>
</p>
