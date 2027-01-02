import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { randomUUID } from "node:crypto"
import { readPkgVersion } from "./lib.js"

export const TELEMETRY_ENDPOINT = "https://t.kode.arsadi.my.id/v1/events"
export const TELEMETRY_DOCS_URL = "https://github.com/arsadii/kode-starter#telemetry"
export const TELEMETRY_CONFIG_SCHEMA = 1

export const PAYLOAD_FIELDS = [
  "schema",
  "anonymousId",
  "outcome",
  "step",
  "errorCode",
  "template",
  "templateRef",
  "choices",
  "install",
  "setup",
  "docker",
  "git",
  "durationMs",
  "cliVersion",
  "node",
  "os",
  "arch",
  "pm",
  "interactive",
  "ci",
]

export const OUTCOMES = ["success", "failed", "cancelled"]
export const STEPS = ["target", "fetch", "manifest", "choices", "env", "write"]
export const ERROR_CODES = [
  "invalid_args",
  "unknown_template",
  "invalid_target",
  "target_refused",
  "target_not_empty",
  "fetch_failed",
  "manifest_invalid",
  "env_missing",
  "io_failed",
  "unknown",
]
export const STATUSES = ["ok", "failed", "skipped"]
export const PACKAGE_MANAGERS = ["pnpm", "npm", "yarn", "bun", "unknown"]
export const TELEMETRY_COMMANDS = ["status", "enable", "disable"]

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const TEMPLATE_TOKEN = /^[a-z0-9][a-z0-9._-]{0,63}$/
const CHOICE_TOKEN = /^[a-z0-9][a-z0-9._-]{0,31}$/
const PLATFORM_TOKEN = /^[a-z0-9_]{1,16}$/
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/
const MAX_CHOICES = 8
const MAX_INT = 2147483647

let activeTransport = null
let activeEndpoint = null

export function setTelemetryTransport(transport) {
  activeTransport = typeof transport === "function" ? transport : null
  return () => {
    activeTransport = null
  }
}

export function setTelemetryEndpoint(endpoint) {
  activeEndpoint = typeof endpoint === "string" && endpoint ? endpoint : null
  return () => {
    activeEndpoint = null
  }
}

export function resolveConfigPath({
  env = process.env,
  platform = process.platform,
  homedir = os.homedir(),
} = {}) {
  if (platform === "win32") {
    const appdata = env.APPDATA
    if (appdata && path.win32.isAbsolute(appdata)) {
      return path.win32.join(appdata, "create-kode", "config.json")
    }
    return path.win32.join(homedir || "", ".config", "create-kode", "config.json")
  }
  const xdg = env.XDG_CONFIG_HOME
  if (xdg && path.posix.isAbsolute(xdg)) {
    return path.posix.join(xdg, "create-kode", "config.json")
  }
  return path.posix.join(homedir || os.homedir(), ".config", "create-kode", "config.json")
}

function isValidConfig(data) {
  return (
    Boolean(data) &&
    typeof data === "object" &&
    !Array.isArray(data) &&
    data.schema === TELEMETRY_CONFIG_SCHEMA &&
    typeof data.anonymousId === "string" &&
    UUID_V4.test(data.anonymousId) &&
    typeof data.enabled === "boolean" &&
    typeof data.noticeShown === "boolean"
  )
}

export function readConfig(configPath) {
  let raw
  try {
    raw = fs.readFileSync(configPath, "utf8")
  } catch (err) {
    if (err && err.code === "ENOENT") return { status: "missing", config: null }
    return { status: "corrupt", config: null }
  }
  try {
    const data = JSON.parse(raw)
    if (!isValidConfig(data)) return { status: "corrupt", config: null }
    return { status: "ok", config: data }
  } catch {
    return { status: "corrupt", config: null }
  }
}

export function writeConfig(configPath, config) {
  const body = {
    schema: TELEMETRY_CONFIG_SCHEMA,
    anonymousId: config.anonymousId,
    enabled: Boolean(config.enabled),
    noticeShown: Boolean(config.noticeShown),
  }
  try {
    fs.mkdirSync(path.dirname(configPath), { recursive: true, mode: 0o700 })
    fs.writeFileSync(configPath, JSON.stringify(body, null, 2) + "\n", { mode: 0o600 })
    fs.chmodSync(configPath, 0o600)
    return true
  } catch {
    return false
  }
}

