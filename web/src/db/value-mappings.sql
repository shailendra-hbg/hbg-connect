CREATE TABLE IF NOT EXISTS value_mappings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  integration_id INT NOT NULL,
  map_type VARCHAR(30) NOT NULL,
  external_key VARCHAR(80) NOT NULL,
  external_value VARCHAR(120) NOT NULL,
  hbg_value VARCHAR(80) NULL,
  hbg_entity_id VARCHAR(40) NULL,
  direction VARCHAR(15) NOT NULL DEFAULT 'inbound',
  version VARCHAR(10) NOT NULL DEFAULT 'v1.0',
  effective_date DATE NULL,
  status VARCHAR(10) NOT NULL DEFAULT 'active',
  validation VARCHAR(12) NOT NULL DEFAULT 'valid',
  modified_by INT NULL,
  change_reason VARCHAR(300) NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX vmap_lookup (integration_id, map_type, external_key, external_value)
);
DELETE FROM value_mappings;
INSERT INTO value_mappings (integration_id, map_type, external_key, external_value, hbg_value, direction, version, effective_date, modified_by)
SELECT i.id, t.map_type, t.ext_key, t.ext_value, t.hbg, t.dir, CONCAT('v', 1 + (i.id + t.n) % 3, '.', (i.id * t.n) % 4), DATE(NOW() - INTERVAL (20 + (i.id * 7 + t.n * 3) % 70) DAY), IF((i.id + t.n) % 4 = 0, NULL, i.owner_id)
FROM integrations i JOIN (
  SELECT 1 n, 'Country' map_type, 'country_code' ext_key, 'US' ext_value, 'US' hbg, 'bidirectional' dir UNION ALL
  SELECT 2, 'Country', 'country_code', 'GB', 'GB', 'bidirectional' UNION ALL
  SELECT 3, 'Country', 'country_code', 'CA', 'CA', 'bidirectional' UNION ALL
  SELECT 4, 'Country', 'country_code', 'IN', 'IN', 'bidirectional' UNION ALL
  SELECT 5, 'Language', 'locale', 'en-US', 'EN', 'inbound' UNION ALL
  SELECT 6, 'Language', 'locale', 'de-DE', 'DE', 'inbound' UNION ALL
  SELECT 7, 'Status', 'response_status', '10', 'COMPLETE', 'inbound' UNION ALL
  SELECT 8, 'Status', 'response_status', '20', 'TERMINATE', 'inbound' UNION ALL
  SELECT 9, 'Status', 'response_status', '30', 'QUOTA_FULL', 'inbound' UNION ALL
  SELECT 10, 'Termination Reason', 'exit_reason', 'QF_01', 'OVERQUOTA', 'inbound' UNION ALL
  SELECT 11, 'Termination Reason', 'exit_reason', 'SC_01', 'SCREENER', 'inbound' UNION ALL
  SELECT 12, 'Device', 'device_type', 'M', 'MOBILE', 'inbound' UNION ALL
  SELECT 13, 'Device', 'device_type', 'D', 'DESKTOP', 'inbound' UNION ALL
  SELECT 14, 'Qualification', 'question_id', 'Q_GENDER', 'QUAL_GENDER', 'outbound' UNION ALL
  SELECT 15, 'Qualification', 'question_id', 'Q_AGE', 'QUAL_AGE', 'outbound' UNION ALL
  SELECT 16, 'Answer', 'answer_id', 'G_M', 'QUAL_GENDER:Male', 'outbound' UNION ALL
  SELECT 17, 'Answer', 'answer_id', 'G_F', 'QUAL_GENDER:Female', 'outbound' UNION ALL
  SELECT 18, 'Currency', 'currency', 'usd', 'USD', 'outbound'
) t ON (t.n % 3 = 0 OR (i.id + t.n) % 3 <> 0)
WHERE i.status IN ('active', 'testing');
INSERT INTO value_mappings (integration_id, map_type, external_key, external_value, hbg_value, direction, version, effective_date, validation)
SELECT id, 'Qualification', 'qualification_id', CONCAT('Q_', 900 + id * 7), NULL, 'outbound', 'v1.0', DATE(NOW() - INTERVAL id DAY), 'unmapped' FROM integrations WHERE id IN (2, 6, 11);
INSERT INTO value_mappings (integration_id, map_type, external_key, external_value, hbg_value, direction, version, effective_date, modified_by)
SELECT 3, 'Status', 'response_status', '10', 'TERMINATE', 'inbound', 'v2.0', DATE(NOW() - INTERVAL 19 DAY), 7;
INSERT INTO value_mappings (integration_id, map_type, external_key, external_value, hbg_value, direction, version, effective_date, modified_by)
VALUES (9, 'Answer', 'answer_id', 'G_X', 'QUAL_GENDER:Unknown', 'outbound', 'v1.1', DATE(NOW() - INTERVAL 15 DAY), 6);
UPDATE value_mappings SET status = 'inactive' WHERE id % 29 = 0 AND validation = 'valid';
UPDATE value_mappings m JOIN value_mappings o ON o.id <> m.id AND o.integration_id = m.integration_id AND o.map_type = m.map_type AND o.external_key = m.external_key AND o.external_value = m.external_value AND o.status = 'active' AND o.hbg_value <> m.hbg_value SET m.validation = 'conflict' WHERE m.status = 'active';
UPDATE value_mappings SET validation = 'invalid' WHERE map_type = 'Answer' AND hbg_value = 'QUAL_GENDER:Unknown';
SELECT validation, COUNT(*) FROM value_mappings GROUP BY 1;
