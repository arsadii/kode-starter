import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"

const BIN = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "bin", "create-kode.js")

function tempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "create-kode-cli-"))
}

function cleanEnv(xdg, overrides = {}) {
  const env = { ...process.env }
  for (const key of [
    "KODE_TELEMETRY_DISABLED",
    "KODE_TELEMETRY_DEBUG",
    "DO_NOT_TRACK",
    "CI",
    "XDG_CONFIG_HOME",
    "npm_config_user_agent",
  ]) {
    delete env[key]
  }
  env.XDG_CONFIG_HOME = xdg
  env.KODE_TELEMETRY_DEBUG = "1"
  return { ...env, ...overrides }
}

function runCli(args, { cwd, xdg, env = {} } = {}) {
  const result = spawnSync(process.execPath, [BIN, ...args], {
    cwd: cwd || process.cwd(),
    env: cleanEnv(xdg, env),
    encoding: "utf8",
  })
  const payloads = []
  for (const line of result.stderr.split("\n")) {
    const trimmed = line.trim()
    if (trimmed.startsWith("{")) {
      try {
        payloads.push(JSON.parse(trimmed))
      } catch {}
    }
  }
  return { status: result.status, stdout: result.stdout, stderr: result.stderr, payloads }
}

function configPath(xdg) {
  return path.join(xdg, "create-kode", "config.json")
}

function withFixture(fn) {
  const xdg = tempDir()
  const cwd = tempDir()
  try {
    fn({ xdg, cwd })
  } finally {
    fs.rmSync(xdg, { recursive: true, force: true })
    fs.rmSync(cwd, { recursive: true, force: true })
  }
}

test("help, version, list, and invalid arguments never start telemetry", () => {
  withFixture(({ xdg }) => {
    for (const args of [["--help"], ["--version"], ["--list"], ["--nope"]]) {
      const result = runCli(args, { xdg })
      assert.equal(fs.existsSync(path.join(xdg, "create-kode")), false, args.join(" "))
      assert.equal(result.payloads.length, 0, args.join(" "))
      assert.equal(result.stderr.includes("create-kode sends anonymous usage data"), false)
    }
    assert.equal(runCli(["--nope"], { xdg }).status, 1)
  })
})

test("opt-out paths send no event and never create config", () => {
  withFixture(({ xdg, cwd }) => {
    const cases = [
      { args: ["--template", "nope", "--no-telemetry"], env: {} },
      { args: ["--template", "nope", "--telemetry=false"], env: {} },
      { args: ["--template", "nope"], env: { DO_NOT_TRACK: "1" } },
      { args: ["--template", "nope"], env: { KODE_TELEMETRY_DISABLED: "1" } },
    ]
    for (const item of cases) {
      const result = runCli(item.args, { cwd, xdg, env: item.env })
      assert.equal(result.status, 1)
      assert.equal(fs.existsSync(path.join(xdg, "create-kode")), false)
      assert.equal(result.payloads.length, 0)
      assert.equal(result.stderr.includes("create-kode sends anonymous usage data"), false)
    }
  })
})

test("--from skips telemetry entirely, even when later arguments are invalid", () => {
  withFixture(({ xdg, cwd }) => {
    const template = path.join(cwd, "local-template")
    fs.mkdirSync(template, { recursive: true })
    fs.writeFileSync(path.join(template, "package.json"), JSON.stringify({ name: "t", packageManager: "pnpm@10.0.0" }))
    fs.writeFileSync(path.join(template, "starter.json"), "{}")

    const ok = runCli([path.join(cwd, "acme"), "--from", template, "--yes", "--no-install", "--no-git", "--no-docker"], {
      cwd,
      xdg,
    })
    assert.equal(ok.status, 0)
    assert.equal(fs.existsSync(path.join(xdg, "create-kode")), false)
    assert.equal(ok.payloads.length, 0)
    assert.equal(ok.stderr.includes("create-kode sends anonymous usage data"), false)

    const invalid = runCli(["--from", template, "--bogus"], { cwd, xdg })
    assert.equal(invalid.status, 1)
    assert.equal(fs.existsSync(path.join(xdg, "create-kode")), false)
    assert.equal(invalid.payloads.length, 0)
  })
})

test("a failed run sends one payload with sanitized fields and shows the notice once", () => {
  withFixture(({ xdg, cwd }) => {
    const first = runCli(["acme", "--template", "nope", "--yes"], { cwd, xdg })
    assert.equal(first.status, 1)
    assert.equal(first.payloads.length, 1)
    const payload = first.payloads[0]
    assert.equal(payload.outcome, "failed")
    assert.equal(payload.step, "target")
    assert.equal(payload.errorCode, "unknown_template")
    assert.equal(payload.template, "custom")
    assert.equal(payload.templateRef, "custom")
    assert.equal(Object.keys(payload).length, 20)
    assert.equal(typeof payload.anonymousId, "string")
    assert.equal(payload.cliVersion, "0.2.0")
    assert.ok(first.stderr.includes("create-kode sends anonymous usage data"))
    assert.ok(first.stderr.includes("--no-telemetry"))

    const json = JSON.stringify(payload)
    assert.equal(json.includes("acme"), false, "project name leaked")
    assert.equal(json.includes(cwd), false, "path leaked")
    assert.equal(json.includes("nope"), false, "template flag value leaked")

    const config = JSON.parse(fs.readFileSync(configPath(xdg), "utf8"))
    assert.equal(config.schema, 1)
    assert.equal(config.enabled, true)
    assert.equal(config.noticeShown, true)
    assert.equal(config.anonymousId, payload.anonymousId)

    // Second run: no notice, same anonymous ID, still one event.
    const second = runCli(["acme", "--template", "nope", "--yes"], { cwd, xdg })
    assert.equal(second.payloads.length, 1)
    assert.equal(second.stderr.includes("create-kode sends anonymous usage data"), false)
    assert.equal(second.payloads[0].anonymousId, payload.anonymousId)
  })
})

