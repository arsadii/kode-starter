import { env } from "cloudflare:test"
import { beforeEach, describe, expect, it } from "vitest"
import { runRollup } from "../src/rollup.js"
import { freshDatabase, insertRawEvent, metricStatements } from "./helpers.js"

const DAY = 86400

beforeEach(async () => {
  await freshDatabase()
})

function daySeconds(iso) {
  return Math.floor(Date.parse(iso + "T00:00:00Z") / 1000)
}

async function all(db, sql) {
  return (await db.prepare(sql).all()).results
}

describe("daily rollup and retention", () => {
  it("rolls up a completed UTC day into aggregates and is idempotent", async () => {
    const day = "2026-01-10"
    const start = daySeconds(day)
    await insertRawEvent(env.DB, {
      anonymousId: "11111111-1111-4111-8111-111111111111",
      template: "next-payload",
      outcome: "success",
      step: "write",
      errorCode: null,
      choices: { analytics: "posthog" },
      os: "darwin",
      pm: "pnpm",
      ci: false,
      createdAt: start + 100,
    })
    await insertRawEvent(env.DB, {
      anonymousId: "22222222-2222-4222-8222-222222222222",
      template: "laravel-react",
      outcome: "failed",
      step: "fetch",
      errorCode: "fetch_failed",
      choices: { analytics: "none" },
      os: "linux",
      pm: "npm",
      ci: true,
      createdAt: start + 200,
    })
    await insertRawEvent(env.DB, {
      anonymousId: "11111111-1111-4111-8111-111111111111",
      template: "next-payload",
      outcome: "success",
      step: "write",
      errorCode: null,
      choices: { analytics: "posthog" },
      os: "darwin",
      pm: "pnpm",
      ci: false,
      createdAt: start + 300,
    })

    const now = Date.parse("2026-01-12T12:00:00Z")
    const first = await runRollup(env.DB, now)
    expect(first.rolledDays).toBe(1)
    expect(first.deleted).toBe(0)

    const counts1 = await all(
      env.DB,
      "SELECT day, template, outcome, error_code, os, pm, ci, count FROM daily_counts ORDER BY template, outcome",
    )
    const choices1 = await all(env.DB, "SELECT day, template, key, value, count FROM daily_choices ORDER BY template")
    const active1 = await all(env.DB, "SELECT day, active, active_30d FROM daily_active")

    expect(counts1).toEqual([
      { day, template: "laravel-react", outcome: "failed", error_code: "fetch_failed", os: "linux", pm: "npm", ci: 1, count: 1 },
      { day, template: "next-payload", outcome: "success", error_code: "", os: "darwin", pm: "pnpm", ci: 0, count: 2 },
    ])
    expect(choices1).toEqual([
      { day, template: "laravel-react", key: "analytics", value: "none", count: 1 },
      { day, template: "next-payload", key: "analytics", value: "posthog", count: 2 },
    ])
    expect(active1).toEqual([{ day, active: 2, active_30d: 2 }])

    const second = await runRollup(env.DB, now)
    expect(second.rolledDays).toBe(0)
    expect(
      await all(env.DB, "SELECT day, template, outcome, error_code, os, pm, ci, count FROM daily_counts ORDER BY template, outcome"),
    ).toEqual(counts1)
    expect(await all(env.DB, "SELECT day, template, key, value, count FROM daily_choices ORDER BY template")).toEqual(choices1)
    expect(await all(env.DB, "SELECT day, active, active_30d FROM daily_active")).toEqual(active1)
  })

  it("computes active_30d from events in the 30 days before the end of the day", async () => {
    const oldDay = "2026-01-10"
    const oldStart = daySeconds(oldDay)
    const end = oldStart + DAY

    // Same ID twice on the day, inside the 30-day window: still one active ID.
    await insertRawEvent(env.DB, {
      anonymousId: "11111111-1111-4111-8111-111111111111",
      createdAt: oldStart + 5,
    })
    await insertRawEvent(env.DB, {
      anonymousId: "11111111-1111-4111-8111-111111111111",
      createdAt: oldStart + 10,
    })
    // A second ID on the day.
    await insertRawEvent(env.DB, {
      anonymousId: "22222222-2222-4222-8222-222222222222",
      createdAt: oldStart + 20,
    })
    // One second outside the 30-day window, on the previous day.
    await insertRawEvent(env.DB, {
      anonymousId: "33333333-3333-4333-8333-333333333333",
      createdAt: end - 30 * DAY - 1,
    })
    // A later day, not in the window for oldDay.
    await insertRawEvent(env.DB, {
      anonymousId: "44444444-4444-4444-8444-444444444444",
      createdAt: end + 10,
    })

    const now = Date.parse("2026-01-12T00:00:00Z")
    await runRollup(env.DB, now)

    const rows = await all(env.DB, "SELECT day, active, active_30d FROM daily_active ORDER BY day")
    const oldRow = rows.find((row) => row.day === oldDay)
    expect(oldRow.active).toBe(2)
    // The 30-day window ending at the end of oldDay sees only the two IDs on oldDay.
    expect(oldRow.active_30d).toBe(2)

    // The earlier day's window contains only its own ID, not oldDay.
    const earlier = rows.find((row) => row.day === "2025-12-11")
    expect(earlier.active).toBe(1)
    expect(earlier.active_30d).toBe(1)
  })

  it("deletes raw events older than 12 months and keeps newer events", async () => {
    const now = Date.parse("2026-06-01T00:00:00Z")
    const old = daySeconds("2024-01-01") + 100
    const recent = daySeconds("2026-05-01") + 100

    await insertRawEvent(env.DB, {
      anonymousId: "11111111-1111-4111-8111-111111111111",
      createdAt: old,
    })
    await insertRawEvent(env.DB, {
      anonymousId: "22222222-2222-4222-8222-222222222222",
      createdAt: recent,
    })

    const result = await runRollup(env.DB, now)
    expect(result.rolledDays).toBe(2)
    expect(result.deleted).toBe(1)

    const remaining = await all(env.DB, "SELECT anonymous_id, created_at FROM events")
    expect(remaining).toEqual([{ anonymous_id: "22222222-2222-4222-8222-222222222222", created_at: recent }])

    // Aggregates for the deleted day are still available.
    const oldAggregates = await all(env.DB, "SELECT day, outcome FROM daily_counts WHERE day = '2024-01-01'")
    expect(oldAggregates).toEqual([{ day: "2024-01-01", outcome: "success" }])
    const oldActive = await all(env.DB, "SELECT day, active FROM daily_active WHERE day = '2024-01-01'")
    expect(oldActive).toEqual([{ day: "2024-01-01", active: 1 }])
  })

  it("deletes old raw events in batches across many rows", async () => {
    const now = Date.parse("2027-01-01T00:00:00Z")
    const old = daySeconds("2025-01-01") + 100
    for (let i = 0; i < 620; i++) {
      await insertRawEvent(env.DB, {
        anonymousId: "11111111-1111-4111-8111-111111111111",
        createdAt: old + i,
      })
    }
    const result = await runRollup(env.DB, now)
    expect(result.deleted).toBe(620)
    expect((await env.DB.prepare("SELECT COUNT(*) AS count FROM events").first()).count).toBe(0)
  })

  it("does not delete raw events when the rollup for their day has not completed", async () => {
    const now = Date.parse("2027-01-01T00:00:00Z")
    const old = daySeconds("2025-01-01") + 100
    await insertRawEvent(env.DB, { anonymousId: "11111111-1111-4111-8111-111111111111", createdAt: old })

    const failingDb = {
      prepare(sql) {
        return env.DB.prepare(sql)
      },
      async batch() {
        throw new Error("rollup failed")
      },
    }

    await expect(runRollup(failingDb, now)).rejects.toThrow("rollup failed")
    expect((await env.DB.prepare("SELECT COUNT(*) AS count FROM events").first()).count).toBe(1)
    expect((await env.DB.prepare("SELECT COUNT(*) AS count FROM daily_active").first()).count).toBe(0)
  })

  it("runs every weekly metrics query against seeded aggregates", async () => {
    const dayA = "2026-01-05" // Monday
    const dayB = "2026-01-06"
    await env.DB.batch([
      env.DB.prepare(
        "INSERT INTO daily_counts (day, template, outcome, error_code, os, pm, ci, count) VALUES (?, 'next-payload', 'success', '', 'darwin', 'pnpm', 0, 4)",
      ).bind(dayA),
      env.DB.prepare(
        "INSERT INTO daily_counts (day, template, outcome, error_code, os, pm, ci, count) VALUES (?, 'laravel-react', 'success', '', 'darwin', 'pnpm', 0, 1)",
      ).bind(dayA),
      env.DB.prepare(
        "INSERT INTO daily_counts (day, template, outcome, error_code, os, pm, ci, count) VALUES (?, 'next-payload', 'success', '', 'linux', 'npm', 1, 5)",
      ).bind(dayA),
      env.DB.prepare(
        "INSERT INTO daily_counts (day, template, outcome, error_code, os, pm, ci, count) VALUES (?, 'next-payload', 'failed', 'fetch_failed', 'darwin', 'pnpm', 0, 2)",
      ).bind(dayB),
      env.DB.prepare(
        "INSERT INTO daily_counts (day, template, outcome, error_code, os, pm, ci, count) VALUES (?, 'laravel-react', 'failed', 'env_missing', 'linux', 'npm', 0, 1)",
      ).bind(dayB),
      env.DB.prepare(
        "INSERT INTO daily_choices (day, template, key, value, count) VALUES (?, 'next-payload', 'analytics', 'posthog', 4)",
      ).bind(dayA),
      env.DB.prepare(
        "INSERT INTO daily_choices (day, template, key, value, count) VALUES (?, 'next-payload', 'analytics', 'none', 2)",
      ).bind(dayB),
      env.DB.prepare("INSERT INTO daily_active (day, active, active_30d) VALUES (?, 3, 7)").bind(dayA),
      env.DB.prepare("INSERT INTO daily_active (day, active, active_30d) VALUES (?, 2, 8)").bind(dayB),
    ])

    const statements = metricStatements()
    expect(statements.length).toBe(6)
    const results = []
    for (const statement of statements) {
      results.push(await all(env.DB, statement))
    }

    const weekA = "2026-01"
    // 1. Successful non-CI runs per week: 4 + 1 = 5 (CI row excluded).
    expect(results[0]).toEqual([{ week: weekA, success_runs: 5 }])
    // 2. Active 30 days per week: max snapshot in the week.
    expect(results[1]).toEqual([{ week: weekA, active_30d: 8 }])
    // 3. Template share of successful non-CI runs.
    expect(results[2]).toEqual([
      { template: "next-payload", success_runs: 4, share_pct: 80 },
      { template: "laravel-react", success_runs: 1, share_pct: 20 },
    ])
    // 4. Success rate per OS and PM: success / all runs in the group (CI included).
    expect(results[3]).toEqual([
      { os: "darwin", pm: "pnpm", successes: 5, runs: 7, success_rate_pct: 71.43 },
      { os: "linux", pm: "npm", successes: 5, runs: 6, success_rate_pct: 83.33 },
    ])
    // 5. Top errorCode on failed runs.
    expect(results[4]).toEqual([
      { error_code: "fetch_failed", failures: 2 },
      { error_code: "env_missing", failures: 1 },
    ])
    // 6. Choice pair usage per template.
    expect(results[5]).toEqual([
      { template: "next-payload", key: "analytics", value: "posthog", uses: 4 },
      { template: "next-payload", key: "analytics", value: "none", uses: 2 },
    ])
  })
})
