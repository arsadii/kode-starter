import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import test from "node:test"
import {
  applyTokens,
  defaultDatabasePort,
  detectPackageManager,
  formatEnvFile,
  loadRegistry,
  mergeEnvFile,
  resolveEnvValue,
  resolveTarget,
  validateSlug,
} from "../src/lib.js"

test("slug validation", () => {
  assert.equal(validateSlug("acme"), undefined)
  assert.equal(validateSlug("acme-web.2"), undefined)
  assert.match(validateSlug("Acme"), /Invalid project name/)
  assert.match(validateSlug("-acme"), /Invalid project name/)
  assert.match(validateSlug(""), /cannot be empty/)
})

test("token substitution", () => {
  const ctx = { slug: "acme", postgresPort: 5544 }
  assert.equal(applyTokens("__APP_SLUG__/__APP_NAME__:__POSTGRES_PORT__", ctx), "acme/acme:5544")

  const mysqlCtx = { slug: "acme", dbPort: 3307 }
  assert.equal(applyTokens("__DB_PORT__:__APP_SLUG__", mysqlCtx), "3307:acme")
  assert.equal(applyTokens("__POSTGRES_PORT__", mysqlCtx), "3307")
})

test("default database ports", () => {
  assert.equal(defaultDatabasePort("mysql"), 3306)
  assert.equal(defaultDatabasePort("postgres"), 5432)
  assert.equal(defaultDatabasePort(null), null)
})

test("env value resolution", () => {
  const ctx = { slug: "acme", postgresPort: 5432 }
  assert.equal(resolveEnvValue({ key: "A", value: "x" }, ctx), "x")
  assert.equal(resolveEnvValue({ key: "B", template: "postgres://db/__APP_SLUG__" }, ctx), "postgres://db/acme")
  assert.equal(resolveEnvValue({ key: "C", generate: "hex32" }, ctx).length, 64)
  assert.equal(resolveEnvValue({ key: "D" }, ctx), undefined)
  assert.throws(() => resolveEnvValue({ key: "E", generate: "nope" }, ctx), /unknown generate/)
})

test("env file formatting", () => {
  assert.equal(formatEnvFile([["A", "1"], ["B", "two words"]]), "A=1\nB=\"two words\"\n")
  assert.equal(formatEnvFile([]), "")
  assert.equal(formatEnvFile([["HASH", "a#b"]]), 'HASH="a#b"\n')
})

test("env file merge preserves comments and other keys", () => {
  const existing = [
    "# comment line",
    "APP_NAME=Template",
    "KEEP=value",
    "# COMMENTED=old",
    "",
  ].join("\n")
  const merged = mergeEnvFile(existing, [
    ["APP_NAME", "acme"],
    ["DB_PORT", "3307"],
  ])
  assert.equal(
    merged,
    ["# comment line", "APP_NAME=acme", "KEEP=value", "# COMMENTED=old", "DB_PORT=3307", ""].join("\n"),
  )
})

test("package manager precedence", () => {
  assert.equal(detectPackageManager({ packageManager: "npm@10.0.0" }, "pnpm/9.0.0"), "npm")
  assert.equal(detectPackageManager({}, "yarn/4.0.0"), "yarn")
  assert.equal(detectPackageManager({}, ""), "pnpm")
  assert.equal(detectPackageManager({ packageManager: "wat@1" }, "bun/1.1.0"), "bun")
})

test("registry includes the laravel template after next-payload", () => {
  const templates = loadRegistry()
  assert.equal(templates[0].id, "next-payload")
  assert.equal(templates[0].repo, "arsadii/kode-starter/templates/next-payload")
  assert.equal(templates[0].ref, "next-payload-v0.1.4")
  const laravel = templates.find((template) => template.id === "laravel-react")
  assert.ok(laravel)
  assert.equal(laravel.name, "Laravel + React")
  assert.equal(laravel.repo, "arsadii/kode-starter/templates/laravel-react")
  assert.equal(laravel.ref, "laravel-react-v0.1.1")
})

test("npm-mangled template argument is recovered from positionals", () => {
  const templates = loadRegistry()
  const flags = { template: undefined }
  assert.deepEqual(resolveTarget(templates, flags, ["test-laravel", "laravel-react"]), {
    dir: "test-laravel",
    template: "laravel-react",
  })
})

test("explicit --template wins and unexpected positionals throw", () => {
  const templates = loadRegistry()
  assert.deepEqual(resolveTarget(templates, { template: "next-payload" }, ["acme"]), {
    dir: "acme",
    template: "next-payload",
  })
  assert.throws(
    () => resolveTarget(templates, { template: undefined }, ["acme", "not-a-template"]),
    /Unexpected argument "not-a-template".*npm create kode my-app -- --template laravel-react/,
  )
  assert.throws(
    () => resolveTarget(templates, { template: "next-payload" }, ["acme", "extra"]),
    /Unexpected argument "extra"/,
  )
})

test("--list prints both templates", () => {
  const output = execFileSync(process.execPath, ["bin/create-kode.js", "--list"], {
    cwd: new URL("..", import.meta.url).pathname,
    encoding: "utf8",
  })
  assert.match(output, /next-payload/)
  assert.match(output, /laravel-react/)
  assert.match(output, /Laravel \+ React/)
})
