# create-kode

Kode CLI is a really fast market validation starter. It gets you from an offer idea to a live product test in one command — with a product that looks ready, users in from day one, and analytics that show what people actually do.

Use Kode when you want to learn whether people will pay before committing to the full build:

- **Your agent builds consistent UI.** Start from prebuilt screens, components, and a design-system catalog your agent can extend instead of inventing new patterns on every request.
- **Get users in from day one.** Sign-up, sign-in, a protected dashboard, and real settings are ready when you are — or leave auth off until the product needs accounts.
- **See what people actually do.** Track visits, sign-ups, logins, and clicks, with masked session replay and server-side auth events behind a provider-agnostic analytics layer.

Two starters are available today and more are shipping fast:

- **Next.js + Payload + Clerk** — App Router marketing site, optional Clerk auth, optional PostHog analytics, a mocked dashboard and a design-system catalog.
- **Laravel + React** — Laravel Fortify auth, optional Google sign-in, optional PostHog analytics, a mocked dashboard and a Base UI design-system catalog.

```bash
pnpm create kode
```

Any package manager works — the package is `create-kode`:

```bash
npm create kode@latest
yarn create kode
bun create kode
```

With npm, put create-kode flags after `--` so npm forwards them instead of parsing them itself:

```bash
npm create kode@latest my-app -- --template laravel-react --docker
```

## Quick start

```bash
pnpm create kode my-app
cd my-app
pnpm dev
```

You answer a few things: which stack, where to put it, which analytics provider to use (PostHog is selected by default; choose Skip to disable it), and any optional API keys. The rest is automatic: download a pinned template, generate `.env`, install dependencies, run the template's setup steps, and make the first commit. Pass `--docker` to also start the template database.

Choose the Laravel stack directly:

```bash
pnpm create kode my-app --template laravel-react
# npm needs -- before flags:
npm create kode@latest my-app -- --template laravel-react
```

## Requirements

| | |
| --- | --- |
| Node.js | 22 or newer |
| PHP 8.3 and Composer 2 | required for `laravel-react` |
| pnpm, npm, yarn or bun | required for dependencies |
| MySQL 8 | required for `laravel-react`, unless you use `--docker` or your own server |
| Docker | optional, only for `--docker` |

Databases are not started by default. Pass `--docker` to run the template database in Compose (MySQL for `laravel-react`, Postgres for `next-payload`). Without `--docker`, point the template's database settings at a server you already run.

## Templates

| id | name | repo | ref |
| --- | --- | --- | --- |
| `next-payload` | Next.js + Payload + Clerk | `arsadii/kode-starter/templates/next-payload` | `next-payload-v0.1.5` |
| `laravel-react` | Laravel + React | `arsadii/kode-starter/templates/laravel-react` | `laravel-react-v0.1.2` |

The bundled templates live in this repository under `templates/next-payload` and `templates/laravel-react`. Run `pnpm create kode --list` to see the current registry.

## What you get

Every Kode starter is built around the outcomes of a real market test:

- **A credible first impression.** A polished marketing site and pricing page ready to rewrite around your offer — so you can ask for the sign-up with a straight face.
- **A product people can try.** A mocked dashboard with charts, tables, settings, and account flows so the test feels like a real product before the backend exists.
- **Users in from day one.** Working account flows and a protected dashboard. Auth is optional and off by default, so the app still boots without keys.
- **Behavior you can see.** Optional PostHog analytics with page views, autocapture, masked session replays, and server-side registration/login/logout events. Leave tokens blank and nothing is sent anywhere.
- **Consistent UI for your agent.** A public design-system catalog plus working screens and patterns your agent can extend, so new pages keep looking like the rest of the product.

### Next.js + Payload + Clerk

- A marketing site in the Next.js App Router.
- Payload CMS for content, with the admin UI wired up.
- Clerk authentication, optional and off by default.
- PostHog analytics with page views, autocapture, and session replay, optional and off by default.
- A dashboard with mocked data, so the app is usable before you have a backend.
- A design-system catalog for checking components in isolation.

### Laravel + React

