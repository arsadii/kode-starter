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

test("scaffold applies the manifest and strips starter.json", async () => {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "create-kode-"))
  const template = path.join(root, "template")
  const target = path.join(root, "acme")

  try {
    await fs.mkdir(template)
    await fs.writeFile(
      path.join(template, "package.json"),
      JSON.stringify({ name: "template", packageManager: "pnpm@10.0.0" }),
    )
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
  } finally {
    await fs.rm(root, { recursive: true, force: true })
  }
})
