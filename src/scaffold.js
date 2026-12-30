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

async function guardTarget({ target, flags, interactive }) {
  if (target === path.parse(target).root || target === os.homedir()) {
    throw new Error("Refusing to scaffold into " + target)
  }

  let entries = []
  try {
    entries = await fs.readdir(target)
  } catch (err) {
    if (err.code === "ENOENT") return { replace: false }
    throw err
  }

  if (entries.filter((entry) => entry !== ".DS_Store").length === 0) return { replace: false }

  const targetReal = await fs.realpath(target)
  const cwdReal = await fs.realpath(process.cwd())
  if (isInside(targetReal, cwdReal)) {
    throw new Error(
      "Refusing to replace " + target + ": it is the current directory or one of its parents.",
    )
  }

  if (flags.force) return { replace: true }
  if (!interactive) {
    throw new Error(target + " is not empty. Re-run with --force to replace it.")
  }

  const confirmed = await p.confirm({
    message: target + " is not empty. Replace it?",
    initialValue: false,
  })
  if (p.isCancel(confirmed) || !confirmed) throw new Cancelled()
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
      throw new Error("starter.json: exclude entry escapes the target: " + rel)
    }
    await fs.rm(resolved, { recursive: true, force: true })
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
    throw err
  }
}

async function resolveChoices(manifest, interactive) {
  const chosen = {}

  for (const choice of manifest.choices || []) {
    if (!choice.key) throw new Error("starter.json: every choice needs a key")
    const options = Array.isArray(choice.options) ? choice.options : []
    if (options.length === 0) {
      throw new Error('starter.json: choice "' + choice.key + '" has no options')
    }

    const defaultValue = choice.default ?? options[0].value
    if (!options.some((option) => option.value === defaultValue)) {
      throw new Error(
        'starter.json: default "' +
          defaultValue +
          '" for choice "' +
          choice.key +
          '" is not an option',
      )
    }

    let value = defaultValue
    if (interactive) {
      const answer = await p.select({
        message: choice.prompt || choice.key,
        initialValue: defaultValue,
        options: options.map((option) => ({
          value: option.value,
          label: option.label || option.value,
          hint: option.hint,
        })),
      })
      if (p.isCancel(answer)) throw new Cancelled()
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

export async function scaffold({ entry, dir, flags, interactive }) {
  const target = path.resolve(dir)
  const slug = path.basename(target)
  const invalid = validateSlug(slug)
  if (invalid) throw new Error(invalid)

  const { replace } = await guardTarget({ target, flags, interactive })
  const staging = await fs.mkdtemp(path.join(os.tmpdir(), "create-kode-"))

  try {
    const source = await fetchTemplate({ entry, flags, target: staging })

    let manifest
    try {
      manifest = JSON.parse(await fs.readFile(path.join(staging, "starter.json"), "utf8"))
    } catch (err) {
      if (err.code === "ENOENT") {
        throw new Error(entry.id + " is not scaffoldable: the template has no starter.json")
      }
      throw new Error("starter.json is not valid JSON: " + err.message)
    }

    // Template-only docs (agent guides, maintainer notes) never belong in the app.
    await applyExcludes({ target: staging, excludes: manifest.exclude || [] })

    const engine = databaseEngine(manifest)
    const defaultPort = defaultDatabasePort(engine)
    const dbPort = engine ? (flags.docker ? await freePort(defaultPort) : defaultPort) : undefined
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
        throw err
      }
      const next = applyManifestReplacements(body, manifest, ctx)
      if (next !== body) await fs.writeFile(file, next)
    }

    const pkgFile = path.join(staging, "package.json")
    let pkg
    let rawPkg
    try {
      rawPkg = await fs.readFile(pkgFile, "utf8")
      pkg = JSON.parse(rawPkg)
    } catch (err) {
      throw new Error("Template has no usable package.json: " + err.message)
    }
    pkg.name = slug
    const indentMatch = rawPkg.match(/^([\t ]+)"/m)
    const indent = indentMatch ? indentMatch[1] : 2
    await fs.writeFile(pkgFile, JSON.stringify(pkg, null, indent) + "\n")

    const chosen = await resolveChoices(manifest, interactive)

    const envEntries = []
    const missing = []

    for (const desc of manifest.env || []) {
      if (!envMatchesChoice(desc, chosen)) continue

      let value = resolveEnvValue(desc, ctx)
      const fixed = desc.value !== undefined || desc.template !== undefined

      if (!fixed && !value && interactive) {
        const answer = desc.secret
          ? await p.password({ message: desc.prompt || desc.key })
          : await p.text({
              message: desc.prompt || desc.key,
              placeholder: desc.optional ? "press enter to skip" : "",
            })
        if (p.isCancel(answer)) throw new Cancelled()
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
      throw new Error("Missing required env values: " + missing.join(", ") + ". Drop --yes to be prompted.")
    }

    await writeEnvFile({ target: staging, manifest, envEntries, ctx, warnings })

    // starter.json is scaffolding metadata, not part of the generated app. It is
    // removed before install and git init so it never lands in the first commit.
    await fs.rm(path.join(staging, "starter.json"), { force: true })

    if (replace) await fs.rm(target, { recursive: true, force: true })
    await fs.mkdir(path.dirname(target), { recursive: true })
    await fs.cp(staging, target, { recursive: true, force: true })
    await fs.chmod(path.join(target, ".env"), 0o600)

    const spinner = p.spinner()
    const pm = detectPackageManager(pkg, process.env.npm_config_user_agent)

    let installed = false
    if (flags.install) {
      const installCommands = Array.isArray(manifest.install) ? manifest.install : []
      if (installCommands.length > 0) {
        installed = true
        for (const command of installCommands) {
          spinner.start("Running " + pc.dim(command))
          try {
            await runShell(command, target)
            spinner.stop("Ran " + pc.dim(command))
          } catch (err) {
            spinner.stop(pc.yellow("Command failed. Run it yourself: " + command))
            warnings.push(command + ": " + firstLine(err))
            installed = false
          }
        }
      } else {
        spinner.start("Installing dependencies with " + pm)
        try {
          await run(pm, ["install"], { cwd: target, maxBuffer: MAX_BUFFER })
          spinner.stop("Dependencies installed with " + pc.cyan(pm))
          installed = true
        } catch (err) {
          spinner.stop(pc.yellow("Install failed. Run " + pm + " install yourself."))
          warnings.push(pm + " install: " + firstLine(err))
        }
      }
    }

    for (const command of Array.isArray(manifest.setup) ? manifest.setup : []) {
      spinner.start("Running setup: " + pc.dim(command))
      try {
        await runShell(command, target)
        spinner.stop("Ran setup: " + pc.dim(command))
      } catch (err) {
        spinner.stop(pc.yellow("Setup failed. Run it yourself: " + command))
        warnings.push(command + ": " + firstLine(err))
      }
    }

    let docker = false
    if (flags.docker && engine) {
      const label = engine === "mysql" ? "MySQL" : "Postgres"
      spinner.start("Starting " + label + " with docker compose")
      try {
        await run("docker", ["compose", "up", "-d", "--wait"], { cwd: target, maxBuffer: 1024 * 1024 * 16 })
        spinner.stop(label + " is up on port " + pc.cyan(String(dbPort)))
        docker = true
      } catch (err) {
        spinner.stop(pc.yellow("docker compose failed. Start the database yourself."))
        warnings.push("docker compose: " + firstLine(err))
      }
    }

    let git = false
    if (flags.git) {
      try {
        await run("git", ["init", "-b", "main"], { cwd: target })
        await ensureEnvIgnored(target)
        await run("git", ["add", "-A"], { cwd: target })
        await run("git", ["commit", "-m", "chore: scaffold from create-kode"], { cwd: target })
        git = true
      } catch (err) {
        warnings.push("git: " + firstLine(err))
      }
    }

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
  } finally {
    await fs.rm(staging, { recursive: true, force: true })
  }
}