export function detectFromArgv(argv = []) {
  for (const arg of argv) {
    if (arg === "--") return false
    if (arg === "--from" || arg.startsWith("--from=")) return true
  }
  return false
}

export function detectOptOut({ flags = {}, env = process.env } = {}) {
  if (flags.telemetry === false) return "flag"
  if (env.DO_NOT_TRACK === "1") return "env:DO_NOT_TRACK"
  if (env.KODE_TELEMETRY_DISABLED === "1") return "env:KODE_TELEMETRY_DISABLED"
  if (flags.from !== undefined) return "flag:--from"
  return null
}

export function detectTelemetryCommand(argv = []) {
  if (
    argv.length === 2 &&
    argv[0] === "telemetry" &&
    TELEMETRY_COMMANDS.includes(argv[1])
  ) {
    return argv[1]
  }
  return null
}

export function isCiEnv(env = process.env) {
  const value = env.CI
  if (value === undefined || value === null) return false
  const normalized = String(value).trim().toLowerCase()
  return normalized !== "" && normalized !== "0" && normalized !== "false"
}

export function invokerPackageManager(userAgent) {
  const agent = String(userAgent || "")
  for (const name of ["pnpm", "npm", "yarn", "bun"]) {
    if (agent.startsWith(name)) return name
  }
  return "unknown"
}

function tokenOr(value, pattern, fallback) {
  const text = typeof value === "string" ? value : ""
  return pattern.test(text) ? text : fallback
}

export function resolveTemplateInfo(entryOrId, { registry = [], refOverridden = false } = {}) {
  const entry =
    typeof entryOrId === "string"
      ? registry.find((template) => template && template.id === entryOrId)
      : entryOrId
  if (!entry || typeof entry.id !== "string" || !TEMPLATE_TOKEN.test(entry.id)) {
    return { template: "custom", templateRef: "custom" }
  }
  if (refOverridden) return { template: entry.id, templateRef: "custom" }
  const ref = typeof entry.ref === "string" && TEMPLATE_TOKEN.test(entry.ref) ? entry.ref : "custom"
  return { template: entry.id, templateRef: ref }
}

export function sanitizeChoices(rawChoices, allowedKeys) {
  const result = {}
  if (!rawChoices || typeof rawChoices !== "object" || Array.isArray(rawChoices)) return result
  const allowed = Array.isArray(allowedKeys) ? new Set(allowedKeys) : null
  let count = 0
  for (const key of Object.keys(rawChoices)) {
    if (count >= MAX_CHOICES) break
    if (!CHOICE_TOKEN.test(key)) continue
    if (allowed && !allowed.has(key)) continue
    const raw = rawChoices[key]
    let value
    if (typeof raw === "string") value = raw
    else if (typeof raw === "number" || typeof raw === "boolean" || typeof raw === "bigint") {
      value = String(raw)
    } else {
      value = "other"
    }
    if (!CHOICE_TOKEN.test(value)) value = "other"
    result[key] = value
    count += 1
  }
  return result
}

function clampInt(value, min, max, fallback) {
  const number = Number(value)
  if (!Number.isFinite(number)) return fallback
  return Math.min(max, Math.max(min, Math.trunc(number)))
}

export function buildPayload(input = {}) {
  const outcome = OUTCOMES.includes(input.outcome) ? input.outcome : "failed"
  const step = STEPS.includes(input.step) ? input.step : "target"
  const errorCode =
    outcome === "failed" ? (ERROR_CODES.includes(input.errorCode) ? input.errorCode : "unknown") : null
  const template = tokenOr(input.template, TEMPLATE_TOKEN, "custom")
  const templateRef = tokenOr(input.templateRef, TEMPLATE_TOKEN, "custom")
  const anonymousId = UUID_V4.test(String(input.anonymousId || ""))
    ? input.anonymousId
    : randomUUID()
  const durationMs = clampInt(input.durationMs, 0, MAX_INT, 0)
  const cliVersion = SEMVER.test(String(input.cliVersion || "")) ? input.cliVersion : "0.0.0"
  const nodeMajor = clampInt(
    String(input.nodeVersion ?? process.versions.node ?? "22").split(".")[0],
    22,
    MAX_INT,
    22,
  )
  const os = tokenOr(input.os ?? process.platform, PLATFORM_TOKEN, "unknown")
  const arch = tokenOr(input.arch ?? process.arch, PLATFORM_TOKEN, "unknown")
  const pm = PACKAGE_MANAGERS.includes(input.pm) ? input.pm : "unknown"

  return {
    schema: 1,
    anonymousId,
    outcome,
    step,
    errorCode,
    template,
    templateRef,
    choices: sanitizeChoices(input.choices),
    install: STATUSES.includes(input.install) ? input.install : "skipped",
    setup: STATUSES.includes(input.setup) ? input.setup : "skipped",
    docker: STATUSES.includes(input.docker) ? input.docker : "skipped",
    git: STATUSES.includes(input.git) ? input.git : "skipped",
    durationMs,
    cliVersion,
    node: nodeMajor,
    os,
    arch,
    pm,
    interactive: input.interactive === true,
    ci: input.ci === true,
  }
}

