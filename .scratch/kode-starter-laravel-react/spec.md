# Kode Starter Laravel React

## Problem Statement

The Laravel + React project is currently the stock Laravel 13 React starter kit: Fortify auth on Radix-based shadcn primitives, a placeholder dashboard made of grey boxes, and the stock Laravel welcome page. It does not yet deliver the Kode Starter experience — a Kode-branded marketing site, a public design-system catalog, a mocked product dashboard, and optional passwordless sign-in — and it cannot be scaffolded through `create-kode`.

A developer who wants the Kode Starter on Laravel currently has to build the marketing pages, the dashboard, the design-system catalog, SSO, and the template plumbing themselves. Meanwhile, `create-kode` only knows how to scaffold a Next.js + Payload + Clerk project.

## Solution

Turn the Laravel project into the Kode Starter Laravel + React template and register it with `create-kode`:

- A public marketing site (home and pricing) with Kode branding, hardcoded content, and no CMS.
- A public design-system catalog covering all eight Kode sections (Foundations, Actions, Forms, Data display, Feedback, Layout, Navigation, Overlays), built on Base UI with the base-nova style.
- A mocked dashboard behind authentication: overview with KPIs, chart, recent items, quick actions; a full items experience (table, search/filter/sort/pagination, detail, create/edit/delete); and the existing real settings pages (Profile, Security, Appearance) inside the dashboard shell.
- Fortify manual auth (password, password reset, email verification, 2FA, passkeys) plus manual Google sign-in using Google Identity Services and server-side ID-token verification, optional when no Google client ID is configured. Unverified users can use the dashboard and settings.
- Base UI replaces Radix everywhere.
- MySQL remains the default database, with an optional Docker Compose service and a generic `starter.json` contract extension in `create-kode` so the CLI can scaffold Laravel and other non-Node stacks.

## User Stories

