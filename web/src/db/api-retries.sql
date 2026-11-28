ALTER TABLE api_logs
  ADD COLUMN IF NOT EXISTS retry_outcome VARCHAR(15) NULL AFTER retry_count,
  ADD COLUMN IF NOT EXISTS replayed_at DATETIME NULL AFTER retry_outcome,
  ADD COLUMN IF NOT EXISTS replayed_by INT NULL AFTER replayed_at;
UPDATE api_logs SET retry_count = 0, retry_outcome = 'not_retried' WHERE error_type IN ('Mapping Error', 'Bad Request (400)');
UPDATE api_logs SET retry_count = 1, retry_outcome = IF(id % 4 = 0, 'recovered', 'failed') WHERE error_type = 'Unauthorized (401)';
UPDATE api_logs SET retry_count = IF(id % 7 = 0, 3, 1 + id % 2), retry_outcome = IF(id % 7 = 0, 'failed', 'recovered') WHERE error_type IN ('Timeout (504)', 'Internal Error (500)');
UPDATE api_logs SET retry_count = IF(id % 20 = 0, 5, 1 + id % 3), retry_outcome = IF(id % 20 = 0, 'failed', 'recovered') WHERE error_type = 'Rate Limited (429)';
UPDATE api_logs SET retry_count = 0, retry_outcome = NULL WHERE error_type IS NULL;
SELECT error_type, retry_outcome, COUNT(*) FROM api_logs WHERE error_type IS NOT NULL GROUP BY 1,2;
