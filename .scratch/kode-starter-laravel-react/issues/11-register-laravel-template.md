# 11: Register laravel-react in create-kode

**What to build:** Register the packaged Laravel template in `create-kode` and verify an end-to-end scaffold, so `pnpm create kode my-app --template laravel-react` produces a booting Kode Laravel + React project.

**Blocked by:** 09 (Package the Laravel template), 10 (create-kode supports multi-stack manifests)

**Status:** ready-for-agent

- [ ] The template registry contains `laravel-react`: id `laravel-react`, name `Laravel + React`, repository `arsadii/starter-laravel-react`, pinned tag `v0.1.0`.
- [ ] `--list` displays the new template; the interactive stack prompt offers both Next.js + Payload + Clerk and Laravel + React; `--template laravel-react` selects it without prompting.
- [ ] CLI README is updated: overview mentions both stacks, requirements cover PHP/Composer/Node and MySQL or Docker, stack prompt example shows the choice, options table explains `--docker` per database engine, after-scaffolding routes/lifecycle describes the generated Laravel app, and the templates table lists both templates.
- [ ] Registry and scaffold tests cover listing/selecting the Laravel template while keeping the existing template first and unchanged.
- [ ] Local smoke scaffold from the packaged Laravel template with `--yes --no-docker` against a running MySQL server produces a project with generated dependencies, complete `.env`, generated application key, migrated/seeded database, no copied `vendor`/`node_modules`/`.env`/`.scratch` from the source, a clean first git commit, and a working manual next-step hint. The generated app serves the marketing pages, design-system catalog, auth pages, and dashboard after login.
- [ ] With Docker available, a smoke scaffold with `--yes --docker` starts the MySQL service on the probed port, writes matching database env values, and completes migrations; if Docker is unavailable in the environment, this is recorded as manually verified with the documented fallback.
- [ ] Release prerequisites are documented: the template repository and `v0.1.0` tag must be pushed before remote scaffolding uses the pinned registry ref.
- [ ] The CLI test suite and format/lint checks pass.