test("invalid target, invalid arguments, and a non-empty target set the right step and errorCode", () => {
  withFixture(({ xdg, cwd }) => {
    const invalidTarget = runCli(["Bad Name", "--yes"], { cwd, xdg })
    assert.equal(invalidTarget.status, 1)
    assert.equal(invalidTarget.payloads[0].errorCode, "invalid_target")
    assert.equal(invalidTarget.payloads[0].step, "target")

    const invalidArgs = runCli(["acme", "extra", "--yes"], { cwd, xdg })
    assert.equal(invalidArgs.status, 1)
    assert.equal(invalidArgs.payloads[0].errorCode, "invalid_args")
    assert.equal(invalidArgs.payloads[0].step, "target")

    const existing = path.join(cwd, "taken")
    fs.mkdirSync(existing, { recursive: true })
    fs.writeFileSync(path.join(existing, "keep.txt"), "x")
    const notEmpty = runCli(["taken", "--yes", "--no-install", "--no-git", "--no-docker"], { cwd, xdg })
    assert.equal(notEmpty.status, 1)
    assert.equal(notEmpty.payloads[0].errorCode, "target_not_empty")
    assert.equal(notEmpty.payloads[0].template, "next-payload")
    assert.equal(notEmpty.payloads[0].templateRef, "next-payload-v0.1.4")
    assert.equal(JSON.stringify(notEmpty.payloads[0]).includes("taken"), false)
  })
})

test("--ref never appears in the payload and sets templateRef to custom", () => {
  withFixture(({ xdg, cwd }) => {
    const existing = path.join(cwd, "taken")
    fs.mkdirSync(existing, { recursive: true })
    fs.writeFileSync(path.join(existing, "keep.txt"), "x")
    const result = runCli(["taken", "--ref", "secret-ref-xyz", "--yes", "--no-install", "--no-git", "--no-docker"], {
      cwd,
      xdg,
    })
    assert.equal(result.status, 1)
    const payload = result.payloads[0]
    assert.equal(payload.template, "next-payload")
    assert.equal(payload.templateRef, "custom")
    assert.equal(JSON.stringify(payload).includes("secret-ref-xyz"), false)
  })
})

test("the telemetry subcommand runs without sending events or touching scaffold", () => {
  withFixture(({ xdg, cwd }) => {
    const status1 = runCli(["telemetry", "status"], { cwd, xdg })
    assert.equal(status1.status, 0)
    assert.match(status1.stdout, /Telemetry: enabled \(default\)/)
    assert.equal(fs.existsSync(path.join(xdg, "create-kode")), false)
    assert.equal(status1.payloads.length, 0)
    assert.equal(status1.stderr.includes("create-kode sends anonymous usage data"), false)

    const disable = runCli(["telemetry", "disable"], { cwd, xdg })
    assert.equal(disable.status, 0)
    assert.equal(disable.payloads.length, 0)
    assert.equal(JSON.parse(fs.readFileSync(configPath(xdg), "utf8")).enabled, false)

    const status2 = runCli(["telemetry", "status"], { cwd, xdg })
    assert.match(status2.stdout, /Telemetry: disabled \(config\)/)

    const enable = runCli(["telemetry", "enable"], { cwd, xdg })
    assert.equal(enable.status, 0)
    assert.equal(JSON.parse(fs.readFileSync(configPath(xdg), "utf8")).enabled, true)

    const envOptOut = runCli(["telemetry", "status"], {
      cwd,
      xdg,
      env: { KODE_TELEMETRY_DISABLED: "1" },
    })
    assert.match(envOptOut.stdout, /Telemetry: disabled \(KODE_TELEMETRY_DISABLED=1\)/)

    // Write failure gives exit code 1.
    const blocked = path.join(cwd, "not-a-dir")
    fs.writeFileSync(blocked, "x")
    const failedWrite = runCli(["telemetry", "disable"], {
      cwd,
      xdg,
      env: { XDG_CONFIG_HOME: blocked },
    })
    assert.equal(failedWrite.status, 1)
  })
})

test("create-kode telemetry still scaffolds into ./telemetry", () => {
  withFixture(({ xdg, cwd }) => {
    const dir = path.join(cwd, "telemetry")
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, "keep.txt"), "x")

    const plain = runCli(["telemetry", "--yes", "--no-install", "--no-git", "--no-docker"], { cwd, xdg })
    assert.equal(plain.status, 1)
    assert.equal(plain.payloads.length, 1)
    assert.equal(plain.payloads[0].errorCode, "target_not_empty")
    assert.equal(plain.payloads[0].template, "next-payload")

    const withTemplate = runCli(
      ["telemetry", "--template", "next-payload", "--yes", "--no-install", "--no-git", "--no-docker"],
      { cwd, xdg },
    )
    assert.equal(withTemplate.status, 1)
    assert.equal(withTemplate.payloads.length, 1)
    assert.equal(withTemplate.payloads[0].errorCode, "target_not_empty")
  })
})

test("corrupt config disables telemetry without overwriting the file", () => {
  withFixture(({ xdg, cwd }) => {
    const file = configPath(xdg)
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, "{broken")

    const result = runCli(["acme", "--template", "nope", "--yes"], { cwd, xdg })
    assert.equal(result.status, 1)
    assert.equal(result.payloads.length, 0)
    assert.equal(result.stderr.includes("create-kode sends anonymous usage data"), false)
    assert.equal(fs.readFileSync(file, "utf8"), "{broken")
  })
})