1. As a visitor, I want a Kode-branded marketing home page, so that I understand what the starter offers before signing up.
2. As a visitor, I want a pricing page with a monthly/annual toggle and FAQ, so that I can evaluate plans without leaving the site.
3. As a mobile visitor, I want a usable mobile navigation menu, so that I can browse the marketing site on any device.
4. As a signed-in visitor, I want the marketing header to show Dashboard instead of Log in/Get started, so that I can return to the app quickly.
5. As a theme-conscious visitor, I want to switch between light and dark appearance, so that the site matches my preference.
6. As a visitor, I want a public design-system catalog at `/design-system`, so that I can inspect the components and tokens the starter ships with.
7. As a visitor, I want section navigation in the catalog, so that I can jump directly to a category.
8. As a developer using the starter, I want every catalog example to use the same Base UI conventions as the app, so that I can copy patterns directly into my product.
9. As a developer, I want the catalog to cover all eight Kode sections — Foundations, Actions, Forms, Data display, Feedback, Layout, Navigation, Overlays — so that nothing is missing from the reference.
10. As a keyboard or screen-reader user, I want the Base UI primitives to remain accessible, so that I can operate menus, dialogs, forms, and navigation.
11. As a developer, I want all Radix dependencies and `asChild` composition removed, so that the stack is consistently Base UI.
12. As a returning user, I want existing login, register, password reset, 2FA, passkey, and settings screens to behave the same after the Base UI migration, so that nothing regresses.
13. As a new user, I want to register with name, email, and password, so that I can start using the app.
14. As a new user, I want to land on the dashboard immediately after registration without first verifying my email, so that I can explore the product right away.
15. As an unverified user, I want the dashboard and settings pages to remain accessible, so that email verification does not block me.
16. As a user who chooses to verify my email, I want the verification notice, resend, and verification link routes to still work, so that I can verify when I want to.
17. As a guest, I want dashboard and settings routes to redirect me to login, so that authenticated areas stay protected.
18. As a Google user, I want a Sign in with Google button on the login and register pages, so that I can sign in without a password.
19. As a first-time Google user, I want my Google name, email, and avatar to be used for my new account, so that my profile is populated from the start.
20. As an existing email/password user, I want Google sign-in with the same email to log me into my existing account, so that I do not end up with a duplicate account.
21. As a Google user, I want my email to be marked verified after Google confirms it, so that I do not need to verify it again.
22. As a project owner, I want the Google button hidden when no Google client ID is configured, so that the starter boots cleanly without credentials.
23. As an operator, I want Google ID tokens validated for audience, issuer, expiry, and verified email, so that tokens minted for other apps or expired tokens are rejected.
24. As a user, I want a clear error message when Google sign-in fails, so that I can retry instead of seeing a server error.
25. As an operator, I want the Google callback throttled, so that credential guessing and abuse are limited.
26. As a Google user, I want my Google avatar shown in the user menu when available, with initials as a fallback, so that my account is recognizable.
27. As an authenticated user, I want a dashboard shell with sidebar, header, breadcrumbs, theme toggle, and user menu, so that the product feels complete.
28. As an authenticated user, I want the dashboard sidebar to show Overview, Items, and Settings with active states, so that I always know where I am.
29. As an authenticated user, I want the overview page to show KPI cards, a chart, recent items, and quick actions, so that the dashboard feels like a real product instead of placeholders.
30. As an authenticated user, I want mock dashboard data to persist while I navigate between dashboard pages, so that edits feel real.
31. As an authenticated user, I want a full page reload to reset the mock data, with a visible note saying the data is mocked, so that I understand the boundary.
32. As an authenticated user, I want an items table with search, filters, sorting, and pagination, so that I can find and manage items.
33. As an authenticated user, I want an item detail page, so that I can inspect a single item.
34. As an authenticated user, I want to create and edit items in a dialog with inline validation, so that I cannot submit invalid data.
35. As an authenticated user, I want to delete an item after a confirmation dialog, so that I do not delete by accident.
36. As an authenticated user, I want an empty state with a way to clear filters when nothing matches, so that I am not stuck on a blank table.
37. As an authenticated user, I want an unknown item URL to show a not-found state, so that broken links do not crash the dashboard.
38. As an authenticated user, I want the existing Profile, Security, and Appearance pages inside the dashboard shell with dashboard-style tabs, so that settings feel part of the product.
39. As an authenticated user, I want password updates, 2FA setup/disable/recovery, passkey management, profile updates/deletion, and appearance settings to keep working in the new shell, so that no account capability is lost.
40. As an unverified user, I want settings pages to remain reachable from the dashboard, so that I can manage my account before verifying my email.
41. As a developer, I want the mock dashboard data isolated behind a provider and reducer boundary, so that I can replace it with a real API later without rewriting the UI.
42. As a developer, I want the template repository documented with quick start, requirements, environment variables, routes, and the mock-data boundary, so that I can start working in it immediately.
43. As a template author, I want a `starter.json` manifest in the Laravel template, so that `create-kode` can customize and scaffold it.
44. As a `create-kode` user, I want `laravel-react` listed by `--list`, offered in the interactive stack prompt, and selectable with `--template laravel-react`, so that I can scaffold it like any other Kode starter.
45. As a `create-kode` user, I want scaffolding to install Composer and pnpm dependencies, create a complete `.env`, generate APP_KEY, and run migrations, so that the generated app boots without manual steps.
46. As a `create-kode` user without Docker, I want the generated Laravel project to default to MySQL on localhost, so that I can point it at my own MySQL server.
47. As a `create-kode` user with `--docker`, I want a MySQL container started on a free port with matching `.env` values, so that the database works out of the box.
48. As a `create-kode` user without Docker, I want a clear warning/instruction when MySQL is not reachable, so that I know what to start.
49. As a `create-kode` maintainer, I want the CLI to support custom install, setup, env seeding, database engine, and dev-command metadata from `starter.json`, so that stack-specific behavior lives in the template rather than the CLI.
50. As a `create-kode` maintainer, I want the existing `next-payload` template to keep working unchanged, so that this extension is backwards compatible.
51. As a template maintainer, I want the Laravel repository free of `.env`, `vendor`, `node_modules`, build output, and runtime artifacts, so that the published template is clean and secret-free.
52. As a template maintainer, I want a smoke test that scaffolds from the local Laravel template and verifies the generated app, so that I can trust the published template.

## Implementation Decisions

### Current state and reference

- The Laravel project is a stock Laravel 13 + Inertia v3 + React 19 starter with Fortify (password auth, registration, password reset, email verification, 2FA TOTP, passkeys), Wayfinder, Pest, Pint, PHPStan, and 27 shadcn/ui primitives built on Radix.
- The Kode reference is the Next.js + Payload + Clerk template. Its marketing pages, design-system catalog, dashboard components, mock item reducer/provider, and fixtures are the source of truth for content and behavior; Next/Clerk/Payload specifics are adapted to Inertia, session auth, and Base UI.
- The manual Google sign-in reference is the `kelasfrontend` backend/frontend implementation: Google Identity Services button on login/register, credential ID token posted to the server, verification through Google's tokeninfo endpoint, find-or-create user by email, `provider` column. It is adapted to session auth and hardened.

### Design platform (Base UI, tokens)

- Adopt Base UI with shadcn `base-nova` conventions. Composition uses Base UI's `render` prop, not Radix's `asChild`.
- All existing primitives are migrated; all `asChild` call sites are converted; all `@radix-ui/*` dependencies and imports are removed.
- Design tokens adopt the Kode set: semantic color variables, the Kode radius scale, chart tokens, and light/dark definitions. Instrument Sans remains the sans-serif font and is documented in Foundations.
- The Base UI migration is a single wide refactor, verified by type checking, production build, the existing test suite, and a visual pass over auth, settings, sidebar, and dialogs.

