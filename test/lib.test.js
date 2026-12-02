import assert from "node:assert/strict"
import test from "node:test"
import {
  applyTokens,
  detectPackageManager,
  formatEnvFile,
  resolveEnvValue,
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

test("package manager precedence", () => {
  assert.equal(detectPackageManager({ packageManager: "npm@10.0.0" }, "pnpm/9.0.0"), "npm")
  assert.equal(detectPackageManager({}, "yarn/4.0.0"), "yarn")
  assert.equal(detectPackageManager({}, ""), "pnpm")
  assert.equal(detectPackageManager({ packageManager: "wat@1" }, "bun/1.1.0"), "bun")
})
