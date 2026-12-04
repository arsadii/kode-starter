# create-kode

Scaffold a Kode starter in one command: a Next.js App Router site, Payload CMS, optional Clerk auth, a mocked dashboard and a design-system catalog.

```bash
pnpm create kode
```

Any package manager works — the package is `create-kode`:

```bash
npm create kode@latest
yarn create kode
bun create kode
```

## Quick start

```bash
pnpm create kode my-app
cd my-app
pnpm dev
```

You answer three things: which stack, where to put it, and any optional API keys. The rest is automatic: download a pinned template, generate `.env`, install dependencies, and make the first commit. Pass `--docker` to also start Postgres.

## Requirements

| | |
| --- | --- |
| Node.js | 22 or newer |
| Docker | optional, only for `--docker` |
| Package manager | pnpm, npm, yarn or bun |

Postgres is not started by default. Pass `--docker` to run it in Compose, or point `DATABASE_URL` at any Postgres you already run.

## What you get

- A marketing site in the Next.js App Router.
- Payload CMS for content, with the admin UI wired up.
- Clerk authentication, optional and off by default.
- A dashboard with mocked data, so the app is usable before you have a backend.
- A design-system catalog for checking components in isolation.

## The prompts

```
┌  create-kode
│
◇  Which stack?
│  ● Next.js + Payload + Clerk
│
◇  Where should we create it?
│  my-app
│
◇  Clerk publishable key (pk_...)
│  press enter to skip
└  Done. Next: cd my-app && pnpm dev
```

Press enter on optional keys to skip them. Ctrl-C at any prompt leaves nothing behind.

## Options

| Flag | Default | Meaning |
| --- | --- | --- |
| `[dir]` | `my-app` | Target directory; its name becomes the project slug |
| `-t, --template <id>` | first in the registry | Skip the stack prompt |
| `--ref <git-ref>` | the pinned tag | Use a different tag, branch or commit |
| `--from <dir>` | none | Copy a local directory instead of fetching |
| `-y, --yes` | off | No prompts; accept every default |
| `-f, --force` | off | Replace a non-empty target directory |
| `--no-install` | install on | Skip dependency installation |
| `--docker` | off | Start Postgres with `docker compose up` |
| `--no-docker` | | Accepted for backward compatibility; does nothing |
| `--no-git` | git on | Skip `git init` and the first commit |
| `-l, --list` | | List available templates and their pinned refs |

Running non-interactively, for scripts and CI:

```bash
pnpm create kode acme --template next-payload --yes
```

## Clerk is optional

The starter boots with no Clerk keys. Add them to `.env` when you want auth:

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
```

Until then, sign-in and the user menu render a placeholder instead of breaking the page. The keys must be real: a dummy value that merely starts with `pk_` passes the app-side shape check and then fails at runtime.

## After scaffolding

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

## Troubleshooting

**`Fetch failed` while downloading.** The pinned tag does not exist on the template repo. Push the tag, pass `--ref main`, or check `templates.json` in the package.
**Database connection refused.** If you scaffolded with `--docker`, run `docker compose up -d --wait` in the project, then confirm the port in `.env` matches `docker-compose.yml`. Otherwise point `DATABASE_URL` at a running Postgres.
**Port 5432 already in use.** With `--docker` this is handled: the CLI probes for a free port and writes it to both files. If you moved the project, re-check that they still agree.
**`pnpm create kode` cannot find the package.** Use `pnpm dlx create-kode@latest` to bypass the cache, or `npm create kode@latest`.
**Dependencies failed to install.** The scaffold still exists. Run `pnpm install` in the project directory and continue.

## Contributing

Adding a template, changing the CLI, and the publishing checklist live in [CONTRIBUTING.md](./CONTRIBUTING.md).
