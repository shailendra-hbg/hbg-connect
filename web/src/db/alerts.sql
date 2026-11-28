ALTER TABLE alerts
  ADD COLUMN IF NOT EXISTS alert_type VARCHAR(20) NOT NULL DEFAULT 'API' AFTER category,
  ADD COLUMN IF NOT EXISTS rule_id INT NULL AFTER alert_type,
  ADD COLUMN IF NOT EXISTS acknowledged_by INT NULL,
  ADD COLUMN IF NOT EXISTS acknowledged_at DATETIME NULL,
  ADD COLUMN IF NOT EXISTS resolved_by INT NULL,
  ADD COLUMN IF NOT EXISTS resolution_note VARCHAR(500) NULL,
  ADD COLUMN IF NOT EXISTS escalations INT NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS alert_events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  alert_id INT NOT NULL,
  user_id INT NULL,
  note VARCHAR(600) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX alertev_alert_idx (alert_id)
);
UPDATE alerts SET alert_type = CASE WHEN entity_type = 'integration' THEN 'API' WHEN entity_type = 'supplier' THEN 'Supplier' WHEN title LIKE '%quota%' THEN 'Quota' ELSE 'Project' END;
UPDATE alerts SET rule_id = CASE
  WHEN title LIKE 'Production credentials%' OR title LIKE 'Token%' THEN 5 WHEN title LIKE 'Integration down%' OR title LIKE 'Supplier API suspended%' THEN 19
  WHEN title LIKE 'Elevated error%' OR title LIKE 'Mapping errors%' THEN 1 WHEN title LIKE 'P95 latency%' THEN 2 WHEN title LIKE 'Webhook%' THEN 4
  WHEN title LIKE 'Fraud%' THEN 13 WHEN title LIKE '%quota exhausted%' THEN 10 ELSE 6 END WHERE rule_id IS NULL;
UPDATE alerts SET acknowledged_by = owner_id, acknowledged_at = created_at + INTERVAL 25 MINUTE WHERE status IN ('acknowledged', 'resolved') AND acknowledged_at IS NULL;
UPDATE alerts SET resolved_by = owner_id, resolution_note = 'Root cause fixed and confirmed; monitoring closed the alert.' WHERE status = 'resolved' AND resolution_note IS NULL;
INSERT INTO alerts (severity, category, alert_type, rule_id, title, message, entity_type, entity_id, status, owner_id, acknowledged_by, acknowledged_at, resolved_by, resolved_at, resolution_note, created_at) VALUES
 ('high', 'system', 'Project', 6, 'Auto Ownership 2026 paused below target', 'The survey is paused with completes still needed and ends in 6 days. At its last pace it would miss the target.', 'survey', 3, 'open', 3, NULL, NULL, NULL, NULL, NULL, NOW() - INTERVAL 6 HOUR),
 ('medium', 'system', 'Project', 7, 'Streaming Habits Tracker converting slowly', 'Incidence is 12%; the survey needs about 12 completes a day and is getting 5.', 'survey', 14, 'open', 4, NULL, NULL, NULL, NULL, NULL, NOW() - INTERVAL 9 HOUR),
 ('low', 'system', 'Project', 8, 'Healthcare Professionals Pulse ends in 7 days', 'The survey is on pace to finish before its end date.', 'survey', 6, 'acknowledged', 5, 5, NOW() - INTERVAL 20 HOUR, NULL, NULL, NULL, NOW() - INTERVAL 22 HOUR),
 ('high', 'system', 'Quota', 9, '35+ quota nearing full', 'The 35+ quota is close to target. It is a soft quota, so the survey keeps running, but at today''s pace it passes target tomorrow.', 'survey', 1, 'open', 3, NULL, NULL, NULL, NULL, NULL, NOW() - INTERVAL 4 HOUR),
 ('high', 'system', 'Quota', 10, 'Female quota full, survey paused', 'The hard Female quota reached its target and the survey paused itself.', 'survey', 1, 'resolved', 3, 3, NOW() - INTERVAL 3 DAY, 3, NOW() - INTERVAL 70 HOUR, 'Client approved 20 extra female completes. Target raised and the survey resumed.', NOW() - INTERVAL 3 DAY),
 ('low', 'system', 'Quota', 11, 'Quota sync failed', 'The partner quota endpoint returned 503.', 'survey', 1, 'resolved', 3, NULL, NULL, NULL, NOW() - INTERVAL 30 HOUR, 'Retried automatically 5 minutes later and succeeded.', NOW() - INTERVAL 30 HOUR),
 ('high', 'system', 'Supplier', 12, 'Mobile Pulse rejection rate high', 'Clients rejected 8.8% of Mobile Pulse completes this year against a 5% threshold, mostly for speeding.', 'supplier', 5, 'acknowledged', 6, 6, NOW() - INTERVAL 2 DAY, NULL, NULL, NULL, NOW() - INTERVAL 2 DAY),
 ('high', 'system', 'Financial', 16, 'Fintech Adoption Index does not reconcile', 'The client rejected 38 completes for speeding and a supplier reports 8 more completes than HBG recorded. The invoice variance is held.', 'survey', 16, 'acknowledged', 8, 8, NOW() - INTERVAL 5 DAY, NULL, NULL, NULL, NOW() - INTERVAL 5 DAY),
 ('medium', 'system', 'Financial', 17, 'Acme Corporation margin under the minimum', 'Gross margin this month is 28.0%, under the 30% minimum. Low CPIs leave little room over supplier cost.', 'client', 1, 'open', 8, NULL, NULL, NULL, NULL, NULL, NOW() - INTERVAL 7 DAY),
 ('medium', 'system', 'Financial', 18, 'Supplier invoices missing', 'Audience Hub has not sent its last month invoice. HBG''s payable is ready.', 'supplier', 3, 'acknowledged', 8, 8, NOW() - INTERVAL 9 DAY, NULL, NULL, NULL, NOW() - INTERVAL 9 DAY);
INSERT INTO alert_events (alert_id, user_id, note, created_at)
SELECT id, owner_id, CASE alert_type WHEN 'Supplier' THEN 'Quality review booked with the supplier for next week.' WHEN 'Financial' THEN 'Asked the counterparty for a corrected statement.' ELSE 'Looking into it with the partner.' END, acknowledged_at + INTERVAL 15 MINUTE
FROM alerts WHERE acknowledged_at IS NOT NULL AND status = 'acknowledged';
SELECT alert_type, status, COUNT(*) FROM alerts GROUP BY 1,2;
