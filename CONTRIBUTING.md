# Contributing

## Layout

```
bin/create-kode.js   shebang, Node version guard, imports src/index.js
src/index.js         prompts, flags, outro
src/args.js          argument parsing (no dependencies)
src/lib.js           pure helpers: slugs, tokens, env, ports, registry
src/scaffold.js      the pipeline: fetch, manifest, rewrite, env, install, docker, git
templates.json       the registry that ships with the package
test/                node:test, no test framework
```

No build step. Plain ESM, run directly — keep it that way, it is why `pnpm create` starts instantly.

## Local development

```bash
pnpm install
node bin/create-kode.js --list
node bin/create-kode.js acme --from ../starter-next-payload --yes --no-docker
pnpm test
pnpm run check
```

`--from` copies a local directory and skips `node_modules`, `.next`, `.git`, `.turbo` and `test-results`. It is the fast loop for template work: no push, no tag, no network.

## Adding a template

1. In the template repo, add `starter.json` at the root (contract below).
2. Make the repo public.
3. Tag it, for example `v0.1.0`. Pin to tags, never to `main` — someone scaffolding in six months should get the tree you tested.
4. Add a row to `templates.json`.
5. Bump the package version and publish a patch. No CLI code changes.

```json
{
  "id": "next-payload",
  "name": "Next.js + Payload + Clerk",
  "repo": "arsadii/starter-next-payload",
  "ref": "v0.1.0"
}
```

`ref` must exist on the template repo. A missing tag fails the fetch loudly instead of silently shipping `main`, so push the tag before publishing a package that points at it.

## The `starter.json` contract

```json
{
  "id": "next-payload",
  "requires": { "node": ">=22", "docker": "recommended", "postgres": "required" },
  "rewrite": ["docker-compose.yml", ".env.example", "AGENTS.md", "CLAUDE.md"],
  "replace": {
    "`arsadii/starter-next-payload`": "this repository"
  },
  "env": [
    { "key": "DATABASE_URL", "template": "postgresql://postgres:postgres@127.0.0.1:__POSTGRES_PORT__/__APP_SLUG__" },
    { "key": "PAYLOAD_SECRET", "generate": "hex32" },
    { "key": "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "optional": true, "prompt": "Clerk publishable key (pk_...)" },
    { "key": "CLERK_SECRET_KEY", "optional": true, "secret": true, "prompt": "Clerk secret key (sk_...)" }
  ]
}
```

**`rewrite`** — files that get token substitution. A listed file that does not exist only warns; a missing `starter.json` is a hard error.

**`replace`** — string substitutions applied to every `rewrite` file after token substitution. Use it for template-repo references that are correct while developing the template but wrong in a scaffolded app, such as an issue-tracker URL in the agent guides.

**`exclude`** — files or directories removed after copying. Entries must resolve inside the target. Use it for maintainer-only files that should not ship at all.

The CLI reads `starter.json` once and deletes it from the generated project, so it never appears in the scaffolded app or its first commit.

**`env`** — one descriptor per key:

| Field | Meaning |
| --- | --- |
| `value` | Fixed value |
| `template` | Value with tokens substituted |
| `generate` | `hex16`, `hex32`, `uuid` or `base64` |
| `optional` | Skipped when empty instead of failing |
| `secret` | Prompt with a masked input |
| `prompt` | Question text, defaults to the key |

**Tokens** — `__APP_SLUG__` (target directory name), `__APP_NAME__` (same), `__POSTGRES_PORT__` (free port probed at scaffold time).

## Rules for template authors

- `docker-compose.yml` must publish `"__POSTGRES_PORT__:5432"` and set `POSTGRES_DB: __APP_SLUG__`, and must be listed in `rewrite`. Otherwise `DATABASE_URL` and the container disagree about the port and the first `pnpm dev` fails.
- Leave Clerk keys empty in `.env.example`. A placeholder starting with `pk_` passes the app-side shape check and crashes later.
- `.gitignore` must cover `.env`. The CLI appends it before the first commit, but doing it in the template is cleaner.
- Keep `package.json` `name` as anything; the CLI overwrites it with the slug.
- If the template is not a pnpm project, set `packageManager` in its `package.json`. The CLI reads it first, then falls back to the invoker.

## Design rule

Anything stack-specific belongs in `starter.json`. If you are about to write `if (entry.id === "...")`, stop and put it in the manifest instead.

Known gap: `install`, `docker compose` and `git` are hardcoded steps. A template that needs a different setup command needs a manifest field for it, not a special case.

## Before publishing

```bash
pnpm test
node bin/create-kode.js /tmp/acme --from ../starter-next-payload --yes --no-docker
npm pack --dry-run
npm publish --access public
cd /tmp && rm -rf smoke && pnpm create kode smoke --yes
```

Test from the tarball, not the checkout. A missing `files` entry (`templates.json`, `src/`) only shows up there. Keep `CONTRIBUTING.md`, `README.md` and `LICENSE` in `files` so the package is self-describing.
