CREATE TABLE IF NOT EXISTS credential_refs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  integration_id INT NOT NULL,
  label VARCHAR(120) NOT NULL,
  auth_type VARCHAR(30) NOT NULL,
  secret_ref VARCHAR(200) NOT NULL,
  environment VARCHAR(20) NOT NULL DEFAULT 'production',
  created_on DATE NOT NULL,
  expires_on DATE NULL,
  last_rotated_on DATE NULL,
  next_rotation_on DATE NULL,
  version INT NOT NULL DEFAULT 1,
  revoked TINYINT(1) NOT NULL DEFAULT 0,
  owner_id INT NULL,
  change_reason VARCHAR(300) NULL,
  rotation_requested_at DATETIME NULL,
  rotation_reason VARCHAR(300) NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY credref_ref (secret_ref)
);
ALTER TABLE ip_allowlist ADD COLUMN IF NOT EXISTS updated_at DATETIME NULL;
UPDATE ip_allowlist SET updated_at = COALESCE(approved_at, created_at) WHERE updated_at IS NULL;
DELETE FROM credential_refs;
INSERT INTO credential_refs (integration_id, label, auth_type, secret_ref, environment, created_on, expires_on, last_rotated_on, next_rotation_on, version, owner_id)
SELECT i.id,
  CONCAT(IF(i.environment = 'sandbox', 'Sandbox ', 'Production '), CASE i.auth_type WHEN 'Token' THEN 'Bearer Token' WHEN 'OAuth 2.0' THEN 'OAuth Client' ELSE i.auth_type END, ' Reference'),
  CASE i.auth_type WHEN 'Token' THEN 'Bearer Token' ELSE i.auth_type END,
  CONCAT('vault://integrations/', LOWER(i.code), '/', i.environment, '/', LOWER(REPLACE(CASE i.auth_type WHEN 'Token' THEN 'bearer-token' ELSE i.auth_type END, ' ', '-'))),
  i.environment, DATE(i.created_at),
  CASE WHEN i.id % 7 = 3 THEN DATE(NOW() - INTERVAL 8 DAY) WHEN i.id % 5 = 2 THEN DATE(NOW() + INTERVAL 12 + i.id DAY) ELSE DATE(i.created_at + INTERVAL 1 YEAR) + INTERVAL 30 DAY END,
  DATE(GREATEST(i.created_at, NOW() - INTERVAL (20 + i.id * 9) DAY)),
  DATE(GREATEST(i.created_at, NOW() - INTERVAL (20 + i.id * 9) DAY) + INTERVAL 90 DAY),
  1 + (i.id % 7), i.owner_id
FROM integrations i;
INSERT INTO credential_refs (integration_id, label, auth_type, secret_ref, environment, created_on, expires_on, last_rotated_on, next_rotation_on, version, owner_id)
SELECT c.integration_id, CONCAT(IF(c.direction = 'incoming', 'Webhook Bearer', 'Webhook HMAC'), ' Reference'), IF(c.direction = 'incoming', 'Bearer Token', 'HMAC Signature'), c.credential_ref, 'production',
  DATE(NOW() - INTERVAL 200 DAY), NULL, DATE(NOW() - INTERVAL (10 + c.id * 6) DAY), DATE(NOW() - INTERVAL (10 + c.id * 6) DAY + INTERVAL 90 DAY), 2, i.owner_id
FROM webhook_configs c JOIN integrations i ON i.id = c.integration_id WHERE c.credential_ref IS NOT NULL;
UPDATE credential_refs SET revoked = 1, change_reason = 'Partner contract ended; reference revoked in vault' WHERE id % 11 = 0;
UPDATE integrations i JOIN credential_refs r ON r.integration_id = i.id AND r.secret_ref LIKE 'vault://integrations/%' SET i.credential_ref = r.secret_ref, i.credential_env = r.environment WHERE i.credential_ref IS NULL;
SELECT COUNT(*), SUM(revoked), SUM(expires_on < CURDATE()), SUM(expires_on BETWEEN CURDATE() AND CURDATE() + INTERVAL 30 DAY) FROM credential_refs;
