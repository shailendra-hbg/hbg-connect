CREATE TABLE IF NOT EXISTS fraud_rules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(12) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  layer VARCHAR(20) NOT NULL,
  severity VARCHAR(10) NOT NULL,
  action VARCHAR(10) NOT NULL,
  param DECIMAL(10,1) NULL,
  unit VARCHAR(20) NULL,
  min_value INT NULL,
  max_value INT NULL,
  text VARCHAR(200) NOT NULL,
  share DECIMAL(4,2) NOT NULL DEFAULT 1,
  fp_pct DECIMAL(5,1) NOT NULL DEFAULT 0,
  active TINYINT NOT NULL DEFAULT 1,
  off_since DATE NULL,
  version INT NOT NULL DEFAULT 1,
  updated_by INT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS fraud_rule_daily (
  id INT AUTO_INCREMENT PRIMARY KEY,
  day DATE NOT NULL,
  rule_id INT NOT NULL,
  supplier_id INT NOT NULL,
  hits INT NOT NULL DEFAULT 0,
  cleared INT NOT NULL DEFAULT 0,
  INDEX frd_day_idx (day, rule_id)
);
CREATE TABLE IF NOT EXISTS fraud_sources (
  id INT AUTO_INCREMENT PRIMARY KEY,
  type VARCHAR(20) NOT NULL,
  value VARCHAR(120) NOT NULL,
  supplier_id INT NOT NULL,
  layer VARCHAR(20) NOT NULL,
  attempts_7d INT NOT NULL,
  avg_risk INT NOT NULL,
  blocklist_type VARCHAR(20) NOT NULL
);
CREATE TABLE IF NOT EXISTS fraud_partners (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  role VARCHAR(200) NOT NULL,
  status VARCHAR(20) NOT NULL,
  latency_ms INT NOT NULL,
  fail_pct DECIMAL(4,1) NOT NULL,
  mode VARCHAR(20) NOT NULL,
  note VARCHAR(300) NOT NULL
);
DELETE FROM fraud_rule_daily;
DELETE FROM fraud_rules;
DELETE FROM fraud_sources;
DELETE FROM fraud_partners;
INSERT INTO fraud_rules (code, name, layer, severity, action, param, unit, min_value, max_value, text, share, fp_pct, active, off_since, version, updated_by, updated_at) VALUES
 ('FR-0001', 'Duplicate fingerprint', 'duplicate', 'High', 'Block', 30, 'days', 1, 365, 'Same device fingerprint seen on the survey within {p} days', 0.72, 1.2, 1, NULL, 2, 4, '2026-08-12 10:00:00'),
 ('FR-0002', 'Duplicate supplier PID', 'duplicate', 'High', 'Block', NULL, NULL, NULL, NULL, 'Same supplier PID enters the same survey twice', 0.28, 0.4, 1, NULL, 1, 4, '2026-01-05 10:00:00'),
 ('FR-0003', 'VPN or proxy', 'ip', 'High', 'Block', 85, 'risk score', 1, 100, 'VPN or proxy risk score of {p} or more', 0.35, 3.1, 1, NULL, 3, 3, '2026-09-20 14:30:00'),
 ('FR-0004', 'Datacenter IP', 'ip', 'Critical', 'Block', NULL, NULL, NULL, NULL, 'IP belongs to a hosting or datacenter network', 0.18, 0.8, 1, NULL, 1, 4, '2026-01-05 10:00:00'),
 ('FR-0005', 'Geo-IP mismatch', 'ip', 'Medium', 'Flag', 250, 'km', 1, 5000, 'IP location is more than {p} km outside the panel country', 0.32, 17.5, 1, NULL, 2, 3, '2026-06-02 09:00:00'),
 ('FR-0006', 'Poor IP reputation', 'ip', 'Medium', 'Flag', 75, 'risk score', 1, 100, 'IP reputation risk of {p} or more', 0.15, 11.8, 1, NULL, 1, 4, '2026-01-05 10:00:00'),
 ('FR-0007', 'High-risk device', 'device', 'High', 'Block', 80, 'risk score', 1, 100, 'Device risk of {p} or more (emulator, tampered browser)', 0.6, 2.2, 1, NULL, 1, 4, '2026-01-05 10:00:00'),
 ('FR-0008', 'Shared device', 'device', 'High', 'Block', 5, 'PIDs', 2, 50, 'One device used by {p} or more supplier PIDs in 24 hours', 0.4, 4.0, 1, NULL, 1, 5, '2026-03-14 11:00:00'),
 ('FR-0009', 'IP velocity', 'velocity', 'Medium', 'Flag', 10, 'attempts', 2, 500, '{p} or more attempts from one IP in an hour', 0.55, 9.1, 1, NULL, 1, 4, '2026-01-05 10:00:00'),
 ('FR-0010', 'Respondent velocity', 'velocity', 'Low', 'Score', 3, 'entries', 2, 50, '{p} or more survey entries by one respondent in 10 minutes', 0.45, 6.3, 1, NULL, 1, 4, '2026-01-05 10:00:00'),
 ('FR-0011', 'Bot behaviour', 'bot', 'Critical', 'Block', 90, 'bot score', 1, 100, 'Bot behaviour score of {p} or more', 0.65, 0.6, 1, NULL, 1, 4, '2026-01-05 10:00:00'),
 ('FR-0012', 'Honeypot field', 'bot', 'Medium', 'Flag', NULL, NULL, NULL, NULL, 'Hidden form field was filled in', 0.35, 5.0, 0, '2026-11-01', 2, 3, '2026-11-01 09:30:00'),
 ('FR-0013', 'Partner fraud score', 'partner', 'High', 'Block', 70, 'partner score', 1, 100, 'Fraud partner score of {p} or more', 1, 2.7, 1, NULL, 1, 4, '2026-01-05 10:00:00');
