SET STATEMENT max_recursive_iterations = 100000 FOR INSERT INTO routing_events (survey_id, supplier_id, outcome, loi_seconds, termination_reason, reconciliation, created_at)
WITH RECURSIVE n AS (SELECT 0 AS i UNION ALL SELECT i + 1 FROM n WHERE i < 43199),
picks AS (
  SELECT ss.survey_id, ss.supplier_id, s.loi, s.status, n.i, RAND(n.i * 1000 + ss.id) AS r1, RAND(n.i * 7919 + ss.id * 31) AS r2
  FROM n JOIN survey_suppliers ss JOIN surveys s ON s.id = ss.survey_id
  WHERE s.status IN ('live', 'paused') AND ss.status = 'active' AND (s.status = 'live' OR n.i >= 1440)
    AND RAND(n.i * 104729 + ss.id * 17) < 0.022 * ss.allocation_pct / 100 * (0.55 + MOD(ss.supplier_id * 37 + ss.survey_id * 11, 10) / 10) * (0.6 + 0.8 * (MOD(FLOOR(n.i / 60), 24) BETWEEN 7 AND 21))
)
SELECT survey_id, supplier_id,
  CASE WHEN r1 < 0.05 THEN 'blocked' WHEN r1 < 0.30 THEN 'complete' WHEN r1 < 0.62 THEN 'terminate' WHEN r1 < 0.75 THEN 'overquota' ELSE 'routed' END,
  CASE WHEN r1 < 0.05 THEN NULL WHEN r1 < 0.30 THEN ROUND(loi * 60 * (0.7 + r2 * 0.6)) ELSE ROUND(60 + r2 * 300) END,
  CASE WHEN r1 < 0.05 THEN IF(r2 < 0.5, 'Fraud Score', 'Duplicate Respondent') WHEN r1 < 0.30 THEN NULL WHEN r1 < 0.62 THEN IF(r2 < 0.6, 'Screen-out', 'Qualification Failure') WHEN r1 < 0.75 THEN 'Quota Closed' ELSE NULL END,
  CASE WHEN r1 >= 0.05 AND r1 < 0.30 THEN 'Pending' ELSE NULL END,
  NOW() - INTERVAL i MINUTE
FROM picks;
