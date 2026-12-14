# `infra/providers`

One folder per provider. Each one brings:

- the adapter that implements the port,
- a **fake** selectable by configuration (tests never call the real service),
- `docs/` with what we know about the provider (limits, formats, errors).

An uncertain external result is re-checked and left pending, never a final error. Plain REST before a heavy SDK.

| Provider | What for |
|---|---|
| [`ct-logs`](ct-logs/) | Certificate Transparency stream (newly issued TLS certificates). Planned. |
| [`nrd`](nrd/) | Download of daily lists of newly registered domains. Planned. |
| [`urlhaus`](urlhaus/) | Public feed of URLs that distribute malware. Planned. |
| [`browser-sandbox`](browser-sandbox/) | Headless browser (Playwright) in an isolated container, with no access to the internal network or credentials. Planned. |
| [`llm`](llm/) | Language model to classify sites. Swappable provider. Planned. |
| [`evidence-storage`](evidence-storage/) | Stores evidence screenshots and HTML (disk or object storage). Planned. |
| [`rdap`](rdap/) | RDAP/WHOIS lookup: registrar, creation date, abuse contact. **Implemented** (real + fake + docs). |
| [`signer`](signer/) | Ed25519 signing of the lists. The private key lives outside the repository and the API server. Planned. |
| [`smtp`](smtp/) | Sending email (reports, alerts, verifications). **Implemented** (real + fake + docs). |
| [`webhooks`](webhooks/) | Sending signed webhooks to subscribers. **Implemented** (real + fake + docs). |
| [`google-safe-browsing`](google-safe-browsing/) | URL reports to Google Safe Browsing. **Implemented** (real + fake + docs). |
| [`cloudflare`](cloudflare/) | Abuse reports to Cloudflare. **Implemented** (real + fake + docs). |
| [`reachability`](reachability/) | Checks whether a site stopped responding, for `reporting/track`. **Implemented** (real + fake + docs). |
| [`github-export`](github-export/) | Publishes the exports to the `condor-datos` repository. Planned. |
| [`public-network`](public-network/) | Rejects non-public addresses before any outbound call (used by webhooks and reachability). **Implemented.** |
