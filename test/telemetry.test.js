import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test from "node:test"
import {
  ERROR_CODES,
  PAYLOAD_FIELDS,
  TELEMETRY_DOCS_URL,
  buildPayload,
  createTelemetryTracker,
  defaultTelemetryTransport,
  detectFromArgv,
  detectOptOut,
  detectTelemetryCommand,
  formatNotice,
  formatTelemetryStatus,
  invokerPackageManager,
  readConfig,
  resolveConfigPath,
  resolveTemplateInfo,
  runTelemetryCommand,
  sanitizeChoices,
  sendPayload,
  setTelemetryEnabled,
  setTelemetryEndpoint,
  setTelemetryTransport,
  writeConfig,
} from "../src/telemetry.js"

function tempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "create-kode-telemetry-"))
}

const VALID_ID = "11111111-1111-4111-8111-111111111111"

test("config path uses absolute XDG_CONFIG_HOME and ignores relative values", () => {
  assert.equal(
    resolveConfigPath({ env: { XDG_CONFIG_HOME: "/tmp/xdg" }, platform: "linux", homedir: "/home/u" }),
    "/tmp/xdg/create-kode/config.json",
  )
  assert.equal(
    resolveConfigPath({ env: { XDG_CONFIG_HOME: "relative/path" }, platform: "darwin", homedir: "/Users/u" }),
    "/Users/u/.config/create-kode/config.json",
  )
  assert.equal(
    resolveConfigPath({ env: {}, platform: "linux", homedir: "/home/u" }),
    "/home/u/.config/create-kode/config.json",
  )
})

test("config path on Windows uses APPDATA when absolute, otherwise ~/.config", () => {
  assert.equal(
    resolveConfigPath({
      env: { APPDATA: "C:\\Users\\u\\AppData\\Roaming" },
      platform: "win32",
      homedir: "C:\\Users\\u",
    }),
    "C:\\Users\\u\\AppData\\Roaming\\create-kode\\config.json",
  )
  assert.equal(
    resolveConfigPath({ env: { APPDATA: "relative" }, platform: "win32", homedir: "C:\\Users\\u" }),
    "C:\\Users\\u\\.config\\create-kode\\config.json",
  )
})