### Design-system catalog

- `/design-system` is public, uses the marketing layout, and reproduces the Kode catalog: hero with section count and primitive count, section navigation, and the eight categories in order — Foundations, Actions, Forms, Data display, Feedback, Layout, Navigation, Overlays.
- The catalog adds the missing base-nova primitives needed for its examples (accordion, alert-dialog, button-group, calendar, chart, combobox, command, drawer, empty, field, hover-card, input-group, pagination, popover, progress, radio-group, slider, switch, table, tabs, textarea) plus supporting libraries (charts, table state, forms/validation, command palette, date picker).
- Catalog components are adapted from the Kode reference: Next links become Inertia links, Base UI composition is kept, and all CMS/Clerk/Next references are removed.

### Marketing pages

- Public routes `/` and `/pricing` share a marketing layout with Kode logo/branding, header navigation (home, pricing, design system), auth-aware actions (Dashboard when signed in; Log in/Get started otherwise), theme toggle, mobile sheet navigation, and footer.
- Content is hardcoded from the Kode reference. No CMS is included.
- Pricing has an interactive monthly/annual toggle and FAQ.
- The stock Laravel welcome page, artwork, logo, and repository/documentation footer links are removed.

### Authentication

- Manual Fortify authentication remains intact: register, login, logout, forgot/reset password, email verification routes, password confirmation, password update, TOTP 2FA with recovery codes, passkeys, and rate limiting.
- Unverified access: the dashboard and settings route groups require `auth` but no longer require `verified`. Verification routes, notices, resend, and verification links remain functional. Registration lands on the dashboard without a verification wall.
- Manual Google sign-in:
  - Google Identity Services via the React Google OAuth provider/button. One client ID comes from a backend env var and is shared with the frontend as an Inertia page prop.
  - Optional setup: when the client ID is empty, no Google button renders and the callback endpoint returns a friendly error rather than a server error.
  - The callback is a throttled web route accepting a Google ID token credential.
  - Server verification calls Google's tokeninfo endpoint with a timeout and handles connection/HTTP failures as user-facing errors. It requires: valid token, audience equal to the configured client ID, expected Google issuer, unexpired token, `email_verified` true, and an email present.
  - Users are looked up by email. New users are created with a random unguessable password, `provider = google`, `email_verified_at = now()`, and `avatar_url` from the Google picture. Existing users are logged in; their email is marked verified if it was not, and their avatar is filled if missing; existing provider/password are left intact.
  - Successful sign-in uses session login with remember, regenerates the session, and redirects to the intended URL or dashboard. Failures redirect back with a form error visible on login/register.
  - Schema adds nullable `provider` and `avatar_url` columns to users; the shared user type and user menu/avatar consume `avatar_url` with initials as fallback.
  - The login and register pages show the Google button with an "or continue with email" separator.

### Dashboard

- Routes: `/dashboard` (overview), `/dashboard/items` (list), `/dashboard/items/{id}` (detail). All require `auth` only.
- The dashboard shell replaces the stock app layout for dashboard pages: Kode sidebar (Overview, Items, Settings, Back to site), header with trigger, breadcrumbs, theme toggle, and user menu. Existing settings pages are re-homed under this shell with dashboard-style tabs: Profile, Security, Appearance.
- Mock boundary:
  - Items live only in an in-memory reducer/provider seeded with deterministic fixtures. No backend models, migrations, tables, or API endpoints are added for items.
  - State persists across Inertia client-side navigation within the dashboard and resets on a full page reload. The shell shows a visible "mock data, resets on reload" note.
  - The provider wraps the dashboard layout so UI components depend only on the provider interface, not on fixtures directly, allowing a future real API replacement.
- Overview: KPI cards, responsive chart, recent items, quick actions, and loading/empty handling where applicable.
- Items: table with text search, filters, sortable columns, and pagination using the Kode mock data shape; item detail route with not-found state for unknown ids; create/edit in dialogs with form validation and inline errors; delete with confirmation; success feedback via toast; empty state with filter reset.
- Settings: existing real Profile (update/delete), Security (password, 2FA, passkeys), and Appearance pages are preserved; no mock notifications tab and no duplicate profile forms.

### Template packaging and CLI

