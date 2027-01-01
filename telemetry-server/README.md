# create-kode telemetry server

Cloudflare Worker + D1 endpoint for anonymous `create-kode` telemetry. This folder is not part of the npm package (`package.json` `files` is an allowlist).

- Endpoint: `POST https://t.kode.arsadi.my.id/v1/events`
- Database: Cloudflare D1, binding `DB`
- Cron: daily at `17 3 * * *` UTC (`scheduled()` runs rollup, then retention)
- Processor: Cloudflare. No other vendors, no containers, no Postgres.

## Layout

```
src/index.js        Worker fetch router, body limit, rate limit binding, scheduled handler
src/validate.js     manual 20-field contract validation
src/rollup.js       daily rollup and 12-month raw retention
migrations/         D1 migrations
sql/metrics-weekly.sql  weekly metrics queries
test/               Vitest tests in workerd with local D1
wrangler.toml       Worker, D1 binding, cron, custom domain, logging off
```

## Local setup and tests

```bash
cd telemetry-server
pnpm install
pnpm test
```

Tests run inside workerd with a local D1 database. They apply `migrations/0001_init.sql` and never call production.

Apply migrations to the local D1 database:

```bash
pnpm migrate:local
```

Create the production database and apply migrations from zero:

```bash
wrangler d1 create create-kode-telemetry
# Copy the printed database_id into wrangler.toml, then:
pnpm migrate:remote
```

The migration uses `CREATE TABLE IF NOT EXISTS` and is safe to repeat.

## Endpoint contract

- Only `POST /v1/events`, with no query string and `Content-Type: application/json`.
- Body limit is 4096 bytes, enforced from `Content-Length` and while streaming.
- The 20-field `create_run` payload is validated manually (types, enums, tokens, `choices` max 8 pairs, UUID v4, semver, integer limits, `errorCode`/`outcome` cross rules). Unknown fields, missing fields, and bad `null` values are rejected.
- Responses: `204` on insert, `400` invalid JSON or payload, `405` wrong method, `413` body too large, `415` wrong content type, `429` rate limited, `503` database failure. Error bodies are generic codes and never echo the payload.
- The application logs nothing about requests. No IP, header, User-Agent, body, query, raw error, or SQL parameter is written to D1 or to logs.

## D1 schema and retention

- `events` stores raw events with server-set `created_at` (epoch UTC seconds). It has no IP, header, User-Agent, or URL columns.
- `daily_counts`, `daily_choices`, and `daily_active` store daily aggregates. Primary keys prevent duplicate rollups; they hold no anonymous IDs.
- `daily_active.day` is also the "rollup complete" marker for that day.
- `scheduled()` first rolls up every completed UTC day that has raw events and no marker, using one atomic `batch()` per day (delete + insert/upsert for that day). It then deletes raw events older than 12 months in batches of 500 rows, and only for days that have a `daily_active` row. A failed rollup leaves the raw rows in place.
- Rollup is idempotent: rerunning it skips days that already have a marker, so aggregates never double and old days are not recomputed after raw deletion.
- `active_30d` for day D counts distinct `anonymous_id` values with any event in the 30-day window ending at the end of D.

D1 Time Travel is short and is not a long-term backup of raw events. Export aggregates if you need history.

## Weekly metrics

`sql/metrics-weekly.sql` contains six SQLite queries. Weeks use `strftime('%Y-%W', day)` on UTC days (Monday is the first day of the week). Definitions:

- Successful non-CI runs per week: `outcome = 'success' AND ci = 0`, summed from `daily_counts`.
- Anonymous IDs active 30 days per week: latest `active_30d` snapshot within the week from `daily_active` (works after raw events are deleted).
- Template share: proportion of successful non-CI runs per template.
- Success rate per OS and package manager: `success / all runs` in that group.
- Top errorCode: failure counts for `outcome = 'failed'`.
- Choice usage per template: summed pair counts from `daily_choices`.

## Production setup checklist

Not all Cloudflare settings live in this repository:

1. `wrangler d1 create create-kode-telemetry`, then set the real `database_id` in `wrangler.toml` for the deploy (keep the placeholder out of version control).
2. `pnpm migrate:remote`.
3. `wrangler deploy` (or `pnpm deploy`), with the custom domain `t.kode.arsadi.my.id` and TLS active.
4. Confirm the Cron Trigger `17 3 * * *` UTC is registered and run it once; check that it finishes without error.
5. Turn off Logpush and Workers Logs for the Worker (`[observability] enabled = false` is in `wrangler.toml`; Logpush is account-level, so disable it in the Cloudflare dashboard). Do not add `console.log` calls that print headers, IPs, bodies, queries, or raw errors.
6. Add a Cloudflare WAF rate limiting rule for `POST /v1/events` (for example 60 requests per minute per IP, action block with 429).
7. If your plan does not include WAF rate limiting, uncomment the `[[ratelimits]]` binding in `wrangler.toml` and add `RATE_LIMITER` to the Worker bindings. The Workers rate limiting binding is approximate and per location. The Worker uses the transient `cf-connecting-ip` header only as the limiter key and never stores it in D1 or in logs.
8. Smoke test production with invalid requests only (`400`, `405`, `413`, `415`, `429`). Do not send fake valid events; verify real events through the aggregate queries.
9. Verify a D1 schema matches the files in `migrations/`, and that no IP or header data appears in D1 or logs.

Cloudflare still processes IP addresses at its edge and WAF. That cannot be removed and is documented in the root README Telemetry section.

## Alerts and limits

There is no dashboard. Use the weekly metrics queries against D1. Worker errors return generic codes and log nothing sensitive; monitor Cloudflare analytics for 5xx counts at the edge.