export async function defaultTelemetryTransport({ endpoint, body }) {
  // AbortSignal.timeout() uses an unref'd timer, so a hung fetch can drain the
  // event loop before the signal fires and the promise never settles. Hold the
  // loop open with a normal timer until the request finishes or times out.
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 1000)
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      redirect: "error",
      signal: controller.signal,
    })
    try {
      await response.arrayBuffer()
    } catch {}
  } finally {
    clearTimeout(timer)
  }
}

export async function sendPayload(payload, options = {}) {
  const env = options.env || process.env
  const body = JSON.stringify(payload)
  if (env.KODE_TELEMETRY_DEBUG === "1") {
    const write = options.stderrWrite || ((line) => process.stderr.write(line))
    write(body + "\n")
    return { sent: false, debug: true }
  }
  const transport = options.transport || activeTransport || defaultTelemetryTransport
  const endpoint = options.endpoint || activeEndpoint || TELEMETRY_ENDPOINT
  try {
    await transport({ endpoint, body, payload })
  } catch {}
  return { sent: true, debug: false }
}

export function formatNotice({ interactive = false } = {}) {
  const fields = PAYLOAD_FIELDS.join(", ")
  const optOut = "--no-telemetry, DO_NOT_TRACK=1, or `create-kode telemetry disable`"
  if (!interactive) {
    return `create-kode sends anonymous usage data. Fields: ${fields}. Opt out: ${optOut}. Docs: ${TELEMETRY_DOCS_URL}`
  }
  return [
    "create-kode sends anonymous usage data (one event per run).",
    `Fields: ${fields}.`,
    "It never sends project names, paths, usernames, env values, raw errors, or CLI arguments.",
    `Opt out: ${optOut}.`,
    `Docs: ${TELEMETRY_DOCS_URL}`,
  ].join("\n")
}

