-- Weekly metrics for create-kode telemetry.
-- Weeks use UTC days from daily_counts / daily_active. strftime('%Y-%W', day)
-- uses Monday as the first day of the week. Each statement returns one result set.

-- 1. Successful non-CI runs per week.
SELECT strftime('%Y-%W', day) AS week, SUM(count) AS success_runs
FROM daily_counts
WHERE outcome = 'success' AND ci = 0
GROUP BY week
ORDER BY week;

-- 2. Anonymous IDs active in the last 30 days per week.
-- Uses the latest daily snapshot inside each week; old raw events may be deleted.
SELECT strftime('%Y-%W', day) AS week, MAX(active_30d) AS active_30d
FROM daily_active
GROUP BY week
ORDER BY week;

-- 3. Template share of successful non-CI runs.
SELECT
  template,
  success_runs,
  ROUND(
    100.0 * success_runs / NULLIF(
      (SELECT SUM(count) FROM daily_counts WHERE outcome = 'success' AND ci = 0), 0
    ),
    2
  ) AS share_pct
FROM (
  SELECT template, SUM(count) AS success_runs
  FROM daily_counts
  WHERE outcome = 'success' AND ci = 0
  GROUP BY template
)
ORDER BY success_runs DESC, template;

-- 4. Success rate per OS and package manager.
-- success / all runs for that OS and package manager group.
SELECT
  os,
  pm,
  SUM(CASE WHEN outcome = 'success' THEN count ELSE 0 END) AS successes,
  SUM(count) AS runs,
  ROUND(
    100.0 * SUM(CASE WHEN outcome = 'success' THEN count ELSE 0 END) / NULLIF(SUM(count), 0),
    2
  ) AS success_rate_pct
FROM daily_counts
GROUP BY os, pm
ORDER BY os, pm;

-- 5. Top error codes among failed runs.
SELECT error_code, SUM(count) AS failures
FROM daily_counts
WHERE outcome = 'failed'
GROUP BY error_code
ORDER BY failures DESC, error_code;

-- 6. Choice usage per template.
SELECT template, key, value, SUM(count) AS uses
FROM daily_choices
GROUP BY template, key, value
ORDER BY template, key, uses DESC, value;
