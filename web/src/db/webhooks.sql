ALTER TABLE webhook_configs
  ADD COLUMN IF NOT EXISTS name VARCHAR(120) NULL AFTER integration_id,
  ADD COLUMN IF NOT EXISTS event_type VARCHAR(30) NOT NULL DEFAULT 'Survey Outcome' AFTER direction,
  ADD COLUMN IF NOT EXISTS retry_strategy VARCHAR(15) NOT NULL DEFAULT 'exponential' AFTER retries,
  ADD COLUMN IF NOT EXISTS status VARCHAR(15) NOT NULL DEFAULT 'active' AFTER active,
  ADD COLUMN IF NOT EXISTS credential_ref VARCHAR(120) NULL,
  ADD COLUMN IF NOT EXISTS effective_date DATE NULL,
  ADD COLUMN IF NOT EXISTS change_reason VARCHAR(300) NULL;
ALTER TABLE webhooks
  ADD COLUMN IF NOT EXISTS config_id INT NULL AFTER integration_id,
  ADD COLUMN IF NOT EXISTS latency_ms INT NULL AFTER response_code,
  ADD COLUMN IF NOT EXISTS correlation_id VARCHAR(20) NULL AFTER latency_ms;
UPDATE webhook_configs c JOIN integrations i ON i.id = c.integration_id SET
  c.event_type = IF(c.direction = 'incoming', 'Survey Status', 'Survey Outcome'),
  c.name = IF(c.direction = 'incoming', CONCAT(i.name, ' Status Listener'), CONCAT(i.name, ' Outcome Postback')),
  c.retry_strategy = IF(c.direction = 'incoming', 'none', IF(c.id % 3 = 0, 'fixed', 'exponential')),
  c.status = IF(c.active, 'active', 'inactive'),
  c.credential_ref = CONCAT('vault://webhooks/', LOWER(i.code), IF(c.direction = 'incoming', '/bearer', '/signing-key'));
UPDATE webhooks w JOIN webhook_configs c ON c.integration_id = w.integration_id AND c.direction = 'outgoing' SET
  w.config_id = c.id,
  w.latency_ms = IF(w.status = 'delivered', 80 + (w.id * 37) % 320, IF(w.response_code = 408, c.timeout_ms, 600 + (w.id * 53) % 4000)),
  w.correlation_id = CONCAT('COR-', UPPER(LPAD(HEX((w.id + 900000) * 2654435761 % 16777216), 6, '0')));
SELECT id, name, event_type, retry_strategy, status FROM webhook_configs LIMIT 3;
