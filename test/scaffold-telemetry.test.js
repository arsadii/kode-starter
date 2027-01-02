import assert from "node:assert/strict"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import test from "node:test"
import { Cancelled, ScaffoldError, scaffold } from "../src/scaffold.js"

const entry = {
  id: "next-payload",
  name: "Next.js + Payload + Clerk",
  repo: "arsadii/kode-starter/templates/next-payload",
  ref: "v0.1.0",
}

const flags = {
  from: undefined,
  ref: undefined,
  yes: true,
  force: false,
  install: false,
  docker: false,
  git: false,
}

async function withFixture(fn) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "create-kode-telemetry-"))
  try {
    await fn(root)
  } finally {
    await fs.rm(root, { recursive: true, force: true })
  }
}

async function makeTemplate(root, manifest = {}) {
  const template = path.join(root, "template")
  await fs.mkdir(template, { recursive: true })
  await fs.writeFile(
    path.join(template, "package.json"),
    JSON.stringify({ name: "template", packageManager: "pnpm@10.0.0" }),
  )
  await fs.writeFile(path.join(template, "starter.json"), JSON.stringify(manifest))
  return template
}

function makeReporter() {
  const events = { steps: [], statuses: {}, error: undefined, choices: undefined }
  return {
    events,
    reporter: {
      step: (name) => events.steps.push(name),
      status: (name, value) => {
        events.statuses[name] = value
      },
      error: (code) => {
        events.error = code
      },
      choices: (chosen, allowedKeys) => {
        events.choices = { chosen, allowedKeys }
      },
    },
  }
}

test("tracker records every step and statuses on a successful run", async () => {
  await withFixture(async (root) => {
    const template = await makeTemplate(root, {
      choices: [
        {
          key: "analytics",
          default: "posthog",
          options: [
            { value: "posthog", label: "PostHog" },
            { value: "none", label: "Skip" },
          ],
        },
      ],
    })
    const target = path.join(root, "acme")
    const { reporter, events } = makeReporter()

    await scaffold({ entry, dir: target, flags: { ...flags, from: template }, interactive: false, reporter })

    assert.deepEqual(events.steps, ["target", "fetch", "manifest", "choices", "env", "write"])
    assert.equal(events.error, undefined)
    assert.deepEqual(events.choices, { chosen: { analytics: "posthog" }, allowedKeys: ["analytics"] })
    assert.deepEqual(events.statuses, {
      install: "skipped",
      setup: "skipped",
      docker: "skipped",
      git: "skipped",
    })
  })
})

