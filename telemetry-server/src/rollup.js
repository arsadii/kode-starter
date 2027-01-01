const DAY = 86400

const INSERT_COUNTS = `INSERT INTO daily_counts (day, template, outcome, error_code, os, pm, ci, count)
SELECT ?, template, outcome, COALESCE(error_code, ''), os, pm, ci, COUNT(*)
FROM events
WHERE created_at >= ? AND created_at < ?
GROUP BY template, outcome, COALESCE(error_code, ''), os, pm, ci
ON CONFLICT(day, template, outcome, error_code, os, pm, ci) DO UPDATE SET count = excluded.count`

const INSERT_CHOICES = `INSERT INTO daily_choices (day, template, key, value, count)
SELECT ?, e.template, j.key, j.value, COUNT(*)
FROM events e, json_each(e.choices) j
WHERE e.created_at >= ? AND e.created_at < ?
GROUP BY e.template, j.key, j.value
ON CONFLICT(day, template, key, value) DO UPDATE SET count = excluded.count`

const INSERT_ACTIVE = `INSERT INTO daily_active (day, active, active_30d)
VALUES (
  ?,
  (SELECT COUNT(DISTINCT anonymous_id) FROM events WHERE created_at >= ? AND created_at < ?),
  (SELECT COUNT(DISTINCT anonymous_id) FROM events WHERE created_at >= ? AND created_at < ?)
)
ON CONFLICT(day) DO UPDATE SET active = excluded.active, active_30d = excluded.active_30d`

export async function runRollup(db, now = Date.now()) {
  const nowSec = Math.floor(now / 1000)
  const todayStart = Math.floor(nowSec / DAY) * DAY

  const pending = await db
    .prepare(
      `SELECT DISTINCT date(created_at, 'unixepoch') AS day
       FROM events
       WHERE created_at < ?
         AND date(created_at, 'unixepoch') NOT IN (SELECT day FROM daily_active)
       ORDER BY day`,
    )
    .bind(todayStart)
    .all()

  const days = (pending.results || []).map((row) => row.day)
  let rolledDays = 0

  for (const day of days) {
    const dayStart = Math.floor(Date.parse(day + "T00:00:00Z") / 1000)
    const dayEnd = dayStart + DAY
    const windowStart = dayEnd - 30 * DAY

    await db.batch([
      db.prepare("DELETE FROM daily_counts WHERE day = ?").bind(day),
      db.prepare("DELETE FROM daily_choices WHERE day = ?").bind(day),
      db.prepare(INSERT_COUNTS).bind(day, dayStart, dayEnd),
      db.prepare(INSERT_CHOICES).bind(day, dayStart, dayEnd),
      db.prepare(INSERT_ACTIVE).bind(day, dayStart, dayEnd, windowStart, dayEnd),
    ])
    rolledDays += 1
  }

  // Raw events older than 12 months are deleted only after their day is rolled up.
  const cutoff = nowSec - 365 * DAY
  let deleted = 0
  for (;;) {
    const result = await db
      .prepare(
        `DELETE FROM events WHERE id IN (
           SELECT id FROM events
           WHERE created_at < ?
             AND date(created_at, 'unixepoch') IN (SELECT day FROM daily_active)
           ORDER BY id
           LIMIT 500
         )`,
      )
      .bind(cutoff)
      .run()
    const changes = result && result.meta && typeof result.meta.changes === "number" ? result.meta.changes : 0
    deleted += changes
    if (changes === 0) break
  }

  return { rolledDays, deleted }
}
