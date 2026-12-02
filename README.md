# create-kode

Scaffold a Kode starter from a pinned template tag, with prompts instead of a README to follow.

```bash
pnpm create kode
pnpm create kode acme
pnpm create kode acme --template next-payload --yes
```

No build step: plain ESM, imported directly by `bin/create-kode.js`, so startup is one Node import.

## What it does

1. Fetches the template with `giget` at the pinned tag (`--ref` overrides).
2. Reads `starter.json` from the template root.
3. Substitutes `__APP_SLUG__`, `__APP_NAME__` and `__POSTGRES_PORT__` in the files it lists.
4. Sets `package.json` `name` to the directory name.
5. Writes `.env` (mode 0600) with generated secrets and a free Postgres port.
6. Installs dependencies, starts Postgres, makes the first commit.

Steps 6 to 8 are best effort. A missing Docker daemon or a failing build prints a warning and leaves the scaffold in place.

## Flags

| Flag | Default | Meaning |
| --- | --- | --- |
| `[dir]` | `my-app` | Target directory; its basename becomes the slug |
| `-t, --template <id>` | first in registry | Skip the stack prompt |
| `--ref <git-ref>` | registry `ref` | Override the template tag, branch or commit |
| `--from <dir>` | none | Copy a local directory; the dev escape hatch |
| `-y, --yes` | off | No prompts, accept defaults |
| `-f, --force` | off | Replace a non-empty target directory |
| `--no-install` | install on | Skip dependency installation |
| `--no-docker` | docker on | Skip `docker compose up` |
| `--no-git` | git on | Skip `git init` and the first commit |
| `-l, --list` | | List templates |

## Adding a template

Append a row to `templates.json`, bump the package version, publish a patch. No CLI code changes.

```json
{
  "id": "next-payload",
  "name": "Next.js + Payload + Clerk",
  "repo": "arsadii/starter-next-payload",
  "ref": "v0.1.0",
  "fallbackRef": "main"
}
```

`ref` must be a tag so scaffolds stay reproducible. `fallbackRef` is only consulted when the tag is missing, and prints a warning; remove it once the tag is pushed.

## The `starter.json` contract

```json
{
  "id": "next-payload",
  "requires": { "node": ">=22", "docker": "recommended", "postgres": "required" },
  "rewrite": ["docker-compose.yml", ".env.example", "README.md"],
  "env": [
    { "key": "DATABASE_URL", "template": "postgresql://postgres:postgres@127.0.0.1:__POSTGRES_PORT__/__APP_SLUG__" },
    { "key": "PAYLOAD_SECRET", "generate": "hex32" },
    { "key": "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY", "optional": true, "prompt": "Clerk publishable key (pk_...)" },
    { "key": "CLERK_SECRET_KEY", "optional": true, "secret": true, "prompt": "Clerk secret key (sk_...)" }
  ]
}
```

Env descriptor fields: `value` (fixed), `template` (tokens applied), `generate` (`hex16`, `hex32`, `uuid`, `base64`), `optional`, `secret`, `prompt`.

Rules for template authors:

- `docker-compose.yml` must publish `"__POSTGRES_PORT__:5432"` and set `POSTGRES_DB: __APP_SLUG__`, and must be listed in `rewrite`. Otherwise `DATABASE_URL` and the container disagree on the port.
- Leave Clerk keys empty in `.env.example`. A placeholder that starts with `pk_` passes an app-side shape check and crashes at runtime.
- `.gitignore` must cover `.env`. The CLI appends it before the first commit, but doing it in the template is cleaner.
- Tag the template and pin `ref` to that tag.

## Local development

```bash
pnpm install
node bin/create-kode.js /tmp/acme --from ../starter-next-payload --yes --no-docker
pnpm test
```

## Verify before publishing

```bash
npm pack --dry-run
npm pack
npm i -g ./create-kode-0.0.1.tgz
create-kode /tmp/acme --yes
```

Test from the tarball, not the checkout: a missing `files` entry (`templates.json`, `src/`) only shows up there.

## Publish

```bash
npm login
npm publish --access public
npm view create-kode version
```

The unscoped name is only yours once something is published.
