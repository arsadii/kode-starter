import { execFile } from "node:child_process"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { promisify } from "node:util"
import * as p from "@clack/prompts"
import { downloadTemplate } from "giget"
import pc from "picocolors"
import {
  applyTokens,
  defaultDatabasePort,
  detectPackageManager,
  formatEnvFile,
  freePort,
  mergeEnvFile,
  resolveEnvValue,
  validateSlug,
} from "./lib.js"

const run = promisify(execFile)

const SKIP_DIRS = ["node_modules", ".next", ".git", "test-results", ".turbo", ".vercel", "vendor", ".scratch"]
const MAX_BUFFER = 1024 * 1024 * 64

export class Cancelled extends Error {
  constructor() {
    super("Cancelled")
    this.name = "Cancelled"
  }
}

export class ScaffoldError extends Error {
  constructor(errorCode, message) {
    super(message)
    this.name = "ScaffoldError"
    this.errorCode = errorCode
  }
}

const NOOP_REPORTER = {
  step() {},
  status() {},
  error() {},
  choices() {},
}

function errorMessage(err, fallback = "unknown") {
  return err && err.message ? err.message : String(err ?? fallback)
}

function shouldSkip(source) {
  const parts = source.split(path.sep)
  if (parts.some((part) => SKIP_DIRS.includes(part))) return true
  if (parts[parts.length - 1] === ".env") return true
  const normalized = parts.join("/")
  return normalized.endsWith("/public/build") || normalized.includes("/public/build/")
}

function firstLine(err) {
  const raw = (err && (err.stderr || err.message)) || String(err)
  return String(raw).trim().split("\n")[0]
}

function runShell(command, cwd) {
  return run(command, [], { cwd, shell: true, maxBuffer: MAX_BUFFER })
}

function databaseEngine(manifest) {
  const requires = manifest.requires || {}
  if (requires.mysql) return "mysql"
  if (requires.postgres) return "postgres"
  return null
}

function applyManifestReplacements(input, manifest, ctx) {
  let next = applyTokens(input, ctx)
  for (const [from, to] of Object.entries(manifest.replace || {})) {
    next = next.replaceAll(from, applyTokens(to, ctx))
  }
  return next
}

function isInside(parent, child) {
  const rel = path.relative(parent, child)
  return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel))
}

async function guardTarget({ target, flags, interactive, prompts }) {
  if (target === path.parse(target).root || target === os.homedir()) {
    throw new ScaffoldError("target_refused", "Refusing to scaffold into " + target)
  }

  let entries = []
  try {
    entries = await fs.readdir(target)
  } catch (err) {
    if (err.code === "ENOENT") return { replace: false }
    throw new ScaffoldError("io_failed", errorMessage(err))
  }

  if (entries.filter((entry) => entry !== ".DS_Store").length === 0) return { replace: false }

  const targetReal = await fs.realpath(target).catch((err) => {
    throw new ScaffoldError("io_failed", errorMessage(err))
  })
  const cwdReal = await fs.realpath(process.cwd()).catch((err) => {
    throw new ScaffoldError("io_failed", errorMessage(err))
  })
  if (isInside(targetReal, cwdReal)) {
    throw new ScaffoldError(
      "target_refused",
      "Refusing to replace " + target + ": it is the current directory or one of its parents.",
    )
  }

  if (flags.force) return { replace: true }
  if (!interactive) {
    throw new ScaffoldError(
      "target_not_empty",
      target + " is not empty. Re-run with --force to replace it.",
    )
  }

  const confirmed = await prompts.confirm({
    message: target + " is not empty. Replace it?",
    initialValue: false,
  })
  if (prompts.isCancel(confirmed) || !confirmed) throw new Cancelled()
  return { replace: true }
}

async function ensureEnvIgnored(target) {
  const file = path.join(target, ".gitignore")
  let body = ""
  try {
    body = await fs.readFile(file, "utf8")
  } catch (err) {
    if (err.code !== "ENOENT") throw err
  }
  const lines = body.split("\n").map((line) => line.trim())
  const covered = lines.some((line) => [".env", ".env*", ".env.local", ".env.*", "*"].includes(line))
  if (covered) return
  const prefix = body === "" || body.endsWith("\n") ? body : body + "\n"
  await fs.writeFile(file, prefix + ".env\n")
}

