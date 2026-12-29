# 10: create-kode supports multi-stack manifests

**What to build:** Extend the `create-kode` starter manifest contract and scaffold pipeline with generic support for non-Node stacks: custom install/setup commands, env files seeded from an example then merged, MySQL and Postgres database requirements with Docker support, custom dev command, and skipping PHP vendor directories. Existing Next.js behavior stays unchanged.

**Blocked by:** None (can start immediately; lives in the `create-kode` repository)

**Status:** ready-for-agent

- [ ] Manifest `install` accepts an ordered list of commands run in the target directory; when omitted, the existing package-manager install is used. Failures are reported as warnings in the scaffold summary, consistent with current install behavior.
- [ ] Manifest `setup` accepts an ordered list of commands run after env creation and install; failures are reported as warnings and do not crash the scaffold.
- [ ] Manifest env seeding: when an env source file is declared and exists, the scaffold copies it to `.env` with owner-only permissions, applies token/replacement rewriting to it, and then merges descriptor values (overriding matching keys, preserving all other keys and comments/formatting reasonably). When no source is declared, current behavior (only descriptor keys are written) is unchanged. A declared but missing source produces a warning and falls back to descriptor-only output.
- [ ] Database requirements support both `mysql` and `postgres`; existing Postgres manifests keep working. With `--docker`, the CLI probes a free port for the engine's default port (3306 or 5432), exposes it through a generic database-port token (legacy Postgres port token still resolves), and starts Docker Compose as before. Without `--docker`, the generic port token resolves to the engine default. No database requirement means no Docker step.
- [ ] Manifest `dev` command is used for the outro's "Next" hint; fallback remains the package manager's dev command.
- [ ] Local `--from` copies skip PHP `vendor` in addition to existing generated directories.
- [ ] CLI README and CONTRIBUTING document the extended manifest fields with examples, keeping the rule that stack-specific behavior lives in the template manifest, not template-id conditionals.
- [ ] `node:test` fixture tests cover custom install/setup ordering, setup failure warnings, env copy+merge and owner-only permissions, token substitution, free-port selection for both engines, Docker invocation, dev command output, `vendor` skipping, and a regression test for the existing `next-payload` manifest.
- [ ] Existing CLI tests and format/lint checks pass.
