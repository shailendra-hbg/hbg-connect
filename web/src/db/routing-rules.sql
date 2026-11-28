ALTER TABLE routing_rules
  ADD COLUMN IF NOT EXISTS code VARCHAR(12) NULL AFTER id,
  ADD COLUMN IF NOT EXISTS rule_type VARCHAR(20) NULL AFTER kind,
  ADD COLUMN IF NOT EXISTS conds TEXT NULL,
  ADD COLUMN IF NOT EXISTS settings TEXT NULL,
  ADD COLUMN IF NOT EXISTS scope TEXT NULL,
  ADD COLUMN IF NOT EXISTS start_date DATE NULL,
  ADD COLUMN IF NOT EXISTS end_date DATE NULL,
  ADD COLUMN IF NOT EXISTS version INT NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS updated_by INT NULL;
CREATE TABLE IF NOT EXISTS routing_rule_versions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  rule_id INT NOT NULL,
  version INT NOT NULL,
  user_id INT NULL,
  change_text VARCHAR(600) NOT NULL,
  note VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX rrv_rule_idx (rule_id)
);
DELETE FROM routing_rule_versions;
DELETE FROM routing_rules WHERE kind = 'routing';
INSERT INTO routing_rules (code, kind, rule_type, name, priority, conditions, action, conds, settings, scope, start_date, end_date, status, version, updated_by, created_at, updated_at) VALUES
 ('RR-0001', 'routing', 'Eligibility', 'Market and language must match', 1, '', '', '[["country","matches survey",""],["language","matches survey",""]]', '{}', '{"clients":[],"surveys":[],"suppliers":[]}', '2026-01-01', NULL, 'active', 1, 4, '2026-01-05 10:00:00', '2026-01-05 10:00:00'),
 ('RR-0002', 'routing', 'Eligibility', 'Device must be supported', 2, '', '', '[["device","supported by survey",""]]', '{}', '{"clients":[],"surveys":[],"suppliers":[]}', '2026-01-01', NULL, 'active', 1, 4, '2026-01-05 10:02:00', '2026-01-05 10:02:00'),
 ('RR-0003', 'routing', 'Eligibility', 'Live surveys with open quota only', 3, '', '', '[["status","is","live"],["quota",">","0"]]', '{}', '{"clients":[],"surveys":[],"suppliers":[]}', '2026-01-01', NULL, 'active', 2, 3, '2026-01-05 10:04:00', '2026-08-14 16:20:00'),
 ('RR-0004', 'routing', 'Exclusion', 'Block Audience Hub on Acme Corporation', 4, '', '', '[["supplier","is","3"],["client","is","1"]]', '{}', '{"clients":[],"surveys":[],"suppliers":[]}', '2026-03-01', NULL, 'active', 1, 5, '2026-03-01 09:15:00', '2026-03-01 09:15:00'),
 ('RR-0005', 'routing', 'Exclusion', 'No Mobile Pulse on NorthStar Research', 5, '', '', '[["supplier","is","5"],["client","is","9"]]', '{}', '{"clients":[],"surveys":[],"suppliers":[]}', '2026-04-10', NULL, 'active', 1, 5, '2026-04-10 11:30:00', '2026-04-10 11:30:00'),
 ('RR-0006', 'routing', 'Commercial', 'Minimum 30% margin', 6, '', '', '[]', '{"margin":30}', '{"clients":[],"surveys":[],"suppliers":[]}', '2026-01-01', NULL, 'active', 3, 8, '2026-01-05 10:05:00', '2026-09-02 14:00:00'),
 ('RR-0007', 'routing', 'Quality', 'Supplier quality floor', 7, '', '', '[]', '{"quality":75}', '{"clients":[],"surveys":[],"suppliers":[]}', '2026-01-01', NULL, 'active', 2, 3, '2026-01-05 10:06:00', '2026-06-18 12:10:00'),
 ('RR-0008', 'routing', 'Traffic Cap', 'Hourly cap for Mobile Pulse', 8, '', '', '[["supplier","is","5"]]', '{"cap":120,"per":"hour"}', '{"clients":[],"surveys":[],"suppliers":[]}', '2026-11-01', '2026-12-02', 'active', 1, 5, '2026-10-30 08:45:00', '2026-10-30 08:45:00'),
 ('RR-0009', 'routing', 'Priority', 'Prefer high-converting surveys', 9, '', '', '[["conversion","≥","20"]]', '{"boost":20}', '{"clients":[],"surveys":[],"suppliers":[]}', '2026-02-01', NULL, 'active', 1, 4, '2026-02-01 10:00:00', '2026-02-01 10:00:00'),
 ('RR-0010', 'routing', 'Priority', 'Insight Research Group priority client', 10, '', '', '[["client","is","7"]]', '{"boost":15}', '{"clients":[],"surveys":[],"suppliers":[]}', '2026-10-01', '2026-12-31', 'active', 1, 8, '2026-09-28 17:30:00', '2026-09-28 17:30:00'),
 ('RR-0011', 'routing', 'Allocation', 'Supplier split by allocation %', 11, '', '', '[]', '{"mode":"percent"}', '{"clients":[],"surveys":[],"suppliers":[]}', '2026-01-01', NULL, 'active', 1, 4, '2026-01-05 10:10:00', '2026-01-05 10:10:00'),
 ('RR-0012', 'routing', 'Allocation', 'Holiday even split', 12, '', '', '[]', '{"mode":"even"}', '{"clients":[],"surveys":[],"suppliers":[]}', '2026-12-20', '2026-12-31', 'active', 1, 3, '2026-11-15 15:40:00', '2026-11-15 15:40:00'),
 ('RR-0013', 'routing', 'Eligibility', 'Healthcare survey from SampleConnect only', 13, '', '', '[["supplier","is","7"]]', '{}', '{"clients":[],"surveys":[6],"suppliers":[]}', '2026-09-28', NULL, 'inactive', 2, 5, '2026-09-28 10:30:00', '2026-10-02 09:00:00'),
 ('RR-0014', 'routing', 'Quality', 'Summer quality boost for NorthStar Research', 14, '', '', '[]', '{"quality":85}', '{"clients":[9],"surveys":[],"suppliers":[]}', '2026-06-01', '2026-09-30', 'active', 1, 8, '2026-05-28 11:00:00', '2026-05-28 11:00:00'),
 ('RR-0015', 'routing', 'Fallback', 'No-match fallback', 99, '', '', '[]', '{"then":"next","tries":3}', '{"clients":[],"surveys":[],"suppliers":[]}', '2026-01-01', NULL, 'active', 1, 4, '2026-01-05 10:15:00', '2026-01-05 10:15:00');
