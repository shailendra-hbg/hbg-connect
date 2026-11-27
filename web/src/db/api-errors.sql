CREATE TABLE IF NOT EXISTS api_errors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  integration_id INT NOT NULL,
  category VARCHAR(30) NOT NULL,
  severity VARCHAR(20) NOT NULL,
  error_code VARCHAR(60) NOT NULL,
  message VARCHAR(300) NOT NULL,
  log_error_type VARCHAR(60) NULL,
  occurrences INT NOT NULL DEFAULT 0,
  first_at DATETIME NOT NULL,
  last_at DATETIME NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'open',
  owner_id INT NULL,
  resolved_at DATE NULL,
  notes TEXT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX apierr_last_idx (last_at),
  UNIQUE KEY apierr_group (integration_id, error_code)
);
DELETE FROM api_errors;
INSERT INTO api_errors (integration_id, category, severity, error_code, message, log_error_type, occurrences, first_at, last_at, owner_id)
SELECT l.integration_id,
  CASE l.error_type WHEN 'Timeout (504)' THEN 'Timeout' WHEN 'Unauthorized (401)' THEN 'Authentication' WHEN 'Mapping Error' THEN 'Mapping' WHEN 'Rate Limited (429)' THEN 'Rate Limit' WHEN 'Bad Request (400)' THEN 'Invalid Payload' ELSE 'System' END,
  CASE l.error_type WHEN 'Unauthorized (401)' THEN 'critical' WHEN 'Timeout (504)' THEN 'high' WHEN 'Internal Error (500)' THEN 'high' WHEN 'Rate Limited (429)' THEN 'low' ELSE 'medium' END,
  CASE l.error_type WHEN 'Timeout (504)' THEN 'UPSTREAM_TIMEOUT' WHEN 'Unauthorized (401)' THEN 'AUTH_FAILED' WHEN 'Mapping Error' THEN 'QUAL_MAPPING_FAILED' WHEN 'Rate Limited (429)' THEN 'RATE_LIMIT_EXCEEDED' WHEN 'Bad Request (400)' THEN 'INVALID_PAYLOAD' ELSE 'INTERNAL_SERVER_ERROR' END,
  CASE l.error_type WHEN 'Timeout (504)' THEN 'Partner API exceeded response timeout' WHEN 'Unauthorized (401)' THEN 'Authentication rejected by partner endpoint' WHEN 'Mapping Error' THEN 'Unmapped qualification answer code' WHEN 'Rate Limited (429)' THEN 'Request throttled by rate limit policy' WHEN 'Bad Request (400)' THEN 'Request payload missing required field' ELSE 'Partner endpoint returned an internal server error' END,
  l.error_type, COUNT(*), MIN(l.created_at), MAX(l.created_at), i.owner_id
FROM api_logs l JOIN integrations i ON i.id = l.integration_id WHERE l.error_type IS NOT NULL GROUP BY l.integration_id, l.error_type;
INSERT INTO api_errors (integration_id, category, severity, error_code, message, occurrences, first_at, last_at, owner_id)
SELECT w.integration_id, 'Webhook', 'medium', 'WEBHOOK_DELIVERY_FAILED', 'Postback delivery failed after retry', COUNT(*), MIN(w.created_at), MAX(w.created_at), i.owner_id
FROM webhooks w JOIN integrations i ON i.id = w.integration_id WHERE w.status = 'failed' GROUP BY w.integration_id;
UPDATE api_errors SET status = ELT(1 + (id % 5), 'open', 'investigating', 'resolved', 'monitoring', 'resolved');
UPDATE api_errors SET status = 'open' WHERE severity = 'critical' AND id % 2 = 0;
UPDATE api_errors SET resolved_at = DATE(last_at + INTERVAL 1 DAY), notes = 'Root cause confirmed with partner; fix deployed and verified on sanitized logs.' WHERE status = 'resolved';
SELECT status, severity, COUNT(*) FROM api_errors GROUP BY 1,2;
