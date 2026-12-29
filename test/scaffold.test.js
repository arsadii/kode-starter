import assert from "node:assert/strict"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import test from "node:test"
import { scaffold } from "../src/scaffold.js"

const entry = {
  id: "next-payload",
  name: "Next.js + Payload + Clerk",
  repo: "arsadii/starter-next-payload",
  ref: "v0.1.0",
}

const flags = {
  from: undefined,
  ref: undefined,
  yes: true,
  force: false,
  install: false,
  docker: false,
  git: false,
}

async function makeTemplate(root, name = "template") {
  const template = path.join(root, name)
  await fs.mkdir(template, { recursive: true })
  await fs.writeFile(
    path.join(template, "package.json"),
    JSON.stringify({ name: "template", packageManager: "pnpm@10.0.0" }),
  )
  return template
}

async function withFixture(fn) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "create-kode-"))
  try {
    await fn(root)
  } finally {
    await fs.rm(root, { recursive: true, force: true })
  }
}

test("scaffold applies the manifest and strips starter.json", async () => {
  await withFixture(async (root) => {
    const template = await makeTemplate(root)
    const target = path.join(root, "acme")

    await fs.writeFile(
      path.join(template, "starter.json"),
      JSON.stringify({
        id: "next-payload",
        rewrite: ["README.md", "AGENTS.md"],
        replace: { "`arsadii/starter-next-payload`": "this repository" },
        exclude: ["docs/agents"],
        env: [
          { key: "APP_SLUG", value: "__APP_SLUG__" },
          { key: "SECRET", generate: "hex32" },
        ],
      }),
    )
    await fs.writeFile(path.join(template, "README.md"), "# __APP_NAME__\n")
    await fs.writeFile(
      path.join(template, "AGENTS.md"),
      "Issues live in GitHub Issues for `arsadii/starter-next-payload` and are managed with `gh`.\n",
    )
    await fs.mkdir(path.join(template, "docs", "agents"), { recursive: true })
    await fs.writeFile(path.join(template, "docs", "agents", "issue-tracker.md"), "# issues\n")

    const summary = await scaffold({
      entry,
      dir: target,
      flags: { ...flags, from: template },
      interactive: false,
    })

    assert.equal(summary.slug, "acme")
    assert.equal(summary.pm, "pnpm")
    await assert.rejects(fs.access(path.join(target, "starter.json")), { code: "ENOENT" })
    await assert.rejects(fs.access(path.join(target, "docs", "agents")), { code: "ENOENT" })

    const agents = await fs.readFile(path.join(target, "AGENTS.md"), "utf8")
    assert.equal(
      agents,
      "Issues live in GitHub Issues for this repository and are managed with `gh`.\n",
    )

    const pkg = JSON.parse(await fs.readFile(path.join(target, "package.json"), "utf8"))
    assert.equal(pkg.name, "acme")
    assert.equal(await fs.readFile(path.join(target, "README.md"), "utf8"), "# acme\n")

    const env = await fs.readFile(path.join(target, ".env"), "utf8")
    assert.match(env, /^APP_SLUG=acme$/m)
    assert.match(env, /^SECRET=[0-9a-f]{64}$/m)
  })
})

test("custom install and setup commands run in order with env ready", async () => {
  await withFixture(async (root) => {
    const template = await makeTemplate(root)
    const target = path.join(root, "acme")
    const marker = (label) =>
      `node -e "require('fs').appendFileSync('order.txt','${label}\\n')"`

    await fs.writeFile(
      path.join(template, "starter.json"),
      JSON.stringify({
        env: [{ key: "APP_NAME", value: "__APP_NAME__" }],
        install: [marker("install-1"), marker("install-2")],
        setup: [
          marker("setup-1"),
          `node -e "require('fs').appendFileSync('order.txt', require('fs').existsSync('.env') ? 'env-present\\n' : 'env-missing\\n')"`,
        ],
        dev: "composer run dev",
      }),
    )

    const summary = await scaffold({
      entry: { ...entry, id: "laravel-react" },
      dir: target,
      flags: { ...flags, from: template, install: true },
      interactive: false,
    })

    assert.equal(summary.installed, true)
    assert.equal(summary.dev, "composer run dev")
    const order = (await fs.readFile(path.join(target, "order.txt"), "utf8")).trim().split("\n")
    assert.deepEqual(order, ["install-1", "install-2", "setup-1", "env-present"])
  })
})

test("setup failures become warnings and later commands still run", async () => {
  await withFixture(async (root) => {
    const template = await makeTemplate(root)
    const target = path.join(root, "acme")

    await fs.writeFile(
      path.join(template, "starter.json"),
      JSON.stringify({
        setup: [
          'node -e "process.exit(1)"',
          `node -e "require('fs').writeFileSync('after.txt','ok\\n')"`,
        ],
      }),
    )

    const summary = await scaffold({
      entry,
      dir: target,
      flags: { ...flags, from: template },
      interactive: false,
    })

    assert.ok(summary.warnings.some((warning) => warning.includes("process.exit(1)")))
    assert.equal(await fs.readFile(path.join(target, "after.txt"), "utf8"), "ok\n")
  })
})

