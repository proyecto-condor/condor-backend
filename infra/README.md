# `infra` (deployment)

Not to be confused with `src/infra` (code adapters). This is how the backend is run.

**Status (2026-12-18):** [`deploy/`](deploy/) has the systemd unit, the nginx files and the steps to run `condor-api` on one Ubuntu server. `docker/`, `compose/` and backups are not built ([#3](https://github.com/proyecto-condor/condor-backend/issues/3)).

| Folder | What goes here |
|---|---|
| [`docker/`](docker/) | One Dockerfile per process plus one for the isolated browser. Minimal images, non-root user. |
| [`compose/`](compose/) | `compose.dev.yml` (everything local with fake providers) and `compose.prod.yml`. |
| [`deploy/`](deploy/) | Deployment (built), backups and restore (planned). No IPs or credentials. |
