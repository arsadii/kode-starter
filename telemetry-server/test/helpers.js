import { env, applyD1Migrations } from "cloudflare:test"
import migrationSql from "../migrations/0001_init.sql?raw"
import metricsSql from "../sql/metrics-weekly.sql?raw"

export const migrations = [
  {
    name: "0001_init.sql",
    queries: migrationSql
      .split(";")
      .map((statement) => statement.trim())
      .filter(Boolean),
  },
]

export async function freshDatabase(db = env.DB) {
  await applyD1Migrations(db, migrations)
  for (const table of ["events", "daily_counts", "daily_choices", "daily_active"]) {
    await db.prepare(`DELETE FROM ${table}`).run()
  }
  return db
}

export const GOLDEN_EVENT = {
  schema: 1,
  anonymousId: "11111111-1111-4111-8111-111111111111",
  outcome: "success",
  step: "write",
  errorCode: null,
  template: "next-payload",
  templateRef: "next-payload-v0.1.4",
  choices: { analytics: "posthog" },
  install: "ok",
  setup: "skipped",
  docker: "skipped",
  git: "ok",
  durationMs: 1234,
  cliVersion: "0.2.0",
  node: 22,
  os: "darwin",
  arch: "arm64",
  pm: "pnpm",
  interactive: false,
  ci: false,
}

export function makeRequest(body, { method = "POST", headers = {} } = {}) {
  const text = typeof body === "string" ? body : JSON.stringify(body)
  return new Request("https://t.kode.arsadi.my.id/v1/events", {
    method,
    headers: { "content-type": "application/json", ...headers },
    body: method === "GET" || method === "HEAD" ? undefined : text,
  })
}

export async function insertRawEvent(db, overrides = {}) {
  const event = { ...GOLDEN_EVENT, ...overrides }
  const createdAt = overrides.createdAt ?? Math.floor(Date.now() / 1000)
  await db
    .prepare(
      `INSERT INTO events (
        schema, anonymous_id, outcome, step, error_code, template, template_ref, choices,
        install, setup, docker, git, duration_ms, cli_version, node, os, arch, pm,
        interactive, ci, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      event.schema,
      event.anonymousId,
      event.outcome,
      event.step,
      event.errorCode,
      event.template,
      event.templateRef,
      JSON.stringify(event.choices),
      event.install,
      event.setup,
      event.docker,
      event.git,
      event.durationMs,
      event.cliVersion,
      event.node,
      event.os,
      event.arch,
      event.pm,
      event.interactive ? 1 : 0,
      event.ci ? 1 : 0,
      createdAt,
    )
    .run()
}

export function metricStatements() {
  return metricsSql
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n")
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean)
}
