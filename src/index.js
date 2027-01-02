import path from "node:path"
import * as p from "@clack/prompts"
import pc from "picocolors"
import { HELP, parseCliArgs } from "./args.js"
import { loadRegistry, readPkgVersion, resolveTarget, validateSlug } from "./lib.js"
import { Cancelled, scaffold } from "./scaffold.js"
import {
  createTelemetryTracker,
  detectFromArgv,
  detectTelemetryCommand,
  formatNotice,
  runTelemetryCommand,
} from "./telemetry.js"

let tracker = null
let finalized = false

async function finalize(outcome, details = {}) {
  if (finalized) return
  finalized = true
  if (!tracker) return
  try {
    await tracker.finish({ outcome, ...details })
  } catch {}
}

async function fail(message, { code = "unknown" } = {}) {
  p.cancel(pc.red(String(message)))
  await finalize("failed", { errorCode: code })
  process.exit(1)
}

async function cancelled() {
  p.cancel("Cancelled")
  await finalize("cancelled")
  process.exit(0)
}

function showNotice(telemetry, interactive) {
  if (!telemetry || !telemetry.needsNotice()) return
  if (interactive) {
    p.note(formatNotice({ interactive: true }), "Telemetry")
  } else {
    process.stderr.write(formatNotice({ interactive: false }) + "\n")
  }
  telemetry.markNoticeShown()
}

async function main() {
  const rawArgv = process.argv.slice(2)

  const command = detectTelemetryCommand(rawArgv)
  if (command) {
    process.exit(runTelemetryCommand(command))
  }

  const fromUsed = detectFromArgv(rawArgv)

  let parsed
  try {
    parsed = parseCliArgs(rawArgv)
  } catch (err) {
    await fail(err.message)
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
    await fail(err.message)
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

  const interactive = !flags.yes && Boolean(process.stdout.isTTY)

  if (!fromUsed) {
    tracker = createTelemetryTracker({
      argv: rawArgv,
      flags,
      env: process.env,
      registry: templates,
      interactive,
      cliVersion: readPkgVersion(),
    })
  }
  showNotice(tracker, interactive)

  let target
  try {
    target = resolveTarget(templates, flags, positionals)
  } catch (err) {
    await fail(err.message, { code: "invalid_args" })
  }

  p.intro(pc.bgCyan(pc.black(" create-kode ")))

  let entry
  if (target.template) {
    entry = templates.find((template) => template.id === target.template)
    if (!entry) {
      await fail('Unknown template "' + target.template + '". Try --list.', { code: "unknown_template" })
    }
    tracker?.setTemplate(entry, { refOverridden: Boolean(flags.ref) })
  } else if (interactive) {
    tracker?.setStep("target")
    const choice = await p.select({
      message: "Which stack?",
      options: templates.map((template) => ({
        value: template.id,
        label: template.name,
        hint: template.id,
      })),
    })
    if (p.isCancel(choice)) return cancelled()
    entry = templates.find((template) => template.id === choice)
    tracker?.setTemplate(entry, { refOverridden: Boolean(flags.ref) })
  } else {
    entry = templates[0]
    tracker?.setTemplate(entry, { refOverridden: Boolean(flags.ref) })
  }

  let dir = target.dir
  if (!dir && interactive) {
    tracker?.setStep("target")
    const answer = await p.text({
      message: "Where should we create it?",
      placeholder: "my-app",
      defaultValue: "my-app",
      validate: (value) => {
        const candidate = String(value || "my-app").trim()
        return validateSlug(path.basename(path.resolve(candidate)))
      },
    })
    if (p.isCancel(answer)) return cancelled()
    dir = String(answer || "my-app").trim()
  }
  if (!dir) dir = "my-app"

  const invalid = validateSlug(path.basename(path.resolve(dir)))
  if (invalid) await fail(invalid, { code: "invalid_target" })

  p.log.step(pc.dim("template ") + entry.id + pc.dim(" -> ") + pc.cyan(dir))

  const reporter = {
    step: (name) => tracker?.setStep(name),
    status: (name, value) => tracker?.setStatus(name, value),
    error: (code) => tracker?.setError(code),
    choices: (chosen, allowedKeys) => tracker?.setChoices(chosen, allowedKeys),
  }

  let summary
  try {
    summary = await scaffold({ entry, dir, flags, interactive, reporter })
  } catch (err) {
    if (err instanceof Cancelled) return cancelled()
    await fail(err && err.message ? err.message : err, {
      code: err && err.errorCode ? err.errorCode : "unknown",
    })
  }

  for (const warning of summary.warnings) p.log.warn(warning)

  p.outro(
    pc.green("Done.") +
      " Next: " +
      pc.cyan("cd " + summary.target + " && " + summary.dev),
  )

  await finalize("success", { step: "write" })
}

main().catch(async (err) => {
  await fail(err && err.message ? err.message : err, {
    code: err && err.errorCode ? err.errorCode : "unknown",
  })
})
