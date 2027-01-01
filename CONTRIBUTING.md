# Contributing

## Layout

```
bin/create-kode.js       shebang, Node version guard, imports src/index.js
src/index.js             prompts, flags, outro
src/args.js              argument parsing (no dependencies)
src/lib.js               pure helpers: slugs, tokens, env, ports, registry
src/scaffold.js          the pipeline: fetch, manifest, rewrite, env, install, setup, docker, git
templates.json           the registry that ships with the package
templates/<id>/          standalone starter templates (templates/next-payload, templates/laravel-react)
test/                    node:test, no test framework
telemetry-server/        Cloudflare Worker + D1 telemetry endpoint (not published to npm)
```

No build step. Plain ESM, run directly — keep it that way, it is why `pnpm create` starts instantly.

`test/setup-env.js` sets `KODE_TELEMETRY_DISABLED=1` for every test run so `pnpm test` never sends telemetry. CI sets the same variable. Tests for the telemetry client use an injected transport and never call the production endpoint.

Each template in `templates/` stays standalone. Keep its own `package.json`, `pnpm-lock.yaml` and `pnpm-workspace.yaml`. Do not add a root workspace for templates. The npm package only ships the CLI files listed in `package.json` `files`, so `templates/` is not published.

## Local development

```bash
pnpm install
node bin/create-kode.js --list
node bin/create-kode.js acme --from templates/next-payload --template next-payload --yes --no-docker
node bin/create-kode.js acme --from templates/laravel-react --template laravel-react --yes --no-docker
pnpm test
pnpm run check
```

`--from` copies a local directory and skips `node_modules`, `.next`, `.git`, `.turbo`, `test-results`, `vendor` (PHP), `.env` and `.scratch`. It is the fast loop for template work: no push, no tag, no network.

Local scaffold smoke test for the Next.js template:

```bash
node bin/create-kode.js /tmp/next-payload-smoke \
  --from templates/next-payload \
  --template next-payload \
  --yes --no-docker
```

Then install and build inside the scaffolded directory. The template build needs a reachable PostgreSQL database.

Local scaffold smoke test for the Laravel template:

```bash
node bin/create-kode.js /tmp/laravel-smoke \
  --from templates/laravel-react \
  --template laravel-react \
  --yes --no-docker
```

That test needs a reachable MySQL server unless you add `--docker`.

## Adding a template

1. Put the template in `templates/<id>/` in this repository. Keep its own lockfile and workspace file; do not add it to a root workspace.
2. Add `starter.json` at the root of the template (contract below).
3. Remove local-only files (`.env`, build outputs, `node_modules`) before committing.
4. Commit and merge the template to `main`.
5. Tag the release at the monorepo root with the template id, for example `next-payload-v0.1.5` or `laravel-react-v0.1.2`. The `<id>-vX.Y.Z` format keeps tags for different templates apart. Pin to tags, never to `main` — someone scaffolding in six months should get the tree you tested.
6. Add a row to `templates.json`.
7. Bump the package version and publish a patch. No CLI code changes.

To import an existing standalone template repository with its history:

```bash
git remote add tpl <template-repo-url>
git fetch --no-tags tpl
git subtree add --prefix=templates/<id> tpl <tag-commit-sha>
git remote remove tpl
```

Fetch without tags to avoid tag collisions. Change `starter.json` references from the old repository name to `arsadii/kode-starter`, and keep `replace` in sync so scaffolded output does not mention the template repository.

```json
{
  "id": "next-payload",
  "name": "Next.js + Payload + Clerk",
  "repo": "arsadii/kode-starter/templates/next-payload",
  "ref": "next-payload-v0.1.5"
}
```

`repo` is the `giget` source path inside the monorepo. `ref` must exist in `arsadii/kode-starter`. A missing tag fails the fetch loudly instead of silently shipping `main`, so push the tag before publishing a package that points at it.

## The `starter.json` contract

