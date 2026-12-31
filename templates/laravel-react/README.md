# Kode Starter — Laravel + React

A Kode-branded starter built on Laravel 13, Inertia v3, React 19, Fortify auth, and shadcn/ui on Base UI. It ships a marketing site, a public design-system catalog, a mocked dashboard with full CRUD flows, and real account settings.

## Requirements

- PHP 8.3 or newer
- Composer 2
- Node.js 22 or newer and pnpm
- MySQL 8 (or Docker for the optional Compose service)

## Quick start

### Manual

```bash
cp .env.example .env
composer install
pnpm install
php artisan key:generate
# Point DB_* in .env at your MySQL server (default 127.0.0.1:3306, user root, empty password)
php artisan migrate --seed
pnpm run build
composer run dev
```

Without Docker, start your own MySQL server and match the `DB_*` values in `.env`. With Docker:

```bash
docker compose up -d --wait
```

The Compose service publishes MySQL on port 3306 by default. If you scaffolded with `create-kode --docker`, `.env` and `docker-compose.yml` already use a free port and the project slug.

### Through create-kode

```bash
pnpm create kode my-app --template laravel-react
cd my-app
```

Add `--docker` to start the MySQL container automatically. The CLI writes `.env`, installs Composer and pnpm dependencies, generates `APP_KEY`, and runs migrations and seeds.

## Environment variables

| Key                                                               | Purpose                                                                         |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `APP_NAME`                                                        | Display name and browser title                                                  |
| `APP_KEY`                                                         | Laravel application key                                                         |
| `DB_CONNECTION`                                                   | `mysql` by default                                                              |
| `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | MySQL connection                                                                |
| `GOOGLE_CLIENT_ID`                                                | Optional Google Identity Services client ID; leave empty to hide Google sign-in |
| `VITE_POSTHOG_PROJECT_TOKEN`                                      | Optional PostHog project token for browser analytics; leave empty to disable    |
| `VITE_POSTHOG_HOST`                                               | Optional PostHog ingestion host (defaults to `https://us.i.posthog.com`)        |
| `POSTHOG_PROJECT_TOKEN`, `POSTHOG_HOST`                           | Optional server analytics overrides; fall back to the `VITE_POSTHOG_*` values   |

To enable Google sign-in, create an OAuth 2.0 Web client in Google Cloud, add your app origin as an authorized JavaScript origin, and set `GOOGLE_CLIENT_ID`.

### PostHog analytics (optional)

PostHog is optional so the starter boots without analytics credentials. With no project token, neither the browser SDK nor the Laravel server SDK is initialized, and no analytics requests are made.

To enable analytics:

1. Create or open a project in the [PostHog dashboard](https://app.posthog.com).
2. Copy the project token into `VITE_POSTHOG_PROJECT_TOKEN` in `.env`.
3. Optionally set `VITE_POSTHOG_HOST` (for example `https://eu.i.posthog.com` for EU Cloud or your reverse proxy URL).
4. Enable session replay in the PostHog project settings if it is not already on.

The browser tracks page views on initial load and Inertia navigation, autocaptures interactions, and records session replays with all input values masked. Signed-in users are identified by their Laravel user ID and reset on sign-out. These `VITE_` values are inlined at build time, so rebuild after changing them in production.

The server uses the [PostHog Laravel SDK](https://posthog.com/docs/libraries/laravel-php) to capture `user_registered`, `user_logged_in`, and `user_logged_out` from Laravel auth events, including new Google sign-ups. The SDK also reports unhandled exceptions when a token is configured. By default the server reuses the `VITE_` token and host so a single token enables both sides. Set `POSTHOG_PROJECT_TOKEN` and `POSTHOG_HOST` to override them, or set `POSTHOG_ENABLED=false` to disable server analytics only.

Both browser and server analytics sit behind tool-agnostic contracts:

- **Browser:** app code imports only `resources/js/lib/analytics/index.ts`; PostHog is isolated in `lib/analytics/posthog.tsx`. To swap tools, add an adapter implementing `AnalyticsProvider` from `types.ts`, update `config.ts`, and point `index.ts` at the new adapter.
- **Server:** listeners depend on `App\Analytics\AnalyticsProvider`, and `PostHogAnalyticsProvider` is the only class that talks to PostHog. To capture a custom server event, inject the contract:

```php
use App\Analytics\AnalyticsProvider;

public function __construct(private AnalyticsProvider $analytics) {}

$this->analytics->capture('order_placed', ['order_id' => $order->id], (string) $user->id);
```

To replace PostHog on the server, add an adapter under `app/Analytics/` implementing `AnalyticsProvider`, update the binding in `AppServiceProvider`, and remove `config/posthog.php` and the `posthog/posthog-laravel` package. Event listeners and controllers do not change.

## Routes

| Route                                                         | Description                                                   |
| ------------------------------------------------------------- | ------------------------------------------------------------- |
| `/`                                                           | Marketing home page                                           |
| `/pricing`                                                    | Pricing page with monthly/annual toggle and FAQ               |
| `/design-system`                                              | Public Base UI component catalog                              |
| `/login`, `/register`, `/forgot-password`, `/reset-password`  | Auth screens                                                  |
| `/email/verify`, `/confirm-password`, `/two-factor-challenge` | Verification and security screens                             |
| `/dashboard`                                                  | Mocked overview with KPIs, chart, recent items, quick actions |
| `/dashboard/items`                                            | Searchable, filterable, sortable, paginated items table       |
| `/dashboard/items/{id}`                                       | Item detail with edit and delete                              |
| `/settings/profile`                                           | Profile settings                                              |
| `/settings/security`                                          | Password, two-factor, passkeys                                |
| `/settings/appearance`                                        | Light, dark, and system appearance                            |

Dashboard and settings routes require authentication only. Unverified users can use the app; verification screens and links remain available.

## Mocked data boundary

Items, KPIs, and the chart are mocked in the browser with no backend models, migrations, or endpoints. State lives in `resources/js/providers/items-provider.tsx` behind a pure reducer in `resources/js/lib/mock/items-reducer.ts` and deterministic fixtures in `resources/js/lib/mock/items.ts`. Changes persist across Inertia navigation and reset on a full page reload. Replace the provider with a real API later without rewriting the UI.

## Checks

```bash
php artisan test          # Laravel feature and unit tests
pnpm test:unit            # Vitest tests for the mock data boundary
pnpm types:check          # TypeScript
pnpm run check            # Formatting and lint
pnpm run build            # Production build
vendor/bin/pint           # PHP formatting
vendor/bin/phpstan analyse --memory-limit=1G
```

## Template structure

- `app/` — Laravel models, controllers (`Auth/GoogleController`, `Settings/*`), Fortify actions
- `app/Analytics/` — server analytics contract and PostHog adapter
- `app/Listeners/TrackAuthAnalytics.php` — server-side registration, login, and logout events
- `config/posthog.php` — server PostHog token/host configuration
- `routes/` — web and settings routes
- `resources/js/pages/` — Inertia pages (marketing, auth, dashboard, settings)
- `resources/js/components/ui/` — Base UI shadcn primitives (base-nova)
- `resources/js/components/design-system/` — catalog sections
- `resources/js/components/dashboard/` — dashboard shell and items UI
- `resources/js/components/analytics-tracker.tsx` — page views + auth sync through the analytics facade
- `resources/js/lib/analytics/` — analytics facade, provider contract, and PostHog adapter
- `resources/js/lib/mock/` — seeded fixtures, reducer, and Zod schema
- `resources/js/providers/` — items provider boundary
- `starter.json` — `create-kode` template manifest
- `docker-compose.yml` — optional MySQL service