async function applyExcludes({ target, excludes }) {
  for (const rel of excludes) {
    const resolved = path.resolve(target, rel)
    if (resolved !== target && !resolved.startsWith(target + path.sep)) {
      throw new ScaffoldError("manifest_invalid", "starter.json: exclude entry escapes the target: " + rel)
    }
    try {
      await fs.rm(resolved, { recursive: true, force: true })
    } catch (err) {
      throw new ScaffoldError("io_failed", errorMessage(err))
    }
  }
}

async function fetchTemplate({ entry, flags, target }) {
  const spinner = p.spinner()
  const source = flags.from ? path.resolve(flags.from) : "gh:" + entry.repo + "#" + (flags.ref || entry.ref)

  spinner.start(flags.from ? "Copying " + pc.dim(source) : "Fetching " + pc.dim(source))
  try {
    if (flags.from) {
      await fs.cp(source, target, { recursive: true, force: true, filter: (file) => !shouldSkip(file) })
    } else {
      await downloadTemplate(source, { dir: target, force: true })
    }
    spinner.stop("Fetched " + pc.dim(source))
    return source
  } catch (err) {
    spinner.stop(pc.red("Fetch failed"))
    throw new ScaffoldError("fetch_failed", errorMessage(err))
  }
}

async function resolveChoices(manifest, interactive, prompts) {
  const chosen = {}

  for (const choice of manifest.choices || []) {
    if (!choice || !choice.key) {
      throw new ScaffoldError("manifest_invalid", "starter.json: every choice needs a key")
    }
    const options = Array.isArray(choice.options) ? choice.options : []
    if (options.length === 0) {
      throw new ScaffoldError("manifest_invalid", 'starter.json: choice "' + choice.key + '" has no options')
    }

    const defaultValue = choice.default ?? options[0].value
    if (!options.some((option) => option.value === defaultValue)) {
      throw new ScaffoldError(
        "manifest_invalid",
        'starter.json: default "' +
          defaultValue +
          '" for choice "' +
          choice.key +
          '" is not an option',
      )
    }

    let value = defaultValue
    if (interactive) {
      const answer = await prompts.select({
        message: choice.prompt || choice.key,
        initialValue: defaultValue,
        options: options.map((option) => ({
          value: option.value,
          label: option.label || option.value,
          hint: option.hint,
        })),
      })
      if (prompts.isCancel(answer)) throw new Cancelled()
      value = answer
    }
    chosen[choice.key] = value
  }

  return chosen
}

function envMatchesChoice(desc, chosen) {
  if (!desc.when) return true
  return Object.entries(desc.when).every(([key, expected]) => chosen[key] === expected)
}

async function writeEnvFile({ target, manifest, envEntries, ctx, warnings }) {
  const envFile = path.join(target, ".env")
  const envSource = manifest.envSource

  if (!envSource) {
    await fs.writeFile(envFile, formatEnvFile(envEntries), { mode: 0o600 })
    return
  }

  let sourceBody
  try {
    sourceBody = await fs.readFile(path.join(target, envSource), "utf8")
  } catch (err) {
    if (err.code === "ENOENT") {
      warnings.push(envSource + " is listed in starter.json.envSource but missing from the template")
      await fs.writeFile(envFile, formatEnvFile(envEntries), { mode: 0o600 })
      return
    }
    throw err
  }

  const rewritten = applyManifestReplacements(sourceBody, manifest, ctx)
  await fs.writeFile(envFile, mergeEnvFile(rewritten, envEntries), { mode: 0o600 })
  await fs.chmod(envFile, 0o600)
}

