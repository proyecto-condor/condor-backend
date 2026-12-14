# `tests`

Each case's unit and e2e tests live in its folder (`app/<context>/<case>/tests/`). Only what crosses contexts goes here:

| Folder | What goes here |
|---|---|
| [`flows/`](flows/) | Full flows: candidate → confirmed threat → signed list → report. Not built yet. |
| [`fixtures/`](fixtures/) | **Simulated** phishing sites (static HTML) and recorded provider responses. Reserved domains only (`*.test`, `example.com`). Never real malware: hashes only. The sites exist; recorded responses do not. |
