import assert from "node:assert/strict"
import test from "node:test"
import { parseCliArgs } from "../src/args.js"

test("defaults", () => {
  const { flags, positionals } = parseCliArgs(["my-app"])
  assert.deepEqual(positionals, ["my-app"])
  assert.equal(flags.install, true)
  assert.equal(flags.docker, false)
  assert.equal(flags.git, true)
  assert.equal(flags.yes, false)
})

test("--no- flags disable steps", () => {
  const { flags } = parseCliArgs(["--no-install", "--no-docker", "--no-git"])
  assert.equal(flags.install, false)
  assert.equal(flags.docker, false)
  assert.equal(flags.git, false)
})

test("docker is opt-in", () => {
  assert.equal(parseCliArgs(["--docker"]).flags.docker, true)
  assert.equal(parseCliArgs(["--docker=false"]).flags.docker, false)
  assert.equal(parseCliArgs(["--no-docker"]).flags.docker, false)
})

test("--flag=false is accepted", () => {
  assert.equal(parseCliArgs(["--install=false"]).flags.install, false)
  assert.equal(parseCliArgs(["--install=true"]).flags.install, true)
})

test("value flags", () => {
  assert.equal(parseCliArgs(["-t", "next-payload"]).flags.template, "next-payload")
  assert.equal(parseCliArgs(["--template=next-payload"]).flags.template, "next-payload")
  assert.equal(parseCliArgs(["--ref", "v0.1.0"]).flags.ref, "v0.1.0")
  assert.equal(parseCliArgs(["--from", "../tpl"]).flags.from, "../tpl")
})

test("short flags", () => {
  const { flags } = parseCliArgs(["-y", "-f", "-l"])
  assert.equal(flags.yes, true)
  assert.equal(flags.force, true)
  assert.equal(flags.list, true)
})

test("positionals after --", () => {
  assert.deepEqual(parseCliArgs(["--", "--weird-name"]).positionals, ["--weird-name"])
})

test("unknown option throws", () => {
  assert.throws(() => parseCliArgs(["--nope"]), /Unknown option/)
})

test("missing value throws", () => {
  assert.throws(() => parseCliArgs(["--template"]), /requires a value/)
})
