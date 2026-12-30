import fs from "node:fs"
import net from "node:net"
import { randomBytes, randomUUID } from "node:crypto"

const SLUG = /^[a-z0-9][a-z0-9._-]*$/
const NEEDS_QUOTES = /[\"'#\s]/
const MANAGERS = ["pnpm", "yarn", "bun", "npm"]

export function validateSlug(slug) {
  if (!slug) return "Project directory name cannot be empty"
  if (slug.length > 214) return "Project directory name is too long (max 214 characters)"
  if (!SLUG.test(slug)) {
    return (
      'Invalid project name "' + slug + '": use lowercase letters, digits, ".", "_" or "-",' +
      " starting with a letter or digit"
    )
  }
  return undefined
}

export function applyTokens(input, ctx) {
  const dbPort = ctx.dbPort ?? ctx.postgresPort ?? 5432
  const postgresPort = ctx.postgresPort ?? ctx.dbPort ?? 5432
  return String(input)
    .replaceAll("__APP_SLUG__", ctx.slug)
    .replaceAll("__APP_NAME__", ctx.slug)
    .replaceAll("__POSTGRES_PORT__", String(postgresPort))
    .replaceAll("__DB_PORT__", String(dbPort))
}

export function defaultDatabasePort(engine) {
  if (engine === "postgres") return 5432
  if (engine === "mysql") return 3306
  return null
}

export function resolveEnvValue(desc, ctx) {
  if (!desc) return undefined
  if (desc.value !== undefined) return applyTokens(desc.value, ctx)
  if (desc.template !== undefined) return applyTokens(desc.template, ctx)
  const kind = desc.generate
  if (!kind) return undefined
  if (kind === "hex16") return randomBytes(16).toString("hex")
  if (kind === "hex32") return randomBytes(32).toString("hex")
  if (kind === "uuid") return randomUUID()
  if (kind === "base64") return randomBytes(32).toString("base64")
  throw new Error('starter.json: unknown generate "' + kind + '" for ' + desc.key)
}

function formatEnvValue(value) {
  return value === "" || NEEDS_QUOTES.test(value) ? JSON.stringify(value) : value
}

export function formatEnvFile(entries) {
  if (entries.length === 0) return ""
  const lines = entries.map(([key, value]) => key + "=" + formatEnvValue(value))
  return lines.join("\n") + "\n"
}

export function mergeEnvFile(existing, entries) {
  const pending = new Map(entries)
  const lines = String(existing).split(/\r?\n/)
  const hadTrailingNewline = lines.length > 0 && lines[lines.length - 1] === ""

  if (hadTrailingNewline) lines.pop()

  const nextLines = lines.map((line) => {
    const match = /^(\s*)([A-Za-z_][A-Za-z0-9_]*)(\s*)=(.*)$/.exec(line)
    if (!match) return line
    const key = match[2]
    if (!pending.has(key)) return line
    const value = pending.get(key)
    pending.delete(key)
    return key + "=" + formatEnvValue(value)
  })

  for (const [key, value] of pending) {
    nextLines.push(key + "=" + formatEnvValue(value))
  }

  if (nextLines.length === 0) return ""
  return nextLines.join("\n") + "\n"
}

export function detectPackageManager(templatePkg, userAgent) {
  const declared = templatePkg && templatePkg.packageManager
  if (declared) {
    const name = String(declared).split("@")[0]
    if (MANAGERS.includes(name)) return name
  }
  const agent = String(userAgent || "")
  for (const name of MANAGERS) {
    if (agent.startsWith(name)) return name
  }
  return "pnpm"
}

export function freePort(start = 5432, span = 10) {
  return new Promise((resolve, reject) => {
    let port = start
    const attempt = () => {
      if (port > start + span) {
        reject(new Error("No free port between " + start + " and " + (start + span)))
        return
      }
      const server = net.createServer()
      server.unref()
      server.once("error", () => {
        server.close(() => {})
        port += 1
        attempt()
      })
      server.listen(port, "127.0.0.1", () => {
        server.close(() => resolve(port))
      })
    }
    attempt()
  })
}

export function resolveTarget(templates, flags, positionals) {
  const [dir, ...rest] = positionals
  if (!flags.template && rest.length === 1 && templates.some((template) => template.id === rest[0])) {
    return { dir, template: rest[0] }
  }
  if (rest.length > 0) {
    const hint = flags.template
      ? ""
      : ' With npm, put flags after --: npm create kode my-app -- --template laravel-react'
    throw new Error('Unexpected argument "' + rest[0] + '".' + hint)
  }
  return { dir, template: flags.template }
}

export function loadRegistry() {
  const file = new URL("../templates.json", import.meta.url)
  const registry = JSON.parse(fs.readFileSync(file, "utf8"))
  const templates = registry.templates
  if (!Array.isArray(templates) || templates.length === 0) {
    throw new Error("templates.json has no templates registered")
  }
  return templates.map((template) => {
    if (!template.id || !template.repo) {
      throw new Error('templates.json: every template needs "id" and "repo"')
    }
    return { ...template, ref: template.ref || "main" }
  })
}

export function readPkgVersion() {
  const file = new URL("../package.json", import.meta.url)
  return JSON.parse(fs.readFileSync(file, "utf8")).version
}
