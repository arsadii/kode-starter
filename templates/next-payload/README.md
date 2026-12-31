# SaaS Starter: Next.js + Payload + Clerk + shadcn/ui

A reusable SaaS starter built on the App Router. It ships a public marketing site, Clerk authentication, a fully mocked dashboard, and a public design-system catalog. Payload remains available as an optional CMS and admin shell.

## Stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| CMS / admin | Payload 3 on PostgreSQL |
| Auth | Clerk (app users), Payload native auth (admin users) |
| Analytics | PostHog (optional; page views, autocapture, session replay) |
| UI | Tailwind CSS v4, shadcn/ui with Base UI primitives |
| Forms | React Hook Form + Zod |
| Tables | TanStack Table |
| Charts | Recharts via shadcn `Chart` |
| Tests | Playwright (e2e), Vitest (integration) |

## Requirements

- Node.js `^22.23.5 || ^24.22.3 || >=26.13.1`
- pnpm 9 or newer
- Docker (for local PostgreSQL) — or your own PostgreSQL 17 instance

## Quick start

```bash
pnpm install
cp .env.example .env
docker compose up -d
pnpm dev
```

Open <http://localhost:3000>.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `POSTGRES_PORT` | Host port for the Docker PostgreSQL service (default `5432`) |
| `DATABASE_URL` | PostgreSQL connection string used by Payload |
| `PAYLOAD_SECRET` | Payload signing secret (`openssl rand -hex 32`) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` |
| `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` | Optional PostHog project token; leave blank to disable analytics |
| `NEXT_PUBLIC_POSTHOG_HOST` | Optional PostHog ingestion host (defaults to `https://us.i.posthog.com`) |

The Clerk sign-in and sign-up fallback redirects are optional; set them to `/dashboard` if you want users to land in the app after authentication.

### Clerk (optional)

Clerk is optional so the starter boots without credentials. With no keys the app runs in demo
mode: the dashboard is public and Clerk-only controls are replaced by static placeholders.
`/sign-in` and `/sign-up` explain what to add.

To enable real authentication, use an existing Clerk application:

1. Create or open an application in the [Clerk dashboard](https://dashboard.clerk.com).
2. Copy the publishable and secret keys into `.env`.
3. Keep the default email/password or social strategies you want to support.
4. For production, create a production instance and update the keys and allowed origins.

Clerk protects `/dashboard/*` through `src/proxy.ts`. Payload's `/admin` route keeps its own login so CMS access is independent from product accounts. There is intentionally no Clerk-to-Payload user sync.

### PostHog analytics (optional)

PostHog is optional so the starter boots without analytics credentials. With no token, PostHog is never initialized and no analytics requests are made.

To enable analytics:

1. Create or open a project in the [PostHog dashboard](https://app.posthog.com).
2. Copy the project token into `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` in `.env`.
3. Optionally set `NEXT_PUBLIC_POSTHOG_HOST` (for example `https://eu.i.posthog.com` for EU Cloud or your reverse proxy URL).
4. Enable session replay in the PostHog project settings if it is not already on.

The frontend tracks page views on App Router navigation, autocaptures interactions, and records session replays with all input values masked. Payload's `/admin` routes are excluded from PostHog entirely. When Clerk is configured, signed-in users are identified by their Clerk user ID and reset on sign-out.

Analytics calls go through the tool-agnostic facade in `src/lib/analytics/index.ts`; app components import only that facade (or `src/lib/analytics/config.ts` for server-safe configuration) and never PostHog directly. To replace PostHog with another tool:

1. Add an adapter in `src/lib/analytics/` implementing `AnalyticsProvider` from `types.ts`.
2. Update `config.ts` with the new provider's environment variables.
3. Point `index.ts` at the new adapter and remove the PostHog packages.

### Payload admin

Visit <http://localhost:3000/admin>. The first visit shows Payload's create-first-user screen. After that, sign in with the Payload admin account you created.

## Routes

| Route | Description |
| --- | --- |
| `/` | Marketing home |
| `/pricing` | Pricing with monthly/annual toggle and FAQ |
| `/design-system` | Public catalog of every shipped component |
| `/sign-in`, `/sign-up` | Embedded Clerk authentication |
| `/dashboard` | Overview: KPIs, chart, recent items, quick actions |
| `/dashboard/items` | Items table with search, filters, sorting, pagination |
| `/dashboard/items/[id]` | Item detail |
| `/dashboard/settings` | Profile, notifications, appearance |
| `/admin` | Payload admin (native auth) |

## Mock data boundary

The dashboard is deliberately mocked. Nothing in `/dashboard` calls Payload or a product API.

- `src/lib/mock/` — types, seeded fixtures, filters, and the Zod form schema
- `src/providers/items-provider.tsx` — in-memory React Context + reducer
- `src/components/dashboard/` — dashboard-specific UI

Item changes persist while you navigate and reset on a full reload. To connect a real backend, replace the provider inside `src/app/(frontend)/dashboard/layout.tsx` and the helpers in `src/lib/mock/`; the UI components do not need to change.

## Design system

`/design-system` documents the shipped components: foundations, actions, forms, data display, feedback, layout, navigation, and overlays. It is public so it can double as a reference for your team, and it is safe to gate or remove later.

Components are generated with:

```bash
pnpm exec shadcn add <component>
```

`components.json` is configured for the `base-nova` style with Base UI primitives. Use the `render` prop for composition instead of Radix's `asChild`.

## Scripts

```bash
pnpm dev             # start the dev server
pnpm build           # production build
pnpm start           # serve the production build
pnpm lint            # ESLint
pnpm test:int        # Vitest
pnpm test:e2e        # Playwright
pnpm generate:types  # regenerate Payload types
```

## Project structure

```text
src/
├── app/
│   ├── (frontend)/          # public site, auth, dashboard
│   │   ├── (marketing)/     # home, pricing, design system
│   │   ├── dashboard/       # protected app shell
│   │   ├── sign-in/         # Clerk
│   │   └── sign-up/         # Clerk
│   └── (payload)/           # Payload admin + API
├── collections/             # Payload Users + Media
├── components/
│   ├── analytics/           # provider-agnostic page views + identity
│   ├── ui/                  # shadcn primitives
│   └── dashboard/           # dashboard composition
├── lib/                     # utilities, mock data
│   └── analytics/           # analytics facade, provider contract, PostHog adapter
├── providers/               # client state
└── proxy.ts                 # Clerk route protection
```

The frontend imports Tailwind and design tokens in `src/app/(frontend)/layout.tsx`, so Payload admin CSS stays isolated.

## Tests

Playwright covers the public pages, the design-system catalog, and the signed-out dashboard redirect. It does not require a Clerk test user. Run it against a running dev server:

```bash
pnpm dev
pnpm test:e2e
```

Vitest covers the mock Items store, filters, and form validation:

```bash
pnpm test:int
```

`tests/int/api.int.spec.ts` needs a reachable PostgreSQL database and will create the Payload tables on first run.

## Production

1. Provision PostgreSQL and set `DATABASE_URL`.
2. Set `PAYLOAD_SECRET` and the Clerk production keys.
3. Run `pnpm build` and `pnpm start` (or deploy to your platform of choice).
4. Create the first Payload admin user at `/admin`.

Because Payload runs inside the same Next.js app, any host that supports Next.js server rendering and a persistent PostgreSQL connection works.
