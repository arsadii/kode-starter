import { MAX_BODY_BYTES, validateEvent } from "./validate.js"
import { runRollup } from "./rollup.js"

const INSERT_EVENT = `INSERT INTO events (
  schema, anonymous_id, outcome, step, error_code, template, template_ref, choices,
  install, setup, docker, git, duration_ms, cli_version, node, os, arch, pm,
  interactive, ci, created_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`

function errorResponse(status, code) {
  return new Response(JSON.stringify({ error: code }), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
    },
  })
}

async function readBodyLimited(request) {
  const lengthHeader = request.headers.get("content-length")
  if (lengthHeader !== null) {
    const length = Number(lengthHeader)
    if (!Number.isFinite(length) || length < 0) return { bad: true }
    if (length > MAX_BODY_BYTES) return { tooLarge: true }
  }

  if (!request.body) return { text: "" }

  const reader = request.body.getReader()
  const chunks = []
  let size = 0
  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > MAX_BODY_BYTES) {
        try {
          await reader.cancel()
        } catch {}
        return { tooLarge: true }
      }
      chunks.push(value)
    }
  } catch {
    return { bad: true }
  }

  const bytes = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }
  return { text: new TextDecoder().decode(bytes) }
}

async function handleFetch(request, env) {
  const url = new URL(request.url)

  if (url.pathname !== "/v1/events") return errorResponse(404, "not_found")
  if (url.search !== "") return errorResponse(400, "bad_request")
  if (request.method !== "POST") return errorResponse(405, "method_not_allowed")

  const contentType = request.headers.get("content-type") || ""
  if (contentType.split(";")[0].trim().toLowerCase() !== "application/json") {
    return errorResponse(415, "unsupported_media_type")
  }

  if (env.RATE_LIMITER && typeof env.RATE_LIMITER.limit === "function") {
    try {
      const key = request.headers.get("cf-connecting-ip") || "anonymous"
      const outcome = await env.RATE_LIMITER.limit({ key })
      if (!outcome || outcome.success !== true) return errorResponse(429, "rate_limited")
    } catch {
      return errorResponse(503, "service_unavailable")
    }
  }

  const body = await readBodyLimited(request)
  if (body.tooLarge) return errorResponse(413, "payload_too_large")
  if (body.bad) return errorResponse(400, "invalid_json")

  let payload
  try {
    payload = JSON.parse(body.text)
  } catch {
    return errorResponse(400, "invalid_json")
  }

  const row = validateEvent(payload)
  if (!row) return errorResponse(400, "invalid_payload")

  const createdAt = Math.floor(Date.now() / 1000)
  try {
    await env.DB.prepare(INSERT_EVENT)
      .bind(
        row.schema,
        row.anonymous_id,
        row.outcome,
        row.step,
        row.error_code,
        row.template,
        row.template_ref,
        row.choices,
        row.install,
        row.setup,
        row.docker,
        row.git,
        row.duration_ms,
        row.cli_version,
        row.node,
        row.os,
        row.arch,
        row.pm,
        row.interactive,
        row.ci,
        createdAt,
      )
      .run()
  } catch {
    return errorResponse(503, "service_unavailable")
  }

  return new Response(null, { status: 204 })
}

export default {
  async fetch(request, env) {
    try {
      return await handleFetch(request, env)
    } catch {
      return errorResponse(500, "internal_error")
    }
  },
  async scheduled(event, env) {
    const scheduledTime = event && Number.isFinite(event.scheduledTime) ? event.scheduledTime : Date.now()
    return runRollup(env.DB, scheduledTime)
  },
}
