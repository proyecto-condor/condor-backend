# Spec 0001 · `condor-backend` · First scope

> **Status:** draft · **Overview:** [README](../../README.md) · **Architecture:** [architecture.md](../architecture.md)

## 1. Goal

Detect phishing and malware sites that impersonate brands from Colombia (and later Ecuador), confirm them with evidence, deliver them signed to the apps and report them so they go down.

## 2. Out of scope

Disinformation, end-user accounts, dashboards for the public, analysis of files already downloaded, countries other than CO/EC.

## 3. Requirements by context

### 3.1 `brands`

| ID | Requirement |
|---|---|
| BR-1 | Seed of 20–30 Colombian brands from `config/brands/*.yaml`: banks, wallets, utilities, public procedures (DIAN, SIMIT, RUNT). |
| BR-2 | Each brand has official domains; **an official domain is never blocked**, even if the analyzer says otherwise. |
| BR-3 | `match` returns brand and score for a given domain (keywords, typosquatting, homoglyphs, suffixes). |

### 3.2 `ingestion`

| ID | Requirement |
|---|---|
| IN-1 | Read Certificate Transparency in real time and create candidates for domains that match a brand (score ≥ configurable threshold). |
| IN-2 | Process a list of newly registered domains (NRD) once a day. |
| IN-3 | Import URLs from public malware feeds relevant to CO/EC. |
| IN-4 | Receive community reports (`POST /ingestion/community`) with captcha and a per-IP limit. |
| IN-5 | Deduplicate: a domain is not analyzed again within the re-evaluation window. |
| IN-6 | Receive opt-in candidates from the apps (`POST /ingestion/submit-candidates`): SMS links and rare visited domains, without IP or identifiers; official domains are never stored ([ADR 0010](../adr/0010-opt-in-candidate-intake-from-apps.md)). |

### 3.3 `analysis`

| ID | Requirement |
|---|---|
| AN-1 | Visit each candidate in an isolated browser (no internal network, no credentials, maximum time per visit) and store screenshot, HTML, redirects, forms, certificate and RDAP. |
| AN-2 | Classify as `phishing` · `malware` · `legitimate` · `unsure`, with confidence (0–1) and a readable explanation. |
| AN-3 | High confidence → confirmation candidate; medium → human review queue; low → discarded and re-evaluated later. |
| AN-4 | **First scope: every confirmation goes through a human** (`(review)/decide`). |
| AN-5 | Re-visit "dormant" domains (no content yet) at 24 h, 72 h and 7 days. |

### 3.4 `threats`

| ID | Requirement |
|---|---|
| TH-1 | States `suspected → confirmed → down \| false_positive`, only through valid transitions. |
| TH-2 | Each threat stores sources, evidence, brand, country and dates (`first_seen`, `confirmed_at`, `down_at`). |
| TH-3 | Public appeals (`(appeals)/create`). A confirmed false positive leaves the lists in the next publication and is resolved in < 24 h. |

### 3.5 `distribution` · contract with the apps

| ID | Requirement |
|---|---|
| DI-1 | Each catalog change generates a new version of the list, signed with Ed25519. |
| DI-2 | Format: normalized domains → SHA-256 → first 8 bytes (`u64`). List sorted for binary search. |
| DI-3 | `POST /distribution/delta` with `{ fromVersion }` → `{ version, added: u64[], removed: u64[], signature }`. If the delta is too large or the version is unknown, it responds with a full snapshot. |
| DI-4 | `POST /distribution/signal` with `{ signals: [{ hash, hour }] }`. No device ID. **The IP is not stored**; only the country is derived and then discarded. |
| DI-5 | Apps must be able to live without the backend: if there is no response, they keep using the last list. |

### 3.6 `reporting`

| ID | Requirement |
|---|---|
| RE-1 | For each confirmed threat, plan destinations: brand, Google Safe Browsing, Cloudflare (if applicable), registrar and hosting (via RDAP/IP), authority (Fiscalía/ColCERT in CO, EcuCERT in EC). |
| RE-2 | Each report carries evidence and the defanged URL in the human text. |
| RE-3 | Limit on submissions per destination per day. First scope: reports go out only for threats confirmed by a human. |
| RE-4 | `track` re-checks every 6 h and marks `down` when the site stops responding; this is how impact is measured. |

### 3.7 `subscriptions`

| ID | Requirement |
|---|---|
| SU-1 | Anyone subscribes to a brand by email or webhook; verified before anything is sent. |
| SU-2 | Signed (HMAC) webhooks with retries. |
| SU-3 | Public per-brand feed (JSON). |

### 3.8 `open-data`

| ID | Requirement |
|---|---|
| OD-1 | Daily export of the catalog (CSV and JSON) to the public `condor-datos` repository, with the schema that repository defines. |
| OD-2 | Malware binaries are never published, only hashes. |

## 4. Non-functional requirements

| Topic | Target |
|---|---|
| Detection | From domain registered to list published: < 24 h (first-scope goal). |
| False positives | < 0.1 % of what is listed. |
| Privacy | Zero user history. No IPs in logs or in the database. The only exception is IN-6, opt-in on the device: a domain (and for SMS a link) with its hour, never tied to a person. |
| Security | Signing key outside the API server. Isolated sandbox. `gitleaks` in CI. |
| Operations | Everything runs with `docker compose`. Daily backup of Postgres and evidence. |

## 5. Acceptance criteria for the first scope

1. A test domain that imitates a brand, with a new certificate, appears as a candidate in < 5 min.
2. The analyzer produces evidence and a verdict; a reviewer confirms it.
3. A test app receives the signed delta and blocks the domain.
4. The report to the brand and to Google is generated with evidence.
5. The day's export appears in `condor-datos`.
6. A valid appeal removes the domain from the next list.

## 6. Milestones

| Milestone | Contexts | Deliverable |
|---|---|---|
| M1 · Skeleton | `boot`, `infra/http`, `infra/db`, `config` | API and worker start with a name; CI with lint, typecheck, test and dependency-cruiser. |
| M2 · Detect | `brands`, `ingestion` | Real candidates from CT and NRD. |
| M3 · Decide | `analysis`, `threats` | Verdicts with evidence and human review. |
| M4 · Protect | `distribution` | Signed lists consumed by the apps. |
| M5 · Report | `reporting`, `subscriptions`, `open-data` | First site taken down by a Cóndor report. |

## 7. Open questions

1. LLM provider and budget per analysis (local model on the server?).
2. Threshold to automate confirmations without a human (after measuring).
3. Which identity reports to authorities and brands are sent from.
4. Free, stable NRD source for `.co` and `.ec`.
