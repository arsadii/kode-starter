import { env } from "cloudflare:test"
import { beforeEach, describe, expect, it } from "vitest"
import worker from "../src/index.js"
import { GOLDEN_EVENT, freshDatabase, makeRequest } from "./helpers.js"

beforeEach(async () => {
  await freshDatabase()
})

async function countEvents(db = env.DB) {
  const row = await db.prepare("SELECT COUNT(*) AS count FROM events").first()
  return row.count
}

describe("POST /v1/events", () => {
  it("stores a valid golden payload and returns 204 with an empty body", async () => {
    const response = await worker.fetch(makeRequest(GOLDEN_EVENT), env)
    expect(response.status).toBe(204)
    expect(await response.text()).toBe("")
    expect(await countEvents()).toBe(1)

    const row = await env.DB.prepare("SELECT * FROM events").first()
    expect(row.anonymous_id).toBe(GOLDEN_EVENT.anonymousId)
    expect(row.outcome).toBe("success")
    expect(row.step).toBe("write")
    expect(row.error_code).toBeNull()
    expect(row.template).toBe("next-payload")
    expect(row.template_ref).toBe("next-payload-v0.1.4")
    expect(JSON.parse(row.choices)).toEqual({ analytics: "posthog" })
    expect(row.install).toBe("ok")
    expect(row.setup).toBe("skipped")
    expect(row.docker).toBe("skipped")
    expect(row.git).toBe("ok")
    expect(row.duration_ms).toBe(1234)
    expect(row.cli_version).toBe("0.2.0")
    expect(row.node).toBe(22)
    expect(row.os).toBe("darwin")
    expect(row.arch).toBe("arm64")
    expect(row.pm).toBe("pnpm")
    expect(row.interactive).toBe(0)
    expect(row.ci).toBe(0)
    expect(typeof row.created_at).toBe("number")
  })

  it("accepts a failed payload with a matching errorCode and rejected errorCode nulls", async () => {
    const failed = {
      ...GOLDEN_EVENT,
      outcome: "failed",
      step: "fetch",
      errorCode: "fetch_failed",
      install: "skipped",
      setup: "skipped",
      git: "skipped",
    }
    expect((await worker.fetch(makeRequest(failed), env)).status).toBe(204)

    const cancelled = { ...failed, outcome: "cancelled", step: "choices", errorCode: null }
    expect((await worker.fetch(makeRequest(cancelled), env)).status).toBe(204)
    expect(await countEvents()).toBe(2)
  })

  const invalidCases = [
    ["missing field", () => { const copy = { ...GOLDEN_EVENT }; delete copy.git; return copy }],
    ["unknown field", () => ({ ...GOLDEN_EVENT, ip: "127.0.0.1" })],
    ["extra field", () => ({ ...GOLDEN_EVENT, projectName: "acme" })],
    ["wrong schema", () => ({ ...GOLDEN_EVENT, schema: 2 })],
    ["schema as string", () => ({ ...GOLDEN_EVENT, schema: "1" })],
    ["bad uuid", () => ({ ...GOLDEN_EVENT, anonymousId: "not-a-uuid" })],
    ["uuid v1", () => ({ ...GOLDEN_EVENT, anonymousId: "11111111-1111-1111-1111-111111111111" })],
    ["bad outcome", () => ({ ...GOLDEN_EVENT, outcome: "crashed" })],
    ["bad step", () => ({ ...GOLDEN_EVENT, step: "install" })],
    ["failed without errorCode", () => ({ ...GOLDEN_EVENT, outcome: "failed", errorCode: null })],
    ["failed with bad errorCode", () => ({ ...GOLDEN_EVENT, outcome: "failed", errorCode: "boom" })],
    ["success with errorCode", () => ({ ...GOLDEN_EVENT, errorCode: "unknown" })],
    ["cancelled with errorCode", () => ({ ...GOLDEN_EVENT, outcome: "cancelled", errorCode: "io_failed" })],
    ["bad template token", () => ({ ...GOLDEN_EVENT, template: "Bad Name" })],
    ["bad templateRef token", () => ({ ...GOLDEN_EVENT, templateRef: "ref with spaces" })],
    ["template too long", () => ({ ...GOLDEN_EVENT, template: "a".repeat(65) })],
    ["choices not object", () => ({ ...GOLDEN_EVENT, choices: ["a"] })],
    ["choices null", () => ({ ...GOLDEN_EVENT, choices: null })],
    ["choice key invalid", () => ({ ...GOLDEN_EVENT, choices: { "Bad Key": "ok" } })],
    ["choice value invalid", () => ({ ...GOLDEN_EVENT, choices: { analytics: "Bad Value" } })],
    ["choice value non-string", () => ({ ...GOLDEN_EVENT, choices: { analytics: 1 } })],
    [
      "choices over 8",
      () => ({
        ...GOLDEN_EVENT,
        choices: Object.fromEntries(Array.from({ length: 9 }, (_, i) => ["k" + i, "v"])),
      }),
    ],
    ["bad status", () => ({ ...GOLDEN_EVENT, install: "yes" })],
    ["duration negative", () => ({ ...GOLDEN_EVENT, durationMs: -1 })],
    ["duration too big", () => ({ ...GOLDEN_EVENT, durationMs: 2147483648 })],
    ["duration float", () => ({ ...GOLDEN_EVENT, durationMs: 1.5 })],
    ["duration string", () => ({ ...GOLDEN_EVENT, durationMs: "10" })],
    ["bad cliVersion", () => ({ ...GOLDEN_EVENT, cliVersion: "v0.2" })],
    ["node too low", () => ({ ...GOLDEN_EVENT, node: 20 })],
    ["node string", () => ({ ...GOLDEN_EVENT, node: "22" })],
    ["bad os", () => ({ ...GOLDEN_EVENT, os: "Mac OS" })],
    ["bad arch", () => ({ ...GOLDEN_EVENT, arch: "x86-64" })],
    ["bad pm", () => ({ ...GOLDEN_EVENT, pm: "apt" })],
    ["interactive not boolean", () => ({ ...GOLDEN_EVENT, interactive: 1 })],
    ["ci not boolean", () => ({ ...GOLDEN_EVENT, ci: "false" })],
    ["null template", () => ({ ...GOLDEN_EVENT, template: null })],
  ]

  for (const [name, build] of invalidCases) {
    it("rejects 400 without insert: " + name, async () => {
      const response = await worker.fetch(makeRequest(build()), env)
      expect(response.status).toBe(400)
      const body = await response.json()
      expect(body).toEqual({ error: "invalid_payload" })
      expect(await countEvents()).toBe(0)
    })
  }

  it("rejects invalid JSON with 400 and does not echo the payload", async () => {
    const response = await worker.fetch(makeRequest('{"secret":"value"'), env)
    expect(response.status).toBe(400)
    const text = await response.text()
    expect(JSON.parse(text)).toEqual({ error: "invalid_json" })
    expect(text).not.toContain("secret")
  })

  it("returns generic error codes that never echo payload values", async () => {
    const response = await worker.fetch(makeRequest({ ...GOLDEN_EVENT, template: "LEAKME" }), env)
    expect(response.status).toBe(400)
    const text = await response.text()
    expect(text).not.toContain("LEAKME")
    expect(text).not.toContain(GOLDEN_EVENT.anonymousId)
  })

  it("accepts a valid body of exactly 4096 bytes and rejects 4097 bytes", async () => {
    const base = JSON.stringify({ ...GOLDEN_EVENT, template: "custom", templateRef: "custom" })
    const exact = base + " ".repeat(4096 - base.length)
    expect(new TextEncoder().encode(exact).byteLength).toBe(4096)
    const ok = await worker.fetch(makeRequest(exact), env)
    expect(ok.status).toBe(204)
    expect(await countEvents()).toBe(1)

    const base64 = JSON.stringify({ ...GOLDEN_EVENT, anonymousId: "22222222-2222-4222-8222-222222222222" })
    const over = base64 + " ".repeat(4097 - base64.length)
    const tooLarge = await worker.fetch(makeRequest(over), env)
    expect(tooLarge.status).toBe(413)
    expect(await tooLarge.json()).toEqual({ error: "payload_too_large" })
    expect(await countEvents()).toBe(1)
  })

  it("rejects an oversized Content-Length before reading the body", async () => {
    const response = await worker.fetch(
      makeRequest(GOLDEN_EVENT, { headers: { "content-length": "5000" } }),
      env,
    )
    expect(response.status).toBe(413)
    expect(await countEvents()).toBe(0)
  })

  it("rejects a streamed body over 4096 bytes without Content-Length", async () => {
    const bytes = new TextEncoder().encode("x".repeat(4097))
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(bytes)
        controller.close()
      },
    })
    const request = new Request("https://t.kode.arsadi.my.id/v1/events", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: stream,
      duplex: "half",
    })
    const response = await worker.fetch(request, env)
    expect(response.status).toBe(413)
    expect(await countEvents()).toBe(0)
  })

  it("returns 405 for non-POST methods", async () => {
    for (const method of ["GET", "PUT", "DELETE"]) {
      const response = await worker.fetch(makeRequest(GOLDEN_EVENT, { method }), env)
      expect(response.status).toBe(405)
      expect(await response.json()).toEqual({ error: "method_not_allowed" })
    }
    expect(await countEvents()).toBe(0)
  })

  it("rejects query strings", async () => {
    const request = new Request("https://t.kode.arsadi.my.id/v1/events?debug=1", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(GOLDEN_EVENT),
    })
    const response = await worker.fetch(request, env)
    expect(response.status).toBe(400)
    expect(await countEvents()).toBe(0)
  })

  it("returns 415 for wrong or missing content type", async () => {
    const wrong = new Request("https://t.kode.arsadi.my.id/v1/events", {
      method: "POST",
      headers: { "content-type": "text/plain" },
      body: JSON.stringify(GOLDEN_EVENT),
    })
    expect((await worker.fetch(wrong, env)).status).toBe(415)

    const missing = new Request("https://t.kode.arsadi.my.id/v1/events", {
      method: "POST",
      headers: { "content-type": "" },
      body: JSON.stringify(GOLDEN_EVENT),
    })
    expect((await worker.fetch(missing, env)).status).toBe(415)
    expect(await countEvents()).toBe(0)
  })

  it("accepts application/json with charset", async () => {
    const response = await worker.fetch(
      makeRequest(GOLDEN_EVENT, { headers: { "content-type": "application/json; charset=utf-8" } }),
      env,
    )
    expect(response.status).toBe(204)
  })

  it("returns 404 for other paths", async () => {
    const request = new Request("https://t.kode.arsadi.my.id/other", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(GOLDEN_EVENT),
    })
    expect((await worker.fetch(request, env)).status).toBe(404)
  })

  it("returns 503 without internal details when D1 fails", async () => {
    const brokenEnv = {
      DB: {
        prepare() {
          return {
            bind() {
              return {
                async run() {
                  throw new Error("SQLITE_ERROR: secret sql detail")
                },
              }
            },
          }
        },
      },
    }
    const response = await worker.fetch(makeRequest(GOLDEN_EVENT), brokenEnv)
    expect(response.status).toBe(503)
    const text = await response.text()
    expect(JSON.parse(text)).toEqual({ error: "service_unavailable" })
    expect(text).not.toContain("SQLITE")
    expect(text).not.toContain("secret")
  })

  it("returns 429 when the rate limiter binding rejects and does not insert", async () => {
    const limitedEnv = {
      DB: env.DB,
      RATE_LIMITER: {
        async limit({ key }) {
          expect(key).toBe("203.0.113.9")
          return { success: false }
        },
      },
    }
    const response = await worker.fetch(
      makeRequest(GOLDEN_EVENT, { headers: { "cf-connecting-ip": "203.0.113.9" } }),
      limitedEnv,
    )
    expect(response.status).toBe(429)
    expect(await response.json()).toEqual({ error: "rate_limited" })
    expect(await countEvents()).toBe(0)
  })

  it("passes through when the rate limiter allows the request", async () => {
    const allowingEnv = {
      DB: env.DB,
      RATE_LIMITER: {
        async limit() {
          return { success: true }
        },
      },
    }
    const response = await worker.fetch(makeRequest(GOLDEN_EVENT), allowingEnv)
    expect(response.status).toBe(204)
    expect(await countEvents()).toBe(1)
  })

  it("does not store IP or headers in the events table", async () => {
    const request = makeRequest(GOLDEN_EVENT, {
      headers: { "cf-connecting-ip": "198.51.100.23", "user-agent": "curl/8.0" },
    })
    expect((await worker.fetch(request, env)).status).toBe(204)
    const columns = (await env.DB.prepare("PRAGMA table_info(events)").all()).results.map((c) => c.name)
    for (const forbidden of ["ip", "header", "headers", "user_agent", "url"]) {
      expect(columns).not.toContain(forbidden)
    }
    const row = await env.DB.prepare("SELECT * FROM events").first()
    expect(JSON.stringify(row)).not.toContain("198.51.100.23")
    expect(JSON.stringify(row)).not.toContain("curl/8.0")
  })
})