- A Kode-branded marketing home and pricing page with Inertia and React.
- Laravel Fortify authentication with optional Google sign-in.
- PostHog analytics with page views, autocapture, masked session replay, and server-side registration/login/logout events, optional and off by default.
- A mocked dashboard with items CRUD and real account settings.
- A public Base UI design-system catalog.

## The prompts

```
┌  create-kode
│
◇  Which stack?
│  ● Next.js + Payload + Clerk
│  ○ Laravel + React
│
◇  Where should we create it?
│  my-app
│
◇  Analytics
│  ● PostHog (page views, autocapture, session replay)
│  ○ Skip (disable analytics)
│
◇  Optional keys (press enter to skip)
│
└  Done. Next: cd my-app && pnpm dev
```

The analytics choice defaults to PostHog and asks for its project token; choose Skip to omit analytics setup entirely. Press enter on optional keys to skip them. Ctrl-C at any prompt leaves nothing behind.

## Options

| Flag | Default | Meaning |
| --- | --- | --- |
| `[dir]` | `my-app` | Target directory; its name becomes the project slug |
| `-t, --template <id>` | first in the registry | Skip the stack prompt |
| `--ref <git-ref>` | the pinned tag | Use a different tag, branch or commit |
| `--from <dir>` | none | Copy a local directory instead of fetching |
| `-y, --yes` | off | No prompts; accept every default |
| `-f, --force` | off | Replace a non-empty target directory (never the current directory or its parent) |
| `--no-install` | install on | Skip dependency installation |
| `--docker` | off | Start the template database with `docker compose up` — MySQL (3306) for `laravel-react`, Postgres (5432) for `next-payload`, each on a free port |
| `--no-docker` | | Accepted for backward compatibility; does nothing |
| `--no-git` | git on | Skip `git init` and the first commit |
| `--no-telemetry` | telemetry on | Disable anonymous telemetry for this run (also `--telemetry=false`) |
| `-l, --list` | | List available templates and their pinned refs |

The template is fetched and prepared in a temporary directory first. If the fetch or any template check fails, the existing target stays untouched. `--force` refuses to replace the current directory or one of its parents, even if that directory is not empty.

Running non-interactively, for scripts and CI:

```bash
pnpm create kode acme --template next-payload --yes
pnpm create kode acme --template laravel-react --yes --no-docker
npm create kode@latest acme -- --template laravel-react --yes --no-docker
```

## Optional keys

### Clerk (Next.js stack)

The starter boots with no Clerk keys. Add them to `.env` when you want auth:

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

Until then, sign-in and the user menu render a placeholder instead of breaking the page. The keys must be real: a dummy value that merely starts with `pk_` passes the app-side shape check and then fails at runtime.

### Google sign-in (Laravel stack)

Leave `GOOGLE_CLIENT_ID` empty to hide the Google button. Set it to a Google OAuth Web client ID to enable Google Identity Services sign-in.

### PostHog (both stacks)

Interactive scaffolding asks for an analytics provider with PostHog selected by default; choose Skip to omit it. Leave the PostHog project token empty to disable analytics completely. Set it to enable page views, autocapture, and session replay with masked inputs:

```bash
# Next.js + Payload + Clerk
NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN=phc_...
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com

# Laravel + React
VITE_POSTHOG_PROJECT_TOKEN=phc_...
VITE_POSTHOG_HOST=https://us.i.posthog.com
```

`*_POSTHOG_HOST` is optional and defaults to `https://us.i.posthog.com`; use `https://eu.i.posthog.com` for EU Cloud. The Next.js template excludes Payload `/admin` from analytics. Enable session replay in the PostHog project settings if it is not already on.

The Laravel template also captures server-side registration, login, and logout events through the PostHog Laravel SDK. The server reads `POSTHOG_PROJECT_TOKEN` and `POSTHOG_HOST`, falling back to the `VITE_` values so the single token above enables both browser and server analytics. Set `POSTHOG_ENABLED=false` to disable server events only.

Both templates put analytics behind small provider-agnostic contracts. In the browser, app components use the `lib/analytics/` facade (`captureAnalyticsPageView`, `identifyAnalyticsUser`, `resetAnalyticsUser`, `captureAnalyticsEvent`). In Laravel, server listeners depend on `App\Analytics\AnalyticsProvider`. Swapping tools means writing a new adapter and updating configuration/bindings, not touching pages, layouts, controllers, or listeners.

