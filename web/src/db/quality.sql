CREATE TABLE IF NOT EXISTS supplier_quality_actions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  supplier_id INT NOT NULL,
  action VARCHAR(20) NOT NULL,
  cap INT NULL,
  reason VARCHAR(500) NOT NULL,
  user_id INT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX sqa_supplier_idx (supplier_id, created_at)
);
ALTER TABLE respondent_checks
  ADD COLUMN IF NOT EXISTS review_status VARCHAR(20) NULL,
  ADD COLUMN IF NOT EXISTS reviewed_by INT NULL,
  ADD COLUMN IF NOT EXISTS reviewed_at DATETIME NULL;
DELETE FROM supplier_quality_actions;
INSERT INTO supplier_quality_actions (supplier_id, action, cap, reason, user_id, created_at) VALUES
 (3, 'Warning', NULL, 'Client rejections above 5% on two surveys; asked the supplier to tighten its attention checks.', 3, NOW() - INTERVAL 16 DAY),
 (5, 'Capped', 120, 'Mobile traffic from new sources is failing device checks; capped while the supplier reviews its sources.', 8, NOW() - INTERVAL 40 DAY),
 (6, 'Warning', NULL, 'Duplicate devices rising over the last week.', 4, NOW() - INTERVAL 30 DAY),
 (6, 'Suspended', NULL, 'Fraud flags tripled in an hour across four live surveys; review found a bot source behind one of their partners.', 4, NOW() - INTERVAL 18 DAY);
UPDATE respondent_checks SET review_status = CASE
  WHEN result = 'pass' THEN NULL
  WHEN created_at >= (SELECT m FROM (SELECT MAX(created_at) - INTERVAL 1 DAY AS m FROM respondent_checks) x) THEN 'Pending'
  WHEN MOD(id, 5) < 3 THEN 'Confirmed' ELSE 'Cleared' END,
  reviewed_by = NULL, reviewed_at = NULL;
UPDATE respondent_checks SET reviewed_by = 1 + MOD(id, 5), reviewed_at = created_at + INTERVAL (2 + MOD(id, 20)) HOUR WHERE review_status IN ('Confirmed', 'Cleared');
