import { env } from "cloudflare:test"
import { beforeEach, describe, expect, it } from "vitest"
import worker from "../src/index.js"
import { freshDatabase, migrations } from "./helpers.js"

beforeEach(async () => {
  await freshDatabase()
})

describe("D1 schema and worker scaffold", () => {
  it("applies the initial migration to an empty database and repeats safely", async () => {
    // Apply the raw statements again directly: every statement must be re-runnable.
    await env.DB.batch(migrations[0].queries.map((query) => env.DB.prepare(query)))

    const tables = (
      await env.DB.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all()
    ).results.map((row) => row.name)
    expect(tables).toEqual(expect.arrayContaining(["events", "daily_counts", "daily_choices", "daily_active"]))

    const columns = (await env.DB.prepare("PRAGMA table_info(events)").all()).results.map((row) => row.name)
    for (const forbidden of ["ip", "header", "headers", "user_agent", "user-agent", "url", "query"]) {
      expect(columns).not.toContain(forbidden)
    }
    expect(columns).toContain("anonymous_id")
    expect(columns).toContain("created_at")
  })

  it("aggregate tables reject duplicate keys", async () => {
    await env.DB.prepare(
      "INSERT INTO daily_counts (day, template, outcome, error_code, os, pm, ci, count) VALUES ('2026-01-01', 'custom', 'success', '', 'darwin', 'pnpm', 0, 1)",
    ).run()
    await expect(
      env.DB.prepare(
        "INSERT INTO daily_counts (day, template, outcome, error_code, os, pm, ci, count) VALUES ('2026-01-01', 'custom', 'success', '', 'darwin', 'pnpm', 0, 2)",
      ).run(),
    ).rejects.toThrow()

    await env.DB.prepare(
      "INSERT INTO daily_choices (day, template, key, value, count) VALUES ('2026-01-01', 'custom', 'analytics', 'posthog', 1)",
    ).run()
    await expect(
      env.DB.prepare(
        "INSERT INTO daily_choices (day, template, key, value, count) VALUES ('2026-01-01', 'custom', 'analytics', 'posthog', 1)",
      ).run(),
    ).rejects.toThrow()

    await env.DB.prepare("INSERT INTO daily_active (day, active, active_30d) VALUES ('2026-01-01', 1, 1)").run()
    await expect(
      env.DB.prepare("INSERT INTO daily_active (day, active, active_30d) VALUES ('2026-01-01', 1, 1)").run(),
    ).rejects.toThrow()
  })

  it("aggregate tables store no anonymous IDs", async () => {
    for (const table of ["daily_counts", "daily_choices", "daily_active"]) {
      const columns = (await env.DB.prepare(`PRAGMA table_info(${table})`).all()).results.map((row) => row.name)
      expect(columns).not.toContain("anonymous_id")
      expect(columns).not.toContain("anonymousId")
    }
  })

  it("scheduled() runs on an empty database without error", async () => {
    await expect(worker.scheduled({ scheduledTime: Date.now() }, env)).resolves.toEqual({
      rolledDays: 0,
      deleted: 0,
    })
  })

  it("has a scheduled handler and no public cron route", async () => {
    expect(typeof worker.scheduled).toBe("function")
    const request = new Request("https://t.kode.arsadi.my.id/cron", { method: "POST" })
    expect((await worker.fetch(request, env)).status).toBe(404)
  })
})