## After scaffolding

### Next.js + Payload + Clerk

```bash
cd my-app
pnpm dev
```

| Route | What it is |
| --- | --- |
| `/` | Marketing homepage |
| `/pricing` | Pricing page |
| `/dashboard` | Mocked dashboard |
| `/design-system` | Component catalog |

With `--docker`, Postgres runs in Docker on a free port the CLI picked, and `.env` matches it. `docker compose ps` shows it; `docker compose down` stops it. Without `--docker`, no container is started; set `DATABASE_URL` in `.env` to your own Postgres.

### Laravel + React

The scaffold writes a complete `.env`, installs Composer and pnpm dependencies, generates `APP_KEY`, and runs migrations and seeds.

```bash
cd my-app
composer run dev
```

| Route | What it is |
| --- | --- |
| `/` | Marketing homepage |
| `/pricing` | Pricing page |
| `/design-system` | Public component catalog |
| `/login`, `/register` | Authentication pages |
| `/dashboard` | Mocked dashboard overview |
| `/dashboard/items` | Mocked items list and CRUD |
| `/settings/profile`, `/settings/security`, `/settings/appearance` | Account settings |

With `--docker`, MySQL runs in Docker on a free port the CLI picked, and `.env` and `docker-compose.yml` match it. Without `--docker`, no container is started; start your own MySQL server (default `127.0.0.1:3306`, user `root`, empty password) or update `DB_*` in `.env`. If MySQL is not reachable, start it or edit `.env` before running migrations.

## Telemetry

`create-kode` sends one anonymous `create_run` event per run, at the end of the run. Telemetry never changes the CLI output, its warnings, or its exit code. A process that is killed is not recorded.

### What is sent

Every event has exactly these 20 fields:

| Field | Meaning |
| --- | --- |
| `schema` | Event schema version, `1` |
| `anonymousId` | Random UUID v4 stored in the local config file |
| `outcome` | `success`, `failed`, or `cancelled` |
| `step` | Active step: `target`, `fetch`, `manifest`, `choices`, `env`, or `write` |
| `errorCode` | Fixed error enum on `failed`, otherwise `null` |
| `template` | Template ID from `templates.json`, or `custom` |
| `templateRef` | Template ref from `templates.json`, or `custom` when `--ref` is used or the template is unknown |
| `choices` | Up to 8 key/value pairs from the template's `choices` options (for example `analytics: posthog`) |
| `install` | `ok`, `failed`, or `skipped` |
| `setup` | `ok`, `failed`, or `skipped` |
| `docker` | `ok`, `failed`, or `skipped` |
| `git` | `ok`, `failed`, or `skipped` |
| `durationMs` | Whole run time from start, including time spent in prompts |
| `cliVersion` | Version of `create-kode` |
| `node` | Node.js major version |
| `os` | `process.platform` value, for example `darwin`, `linux`, or `win32` |
| `arch` | `process.arch` value, for example `arm64` or `x64` |
| `pm` | Package manager that started the CLI: `pnpm`, `npm`, `yarn`, `bun`, or `unknown` |
| `interactive` | `true` when prompts are on (`!flags.yes && stdout.isTTY`) |
| `ci` | `true` when `CI` is set and is not empty, `0`, or `false` |

`pm` is the package manager of the caller, read from `npm_config_user_agent` at the start of the run. `unknown` is used when that variable is missing.

`install`, `setup`, `docker`, and `git` are `skipped` when the step was not requested, does not apply, or was not reached. A step is `failed` when any of its commands failed, even if a later command succeeded. A failed install, setup, docker, or git step is only a warning; the run still ends with `outcome: success`.

What is **never** sent: project or directory names, filesystem paths, user names, environment values or secrets, raw error messages, stack traces, raw `--ref` values, raw CLI arguments, HTTP headers, IP addresses, User-Agent, or URLs.

### Opt out

Telemetry is off when any of these is true (highest priority first):