```json
{
  "id": "laravel-react",
  "requires": {
    "php": ">=8.3",
    "composer": ">=2",
    "node": ">=22",
    "mysql": "required"
  },
  "rewrite": [".env.example", "docker-compose.yml"],
  "replace": {
    "arsadii/kode-starter": "this repository"
  },
  "envSource": ".env.example",
  "choices": [
    {
      "key": "analytics",
      "prompt": "Analytics",
      "default": "posthog",
      "options": [
        { "value": "posthog", "label": "PostHog", "hint": "page views and session replay" },
        { "value": "none", "label": "Skip" }
      ]
    }
  ],
  "env": [
    { "key": "APP_NAME", "value": "__APP_NAME__" },
    { "key": "DB_CONNECTION", "value": "mysql" },
    { "key": "DB_PORT", "template": "__DB_PORT__" },
    { "key": "DB_DATABASE", "template": "__APP_SLUG__" },
    { "key": "DB_USERNAME", "value": "root" },
    { "key": "DB_PASSWORD", "value": "" },
    { "key": "GOOGLE_CLIENT_ID", "optional": true, "prompt": "Google client ID — enter to skip" },
    {
      "key": "VITE_POSTHOG_PROJECT_TOKEN",
      "optional": true,
      "when": { "analytics": "posthog" },
      "prompt": "PostHog project token — enter to skip"
    }
  ],
  "install": ["composer install --no-interaction", "pnpm install"],
  "setup": ["php artisan key:generate --ansi", "php artisan migrate --seed --force"],
  "dev": "composer run dev"
}
```

**`rewrite`** — files that get token substitution and `replace` substitutions. A listed file that does not exist only warns; a missing `starter.json` is a hard error.

**`replace`** — string substitutions applied to every `rewrite` file after token substitution. Use it for template-repo references that are correct while developing the template but wrong in a scaffolded app, such as an issue-tracker URL in the agent guides.

**`exclude`** — files or directories removed after copying. Entries must resolve inside the target. Use it for maintainer-only files that should not ship at all.

The CLI reads `starter.json` once and deletes it from the generated project, so it never appears in the scaffolded app or its first commit.

**`envSource`** — optional path to an env template such as `.env.example`. When declared and present, the CLI copies it to `.env` with owner-only permissions (`0600`), applies token and `replace` substitutions, and then merges the resolved `env` descriptor values over it. Keys not named in `env` keep their comments and formatting. If the declared file is missing, the CLI warns and falls back to descriptor-only `.env` output. Without `envSource`, only descriptor keys are written.

**`choices`** — optional select prompts asked before env keys. Each entry has a `key`, a `prompt`, an `options` list (`value`, `label`, optional `hint`), and an optional `default` value that must match one of the options (the first option is the default otherwise). In interactive runs the select prompt is shown with the default selected; non-interactive runs apply the default. Values are available to env descriptors through `when`.

**`env`** — one descriptor per key:

| Field | Meaning |
| --- | --- |
| `value` | Fixed value |
| `template` | Value with tokens substituted |
| `generate` | `hex16`, `hex32`, `uuid` or `base64` |
| `optional` | Skipped when empty instead of failing |
| `secret` | Prompt with a masked input |
| `prompt` | Question text, defaults to the key |
| `when` | Object of choice `key` → `value`; the descriptor is skipped unless every pair matches the selected choices |

**`install`** — ordered list of shell commands run in the target directory during dependency installation. When omitted, the CLI uses the package manager's `install` command. A failed command becomes a warning in the summary and the scaffold continues.

**`setup`** — ordered list of shell commands run after the env file is written and install finishes. Failures become warnings and do not crash the scaffold.

**`requires`** — declares stack requirements. `mysql` and `postgres` select the database engine and its default port (`3306` or `5432`). With `--docker`, the CLI probes a free port for the declared engine, substitutes the port tokens, and runs `docker compose up -d --wait`. Without `--docker`, port tokens resolve to the engine default. No database requirement means no Docker step.

**`dev`** — optional command string shown in the outro as the next step. Defaults to `<package manager> dev`.

**Tokens** — `__APP_SLUG__` (target directory name), `__APP_NAME__` (same), `__DB_PORT__` (probed free port for the declared database engine, or its default), `__POSTGRES_PORT__` (legacy alias; resolves to the database port so existing Postgres templates keep working).

## Rules for template authors