- Database default is **MySQL** (`DB_CONNECTION=mysql`). The template ships an optional Docker Compose MySQL service for `--docker` and defaults to `127.0.0.1:3306` when Docker is not used.
- The Laravel repository becomes the template repository `arsadii/starter-laravel-react` with initial tag `v0.1.0`: Kode branding, README, clean ignore rules (no `.env`, `vendor`, `node_modules`, build output, runtime logs/caches, sqlite files, `.scratch`), and a `starter.json` manifest.
- `starter.json` for `laravel-react` declares: id/name, rewrite files, env descriptors (app name, MySQL connection/port/database/user/password, optional Google client ID), install commands (`composer install`, `pnpm install`), setup commands (generate APP_KEY, run migrations with seed), dev command, database engine `mysql`, and PHP/Composer/Node requirements.
- `create-kode` manifest contract is extended generically — no template-id special cases:
  - `install`: ordered commands; falls back to current package-manager install when absent.
  - `setup`: ordered commands run after env and install; failures surface as warnings consistent with current install behavior.
  - Env seeding: a manifest can declare a source env file copied to `.env`, after which descriptor values are merged and tokens applied; the existing descriptor-only `.env` behavior remains for templates without it.
  - Database requirement supports `mysql` and `postgres`; `--docker` probes a free port for the chosen engine (3306/5432), substitutes a generic database-port token, and runs Docker Compose. Legacy Postgres requirement/token behavior remains supported for `next-payload`.
  - `dev`: optional command string printed in the scaffold outro.
  - Local `--from` copies skip PHP `vendor` in addition to existing generated directories.
- Registry gains `{ id: "laravel-react", name: "Laravel + React", repo: "arsadii/starter-laravel-react", ref: "v0.1.0" }`; interactive prompt and `--list` pick it up automatically. CLI README and CONTRIBUTING document the extended contract.

## Testing Decisions

- Test behavior and public interfaces, not implementation details. Prefer existing seams; do not assert on class names, internal helper names, or component internals.
- **Laravel HTTP feature tests (primary seam)**, using Pest + `RefreshDatabase`, matching existing auth/settings/dashboard tests:
  - Public pages (`/`, `/pricing`, `/design-system`) return 200 for guests and render the expected Inertia component.
  - Dashboard/items/settings: guests redirect to login; verified and unverified authenticated users can access; unknown item id renders a not-found state; settings pages render inside the shell.
  - Google sign-in with `Http::fake()` for Google tokeninfo: new user creation and session login; existing user login and verification/avatar backfill; provider stored only for new Google users; invalid credential, failed Google response, audience mismatch, wrong issuer, expired token, unverified email, missing email, and missing client ID all produce user-facing errors without authenticating; valid token redirects to intended/dashboard. Tests also assert the callback is throttled/guarded as configured.
  - Existing auth/2FA/passkey/settings tests remain green; dashboard test changes assert unverified access.
- **Frontend unit seam (Vitest)** for the dashboard mock boundary only: reducer actions (create/update/delete), seeded fixtures, item lookup, and zod schema validation. This follows prior art from the Kode Next template's mock-data tests. UI rendering is not unit-tested.
- **CLI seam (`node:test`)** with fixture templates and existing scaffold-test patterns: install/setup ordering and fallback, env copy+merge preserving keys and mode, token substitution, free-port selection for mysql/postgres, docker compose invocation, dev command output, `vendor` skipping, and a regression test that the `next-payload` manifest still behaves as before.
- Type checking, production build, and formatting/static analysis (`pnpm types:check`, `pnpm build`, `pnpm check`, Composer test suite/Pint/PHPStan) must pass for the Laravel template; `pnpm test`/`pnpm run check` for the CLI.
- Verification is manual for third-party Google Identity Services rendering, Base UI visual regressions, and the Docker MySQL path when Docker is available; a local `--from` scaffold smoke test is documented in the CLI ticket.

## Out of Scope

- Payload or any CMS/admin panel; no content management backend.
- A real backend for dashboard items, KPIs, charts, or notifications; the dashboard remains mocked and resets on reload.
- SSO providers other than Google; Socialite/OAuth redirects, SAML, OIDC, or WorkOS/Clerk integration. No provider-management UI or account-linking screen.
- Mock notification settings from the Kode reference.
- Backend email deliverability changes (mail remains the log mailer in local defaults) and mandating email verification.
- Automated MySQL provisioning for a developer's existing local server (the optional Docker Compose service is the only automation).
- Publishing the template repository to GitHub, pushing tags, publishing the CLI package to npm, or CI pipeline setup; those remain manual release steps.
- Replacing the dashboard design system with a new visual identity beyond Kode tokens, branding, and reference parity.

## Further Notes

- User-confirmed defaults: MySQL stays the default database; all other previously proposed defaults stand (Google-only optional SSO, reuse real settings inside the dashboard shell, template repo `arsadii/starter-laravel-react` at `v0.1.0`, public catalog/marketing pages).
- The stock Laravel project is not a git repository yet; packaging includes initializing the template repository and ignoring `.scratch` and all generated artifacts.
- The CLI lives in the separate `create-kode` package; tickets 10 and 11 change that package, while tickets 1–9 change the Laravel template repository.
- Ticket files for this spec live alongside it in `issues/` and are numbered in dependency order.
