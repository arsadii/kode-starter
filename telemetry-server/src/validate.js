export const MAX_BODY_BYTES = 4096

export const EVENT_FIELDS = [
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

const OUTCOMES = ["success", "failed", "cancelled"]
const STEPS = ["target", "fetch", "manifest", "choices", "env", "write"]
const STATUSES = ["ok", "failed", "skipped"]
const PACKAGE_MANAGERS = ["pnpm", "npm", "yarn", "bun", "unknown"]
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const TEMPLATE_TOKEN = /^[a-z0-9][a-z0-9._-]{0,63}$/
const CHOICE_TOKEN = /^[a-z0-9][a-z0-9._-]{0,31}$/
const PLATFORM_TOKEN = /^[a-z0-9_]{1,16}$/
const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/
const MAX_INT = 2147483647

const isPlainObject = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value)
const isInt = (value) => typeof value === "number" && Number.isInteger(value)
const isTemplateToken = (value) => typeof value === "string" && TEMPLATE_TOKEN.test(value)
const isStatus = (value) => STATUSES.includes(value)

export function validateEvent(value) {
  if (!isPlainObject(value)) return null

  const keys = Object.keys(value)
  if (keys.length !== EVENT_FIELDS.length) return null
  for (const key of keys) {
    if (!EVENT_FIELDS.includes(key)) return null
  }
  for (const field of EVENT_FIELDS) {
    if (!(field in value)) return null
  }

  const {
    schema,
    anonymousId,
    outcome,
    step,
    errorCode,
    template,
    templateRef,
    choices,
    install,
    setup,
    docker,
    git,
    durationMs,
    cliVersion,
    node,
    os,
    arch,
    pm,
    interactive,
    ci,
  } = value

  if (schema !== 1) return null
  if (typeof anonymousId !== "string" || !UUID_V4.test(anonymousId)) return null
  if (!OUTCOMES.includes(outcome)) return null
  if (!STEPS.includes(step)) return null

  if (outcome === "failed") {
    if (typeof errorCode !== "string" || !ERROR_CODES.includes(errorCode)) return null
  } else if (errorCode !== null) {
    return null
  }

  if (!isTemplateToken(template) || !isTemplateToken(templateRef)) return null

  if (!isPlainObject(choices)) return null
  const choiceKeys = Object.keys(choices)
  if (choiceKeys.length > 8) return null
  for (const key of choiceKeys) {
    if (!CHOICE_TOKEN.test(key)) return null
    const choiceValue = choices[key]
    if (typeof choiceValue !== "string" || !CHOICE_TOKEN.test(choiceValue)) return null
  }

  if (!isStatus(install) || !isStatus(setup) || !isStatus(docker) || !isStatus(git)) return null
  if (!isInt(durationMs) || durationMs < 0 || durationMs > MAX_INT) return null
  if (typeof cliVersion !== "string" || !SEMVER.test(cliVersion)) return null
  if (!isInt(node) || node < 22 || node > MAX_INT) return null
  if (typeof os !== "string" || !PLATFORM_TOKEN.test(os)) return null
  if (typeof arch !== "string" || !PLATFORM_TOKEN.test(arch)) return null
  if (!PACKAGE_MANAGERS.includes(pm)) return null
  if (typeof interactive !== "boolean" || typeof ci !== "boolean") return null

  return {
    schema: 1,
    anonymous_id: anonymousId,
    outcome,
    step,
    error_code: errorCode,
    template,
    template_ref: templateRef,
    choices: JSON.stringify(choices),
    install,
    setup,
    docker,
    git,
    duration_ms: durationMs,
    cli_version: cliVersion,
    node,
    os,
    arch,
    pm,
    interactive: interactive ? 1 : 0,
    ci: ci ? 1 : 0,
  }
}
