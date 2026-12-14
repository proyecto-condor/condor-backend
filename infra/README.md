# `infra` (deployment)

Not to be confused with `src/infra` (code adapters). This is how the backend is run.

**Status (2026-12-13): not built yet.** Each folder holds only a README describing the plan; tracked in [#3](https://github.com/proyecto-condor/condor-backend/issues/3).

| Folder | What goes here |
|---|---|
| [`docker/`](docker/) | One Dockerfile per process plus one for the isolated browser. Minimal images, non-root user. |
| [`compose/`](compose/) | `compose.dev.yml` (everything local with fake providers) and `compose.prod.yml`. |
| [`deploy/`](deploy/) | Deployment, backups and restore. No IPs or credentials. |
