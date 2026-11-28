CREATE TABLE IF NOT EXISTS integration_outages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  integration_id INT NOT NULL,
  started_at DATETIME NOT NULL,
  ended_at DATETIME NULL,
  calls_failed INT NOT NULL DEFAULT 0,
  cause VARCHAR(300) NOT NULL,
  api_error_id INT NULL,
  INDEX outage_started_idx (started_at)
);
CREATE TABLE IF NOT EXISTS sync_jobs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  integration_id INT NOT NULL,
  name VARCHAR(120) NOT NULL,
  endpoint VARCHAR(200) NOT NULL,
  schedule VARCHAR(60) NOT NULL,
  every_min INT NOT NULL,
  last_run_at DATETIME NULL,
  last_run_by INT NULL,
  last_note VARCHAR(300) NULL
);
DELETE FROM integration_outages;
DELETE FROM sync_jobs;
INSERT INTO integration_outages (integration_id, started_at, ended_at, calls_failed, cause, api_error_id) VALUES
 (3, (SELECT DATE(MAX(created_at)) FROM api_logs) - INTERVAL 6 DAY + INTERVAL 130 MINUTE, (SELECT DATE(MAX(created_at)) FROM api_logs) - INTERVAL 6 DAY + INTERVAL 260 MINUTE, 412, 'Authentication: the partner rotated its client secret. Integration paused until the credential was updated.', (SELECT id FROM api_errors WHERE integration_id = 3 AND error_code = 'AUTH_FAILED' LIMIT 1)),
 (2, (SELECT DATE(MAX(created_at)) FROM api_logs) - INTERVAL 4 DAY + INTERVAL 570 MINUTE, (SELECT DATE(MAX(created_at)) FROM api_logs) - INTERVAL 4 DAY + INTERVAL 592 MINUTE, 96, 'Partner platform migration: endpoints unreachable between timeouts', (SELECT id FROM api_errors WHERE integration_id = 2 AND error_code = 'UPSTREAM_TIMEOUT' LIMIT 1)),
 (11, (SELECT DATE(MAX(created_at)) FROM api_logs) - INTERVAL 9 DAY + INTERVAL 1210 MINUTE, (SELECT DATE(MAX(created_at)) FROM api_logs) - INTERVAL 9 DAY + INTERVAL 1214 MINUTE, 6, 'Connection reset by the partner load balancer', NULL),
 (9, (SELECT DATE(MAX(created_at)) FROM api_logs) - INTERVAL 12 DAY + INTERVAL 305 MINUTE, (SELECT DATE(MAX(created_at)) FROM api_logs) - INTERVAL 12 DAY + INTERVAL 312 MINUTE, 11, 'DNS resolution failed for the partner host', NULL),
 (6, (SELECT DATE(MAX(created_at)) FROM api_logs) - INTERVAL 15 DAY + INTERVAL 890 MINUTE, (SELECT DATE(MAX(created_at)) FROM api_logs) - INTERVAL 15 DAY + INTERVAL 893 MINUTE, 3, 'TLS handshake timeout', NULL),
 (13, (SELECT DATE(MAX(created_at)) FROM api_logs) - INTERVAL 1 DAY + INTERVAL 840 MINUTE, NULL, 58, 'Supplier API suspended: no successful calls since the supplier was paused', NULL);
INSERT INTO sync_jobs (integration_id, name, endpoint, schedule, every_min, last_run_at)
SELECT i.id, j.name, j.endpoint, j.schedule, j.every_min, (SELECT MAX(created_at) FROM api_logs l WHERE l.integration_id = i.id AND l.endpoint = j.endpoint)
FROM integrations i JOIN (
  SELECT 'demand' t, 'Survey inventory sync' name, '/surveys' endpoint, 'Every 15 minutes' schedule, 15 every_min UNION ALL
  SELECT 'demand', 'Quota sync', '/quotas', 'Every 5 minutes', 5 UNION ALL
  SELECT 'demand', 'Feasibility refresh', '/feasibility', 'Hourly', 60 UNION ALL
  SELECT 'supply', 'Survey availability push', '/opportunities', 'Every 10 minutes', 10 UNION ALL
  SELECT 'supply', 'Outcome postback delivery', '/postback', 'Queue, continuous', 1
) j ON j.t = i.type
WHERE i.status IN ('active', 'paused');
SELECT COUNT(*) FROM sync_jobs; SELECT COUNT(*) FROM integration_outages;