test("config read/write roundtrip, corrupt and unreadable states", () => {
  const dir = tempDir()
  try {
    const file = path.join(dir, "create-kode", "config.json")
    assert.deepEqual(readConfig(file), { status: "missing", config: null })

    assert.equal(writeConfig(file, { anonymousId: VALID_ID, enabled: true, noticeShown: true }), true)
    assert.deepEqual(readConfig(file), {
      status: "ok",
      config: { schema: 1, anonymousId: VALID_ID, enabled: true, noticeShown: true },
    })
    assert.equal(fs.statSync(file).mode & 0o777, 0o600)

    fs.writeFileSync(file, "{broken")
    assert.deepEqual(readConfig(file), { status: "corrupt", config: null })

    fs.writeFileSync(file, JSON.stringify({ schema: 1, anonymousId: "not-a-uuid", enabled: true, noticeShown: false }))
    assert.deepEqual(readConfig(file), { status: "corrupt", config: null })

    // An unreadable path (a directory) is treated as corrupt, never thrown.
    assert.deepEqual(readConfig(dir), { status: "corrupt", config: null })
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test("opt-out detection covers flag, env, and --from", () => {
  assert.equal(detectOptOut({ flags: { telemetry: false }, env: {} }), "flag")
  assert.equal(detectOptOut({ flags: {}, env: { DO_NOT_TRACK: "1" } }), "env:DO_NOT_TRACK")
  assert.equal(detectOptOut({ flags: {}, env: { KODE_TELEMETRY_DISABLED: "1" } }), "env:KODE_TELEMETRY_DISABLED")
  assert.equal(detectOptOut({ flags: { from: "/tmp/x" }, env: {} }), "flag:--from")
  assert.equal(detectOptOut({ flags: {}, env: { DO_NOT_TRACK: "0", KODE_TELEMETRY_DISABLED: "true" } }), null)
})

test("--from detection reads raw argv before positionals", () => {
  assert.equal(detectFromArgv(["--from", "/tmp/tpl"]), true)
  assert.equal(detectFromArgv(["--from=/tmp/tpl"]), true)
  assert.equal(detectFromArgv(["acme", "--yes", "--from", "x"]), true)
  assert.equal(detectFromArgv(["--", "--from"]), false)
  assert.equal(detectFromArgv(["acme", "--yes"]), false)
})

test("telemetry subcommand matches only the exact two-word pattern", () => {
  assert.equal(detectTelemetryCommand(["telemetry", "status"]), "status")
  assert.equal(detectTelemetryCommand(["telemetry", "enable"]), "enable")
  assert.equal(detectTelemetryCommand(["telemetry", "disable"]), "disable")
  assert.equal(detectTelemetryCommand(["telemetry"]), null)
  assert.equal(detectTelemetryCommand(["telemetry", "--template", "next-payload"]), null)
  assert.equal(detectTelemetryCommand(["telemetry", "status", "extra"]), null)
})

test("package manager detection uses the invoker user agent", () => {
  assert.equal(invokerPackageManager("pnpm/10.0.0 npm/? node/v22"), "pnpm")
  assert.equal(invokerPackageManager("npm/10.0.0 node/v22"), "npm")
  assert.equal(invokerPackageManager("yarn/1.22"), "yarn")
  assert.equal(invokerPackageManager("bun/1.1"), "bun")
  assert.equal(invokerPackageManager(""), "unknown")
  assert.equal(invokerPackageManager(undefined), "unknown")
})

test("template info uses registry values, custom on ref override, custom on unknown", () => {
  const registry = [{ id: "next-payload", ref: "next-payload-v0.1.4" }]
  assert.deepEqual(resolveTemplateInfo("next-payload", { registry }), {
    template: "next-payload",
    templateRef: "next-payload-v0.1.4",
  })
  assert.deepEqual(resolveTemplateInfo("next-payload", { registry, refOverridden: true }), {
    template: "next-payload",
    templateRef: "custom",
  })
  assert.deepEqual(resolveTemplateInfo("missing", { registry }), { template: "custom", templateRef: "custom" })
  assert.deepEqual(resolveTemplateInfo({ id: "Bad Id", ref: "v1" }, {}), {
    template: "custom",
    templateRef: "custom",
  })
})

test("choices are sanitized, restricted to manifest keys, and capped at 8", () => {
  const sanitized = sanitizeChoices(
    {
      analytics: "posthog",
      "Bad Key": "x",
      upper: "Value With Space",
      number: 42,
      bool: true,
      nested: { a: 1 },
      other: null,
    },
    ["analytics", "upper", "number", "bool", "nested", "other", "not-in-input"],
  )
  assert.deepEqual(sanitized, {
    analytics: "posthog",
    upper: "other",
    number: "42",
    bool: "true",
    nested: "other",
    other: "other",
  })
  assert.deepEqual(sanitizeChoices({ analytics: "posthog", env: "secret" }, ["analytics"]), {
    analytics: "posthog",
  })
  const many = Object.fromEntries(Array.from({ length: 12 }, (_, i) => ["k" + i, "v"]))
  assert.equal(Object.keys(sanitizeChoices(many)).length, 8)
  assert.deepEqual(sanitizeChoices(null), {})
})

test("payload always has exactly the 20 contract fields and never extra data", () => {
  const payload = buildPayload({
    anonymousId: VALID_ID,
    outcome: "success",
    step: "write",
    errorCode: "io_failed",
    template: "next-payload",
    templateRef: "next-payload-v0.1.4",
    choices: { analytics: "posthog" },
    install: "ok",
    setup: "skipped",
    docker: "skipped",
    git: "ok",
    durationMs: 1234,
    cliVersion: "0.2.0",
    nodeVersion: "24.1.0",
    os: "darwin",
    arch: "arm64",
    pm: "pnpm",
    interactive: false,
    ci: false,
    projectName: "canary-project",
    path: "/Users/canary/project",
    username: "canary",
    env: { SECRET: "canary-secret" },
    error: new Error("canary error"),
    ref: "secret-ref",
    argv: ["--ref", "secret-ref"],
  })

  assert.deepEqual(Object.keys(payload), PAYLOAD_FIELDS)
  assert.equal(Object.keys(payload).length, 20)
  assert.equal(payload.schema, 1)
  assert.equal(payload.errorCode, null)
  assert.equal(payload.step, "write")
  assert.equal(payload.node, 24)
  assert.equal(payload.cliVersion, "0.2.0")
  const json = JSON.stringify(payload)
  for (const canary of [
    "canary-project",
    "/Users/canary",
    "username",
    "canary-secret",
    "canary error",
    "secret-ref",
    "--ref",
  ]) {
    assert.equal(json.includes(canary), false, "payload leaked " + canary)
  }
})

test("payload enforces errorCode, clamping, and enum fallbacks", () => {
  const failed = buildPayload({ outcome: "failed", step: "fetch", errorCode: null })
  assert.equal(failed.errorCode, "unknown")
  assert.equal(failed.step, "fetch")

  assert.equal(buildPayload({ outcome: "failed", errorCode: "fetch_failed" }).errorCode, "fetch_failed")
  assert.equal(buildPayload({ outcome: "failed", errorCode: "nope" }).errorCode, "unknown")
  assert.equal(buildPayload({ outcome: "cancelled", errorCode: "fetch_failed" }).errorCode, null)

  assert.equal(buildPayload({ durationMs: -10 }).durationMs, 0)
  assert.equal(buildPayload({ durationMs: 9e12 }).durationMs, 2147483647)
  assert.equal(buildPayload({ durationMs: 1.9 }).durationMs, 1)
  assert.equal(buildPayload({ cliVersion: "bad" }).cliVersion, "0.0.0")
  assert.equal(buildPayload({ nodeVersion: "18.0.0" }).node, 22)
  assert.equal(buildPayload({ os: "Bad OS" }).os, "unknown")
  assert.equal(buildPayload({ pm: "apt" }).pm, "unknown")
  assert.equal(buildPayload({ template: "Bad Template" }).template, "custom")
  assert.equal(buildPayload({ templateRef: "x".repeat(65) }).templateRef, "custom")
  assert.equal(buildPayload({ install: "weird" }).install, "skipped")
  assert.equal(buildPayload({ interactive: "yes" }).interactive, false)
  assert.equal(buildPayload({ ci: 1 }).ci, false)
  assert.equal(ERROR_CODES.length, 10)
})

test("injected transport receives one POST body and errors are swallowed", async () => {
  const calls = []
  const restore = setTelemetryTransport(async ({ endpoint, body }) => {
    calls.push({ endpoint, body })
  })
  try {
    const payload = buildPayload({ anonymousId: VALID_ID, outcome: "success", step: "write" })
    const result = await sendPayload(payload, { env: {} })
    assert.deepEqual(result, { sent: true, debug: false })
    assert.equal(calls.length, 1)
    assert.equal(calls[0].endpoint, "https://t.kode.arsadi.my.id/v1/events")
    assert.deepEqual(JSON.parse(calls[0].body), payload)
  } finally {
    restore()
  }

  const restoreFailing = setTelemetryTransport(async () => {
    throw new Error("network down")
  })
  try {
    const result = await sendPayload(buildPayload({}), { env: {} })
    assert.equal(result.sent, true)
  } finally {
    restoreFailing()
  }
})

test("endpoint can be injected at module level for tests", async () => {
  const calls = []
  setTelemetryEndpoint("https://example.invalid/v1/events")
  const restore = setTelemetryTransport(async ({ endpoint }) => {
    calls.push(endpoint)
  })
  try {
    await sendPayload(buildPayload({}), { env: {} })
    assert.deepEqual(calls, ["https://example.invalid/v1/events"])
  } finally {
    restore()
    setTelemetryEndpoint(null)
  }
})

test("default transport uses redirect error, 1s timeout, no retry, and swallows response bodies", async () => {
  const originalFetch = globalThis.fetch
  const originalError = console.error
  const errors = []
  console.error = (...args) => errors.push(args)
  try {
    let captured
    globalThis.fetch = (url, init) => {
      captured = { url, init }
      return Promise.resolve(new Response("ignored body", { status: 500 }))
    }
    const result = await sendPayload(buildPayload({}), {
      env: {},
      endpoint: "https://example.invalid/v1/events",
      transport: defaultTelemetryTransport,
    })
    assert.equal(result.sent, true)
    assert.equal(captured.url, "https://example.invalid/v1/events")
    assert.equal(captured.init.method, "POST")
    assert.equal(captured.init.redirect, "error")
    assert.equal(captured.init.headers["content-type"], "application/json")
    assert.ok(captured.init.signal instanceof AbortSignal)

    let fetchCalls = 0
    globalThis.fetch = (url, init) => {
      fetchCalls += 1
      return new Promise((resolve, reject) => {
        init.signal.addEventListener("abort", () => reject(init.signal.reason || new Error("aborted")))
      })
    }
    const started = Date.now()
    const timedOut = await sendPayload(buildPayload({}), {
      env: {},
      transport: defaultTelemetryTransport,
    })
    const elapsed = Date.now() - started
    assert.equal(timedOut.sent, true)
    assert.equal(fetchCalls, 1, "transport must not retry")
    assert.ok(elapsed >= 900 && elapsed < 2500, "timeout took " + elapsed + "ms")
    assert.deepEqual(errors, [])
  } finally {
    globalThis.fetch = originalFetch
    console.error = originalError
  }
})

test("debug mode prints one line of JSON to stderr and never calls transport", async () => {
  let transportCalls = 0
  const restore = setTelemetryTransport(async () => {
    transportCalls += 1
  })
  const lines = []
  try {
    const payload = buildPayload({ anonymousId: VALID_ID, outcome: "success", step: "write" })
    const result = await sendPayload(payload, {
      env: { KODE_TELEMETRY_DEBUG: "1" },
      stderrWrite: (line) => lines.push(line),
    })
    assert.deepEqual(result, { sent: false, debug: true })
    assert.equal(transportCalls, 0)
    assert.equal(lines.length, 1)
    assert.equal(lines[0].trim().split("\n").length, 1)
    assert.deepEqual(JSON.parse(lines[0]), payload)
  } finally {
    restore()
  }
})

test("notice names every field and every opt-out path", () => {
  for (const interactive of [true, false]) {
    const notice = formatNotice({ interactive })
    for (const field of PAYLOAD_FIELDS) assert.ok(notice.includes(field), "missing field " + field)
    assert.ok(notice.includes("--no-telemetry"))
    assert.ok(notice.includes("DO_NOT_TRACK=1"))
    assert.ok(notice.includes("create-kode telemetry disable"))
    assert.ok(notice.includes(TELEMETRY_DOCS_URL))
  }
  assert.equal(formatNotice({ interactive: false }).split("\n").length, 1)
})

test("tracker does not read or write config when opted out by flag, env, or --from", async () => {
  const dir = tempDir()
  try {
    const configPath = path.join(dir, "create-kode", "config.json")
    let sends = 0
    const base = {
      configPath,
      env: {},
      registry: [],
      transport: async () => {
        sends += 1
      },
    }
    assert.equal(createTelemetryTracker({ ...base, flags: { telemetry: false } }), null)
    assert.equal(createTelemetryTracker({ ...base, env: { DO_NOT_TRACK: "1" } }), null)
    assert.equal(createTelemetryTracker({ ...base, env: { KODE_TELEMETRY_DISABLED: "1" } }), null)
    assert.equal(createTelemetryTracker({ ...base, argv: ["--from", "x"], flags: {} }), null)
    assert.equal(fs.existsSync(path.join(dir, "create-kode")), false)
    assert.equal(sends, 0)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test("tracker treats corrupt config and enabled:false as disabled", () => {
  const dir = tempDir()
  try {
    const file = path.join(dir, "create-kode", "config.json")
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, "not json")
    assert.equal(createTelemetryTracker({ configPath: file, env: {}, flags: {} }), null)
    assert.equal(fs.readFileSync(file, "utf8"), "not json")

    fs.writeFileSync(
      file,
      JSON.stringify({ schema: 1, anonymousId: VALID_ID, enabled: false, noticeShown: true }),
    )
    assert.equal(createTelemetryTracker({ configPath: file, env: {}, flags: {} }), null)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test("tracker shows notice once, persists it, and sends one event with tracked data", async () => {
  const dir = tempDir()
  try {
    const configPath = path.join(dir, "create-kode", "config.json")
    const sends = []
    let clock = 1000
    const options = {
      configPath,
      env: {},
      argv: [],
      flags: {},
      interactive: true,
      registry: [{ id: "next-payload", ref: "next-payload-v0.1.4" }],
      cliVersion: "0.2.0",
      nodeVersion: "24.1.0",
      processPlatform: "darwin",
      processArch: "arm64",
      pm: "pnpm",
      ci: false,
      now: () => clock,
      transport: async ({ payload }) => sends.push(payload),
    }

    const tracker = createTelemetryTracker(options)
    assert.ok(tracker)
    assert.equal(tracker.needsNotice(), true)
    tracker.markNoticeShown()
    assert.equal(tracker.needsNotice(), false)

    const stored = readConfig(configPath)
    assert.equal(stored.status, "ok")
    assert.equal(stored.config.noticeShown, true)
    assert.match(stored.config.anonymousId, /^[0-9a-f-]{36}$/)

    tracker.setTemplate("next-payload", { refOverridden: false })
    tracker.setChoices({ analytics: "posthog", secret_env: "should-not-leak" }, ["analytics"])
    tracker.setStep("env")
    tracker.setStep("write")
    tracker.setStatus("install", "failed")
    tracker.setStatus("setup", "skipped")
    tracker.setStatus("docker", "skipped")
    tracker.setStatus("git", "ok")
    clock = 1500

    await tracker.finish({ outcome: "success" })
    await tracker.finish({ outcome: "failed", errorCode: "io_failed" })
    assert.equal(sends.length, 1)
    assert.equal(sends[0].outcome, "success")
    assert.equal(sends[0].step, "write")
    assert.equal(sends[0].errorCode, null)
    assert.equal(sends[0].template, "next-payload")
    assert.equal(sends[0].templateRef, "next-payload-v0.1.4")
    assert.deepEqual(sends[0].choices, { analytics: "posthog" })
    assert.equal(sends[0].install, "failed")
    assert.equal(sends[0].setup, "skipped")
    assert.equal(sends[0].docker, "skipped")
    assert.equal(sends[0].git, "ok")
    assert.equal(sends[0].durationMs, 500)
    assert.equal(sends[0].anonymousId, stored.config.anonymousId)
    assert.equal(sends[0].interactive, true)
    assert.equal(sends[0].ci, false)
    assert.equal(sends[0].pm, "pnpm")
    assert.equal(Object.keys(sends[0]).length, 20)

    // A second tracker run reuses the ID and does not show the notice again.
    const second = createTelemetryTracker(options)
    assert.ok(second)
    assert.equal(second.needsNotice(), false)
    assert.equal(second.anonymousId, stored.config.anonymousId)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test("tracker sends cancelled and failed outcomes with the active step", async () => {
  const dir = tempDir()
  try {
    const configPath = path.join(dir, "create-kode", "config.json")
    const sends = []
    const make = () =>
      createTelemetryTracker({
        configPath,
        env: {},
        flags: {},
        cliVersion: "0.2.0",
        transport: async ({ payload }) => sends.push(payload),
      })

    const cancelled = make()
    cancelled.setStep("choices")
    await cancelled.finish({ outcome: "cancelled" })
    assert.equal(sends[0].outcome, "cancelled")
    assert.equal(sends[0].step, "choices")
    assert.equal(sends[0].errorCode, null)

    const failed = make()
    failed.setStep("fetch")
    failed.setError("fetch_failed")
    await failed.finish({ outcome: "failed" })
    assert.equal(sends[1].outcome, "failed")
    assert.equal(sends[1].step, "fetch")
    assert.equal(sends[1].errorCode, "fetch_failed")
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test("tracker still shows the notice when config cannot be written but never sends", async () => {
  const dir = tempDir()
  try {
    const configDir = path.join(dir, "create-kode")
    fs.mkdirSync(configDir, { recursive: true })
    fs.chmodSync(configDir, 0o500)
    const configPath = path.join(configDir, "config.json")
    let sends = 0
    try {
      const tracker = createTelemetryTracker({
        configPath,
        env: {},
        flags: {},
        transport: async () => {
          sends += 1
        },
      })
      assert.ok(tracker)
      assert.equal(tracker.canSend, false)
      assert.equal(tracker.needsNotice(), true)
      tracker.markNoticeShown()
      await tracker.finish({ outcome: "success" })
      assert.equal(sends, 0)
      assert.equal(fs.existsSync(configPath), false)
    } finally {
      fs.chmodSync(configDir, 0o700)
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test("status, enable, and disable report and write config", () => {
  const dir = tempDir()
  const originalLog = console.log
  try {
    const configPath = path.join(dir, "create-kode", "config.json")
    const statusDefault = formatTelemetryStatus({ env: {}, configPath })
    assert.match(statusDefault, /Telemetry: enabled \(default\)/)
    assert.match(statusDefault, /Config: .*\(missing\)/)
    assert.equal(fs.existsSync(configPath), false)

    const writes = []
    const stdout = { write: (line) => writes.push(line) }
    assert.equal(runTelemetryCommand("disable", { env: {}, configPath, stdout }), 0)
    assert.equal(runTelemetryCommand("status", { env: {}, configPath, stdout }), 0)
    assert.match(writes.join(""), /Telemetry: disabled \(config\)/)

    assert.equal(runTelemetryCommand("enable", { env: {}, configPath, stdout }), 0)
    assert.match(formatTelemetryStatus({ env: {}, configPath }), /Telemetry: enabled \(config\)/)

    assert.match(
      formatTelemetryStatus({ env: { DO_NOT_TRACK: "1" }, configPath }),
      /Telemetry: disabled \(DO_NOT_TRACK=1\)/,
    )
    assert.match(
      formatTelemetryStatus({ env: { KODE_TELEMETRY_DISABLED: "1" }, configPath }),
      /Telemetry: disabled \(KODE_TELEMETRY_DISABLED=1\)/,
    )

    fs.writeFileSync(configPath, "{broken")
    assert.match(formatTelemetryStatus({ env: {}, configPath }), /Telemetry: disabled \(config unreadable\)/)

    const errors = []
    assert.equal(
      setTelemetryEnabled("disable", { env: {}, configPath: path.join(configPath, "child.json") }).ok,
      false,
    )
    assert.equal(
      runTelemetryCommand("disable", {
        env: {},
        configPath: path.join(configPath, "child.json"),
        stdout,
        stderr: { write: (line) => errors.push(line) },
      }),
      1,
    )
    assert.equal(errors.length, 1)
  } finally {
    console.log = originalLog
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