export async function scaffold({ entry, dir, flags, interactive, reporter, prompts = p }) {
  const report = { ...NOOP_REPORTER, ...(reporter || {}) }
  let staging

  try {
    report.step("target")
    const target = path.resolve(dir)
    const slug = path.basename(target)
    const invalid = validateSlug(slug)
    if (invalid) throw new ScaffoldError("invalid_target", invalid)

    const { replace } = await guardTarget({ target, flags, interactive, prompts })

    report.step("fetch")
    try {
      staging = await fs.mkdtemp(path.join(os.tmpdir(), "create-kode-"))
    } catch (err) {
      throw new ScaffoldError("io_failed", errorMessage(err))
    }

    const source = await fetchTemplate({ entry, flags, target: staging })

    report.step("manifest")
    let manifest
    try {
      manifest = JSON.parse(await fs.readFile(path.join(staging, "starter.json"), "utf8"))
    } catch (err) {
      if (err.code === "ENOENT") {
        throw new ScaffoldError("manifest_invalid", entry.id + " is not scaffoldable: the template has no starter.json")
      }
      if (err instanceof SyntaxError) {
        throw new ScaffoldError("manifest_invalid", "starter.json is not valid JSON: " + err.message)
      }
      throw new ScaffoldError("io_failed", errorMessage(err))
    }
    if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
      throw new ScaffoldError("manifest_invalid", "starter.json must be a JSON object")
    }

    // Template-only docs (agent guides, maintainer notes) never belong in the app.
    if (manifest.exclude !== undefined && !Array.isArray(manifest.exclude)) {
      throw new ScaffoldError("manifest_invalid", "starter.json: exclude must be a list")
    }
    await applyExcludes({ target: staging, excludes: manifest.exclude || [] })

    const engine = databaseEngine(manifest)
    const defaultPort = defaultDatabasePort(engine)
    const dbPort = engine ? (flags.docker ? await freePort(defaultPort).catch((err) => {
      throw new ScaffoldError("unknown", errorMessage(err))
    }) : defaultPort) : undefined
    const ctx = {
      slug,
      dbPort,
      postgresPort: engine === "postgres" ? dbPort : undefined,
    }

    const warnings = []

    for (const rel of manifest.rewrite || []) {
      const file = path.join(staging, rel)
      let body
      try {
        body = await fs.readFile(file, "utf8")
      } catch (err) {
        if (err.code === "ENOENT") {
          warnings.push(rel + " is listed in starter.json.rewrite but missing from the template")
          continue
        }
        throw new ScaffoldError("io_failed", errorMessage(err))
      }
      const next = applyManifestReplacements(body, manifest, ctx)
      if (next !== body) {
        try {
          await fs.writeFile(file, next)
        } catch (err) {
          throw new ScaffoldError("io_failed", errorMessage(err))
        }
      }
    }

    const pkgFile = path.join(staging, "package.json")
    let pkg
    let rawPkg
    try {
      rawPkg = await fs.readFile(pkgFile, "utf8")
      pkg = JSON.parse(rawPkg)
    } catch (err) {
      throw new ScaffoldError("manifest_invalid", "Template has no usable package.json: " + errorMessage(err))
    }
    if (!pkg || typeof pkg !== "object" || Array.isArray(pkg)) {
      throw new ScaffoldError("manifest_invalid", "Template has no usable package.json: expected an object")
    }
    pkg.name = slug
    const indentMatch = rawPkg.match(/^([\t ]+)"/m)
    const indent = indentMatch ? indentMatch[1] : 2
    try {
      await fs.writeFile(pkgFile, JSON.stringify(pkg, null, indent) + "\n")
    } catch (err) {
      throw new ScaffoldError("io_failed", errorMessage(err))
    }

    report.step("choices")
    const chosen = await resolveChoices(manifest, interactive, prompts)
    report.choices(
      chosen,
      (manifest.choices || []).map((choice) => choice && choice.key).filter(Boolean),
    )

    report.step("env")
    const envEntries = []
    const missing = []

    for (const desc of manifest.env || []) {
      if (!envMatchesChoice(desc, chosen)) continue

      let value
      try {
        value = resolveEnvValue(desc, ctx)
      } catch (err) {
        throw new ScaffoldError("manifest_invalid", errorMessage(err))
      }
      const fixed = desc.value !== undefined || desc.template !== undefined

      if (!fixed && !value && interactive) {
        const answer = desc.secret
          ? await prompts.password({ message: desc.prompt || desc.key })
          : await prompts.text({
              message: desc.prompt || desc.key,
              placeholder: desc.optional ? "press enter to skip" : "",
            })
        if (prompts.isCancel(answer)) throw new Cancelled()
        value = String(answer || "").trim()
      }

      if (fixed) {
        envEntries.push([desc.key, value ?? ""])
        continue
      }

      if (!value) {
        if (!desc.optional) missing.push(desc.key)
        continue
      }
      envEntries.push([desc.key, value])
    }

    if (missing.length > 0) {
      throw new ScaffoldError(
        "env_missing",
        "Missing required env values: " + missing.join(", ") + ". Drop --yes to be prompted.",
      )
    }

    try {
      await writeEnvFile({ target: staging, manifest, envEntries, ctx, warnings })
    } catch (err) {
      throw new ScaffoldError("io_failed", errorMessage(err))
    }

    report.step("write")
    // starter.json is scaffolding metadata, not part of the generated app. It is
    // removed before install and git init so it never lands in the first commit.
    try {
      await fs.rm(path.join(staging, "starter.json"), { force: true })
      if (replace) await fs.rm(target, { recursive: true, force: true })
      await fs.mkdir(path.dirname(target), { recursive: true })
      await fs.cp(staging, target, { recursive: true, force: true })
      await fs.chmod(path.join(target, ".env"), 0o600)
    } catch (err) {
      throw new ScaffoldError("io_failed", errorMessage(err))
    }

    const spinner = p.spinner()
    const pm = detectPackageManager(pkg, process.env.npm_config_user_agent)

    let installed = false
    let installStatus = "skipped"
    if (flags.install) {
      const installCommands = Array.isArray(manifest.install) ? manifest.install : []
      if (installCommands.length > 0) {
        installed = true
        installStatus = "ok"
        for (const command of installCommands) {
          spinner.start("Running " + pc.dim(command))
          try {
            await runShell(command, target)
            spinner.stop("Ran " + pc.dim(command))
          } catch (err) {
            spinner.stop(pc.yellow("Command failed. Run it yourself: " + command))
            warnings.push(command + ": " + firstLine(err))
            installed = false
            installStatus = "failed"
          }
        }
      } else {
        spinner.start("Installing dependencies with " + pm)
        try {
          await run(pm, ["install"], { cwd: target, maxBuffer: MAX_BUFFER })
          spinner.stop("Dependencies installed with " + pc.cyan(pm))
          installed = true
          installStatus = "ok"
        } catch (err) {
          spinner.stop(pc.yellow("Install failed. Run " + pm + " install yourself."))
          warnings.push(pm + " install: " + firstLine(err))
          installStatus = "failed"
        }
      }
    }
    report.status("install", installStatus)

    const setupCommands = Array.isArray(manifest.setup) ? manifest.setup : []
    let setupStatus = setupCommands.length > 0 ? "ok" : "skipped"
    for (const command of setupCommands) {
      spinner.start("Running setup: " + pc.dim(command))
      try {
        await runShell(command, target)
        spinner.stop("Ran setup: " + pc.dim(command))
      } catch (err) {
        spinner.stop(pc.yellow("Setup failed. Run it yourself: " + command))
        warnings.push(command + ": " + firstLine(err))
        setupStatus = "failed"
      }
    }
    report.status("setup", setupStatus)

    let docker = false
    let dockerStatus = "skipped"
    if (flags.docker && engine) {
      const label = engine === "mysql" ? "MySQL" : "Postgres"
      spinner.start("Starting " + label + " with docker compose")
      try {
        await run("docker", ["compose", "up", "-d", "--wait"], { cwd: target, maxBuffer: 1024 * 1024 * 16 })
        spinner.stop(label + " is up on port " + pc.cyan(String(dbPort)))
        docker = true
        dockerStatus = "ok"
      } catch (err) {
        spinner.stop(pc.yellow("docker compose failed. Start the database yourself."))
        warnings.push("docker compose: " + firstLine(err))
        dockerStatus = "failed"
      }
    }
    report.status("docker", dockerStatus)

    let git = false
    let gitStatus = "skipped"
    if (flags.git) {
      try {
        await run("git", ["init", "-b", "main"], { cwd: target })
        await ensureEnvIgnored(target)
        await run("git", ["add", "-A"], { cwd: target })
        await run("git", ["commit", "-m", "chore: scaffold from create-kode"], { cwd: target })
        git = true
        gitStatus = "ok"
      } catch (err) {
        warnings.push("git: " + firstLine(err))
        gitStatus = "failed"
      }
    }
    report.status("git", gitStatus)

    return {
      target,
      slug,
      source,
      pm,
      installed,
      docker,
      git,
      engine,
      databasePort: dbPort,
      dev: manifest.dev || pm + " dev",
      needsPostgres: engine === "postgres",
      warnings,
    }
  } catch (err) {
    if (!(err instanceof Cancelled)) {
      report.error(err && err.errorCode ? err.errorCode : "unknown")
    }
    throw err
  } finally {
    if (staging) await fs.rm(staging, { recursive: true, force: true })
  }
}