test("errors carry explicit errorCode values at each step", async () => {
  await withFixture(async (root) => {
    // invalid_target
    {
      const template = await makeTemplate(root, {})
      const { reporter, events } = makeReporter()
      await assert.rejects(
        scaffold({
          entry,
          dir: path.join(root, "Bad Name"),
          flags: { ...flags, from: template },
          interactive: false,
          reporter,
        }),
        (err) => err instanceof ScaffoldError && /Invalid project name/.test(err.message),
      )
      assert.equal(events.steps[0], "target")
      assert.equal(events.error, "invalid_target")
    }

    // target_refused
    {
      const template = await makeTemplate(root, {})
      const { reporter, events } = makeReporter()
      await assert.rejects(
        scaffold({
          entry,
          dir: os.homedir(),
          flags: { ...flags, from: template },
          interactive: false,
          reporter,
        }),
        /Refusing to scaffold/,
      )
      assert.equal(events.error, "target_refused")
      assert.equal(events.steps.at(-1), "target")
    }

    // target_not_empty
    {
      const template = await makeTemplate(root, {})
      const target = path.join(root, "taken")
      await fs.mkdir(target, { recursive: true })
      await fs.writeFile(path.join(target, "file.txt"), "x")
      const { reporter, events } = makeReporter()
      await assert.rejects(
        scaffold({
          entry,
          dir: target,
          flags: { ...flags, from: template },
          interactive: false,
          reporter,
        }),
        /not empty/,
      )
      assert.equal(events.error, "target_not_empty")
      assert.equal(events.steps.at(-1), "target")
    }

    // fetch_failed
    {
      const { reporter, events } = makeReporter()
      await assert.rejects(
        scaffold({
          entry,
          dir: path.join(root, "acme"),
          flags: { ...flags, from: path.join(root, "missing-template") },
          interactive: false,
          reporter,
        }),
        /ENOENT|no such file/i,
      )
      assert.equal(events.error, "fetch_failed")
      assert.equal(events.steps.at(-1), "fetch")
    }

    // manifest_invalid: missing starter.json, invalid JSON, bad choice schema, bad package.json
    {
      const template = path.join(root, "no-manifest")
      await fs.mkdir(template, { recursive: true })
      await fs.writeFile(path.join(template, "package.json"), "{}")
      const { reporter, events } = makeReporter()
      await assert.rejects(
        scaffold({
          entry,
          dir: path.join(root, "acme"),
          flags: { ...flags, from: template },
          interactive: false,
          reporter,
        }),
        /no starter\.json/,
      )
      assert.equal(events.error, "manifest_invalid")
      assert.equal(events.steps.at(-1), "manifest")
    }
    {
      const template = await makeTemplate(root, {
        choices: [{ key: "analytics", default: "missing", options: [{ value: "posthog" }] }],
      })
      const { reporter, events } = makeReporter()
      await assert.rejects(
        scaffold({
          entry,
          dir: path.join(root, "acme"),
          flags: { ...flags, from: template },
          interactive: false,
          reporter,
        }),
        /not an option/,
      )
      assert.equal(events.error, "manifest_invalid")
      assert.equal(events.steps.at(-1), "choices")
    }
    {
      const template = await makeTemplate(root, { exclude: ["../escape"] })
      const { reporter, events } = makeReporter()
      await assert.rejects(
        scaffold({
          entry,
          dir: path.join(root, "acme"),
          flags: { ...flags, from: template },
          interactive: false,
          reporter,
        }),
        /escapes the target/,
      )
      assert.equal(events.error, "manifest_invalid")
    }

    // env_missing
    {
      const template = await makeTemplate(root, {
        env: [{ key: "REQUIRED", optional: false }],
      })
      const { reporter, events } = makeReporter()
      await assert.rejects(
        scaffold({
          entry,
          dir: path.join(root, "acme"),
          flags: { ...flags, from: template },
          interactive: false,
          reporter,
        }),
        /Missing required env values: REQUIRED/,
      )
      assert.equal(events.error, "env_missing")
      assert.equal(events.steps.at(-1), "env")
    }

    // io_failed: envSource points at a directory, so reading it fails
    {
      const template = await makeTemplate(root, { envSource: "envdir", env: [{ key: "A", value: "1" }] })
      await fs.mkdir(path.join(template, "envdir"), { recursive: true })
      const { reporter, events } = makeReporter()
      await assert.rejects(
        scaffold({
          entry,
          dir: path.join(root, "io-fail"),
          flags: { ...flags, from: template },
          interactive: false,
          reporter,
        }),
        /EISDIR|illegal operation|directory/i,
      )
      assert.equal(events.error, "io_failed")
    }

    // unknown: an injected error without errorCode is classified as unknown
    {
      const template = await makeTemplate(root, {})
      const target = path.join(root, "unknown-fail")
      const { reporter, events } = makeReporter()
      const original = reporter.step
      reporter.step = (name) => {
        original(name)
        if (name === "write") throw new Error("unexpected")
      }
      await assert.rejects(
        scaffold({
          entry,
          dir: target,
          flags: { ...flags, from: template },
          interactive: false,
          reporter,
        }),
        /unexpected/,
      )
      assert.equal(events.error, "unknown")
    }
  })
})

const cancelSymbol = Symbol("clack:cancel")
const cancellingPrompts = {
  confirm: async () => cancelSymbol,
  select: async () => cancelSymbol,
  text: async () => cancelSymbol,
  password: async () => cancelSymbol,
  isCancel: (value) => value === cancelSymbol,
}

test("cancellation records the active step without setting an error", async () => {
  await withFixture(async (root) => {
    // Cancel at the target confirmation prompt.
    {
      const template = await makeTemplate(root, {})
      const target = path.join(root, "occupied")
      await fs.mkdir(target, { recursive: true })
      await fs.writeFile(path.join(target, "file.txt"), "x")
      const { reporter, events } = makeReporter()
      await assert.rejects(
        scaffold({
          entry,
          dir: target,
          flags: { ...flags, from: template },
          interactive: true,
          reporter,
          prompts: cancellingPrompts,
        }),
        (err) => err instanceof Cancelled,
      )
      assert.equal(events.steps.at(-1), "target")
      assert.equal(events.error, undefined)
    }

    // Cancel at the choices prompt.
    {
      const template = await makeTemplate(root, {
        choices: [
          {
            key: "analytics",
            default: "posthog",
            options: [{ value: "posthog", label: "PostHog" }],
          },
        ],
      })
      const { reporter, events } = makeReporter()
      await assert.rejects(
        scaffold({
          entry,
          dir: path.join(root, "choice-cancel"),
          flags: { ...flags, from: template },
          interactive: true,
          reporter,
          prompts: cancellingPrompts,
        }),
        (err) => err instanceof Cancelled,
      )
      assert.equal(events.steps.at(-1), "choices")
      assert.equal(events.error, undefined)
    }

    // Cancel at an env prompt.
    {
      const template = await makeTemplate(root, {
        env: [{ key: "REQUIRED" }],
      })
      const { reporter, events } = makeReporter()
      await assert.rejects(
        scaffold({
          entry,
          dir: path.join(root, "env-cancel"),
          flags: { ...flags, from: template },
          interactive: true,
          reporter,
          prompts: cancellingPrompts,
        }),
        (err) => err instanceof Cancelled,
      )
      assert.equal(events.steps.at(-1), "env")
      assert.equal(events.error, undefined)
    }
  })
})