INSERT INTO routing_rule_versions (rule_id, version, user_id, change_text, note, created_at)
 SELECT id, 1, updated_by, 'Rule created', NULL, created_at FROM routing_rules WHERE kind = 'routing';
INSERT INTO routing_rule_versions (rule_id, version, user_id, change_text, note, created_at)
 SELECT id, 2, 3, 'Added quota remaining > 0', 'Paused and full surveys were still getting traffic', '2026-08-14 16:20:00' FROM routing_rules WHERE code = 'RR-0003'
 UNION ALL SELECT id, 2, 8, 'Margin 20% → 25%', NULL, '2026-04-01 09:00:00' FROM routing_rules WHERE code = 'RR-0006'
 UNION ALL SELECT id, 3, 8, 'Margin 25% → 30%', 'Finance target for Q4', '2026-09-02 14:00:00' FROM routing_rules WHERE code = 'RR-0006'
 UNION ALL SELECT id, 2, 3, 'Quality floor 70 → 75', NULL, '2026-06-18 12:10:00' FROM routing_rules WHERE code = 'RR-0007'
 UNION ALL SELECT id, 2, 5, 'Turned off', 'SampleConnect short on healthcare panel; Research Panel Co. added instead', '2026-10-02 09:00:00' FROM routing_rules WHERE code = 'RR-0013';
UPDATE routing_events SET rule_id = (SELECT MIN(id) FROM routing_rules WHERE kind = 'routing') + MOD(id, 9) WHERE rule_id IS NOT NULL;
