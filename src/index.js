import path from "node:path"
import * as p from "@clack/prompts"
import pc from "picocolors"
import { HELP, parseCliArgs } from "./args.js"
import { loadRegistry, readPkgVersion, resolveTarget, validateSlug } from "./lib.js"
import { Cancelled, scaffold } from "./scaffold.js"

function fail(message) {
  p.cancel(pc.red(String(message)))
  process.exit(1)
}

function cancelled() {
  p.cancel("Cancelled")
  process.exit(0)
}

async function main() {
  let parsed
  try {
    parsed = parseCliArgs(process.argv.slice(2))
  } catch (err) {
    fail(err.message)
  }
  const { flags, positionals } = parsed

  if (flags.help) {
    console.log(HELP)
    return
  }
  if (flags.version) {
    console.log(readPkgVersion())
    return
  }

  let templates
  try {
    templates = loadRegistry()
  } catch (err) {
    fail(err.message)
  }

  if (flags.list) {
    for (const template of templates) {
      console.log(
        "  " +
          pc.cyan(template.id.padEnd(20)) +
          template.name +
          pc.dim("  " + template.repo + "#" + template.ref),
      )
    }
    return
  }

  let target
  try {
    target = resolveTarget(templates, flags, positionals)
  } catch (err) {
    fail(err.message)
  }

  const interactive = !flags.yes && Boolean(process.stdout.isTTY)

  p.intro(pc.bgCyan(pc.black(" create-kode ")))

  let entry
  if (target.template) {
    entry = templates.find((template) => template.id === target.template)
    if (!entry) fail('Unknown template "' + target.template + '". Try --list.')
  } else if (interactive) {
    const choice = await p.select({
      message: "Which stack?",
      options: templates.map((template) => ({
        value: template.id,
        label: template.name,
        hint: template.id,
      })),
    })
    if (p.isCancel(choice)) cancelled()
    entry = templates.find((template) => template.id === choice)
  } else {
    entry = templates[0]
  }

  let dir = target.dir
  if (!dir && interactive) {
    const answer = await p.text({
      message: "Where should we create it?",
      placeholder: "my-app",
      defaultValue: "my-app",
      validate: (value) => {
        const candidate = String(value || "my-app").trim()
        return validateSlug(path.basename(path.resolve(candidate)))
      },
    })
    if (p.isCancel(answer)) cancelled()
    dir = String(answer || "my-app").trim()
  }
  if (!dir) dir = "my-app"

  const invalid = validateSlug(path.basename(path.resolve(dir)))
  if (invalid) fail(invalid)

  p.log.step(pc.dim("template ") + entry.id + pc.dim(" -> ") + pc.cyan(dir))

  let summary
  try {
    summary = await scaffold({ entry, dir, flags, interactive })
  } catch (err) {
    if (err instanceof Cancelled) cancelled()
    fail(err.message)
  }

  for (const warning of summary.warnings) p.log.warn(warning)

  p.outro(
    pc.green("Done.") +
      " Next: " +
      pc.cyan("cd " + summary.target + " && " + summary.dev),
  )
}

main().catch((err) => fail(err && err.message ? err.message : err))