INSERT INTO fraud_rule_daily (day, rule_id, supplier_id, hits, cleared)
SELECT day, rule_id, supplier_id, hits, LEAST(hits, FLOOR(hits * fp_pct / 100 * (CASE WHEN action = 'Flag' THEN 1 ELSE 0.4 END) + RAND(rule_id * 7907 + supplier_id * 131 + TO_DAYS(day)))) FROM (
  SELECT p.day, r.id AS rule_id, p.supplier_id, r.fp_pct, r.action, FLOOR(
    (CASE r.layer WHEN 'duplicate' THEN p.dup WHEN 'ip' THEN p.geo + p.fraud * 0.3 WHEN 'device' THEN p.fraud * 0.25 WHEN 'velocity' THEN p.speed * 0.5 + 5 WHEN 'bot' THEN p.fraud * 0.3 ELSE p.fraud * 0.2 END)
    * r.share * (0.7 + RAND(r.id * 100003 + p.supplier_id * 997 + TO_DAYS(p.day)) * 0.6)
    * (CASE WHEN r.active = 0 AND r.off_since IS NOT NULL AND p.day >= r.off_since THEN 0 ELSE 1 END)) AS hits
  FROM (SELECT day, supplier_id, SUM(fraud) AS fraud, SUM(duplicates) AS dup, SUM(geo_mismatch) AS geo, SUM(speeders) AS speed
        FROM supplier_performance_daily WHERE day > (SELECT MAX(day) FROM supplier_performance_daily) - INTERVAL 60 DAY GROUP BY day, supplier_id) p
  CROSS JOIN fraud_rules r
) h;
INSERT INTO fraud_sources (type, value, supplier_id, layer, attempts_7d, avg_risk, blocklist_type) VALUES
 ('IP range', '185.220.101.0/24', 5, 'ip', 214, 94, 'ip'),
 ('Network', 'AS14061 (hosting)', 5, 'ip', 168, 91, 'ip'),
 ('Device', 'fp_9c1e…a07b', 3, 'device', 97, 88, 'device'),
 ('IP range', '103.152.18.0/24', 2, 'velocity', 76, 82, 'ip'),
 ('Device', 'fp_41d0…e93c', 5, 'device', 64, 86, 'device'),
 ('Network', 'AS9009 (VPN provider)', 4, 'ip', 58, 87, 'ip'),
 ('IP range', '45.133.1.0/24', 1, 'bot', 41, 79, 'ip'),
 ('Device', 'fp_7a22…1bd4', 3, 'duplicate', 33, 84, 'device');
INSERT INTO fraud_partners (name, role, status, latency_ms, fail_pct, mode, note) VALUES
 ('IP Intelligence Partner', 'IP reputation, VPN, proxy and datacenter checks', 'Healthy', 84, 0.2, 'Fail open', 'Feeds rules FR-0003 to FR-0006.'),
 ('Device Fingerprint Partner', 'Fingerprint, device risk and shared devices', 'Healthy', 112, 0.4, 'Fail open', 'Feeds rules FR-0001, FR-0007 and FR-0008.'),
 ('Bot Detection Partner', 'Behaviour scoring and partner fraud score', 'Degraded', 640, 3.8, 'Fail open', 'Timeouts since 11:20 on the latest day. Entries that time out pass on the other checks only.');
