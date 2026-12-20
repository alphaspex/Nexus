# Runtime Transcript — srv-core (UNEXECUTED HARNESS)

Status: PARTIAL — harness shipped as executable files; no Docker/Postgres execution transcript exists yet.

## Environment (intended)
- Local Docker + docker-compose plugin, free/local only, no Redis/workers/paid disk.
- Repo root preserved: `pages/` and `server/` not moved.
- Existing `render.yaml`/`Dockerfile`: single Render Docker web service + free PostgreSQL, env `DATABASE_URL`, `SESSION_SECRET`, optional `DB_CREATED_AT`, healthcheck `GET /api/health` with DB-down 503 degraded semantics, no in-memory/filesystem fallback.
- Render 503 healthcheck behavior: UNKNOWN — not confirmed from frozen context; left as documented degraded semantics.

## Exact commands (to execute)
```sh
docker compose -f docker-compose.runtime.yml up --build -d
docker compose -f docker-compose.runtime.yml logs -f
curl -i http://localhost:8000/api/health
# DB-up expect 200; then stop db to observe degraded path:
docker compose -f docker-compose.runtime.yml stop db
curl -i http://localhost:8000/api/health
# expect 503 degraded, no fallback
docker compose -f docker-compose.runtime.yml start db
```

## Coverage checklist (requires live run)
- [ ] Postgres boot and migrations from empty database
- [ ] GET /api/health DB-up 200 and DB-down 503
- [ ] POST /api/auth/register, login, GET /api/auth/me, POST /api/auth/logout incl. duplicate 409, invalid 401, expired/revoked 401
- [ ] Cross-org spoofing denial via orgId mismatch on orgs-get, members-list, config-get, audit-list
- [ ] POST /api/orgs/:orgId/switch path-param-only, multi-org success and non-member denial
- [ ] Removed-member denial on org-scoped routes
- [ ] Per-mutating-route role denial matrix
- [ ] Last-owner protection 409/422 as implemented
- [ ] PATCH config prefixed-keys-only + GET round-trip
- [ ] Audit append-only + no update/delete route (404/405)

## Result
UNEXECUTED in-agent: no environment/transcript available. Do not claim verified exit without filling this file with dated commands, HTTP requests, status codes, and responses.
