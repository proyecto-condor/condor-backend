# `infra/deploy`

How `condor-api` runs on a single Ubuntu server behind nginx, served at `https://judare.com/condor/api/`. No IPs or credentials here: they live on the server.

| File | What it is |
|---|---|
| [`condor-api.service`](condor-api.service) | systemd unit: `/var/www/condor/back`, `node --env-file=.env dist/server.js`, `Restart=always`. |
| [`nginx-condor-api.conf`](nginx-condor-api.conf) | `location /condor/api/` for the judare.com server block. Strips the prefix, drops client IPs, no access log, 300 KiB body cap, per-client rate limit. |
| [`nginx-condor-api-zone.conf`](nginx-condor-api-zone.conf) | The `limit_req_zone` the location uses (http context). |
| [`../../.env.example`](../../.env.example) | Every setting the API reads. |

## Settings

| Variable | Required | Default | Notes |
|---|---|---|---|
| `DATABASE_URL` | yes | — | `postgres://condor:<password>@127.0.0.1:5432/condor` |
| `PORT` | no | `4300` | |
| `HOST` | no | `127.0.0.1` | Keep it on localhost: only nginx talks to it. |
| `BASE_PATH` | no | empty | Empty with the nginx file above (nginx strips `/condor/api`). Set `/condor/api` only if the proxy forwards the prefix. |
| `CORS_ORIGINS` | no | `https://judare.com` | Comma-separated origins. |

The process refuses to start when a setting is invalid and names the setting (never its value). Routes are `/<context>/<case>` inside the API, so the public URL is `https://judare.com/condor/api/<context>/<case>`.

## First install

Requires Node 22+ (the server has Node 24 under nvm) and pnpm.

1. **Postgres 16+, bound to localhost.** On Ubuntu 24.04, `postgresql` is 16. On older releases, add the PGDG repository first (`sudo apt install -y postgresql-common && sudo /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh`).

   ```sh
   sudo apt update && sudo apt install -y postgresql
   sudo -u postgres psql -c "SHOW listen_addresses;"   # must be localhost
   sudo -u postgres createuser --pwprompt condor        # choose a long random password
   sudo -u postgres createdb --owner condor condor
   ```

2. **Code and build.**

   ```sh
   sudo mkdir -p /var/www/condor && sudo chown fosebad: /var/www/condor
   git clone https://github.com/proyecto-condor/condor-backend.git /var/www/condor/back
   cd /var/www/condor/back
   pnpm install --frozen-lockfile    # dev dependencies are needed: the build uses esbuild
   pnpm build                        # dist/server.js, dist/migrate.js, dist/seed-brands.js
   ```

3. **Settings.**

   ```sh
   cp .env.example .env && chmod 600 .env
   # edit .env: DATABASE_URL=postgres://condor:<password>@127.0.0.1:5432/condor
   ```

4. **Schema and brands.** Both are idempotent; run them from the repo root.

   ```sh
   node --env-file=.env dist/migrate.js       # or: pnpm db:migrate
   node --env-file=.env dist/seed-brands.js   # official domains, so they are never taken as candidates
   ```

5. **Service.**

   ```sh
   sudo cp infra/deploy/condor-api.service /etc/systemd/system/
   sudo systemctl daemon-reload && sudo systemctl enable --now condor-api
   systemctl status condor-api && journalctl -u condor-api -n 20
   curl -s http://127.0.0.1:4300/health
   ```

6. **nginx.**

   ```sh
   sudo cp infra/deploy/nginx-condor-api-zone.conf /etc/nginx/conf.d/condor-api-zone.conf
   # in the judare.com server block (the one with listen 443):
   #   include /var/www/condor/back/infra/deploy/nginx-condor-api.conf;
   sudo nginx -t && sudo systemctl reload nginx
   ```

7. **Checks from outside.**

   ```sh
   curl -s https://judare.com/condor/api/health
   # {"ok":true,"data":{"status":"ok","db":"ok"},"error":null,"meta":{}}
   curl -s -o /dev/null -w '%{http_code}\n' https://judare.com/condor/api/nope            # 404
   curl -s -X POST -H 'Content-Type: application/json' -d '{}' \
     https://judare.com/condor/api/ingestion/submit-candidates                            # 400
   curl -s -X OPTIONS -H 'Origin: https://judare.com' -D - -o /dev/null \
     https://judare.com/condor/api/ingestion/submit-candidates | grep -i access-control   # CORS
   ```

## Update

```sh
cd /var/www/condor/back
git pull --ff-only
pnpm install --frozen-lockfile && pnpm build
node --env-file=.env dist/migrate.js
node --env-file=.env dist/seed-brands.js   # only when config/brands changed
sudo systemctl restart condor-api && curl -s http://127.0.0.1:4300/health
```

## Not covered yet

Backups and restore of the database, the worker and scheduler processes, and docker images ([#3](https://github.com/proyecto-condor/condor-backend/issues/3)).

## Automatic deploy

`.github/workflows/deploy.yml` deploys `main` to the OVH server every time CI passes on a push to `main`, and can be run by hand (Actions › Deploy › Run workflow).

- GitHub connects over SSH as `fosebad` with a key that can only run `/usr/local/bin/condor-deploy back` (a forced command in `authorized_keys`, no shell, no forwarding). The script pulls `main`, builds and publishes, runs the migrations and the brand seed, restarts `condor-api` (the only command `fosebad` may run with sudo) and fails if `/health` does not answer. One deploy at a time (`flock`).
- Repo secrets: `DEPLOY_SSH_KEY` (private key), `DEPLOY_KNOWN_HOSTS` (the server's ed25519 host key), `DEPLOY_HOST`, `DEPLOY_USER`.
- To revoke it, delete the `github-actions-condor-deploy` line from `/home/fosebad/.ssh/authorized_keys` on the server.