1. `--no-telemetry` or `--telemetry=false` flag.
2. `DO_NOT_TRACK=1`.
3. `KODE_TELEMETRY_DISABLED=1`.
4. `enabled: false` in the config file.
5. `--from` is used. With `--from`, telemetry is not initialized at all: no notice, no config read or write, no request.

When a flag, environment variable, or `--from` turns telemetry off, the config file is not read or written.

```bash
pnpm create kode my-app --no-telemetry
DO_NOT_TRACK=1 pnpm create kode my-app
create-kode telemetry disable
```

### Config, anonymous ID, notice, and debug

The config file lives at `$XDG_CONFIG_HOME/create-kode/config.json` when `XDG_CONFIG_HOME` is an absolute path, at `%APPDATA%\create-kode\config.json` on Windows, and otherwise at `~/.config/create-kode/config.json`:

```json
{ "schema": 1, "anonymousId": "<uuid>", "enabled": true, "noticeShown": true }
```

The `anonymousId` is random and reused across runs. The config file holds no project data or secrets. A corrupt or unreadable config disables telemetry (fail closed). If the config cannot be written, the notice still shows, but no event is sent.

The first active run prints a one-time notice to stderr (one line in non-interactive runs, a short block in interactive runs). The notice tells you how to opt out and links to this section.

Set `KODE_TELEMETRY_DEBUG=1` to print the exact payload as one line of JSON to stderr instead of sending a request. Debug mode does not send anything; an opt-out still wins over debug mode.

### `telemetry` subcommand

```bash
create-kode telemetry status
create-kode telemetry enable
create-kode telemetry disable
```

`status` prints the effective status and its source, including a corrupt config or an environment opt-out. `enable` and `disable` write the config file and exit with code 1 when the write fails. Subcommands do not send telemetry.

Only the exact patterns `telemetry status`, `telemetry enable`, and `telemetry disable` are subcommands. `create-kode telemetry` and `create-kode telemetry --template ...` still scaffold into the `./telemetry` directory.

### Data, retention, and limits

- Events go to a Cloudflare Worker at `https://t.kode.arsadi.my.id/v1/events`, which stores them in Cloudflare D1. Cloudflare is the data processor.
- Raw events are kept for 12 months. A daily job rolls completed UTC days into aggregate tables (`daily_counts`, `daily_choices`, `daily_active`) and then deletes raw events older than 12 months. Aggregates hold no anonymous IDs.
- Cloudflare processes IP addresses at its edge and WAF for network protection and rate limiting. The Worker does not store IP addresses, headers, or User-Agent in D1 and does not log request metadata. Rate limiting uses a Cloudflare WAF rule on `/v1/events`.
- Events are one-shot: there is no retry, no offline queue, and failed sends are dropped silently. A hanging endpoint adds at most about 1 second of wait time (the transport timeout) and never changes the exit code.
- Counts (for example successful runs per week) are estimates of CLI runs, not a count of unique people. Runs that are killed are not counted, and opted-out runs are not counted.

See [telemetry-server/README.md](./telemetry-server/README.md) for the Worker, schema, and Cloudflare setup.

## Troubleshooting

**`Fetch failed` while downloading.** The pinned tag does not exist for the template path. Push the tag, pass `--ref main`, or check `templates.json` in the package.
**Database connection refused.** If you scaffolded with `--docker`, run `docker compose up -d --wait` in the project, then confirm the port in `.env` matches `docker-compose.yml`. Otherwise start your own database and match the settings in `.env`.
**Port already in use.** With `--docker` this is handled: the CLI probes for a free port and writes it to the template files. If you moved the project, re-check that they still agree.
**`pnpm create kode` cannot find the package.** Use `pnpm dlx create-kode@latest` to bypass the cache, or `npm create kode@latest`.
**Dependencies failed to install.** The scaffold still exists. Run the template's install command (`pnpm install`, or `composer install && pnpm install` for Laravel) in the project directory and continue.
**Migrations failed for Laravel.** Confirm MySQL is reachable with the `DB_*` values in `.env`, then run `php artisan migrate --seed`.

## Contributing

Adding a template, changing the CLI, and the publishing checklist live in [CONTRIBUTING.md](./CONTRIBUTING.md).
