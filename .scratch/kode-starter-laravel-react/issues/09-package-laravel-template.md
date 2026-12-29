# 09: Package the Laravel template

**What to build:** Turn the project into a clean, publishable Kode template repository for `create-kode`: Kode branding, MySQL defaults with an optional Docker Compose service, a README, a `starter.json` manifest, clean ignore hygiene, and an initial tagged git history.

**Blocked by:** 02 (Public design-system catalog), 03 (Marketing home and pricing pages), 05 (Manual Google sign-in), 07 (Dashboard items — list, detail, and CRUD), 08 (Settings inside the dashboard shell)

**Status:** ready-for-agent

- [ ] User-facing branding defaults reflect Kode (app name, logo/wordmark, metadata/title); no stock Laravel welcome, logo, repository, or documentation references remain in the app.
- [ ] `.env.example` keeps MySQL as the default connection and uses template tokens for app name and database name; the optional Google client ID is present and empty; no real secrets are present.
- [ ] An optional Docker Compose MySQL service is included with template tokens for its published port and database name, credentials consistent with the env defaults, and it is listed for token rewriting in the manifest; the README explains starting it and explains that non-Docker use expects a local MySQL server.
- [ ] README covers overview and stack, requirements (PHP, Composer, Node/pnpm, MySQL or Docker), quick start both manually and through `create-kode`, environment variables including optional Google sign-in setup, route table, mocked-data boundary, test/format commands, and template structure.
- [ ] `starter.json` declares id `laravel-react`, name/description, rewrite files, env descriptors (app name, MySQL connection/host/port/database/user/password, optional Google client ID), ordered install commands (`composer install`, `pnpm install`), ordered setup commands (generate application key, migrate with seed), a dev command, MySQL database requirement, and PHP/Composer/Node requirements.
- [ ] Ignore rules exclude `.env`, `vendor`, `node_modules`, build output, runtime storage logs/caches, sqlite files, and `.scratch`; no generated artifacts or secrets are tracked; `.env` is not present in the repository.
- [ ] A fresh copy of the project boots by following only the README's manual steps against MySQL: env file created, Composer and pnpm dependencies installed, application key generated, migrations/seeds run, frontend built, app served; marketing pages, design-system catalog, auth, and dashboard work.
- [ ] The repository is initialized with a clean template commit and tagged `v0.1.0` (pushing to a remote and creating the GitHub repository are out of scope).