- MySQL templates: `docker-compose.yml` must publish `"__DB_PORT__:3306"` and set the database name and credentials consistently with `.env.example`, and must be listed in `rewrite`.
- Postgres templates: `docker-compose.yml` must publish `"__POSTGRES_PORT__:5432"` and set `POSTGRES_DB: __APP_SLUG__`, and must be listed in `rewrite`. `__DB_PORT__` also works.
- Leave optional keys empty in `.env.example`. A placeholder that looks valid can pass an app-side shape check and crash later.
- `.gitignore` must cover `.env`. The CLI appends it before the first commit, but doing it in the template is cleaner.
- Keep `package.json` `name` as anything; the CLI overwrites it with the slug.
- If the template is not a pnpm project, set `packageManager` in its `package.json`. The CLI reads it first, then falls back to the invoker.
- Keep stack-specific install and setup steps in `install` and `setup`; do not add template-id branches to the CLI.

## CI

`.github/workflows/cli.yml` runs `pnpm test` and `pnpm run check` on CLI changes. `.github/workflows/template.yml` runs for template changes and CLI changes. The `next-payload` job scaffolds `templates/next-payload` into a temporary directory with `--from`, installs dependencies, runs `generate:types`, lint and build against a PostgreSQL service. The `laravel` job scaffolds `templates/laravel-react`, installs dependencies, runs key generation, migrations and seeds against a MySQL service, runs the production build (which generates Wayfinder route files), then runs `composer ci:check`. Path filters cover both template folders; CLI changes trigger both jobs.

## Design rule

Anything stack-specific belongs in `starter.json`. If you are about to write `if (entry.id === "...")`, stop and put it in the manifest instead.

The Docker Compose and git steps stay in the CLI. Database engine choice comes from `requires.mysql` / `requires.postgres`, and stack-specific commands come from `install` / `setup` / `dev`.

## Telemetry endpoint

The Worker, D1 schema, rollup, and weekly metrics live in `telemetry-server/`. Its tests run with `cd telemetry-server && pnpm test` (Vitest with a local D1, no network). See `telemetry-server/README.md` for migrations and the production deploy checklist.

## Release 0.2.0 checklist

Order matters: deploy the server before publishing the CLI.

1. Create the production D1 database and set its real ID in `telemetry-server/wrangler.toml` (do not commit the real ID).
2. Deploy the Worker and apply D1 migrations to the remote database.
3. Enable the custom domain `t.kode.arsadi.my.id` with TLS, confirm the daily Cron Trigger (`17 3 * * *` UTC), turn off Logpush and Workers Logs, and add the WAF rate limit rule on `POST /v1/events`.
4. Smoke test production with invalid requests only (400/405/413/415/429). Never send fake valid events to the production database.
5. Verify `npm pack --dry-run` does not include `telemetry-server/`.
6. Run `pnpm test` and `pnpm run check`.
7. Publish `create-kode@0.2.0` and tag the release.
8. Verify with a clean config: the notice shows once, `KODE_TELEMETRY_DEBUG=1` prints a clean payload, and one real run appears in the weekly aggregate query.

Rollback and forward-fix:

- CLI regression: `npm dist-tag add create-kode@0.1.3 latest` (or publish a patch). Never unpublish.
- CLI must stop sending immediately: publish a patch with telemetry disabled, or change the endpoint Worker to return 204 without writing a row.
- Bad Worker deploy: `wrangler rollback` to the previous deployment. D1 Time Travel is short and is not a long-term raw backup; export aggregates if you need history.
- Retention/rollup bug: fix the SQL, run the scheduled job again. Rollups are idempotent and skip days already marked in `daily_active`.

## Before publishing

```bash
pnpm test
node bin/create-kode.js /tmp/acme --from templates/next-payload --template next-payload --yes --no-docker
npm pack --dry-run
npm publish --access public
cd /tmp && rm -rf smoke && pnpm create kode smoke --yes
```

Release prerequisites: push the pinned tags `next-payload-v0.1.5` and `laravel-react-v0.1.2` at the monorepo root before remote scaffolding uses the registry refs. Until then, verify with `--from templates/next-payload` or `--from templates/laravel-react`.

Test from the tarball, not the checkout. A missing `files` entry (`templates.json`, `src/`) only shows up there. Keep `CONTRIBUTING.md`, `README.md` and `LICENSE` in `files` so the package is self-describing. Check that `npm pack --dry-run` does not include `templates/`.
