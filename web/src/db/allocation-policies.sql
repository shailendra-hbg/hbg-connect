CREATE TABLE IF NOT EXISTS allocation_policies (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(12) NOT NULL UNIQUE,
  name VARCHAR(160) NOT NULL,
  method VARCHAR(20) NOT NULL,
  is_default TINYINT NOT NULL DEFAULT 0,
  splits TEXT NOT NULL,
  perf TEXT NOT NULL,
  commercial TEXT NOT NULL,
  pacing TEXT NOT NULL,
  scope TEXT NOT NULL,
  start_date DATE NULL,
  end_date DATE NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active',
  version INT NOT NULL DEFAULT 1,
  updated_by INT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
ALTER TABLE surveys ADD COLUMN IF NOT EXISTS allocation_policy_id INT NULL;
UPDATE surveys SET allocation_policy_id = NULL;
DELETE FROM allocation_policies;
INSERT INTO allocation_policies (code, name, method, is_default, splits, perf, commercial, pacing, scope, start_date, end_date, status, version, updated_by, created_at, updated_at) VALUES
 ('AR-0001', 'Standard consumer split', 'fixed', 1, '[{"sup":1,"pct":50,"priority":1,"cap":null},{"sup":2,"pct":30,"priority":2,"cap":null},{"sup":7,"pct":20,"priority":3,"cap":null}]', '{"conv":60,"window":30,"min":200,"floor":10,"ceil":60}', '{"margin":30,"maxCpi":70,"cost":null}', '{"mode":"even","hourly":null,"supplier":true}', '{"clients":[],"countries":[]}', '2026-01-01', NULL, 'active', 4, 4, '2026-01-05 10:00:00', '2026-10-05 16:45:00'),
 ('AR-0002', 'US/CA performance weighted', 'performance', 0, '[{"sup":1,"pct":0,"priority":1,"cap":null},{"sup":2,"pct":0,"priority":2,"cap":null},{"sup":3,"pct":0,"priority":3,"cap":null},{"sup":4,"pct":0,"priority":4,"cap":null},{"sup":7,"pct":0,"priority":5,"cap":null}]', '{"conv":60,"window":30,"min":200,"floor":10,"ceil":40}', '{"margin":30,"maxCpi":70,"cost":1500}', '{"mode":"even","hourly":120,"supplier":true}', '{"clients":[],"countries":["US","CA"]}', '2026-08-01', NULL, 'active', 2, 3, '2026-08-01 09:00:00', '2026-09-10 11:20:00'),
 ('AR-0003', 'B2B waterfall', 'priority', 0, '[{"sup":6,"pct":0,"priority":1,"cap":300},{"sup":2,"pct":0,"priority":2,"cap":null}]', '{"conv":60,"window":30,"min":200,"floor":10,"ceil":60}', '{"margin":35,"maxCpi":65,"cost":2500}', '{"mode":"front","hourly":null,"supplier":false}', '{"clients":[15],"countries":[]}', '2026-09-28', NULL, 'active', 1, 5, '2026-09-28 10:30:00', '2026-09-28 10:30:00'),
 ('AR-0004', 'India mobile even split', 'even', 0, '[{"sup":2,"pct":0,"priority":1,"cap":null},{"sup":8,"pct":0,"priority":2,"cap":null},{"sup":5,"pct":0,"priority":3,"cap":150}]', '{"conv":60,"window":30,"min":200,"floor":10,"ceil":60}', '{"margin":25,"maxCpi":75,"cost":null}', '{"mode":"asap","hourly":null,"supplier":true}', '{"clients":[],"countries":["IN"]}', '2026-07-01', NULL, 'inactive', 3, 8, '2026-07-01 09:00:00', '2026-10-01 09:10:00'),
 ('AR-0005', 'Holiday season pacing', 'fixed', 0, '[{"sup":1,"pct":40,"priority":1,"cap":null},{"sup":2,"pct":30,"priority":2,"cap":null},{"sup":7,"pct":30,"priority":3,"cap":null}]', '{"conv":60,"window":30,"min":200,"floor":10,"ceil":60}', '{"margin":30,"maxCpi":70,"cost":null}', '{"mode":"even","hourly":80,"supplier":true}', '{"clients":[],"countries":["US","UK","AU"]}', '2026-12-20', '2027-01-05', 'active', 1, 3, '2026-11-15 15:40:00', '2026-11-15 15:40:00'),
 ('AR-0006', 'Fintech tracker Q3 split', 'fixed', 0, '[{"sup":2,"pct":60,"priority":1,"cap":null},{"sup":8,"pct":40,"priority":2,"cap":null}]', '{"conv":60,"window":30,"min":200,"floor":10,"ceil":60}', '{"margin":30,"maxCpi":70,"cost":null}', '{"mode":"even","hourly":null,"supplier":true}', '{"clients":[11],"countries":[]}', '2026-09-01', '2026-09-30', 'active', 1, 5, '2026-08-28 12:00:00', '2026-08-28 12:00:00');
UPDATE surveys SET allocation_policy_id = (SELECT id FROM allocation_policies WHERE code = 'AR-0001') WHERE id IN (1, 10, 12, 20);
UPDATE surveys SET allocation_policy_id = (SELECT id FROM allocation_policies WHERE code = 'AR-0002') WHERE id IN (2, 14, 19);
UPDATE surveys SET allocation_policy_id = (SELECT id FROM allocation_policies WHERE code = 'AR-0003') WHERE id IN (7, 8);
UPDATE surveys SET allocation_policy_id = (SELECT id FROM allocation_policies WHERE code = 'AR-0006') WHERE id IN (16, 17);