test("status recording: failed command marks failed even when the next command succeeds", async () => {
  await withFixture(async (root) => {
    const template = await makeTemplate(root, {
      install: ['node -e "process.exit(1)"', 'node -e "process.exit(0)"'],
    })
    const { reporter, events } = makeReporter()
    await scaffold({
      entry,
      dir: path.join(root, "acme"),
      flags: { ...flags, from: template, install: true },
      interactive: false,
      reporter,
    })
    assert.equal(events.statuses.install, "failed")
    assert.equal(events.statuses.setup, "skipped")
  })
})

test("status recording: setup ok and failed", async () => {
  await withFixture(async (root) => {
    const okTemplate = await makeTemplate(root, { setup: ['node -e "process.exit(0)"'] })
    {
      const { reporter, events } = makeReporter()
      await scaffold({
        entry,
        dir: path.join(root, "ok"),
        flags: { ...flags, from: okTemplate },
        interactive: false,
        reporter,
      })
      assert.equal(events.statuses.setup, "ok")
    }
    {
      const failTemplate = await makeTemplate(root, {
        setup: ['node -e "process.exit(1)"', 'node -e "process.exit(0)"'],
      })
      const { reporter, events } = makeReporter()
      await scaffold({
        entry,
        dir: path.join(root, "fail"),
        flags: { ...flags, from: failTemplate },
        interactive: false,
        reporter,
      })
      assert.equal(events.statuses.setup, "failed")
    }
  })
})

test("status recording: docker skipped without flag or without database engine, ok/failed with engine", async () => {
  await withFixture(async (root) => {
    // No flag, engine present -> skipped.
    {
      const template = await makeTemplate(root, { requires: { mysql: "required" } })
      const { reporter, events } = makeReporter()
      await scaffold({
        entry,
        dir: path.join(root, "skipped-flag"),
        flags: { ...flags, from: template },
        interactive: false,
        reporter,
      })
      assert.equal(events.statuses.docker, "skipped")
    }

    // Flag without engine -> skipped.
    {
      const template = await makeTemplate(root, {})
      const { reporter, events } = makeReporter()
      await scaffold({
        entry,
        dir: path.join(root, "skipped-engine"),
        flags: { ...flags, from: template, docker: true },
        interactive: false,
        reporter,
      })
      assert.equal(events.statuses.docker, "skipped")
    }

    // Flag with engine and a fake docker binary -> ok.
    {
      const template = await makeTemplate(root, { requires: { mysql: "required" } })
      const bin = path.join(root, "bin")
      await fs.mkdir(bin, { recursive: true })
      const docker = path.join(bin, "docker")
      await fs.writeFile(docker, "#!/bin/sh\nexit 0\n")
      await fs.chmod(docker, 0o755)
      const oldPath = process.env.PATH
      process.env.PATH = bin + path.delimiter + oldPath
      try {
        const { reporter, events } = makeReporter()
        await scaffold({
          entry,
          dir: path.join(root, "docker-ok"),
          flags: { ...flags, from: template, docker: true },
          interactive: false,
          reporter,
        })
        assert.equal(events.statuses.docker, "ok")
      } finally {
        process.env.PATH = oldPath
      }

      // Same template with a failing docker binary -> failed.
      await fs.writeFile(docker, "#!/bin/sh\nexit 1\n")
      await fs.chmod(docker, 0o755)
      process.env.PATH = bin + path.delimiter + oldPath
      try {
        const { reporter, events } = makeReporter()
        await scaffold({
          entry,
          dir: path.join(root, "docker-fail"),
          flags: { ...flags, from: template, docker: true },
          interactive: false,
          reporter,
        })
        assert.equal(events.statuses.docker, "failed")
      } finally {
        process.env.PATH = oldPath
      }
    }
  })
})

test("status recording: git skipped and failed", async () => {
  await withFixture(async (root) => {
    const template = await makeTemplate(root, {})
    {
      const { reporter, events } = makeReporter()
      await scaffold({
        entry,
        dir: path.join(root, "git-skipped"),
        flags: { ...flags, from: template, git: false },
        interactive: false,
        reporter,
      })
      assert.equal(events.statuses.git, "skipped")
    }
    {
      const bin = path.join(root, "gbin")
      await fs.mkdir(bin, { recursive: true })
      const git = path.join(bin, "git")
      await fs.writeFile(git, "#!/bin/sh\nexit 1\n")
      await fs.chmod(git, 0o755)
      const oldPath = process.env.PATH
      process.env.PATH = bin + path.delimiter + oldPath
      try {
        const { reporter, events } = makeReporter()
        await scaffold({
          entry,
          dir: path.join(root, "git-failed"),
          flags: { ...flags, from: template, git: true },
          interactive: false,
          reporter,
        })
        assert.equal(events.statuses.git, "failed")
      } finally {
        process.env.PATH = oldPath
      }
    }
  })
})

test("a failed install does not change warnings or throw", async () => {
  await withFixture(async (root) => {
    const template = await makeTemplate(root, { install: ['node -e "process.exit(1)"'] })
    const summary = await scaffold({
      entry,
      dir: path.join(root, "acme"),
      flags: { ...flags, from: template, install: true },
      interactive: false,
    })
    assert.equal(summary.installed, false)
    assert.ok(summary.warnings.some((warning) => warning.includes("process.exit(1)")))
  })
})