test("env source is copied, rewritten, merged, and owner-only", async () => {
  await withFixture(async (root) => {
    const template = await makeTemplate(root)
    const target = path.join(root, "acme")

    await fs.writeFile(
      path.join(template, ".env.example"),
      [
        "# header comment",
        "APP_NAME=__APP_NAME__",
        "DB_DATABASE=__APP_SLUG__",
        "DB_PORT=__DB_PORT__",
        "KEEP_ME=untouched",
        "OVERRIDE=old",
        "# OVERRIDE=commented",
        "",
      ].join("\n"),
    )
    await fs.writeFile(path.join(template, "README.md"), "See `arsadii/starter-laravel-react`.\n")
    await fs.writeFile(
      path.join(template, "starter.json"),
      JSON.stringify({
        rewrite: [".env.example"],
        replace: { "`arsadii/starter-laravel-react`": "this repository" },
        envSource: ".env.example",
        requires: { mysql: "required" },
        env: [
          { key: "APP_NAME", value: "__APP_NAME__" },
          { key: "DB_PORT", template: "__DB_PORT__" },
          { key: "OVERRIDE", value: "new" },
          { key: "NEW_KEY", value: "added" },
        ],
      }),
    )

    await scaffold({
      entry: { ...entry, id: "laravel-react" },
      dir: target,
      flags: { ...flags, from: template },
      interactive: false,
    })

    const env = await fs.readFile(path.join(target, ".env"), "utf8")
    assert.match(env, /^# header comment$/m)
    assert.match(env, /^APP_NAME=acme$/m)
    assert.match(env, /^DB_DATABASE=acme$/m)
    assert.match(env, /^DB_PORT=3306$/m)
    assert.match(env, /^KEEP_ME=untouched$/m)
    assert.match(env, /^OVERRIDE=new$/m)
    assert.match(env, /^# OVERRIDE=commented$/m)
    assert.match(env, /^NEW_KEY=added$/m)

    const stat = await fs.stat(path.join(target, ".env"))
    assert.equal(stat.mode & 0o777, 0o600)
  })
})

test("missing env source warns and falls back to descriptor-only env", async () => {
  await withFixture(async (root) => {
    const template = await makeTemplate(root)
    const target = path.join(root, "acme")

    await fs.writeFile(
      path.join(template, "starter.json"),
      JSON.stringify({
        envSource: ".env.example",
        env: [{ key: "APP_NAME", value: "__APP_NAME__" }],
      }),
    )

    const summary = await scaffold({
      entry,
      dir: target,
      flags: { ...flags, from: template },
      interactive: false,
    })

    assert.ok(summary.warnings.some((warning) => warning.includes(".env.example")))
    assert.equal(await fs.readFile(path.join(target, ".env"), "utf8"), "APP_NAME=acme\n")
  })
})

test("mysql docker scaffold probes a port and invokes docker compose", async () => {
  await withFixture(async (root) => {
    const template = await makeTemplate(root)
    const target = path.join(root, "acme")
    const bin = path.join(root, "bin")
    const log = path.join(root, "docker.log")
    await fs.mkdir(bin)
    const docker = path.join(bin, "docker")
    await fs.writeFile(docker, `#!/bin/sh\necho "$@" > "${log}"\nexit 0\n`)
    await fs.chmod(docker, 0o755)

    await fs.writeFile(path.join(template, "docker-compose.yml"), 'ports:\n  - "__DB_PORT__:3306"\n')
    await fs.writeFile(
      path.join(template, "starter.json"),
      JSON.stringify({
        rewrite: ["docker-compose.yml"],
        requires: { mysql: "required" },
        envSource: ".env.example",
        env: [
          { key: "DB_PORT", template: "__DB_PORT__" },
          { key: "DB_DATABASE", template: "__APP_SLUG__" },
        ],
      }),
    )
    await fs.writeFile(path.join(template, ".env.example"), "DB_PORT=3306\n")

    const oldPath = process.env.PATH
    process.env.PATH = bin + path.delimiter + oldPath
    try {
      const summary = await scaffold({
        entry: { ...entry, id: "laravel-react" },
        dir: target,
        flags: { ...flags, from: template, docker: true },
        interactive: false,
      })

      assert.equal(summary.docker, true)
      assert.equal(summary.engine, "mysql")
      assert.ok(summary.databasePort >= 3306 && summary.databasePort <= 3316)
      assert.match(await fs.readFile(log, "utf8"), /compose up -d --wait/)
      assert.match(
        await fs.readFile(path.join(target, ".env"), "utf8"),
        new RegExp(`^DB_PORT=${summary.databasePort}$`, "m"),
      )
      assert.match(
        await fs.readFile(path.join(target, "docker-compose.yml"), "utf8"),
        new RegExp(`"${summary.databasePort}:3306"`),
      )
    } finally {
      process.env.PATH = oldPath
    }
  })
})

test("postgres docker scaffold probes a port and starts postgres", async () => {
  await withFixture(async (root) => {
    const template = await makeTemplate(root)
    const target = path.join(root, "acme")
    const bin = path.join(root, "bin")
    const log = path.join(root, "docker.log")
    await fs.mkdir(bin)
    const docker = path.join(bin, "docker")
    await fs.writeFile(docker, `#!/bin/sh\necho "$@" > "${log}"\nexit 0\n`)
    await fs.chmod(docker, 0o755)

    await fs.writeFile(path.join(template, "docker-compose.yml"), 'ports:\n  - "__POSTGRES_PORT__:5432"\n')
    await fs.writeFile(
      path.join(template, "starter.json"),
      JSON.stringify({
        rewrite: ["docker-compose.yml"],
        requires: { postgres: "required" },
        env: [{ key: "POSTGRES_PORT", value: "__POSTGRES_PORT__" }],
      }),
    )

    const oldPath = process.env.PATH
    process.env.PATH = bin + path.delimiter + oldPath
    try {
      const summary = await scaffold({
        entry,
        dir: target,
        flags: { ...flags, from: template, docker: true },
        interactive: false,
      })

      assert.equal(summary.docker, true)
      assert.equal(summary.engine, "postgres")
      assert.equal(summary.needsPostgres, true)
      assert.ok(summary.databasePort >= 5432 && summary.databasePort <= 5542)
      assert.match(await fs.readFile(log, "utf8"), /compose up -d --wait/)
      assert.match(
        await fs.readFile(path.join(target, ".env"), "utf8"),
        new RegExp(`^POSTGRES_PORT=${summary.databasePort}$`, "m"),
      )
    } finally {
      process.env.PATH = oldPath
    }
  })
})

test("local --from copies skip vendor, node_modules, env, and scratch", async () => {
  await withFixture(async (root) => {
    const template = await makeTemplate(root)
    const target = path.join(root, "acme")
    await fs.mkdir(path.join(template, "vendor", "pkg"), { recursive: true })
    await fs.writeFile(path.join(template, "vendor", "pkg", "file.php"), "<?php\n")
    await fs.mkdir(path.join(template, "node_modules", "pkg"), { recursive: true })
    await fs.writeFile(path.join(template, "node_modules", "pkg", "index.js"), "\n")
    await fs.mkdir(path.join(template, ".scratch"), { recursive: true })
    await fs.writeFile(path.join(template, ".scratch", "ticket.md"), "# ticket\n")
    await fs.mkdir(path.join(template, "public", "build"), { recursive: true })
    await fs.writeFile(path.join(template, "public", "build", "app.js"), "\n")
    await fs.writeFile(path.join(template, ".env"), "SECRET=source\n")
    await fs.writeFile(path.join(template, ".env.example"), "SECRET=\n")
    await fs.writeFile(path.join(template, "starter.json"), JSON.stringify({ env: [{ key: "SECRET", value: "generated" }] }))

    await scaffold({
      entry,
      dir: target,
      flags: { ...flags, from: template },
      interactive: false,
    })

    await assert.rejects(fs.access(path.join(target, "vendor")), { code: "ENOENT" })
    await assert.rejects(fs.access(path.join(target, "node_modules")), { code: "ENOENT" })
    await assert.rejects(fs.access(path.join(target, ".scratch")), { code: "ENOENT" })
    await assert.rejects(fs.access(path.join(target, "public", "build")), { code: "ENOENT" })
    assert.equal(await fs.readFile(path.join(target, ".env"), "utf8"), "SECRET=generated\n")
    assert.equal(await fs.readFile(path.join(target, ".env.example"), "utf8"), "SECRET=\n")
  })
})

test("next-payload manifest keeps legacy postgres behavior and dev fallback", async () => {
  await withFixture(async (root) => {
    const template = await makeTemplate(root)
    const target = path.join(root, "acme")

    await fs.writeFile(
      path.join(template, "starter.json"),
      JSON.stringify({
        id: "next-payload",
        requires: { node: ">=22", docker: "recommended", postgres: "required" },
        env: [
          { key: "POSTGRES_PORT", value: "__POSTGRES_PORT__" },
          {
            key: "DATABASE_URL",
            template: "postgresql://postgres:postgres@127.0.0.1:__POSTGRES_PORT__/__APP_SLUG__",
          },
          { key: "PAYLOAD_SECRET", generate: "hex32" },
        ],
      }),
    )

    const summary = await scaffold({
      entry,
      dir: target,
      flags: { ...flags, from: template },
      interactive: false,
    })

    assert.equal(summary.engine, "postgres")
    assert.equal(summary.needsPostgres, true)
    assert.equal(summary.databasePort, 5432)
    assert.equal(summary.dev, "pnpm dev")
    assert.equal(summary.warnings.length, 0)
    const env = await fs.readFile(path.join(target, ".env"), "utf8")
    assert.match(env, /^POSTGRES_PORT=5432$/m)
    assert.match(env, /^DATABASE_URL=postgresql:\/\/postgres:postgres@127\.0\.0\.1:5432\/acme$/m)
    assert.match(env, /^PAYLOAD_SECRET=[0-9a-f]{64}$/m)
  })
})
