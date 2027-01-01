-- Raw create_run events. No IP, header, User-Agent, or URL columns.
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  schema INTEGER NOT NULL CHECK (schema = 1),
  anonymous_id TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome IN ('success', 'failed', 'cancelled')),
  step TEXT NOT NULL CHECK (step IN ('target', 'fetch', 'manifest', 'choices', 'env', 'write')),
  error_code TEXT,
  template TEXT NOT NULL,
  template_ref TEXT NOT NULL,
  choices TEXT NOT NULL CHECK (json_valid(choices)),
  install TEXT NOT NULL CHECK (install IN ('ok', 'failed', 'skipped')),
  setup TEXT NOT NULL CHECK (setup IN ('ok', 'failed', 'skipped')),
  docker TEXT NOT NULL CHECK (docker IN ('ok', 'failed', 'skipped')),
  git TEXT NOT NULL CHECK (git IN ('ok', 'failed', 'skipped')),
  duration_ms INTEGER NOT NULL CHECK (duration_ms >= 0 AND duration_ms <= 2147483647),
  cli_version TEXT NOT NULL,
  node INTEGER NOT NULL CHECK (node >= 22),
  os TEXT NOT NULL,
  arch TEXT NOT NULL,
  pm TEXT NOT NULL CHECK (pm IN ('pnpm', 'npm', 'yarn', 'bun', 'unknown')),
  interactive INTEGER NOT NULL CHECK (interactive IN (0, 1)),
  ci INTEGER NOT NULL CHECK (ci IN (0, 1)),
  created_at INTEGER NOT NULL,
  CHECK (
    (outcome = 'failed' AND error_code IS NOT NULL AND error_code IN (
      'invalid_args', 'unknown_template', 'invalid_target', 'target_refused',
      'target_not_empty', 'fetch_failed', 'manifest_invalid', 'env_missing',
      'io_failed', 'unknown'
    ))
    OR (outcome <> 'failed' AND error_code IS NULL)
  )
);

CREATE INDEX IF NOT EXISTS idx_events_created_at ON events (created_at);
CREATE INDEX IF NOT EXISTS idx_events_anonymous_created ON events (anonymous_id, created_at);

-- Daily aggregates. No anonymous IDs. Primary keys make rollups idempotent.
CREATE TABLE IF NOT EXISTS daily_counts (
  day TEXT NOT NULL,
  template TEXT NOT NULL,
  outcome TEXT NOT NULL,
  error_code TEXT NOT NULL DEFAULT '',
  os TEXT NOT NULL,
  pm TEXT NOT NULL,
  ci INTEGER NOT NULL CHECK (ci IN (0, 1)),
  count INTEGER NOT NULL,
  PRIMARY KEY (day, template, outcome, error_code, os, pm, ci)
);

CREATE TABLE IF NOT EXISTS daily_choices (
  day TEXT NOT NULL,
  template TEXT NOT NULL,
  key TEXT NOT NULL,
  value TEXT NOT NULL,
  count INTEGER NOT NULL,
  PRIMARY KEY (day, template, key, value)
);

-- One row per rolled-up UTC day. The row is also the "rollup complete" marker,
-- so retention never deletes raw events for a day without aggregates.
CREATE TABLE IF NOT EXISTS daily_active (
  day TEXT NOT NULL PRIMARY KEY,
  active INTEGER NOT NULL,
  active_30d INTEGER NOT NULL
);
