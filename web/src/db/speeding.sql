CREATE TABLE IF NOT EXISTS speeding_overrides (
  survey_id INT PRIMARY KEY,
  flag_pct INT NOT NULL,
  reject_pct INT NOT NULL,
  set_by INT NULL,
  set_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS speeding_completes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  respondent_ref VARCHAR(20) NOT NULL,
  survey_id INT NOT NULL,
  supplier_id INT NOT NULL,
  day DATE NOT NULL,
  at_time VARCHAR(5) NOT NULL,
  loi_min DECIMAL(5,1) NOT NULL,
  median_loi DECIMAL(5,1) NOT NULL,
  ratio DECIMAL(5,3) NOT NULL,
  straightlined TINYINT NOT NULL DEFAULT 0,
  action VARCHAR(20) NOT NULL,
  review VARCHAR(20) NOT NULL,
  review_by INT NULL,
  review_at DATETIME NULL,
  review_reason VARCHAR(300) NULL,
  INDEX sc_day_idx (day), INDEX sc_survey_idx (survey_id)
);
INSERT INTO settings (`key`, value, `group`, label) VALUES
 ('speed_flag_pct', '40', 'quality', 'Speeding: flag below % of median LOI'),
 ('speed_reject_pct', '25', 'quality', 'Speeding: reject below % of median LOI'),
 ('speed_min_completes', '30', 'quality', 'Speeding: completes before the median is trusted')
 ON DUPLICATE KEY UPDATE value = VALUES(value);
DELETE FROM speeding_overrides;
DELETE FROM speeding_completes;
INSERT INTO speeding_overrides (survey_id, flag_pct, reject_pct, set_by, set_at) VALUES
 (11, 35, 20, 3, '2026-10-02 10:00:00'),
 (16, 45, 25, 8, '2026-10-12 15:30:00');
INSERT INTO speeding_completes (respondent_ref, survey_id, supplier_id, day, at_time, loi_min, median_loi, ratio, straightlined, action, review, review_by, review_at, review_reason)
SELECT CONCAT('RSP-0', 204118 + MOD(seq * 37 + survey_id * 101 + supplier_id * 13, 12000)), survey_id, supplier_id, day,
  CONCAT(LPAD(MOD(seq * 7 + survey_id, 24), 2, '0'), ':', LPAD(MOD(seq * 13 + supplier_id * 7, 60), 2, '0')),
  ROUND(med * ratio, 1), med, ratio, IF(RAND(seq * 3 + 11) < 0.35, 1, 0),
  IF(ratio * 100 < rej, 'Rejected', 'Flagged'),
  CASE WHEN ratio * 100 < rej THEN 'Upheld' WHEN day > anchor - INTERVAL 6 DAY THEN 'Pending' WHEN RAND(seq * 5 + 7) < 0.72 THEN 'Upheld' ELSE 'Overturned' END,
  CASE WHEN ratio * 100 < rej OR day > anchor - INTERVAL 6 DAY THEN NULL WHEN MOD(seq, 2) = 0 THEN 3 ELSE 8 END,
  CASE WHEN ratio * 100 < rej OR day > anchor - INTERVAL 6 DAY THEN NULL ELSE day + INTERVAL 2 DAY + INTERVAL MOD(seq, 9) HOUR END,
  CASE WHEN ratio * 100 < rej THEN 'Auto-rejected below the reject limit' WHEN day > anchor - INTERVAL 6 DAY THEN NULL WHEN RAND(seq * 5 + 7) < 0.72 THEN 'Open-ends were one word; upheld' ELSE 'Answers consistent; fast reader' END
FROM (
  SELECT p.*, ROW_NUMBER() OVER (ORDER BY p.day, p.survey_id, p.supplier_id, n.k) AS seq,
    ROUND(0.12 + RAND(TO_DAYS(p.day) * 31 + p.survey_id * 7 + p.supplier_id * 3 + n.k) * (p.flg / 100 - 0.12), 3) AS ratio
  FROM (
    SELECT d.day, d.survey_id, d.supplier_id, d.completes, (SELECT MAX(day) FROM supplier_performance_daily) AS anchor,
      m.med, COALESCE(o.flag_pct, 40) AS flg, COALESCE(o.reject_pct, 25) AS rej, s.quality_score AS q
    FROM supplier_performance_daily d
    JOIN (SELECT survey_id, ROUND(SUM(loi_minutes) / NULLIF(SUM(completes), 0), 1) AS med FROM supplier_performance_daily GROUP BY survey_id) m ON m.survey_id = d.survey_id
    JOIN suppliers s ON s.id = d.supplier_id
    LEFT JOIN speeding_overrides o ON o.survey_id = d.survey_id
    WHERE d.day > (SELECT MAX(day) FROM supplier_performance_daily) - INTERVAL 90 DAY AND d.completes > 0 AND m.med > 0
  ) p
  JOIN (SELECT 0 AS k UNION ALL SELECT 1 UNION ALL SELECT 2) n
    ON n.k < FLOOR(p.completes * (0.002 + (100 - p.q) * 0.0004) + RAND(TO_DAYS(p.day) * 17 + p.survey_id * 5 + p.supplier_id))
) x;