export function createTelemetryTracker(options = {}) {
  const argv = options.argv || []
  const flags = options.flags || {}
  const env = options.env || process.env

  if (detectFromArgv(argv)) return null
  if (detectOptOut({ flags, env })) return null

  const configPath =
    options.configPath ||
    resolveConfigPath({ env, platform: options.platform, homedir: options.homedir })
  const read = readConfig(configPath)
  if (read.status === "corrupt") return null

  let config
  let canSend = true
  if (read.status === "ok") {
    config = { ...read.config }
    if (config.enabled === false) return null
  } else {
    config = {
      schema: TELEMETRY_CONFIG_SCHEMA,
      anonymousId: randomUUID(),
      enabled: true,
      noticeShown: false,
    }
    canSend = writeConfig(configPath, config)
  }

  const now = options.now || (() => Date.now())
  const startedAt = now()
  const state = {
    step: "target",
    errorCode: null,
    template: "custom",
    templateRef: "custom",
    choices: {},
    install: "skipped",
    setup: "skipped",
    docker: "skipped",
    git: "skipped",
    interactive: options.interactive === true,
  }
  let finished = false

  return {
    configPath,
    get anonymousId() {
      return config.anonymousId
    },
    get canSend() {
      return canSend
    },
    needsNotice() {
      return config.noticeShown !== true
    },
    markNoticeShown() {
      if (config.noticeShown === true) return
      config.noticeShown = true
      if (!canSend) return
      if (!writeConfig(configPath, config)) canSend = false
    },
    setStep(step) {
      if (STEPS.includes(step)) state.step = step
    },
    setStatus(name, value) {
      if (["install", "setup", "docker", "git"].includes(name) && STATUSES.includes(value)) {
        state[name] = value
      }
    },
    setError(code) {
      state.errorCode = code
    },
    setTemplate(entry, opts = {}) {
      const info = resolveTemplateInfo(entry, {
        registry: options.registry || [],
        refOverridden: Boolean(opts.refOverridden),
      })
      state.template = info.template
      state.templateRef = info.templateRef
    },
    setChoices(choices, allowedKeys) {
      state.choices = sanitizeChoices(choices, allowedKeys)
    },
    setInteractive(value) {
      state.interactive = value === true
    },
    async finish(result = {}) {
      if (finished) return
      finished = true
      if (!canSend) return
      const outcome = OUTCOMES.includes(result.outcome) ? result.outcome : "failed"
      if (result.errorCode !== undefined) state.errorCode = result.errorCode
      if (result.step && STEPS.includes(result.step)) state.step = result.step
      const payload = buildPayload({
        anonymousId: config.anonymousId,
        outcome,
        step: state.step,
        errorCode: state.errorCode,
        template: state.template,
        templateRef: state.templateRef,
        choices: state.choices,
        install: state.install,
        setup: state.setup,
        docker: state.docker,
        git: state.git,
        durationMs: now() - startedAt,
        cliVersion: options.cliVersion || readPkgVersion(),
        nodeVersion: options.nodeVersion || process.versions.node,
        os: options.processPlatform || process.platform,
        arch: options.processArch || process.arch,
        pm: options.pm || invokerPackageManager(options.userAgent ?? env.npm_config_user_agent),
        interactive: state.interactive,
        ci: options.ci ?? isCiEnv(env),
      })
      await sendPayload(payload, {
        env,
        transport: options.transport,
        endpoint: options.endpoint,
        stderrWrite: options.stderrWrite,
      })
    },
  }
}

export function describeTelemetryStatus(options = {}) {
  const env = options.env || process.env
  const configPath =
    options.configPath || resolveConfigPath({ env, platform: options.platform, homedir: options.homedir })
  const base = { configPath, configStatus: "unread" }

  if (env.KODE_TELEMETRY_DISABLED === "1") {
    return { ...base, enabled: false, source: "KODE_TELEMETRY_DISABLED=1" }
  }
  if (env.DO_NOT_TRACK === "1") {
    return { ...base, enabled: false, source: "DO_NOT_TRACK=1" }
  }

  const read = readConfig(configPath)
  if (read.status === "corrupt") {
    return { ...base, configStatus: "corrupt", enabled: false, source: "config unreadable" }
  }
  if (read.status === "ok" && read.config.enabled === false) {
    return { ...base, configStatus: "ok", enabled: false, source: "config" }
  }
  return {
    ...base,
    configStatus: read.status,
    enabled: true,
    source: read.status === "ok" ? "config" : "default",
  }
}

export function formatTelemetryStatus(options = {}) {
  const status = describeTelemetryStatus(options)
  return [
    `Telemetry: ${status.enabled ? "enabled" : "disabled"} (${status.source})`,
    `Config: ${status.configPath} (${status.configStatus})`,
  ].join("\n")
}

export function setTelemetryEnabled(action, options = {}) {
  const env = options.env || process.env
  const configPath =
    options.configPath || resolveConfigPath({ env, platform: options.platform, homedir: options.homedir })
  const read = readConfig(configPath)
  const anonymousId =
    read.status === "ok" ? read.config.anonymousId : randomUUID()
  const noticeShown = read.status === "ok" ? read.config.noticeShown : false
  const enabled = action === "enable"
  const ok = writeConfig(configPath, {
    schema: TELEMETRY_CONFIG_SCHEMA,
    anonymousId,
    enabled,
    noticeShown,
  })
  return { ok, configPath, enabled }
}

export function runTelemetryCommand(action, options = {}) {
  const stdout = options.stdout || process.stdout
  const stderr = options.stderr || process.stderr
  if (action === "status") {
    stdout.write(formatTelemetryStatus(options) + "\n")
    return 0
  }
  const result = setTelemetryEnabled(action, options)
  if (!result.ok) {
    stderr.write("Could not write telemetry config at " + result.configPath + "\n")
    return 1
  }
  stdout.write(
    "Telemetry " + (result.enabled ? "enabled" : "disabled") + " (" + result.configPath + ")\n",
  )
  return 0
}
