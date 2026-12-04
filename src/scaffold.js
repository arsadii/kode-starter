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
  detectPackageManager,
  formatEnvFile,
  freePort,
  resolveEnvValue,
  validateSlug,
} from "./lib.js"

const run = promisify(execFile)

const SKIP_DIRS = ["node_modules", ".next", ".git", "test-results", ".turbo", ".vercel"]

export class Cancelled extends Error {
  constructor() {
    super("Cancelled")
    this.name = "Cancelled"
  }
}

function shouldSkip(source) {
  return source.split(path.sep).some((part) => SKIP_DIRS.includes(part))
}

function firstLine(err) {
  const raw = (err && (err.stderr || err.message)) || String(err)
  return String(raw).trim().split("\n")[0]
}

async function guardTarget({ target, flags, interactive }) {
  if (target === path.parse(target).root || target === os.homedir()) {
    throw new Error("Refusing to scaffold into " + target)
  }

  let entries = []
  try {
    entries = await fs.readdir(target)
  } catch (err) {
    if (err.code === "ENOENT") return
    throw err
  }

  if (entries.filter((entry) => entry !== ".DS_Store").length === 0) return

  if (flags.force) {
    await fs.rm(target, { recursive: true, force: true })
    return
  }
  if (!interactive) {
    throw new Error(target + " is not empty. Re-run with --force to replace it.")
  }

  const confirmed = await p.confirm({
    message: target + " is not empty. Replace it?",
    initialValue: false,
  })
  if (p.isCancel(confirmed) || !confirmed) throw new Cancelled()
  await fs.rm(target, { recursive: true, force: true })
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

export async function scaffold({ entry, dir, flags, interactive }) {
  const target = path.resolve(dir)
  const slug = path.basename(target)
  const invalid = validateSlug(slug)
  if (invalid) throw new Error(invalid)

  await guardTarget({ target, flags, interactive })

  const source = await fetchTemplate({ entry, flags, target })

  let manifest
  try {
    manifest = JSON.parse(await fs.readFile(path.join(target, "starter.json"), "utf8"))
  } catch (err) {
    if (err.code === "ENOENT") {
      throw new Error(entry.id + " is not scaffoldable: the template has no starter.json")
    }
    throw new Error("starter.json is not valid JSON: " + err.message)
  }

  // Template-only docs (agent guides, maintainer notes) never belong in the app.
  await applyExcludes({ target, excludes: manifest.exclude || [] })

  const needsPostgres = Boolean(manifest.requires && manifest.requires.postgres)
  const ctx = {
    slug,
    postgresPort: needsPostgres && flags.docker ? await freePort(5432) : 5432,
  }

  const warnings = []

  for (const rel of manifest.rewrite || []) {
    const file = path.join(target, rel)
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
    let next = applyTokens(body, ctx)
    for (const [from, to] of Object.entries(manifest.replace || {})) {
      next = next.replaceAll(from, applyTokens(to, ctx))
    }
    if (next !== body) await fs.writeFile(file, next)
  }

  const pkgFile = path.join(target, "package.json")
  let pkg
  try {
    pkg = JSON.parse(await fs.readFile(pkgFile, "utf8"))
  } catch (err) {
    throw new Error("Template has no usable package.json: " + err.message)
  }
  pkg.name = slug
  await fs.writeFile(pkgFile, JSON.stringify(pkg, null, 2) + "\n")

  const envEntries = []
  const missing = []

  for (const desc of manifest.env || []) {
    let value = resolveEnvValue(desc, ctx)

    if (!value && interactive) {
      const answer = desc.secret
        ? await p.password({ message: desc.prompt || desc.key })
        : await p.text({
            message: desc.prompt || desc.key,
            placeholder: desc.optional ? "press enter to skip" : "",
          })
      if (p.isCancel(answer)) throw new Cancelled()
      value = String(answer || "").trim()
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

  await fs.writeFile(path.join(target, ".env"), formatEnvFile(envEntries), { mode: 0o600 })

  // starter.json is scaffolding metadata, not part of the generated app. It is
  // removed before install and git init so it never lands in the first commit.
  await fs.rm(path.join(target, "starter.json"), { force: true })

  const spinner = p.spinner()
  const pm = detectPackageManager(pkg, process.env.npm_config_user_agent)

  let installed = false
  if (flags.install) {
    spinner.start("Installing dependencies with " + pm)
    try {
      await run(pm, ["install"], { cwd: target, maxBuffer: 1024 * 1024 * 64 })
      spinner.stop("Dependencies installed with " + pc.cyan(pm))
      installed = true
    } catch (err) {
      spinner.stop(pc.yellow("Install failed. Run " + pm + " install yourself."))
      warnings.push(pm + " install: " + firstLine(err))
    }
  }

  let docker = false
  if (flags.docker && needsPostgres) {
    spinner.start("Starting Postgres with docker compose")
    try {
      await run("docker", ["compose", "up", "-d", "--wait"], { cwd: target, maxBuffer: 1024 * 1024 * 16 })
      spinner.stop("Postgres is up on port " + pc.cyan(String(ctx.postgresPort)))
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

  return { target, slug, source, pm, installed, docker, git, needsPostgres, warnings }
}
