CREATE TABLE IF NOT EXISTS allocation_exceptions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(20) NOT NULL UNIQUE,
  category VARCHAR(40) NOT NULL,
  severity VARCHAR(10) NOT NULL,
  survey_id INT NULL,
  supplier_id INT NULL,
  title VARCHAR(200) NOT NULL,
  message VARCHAR(600) NOT NULL,
  session_ref VARCHAR(30) NULL,
  txn_ref VARCHAR(30) NULL,
  respondent_ref VARCHAR(40) NULL,
  device VARCHAR(20) NULL,
  country VARCHAR(8) NULL,
  attempt TINYINT NOT NULL DEFAULT 1,
  entered_at DATETIME NULL,
  trace TEXT NULL,
  owner_id INT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Open',
  final_status VARCHAR(30) NULL,
  decision VARCHAR(60) NULL,
  resolved_by INT NULL,
  resolved_at DATETIME NULL,
  raised_at DATETIME NOT NULL,
  INDEX aex_raised_idx (raised_at)
);
CREATE TABLE IF NOT EXISTS allocation_exception_events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  exception_id INT NOT NULL,
  user_id INT NULL,
  note VARCHAR(600) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX aex_event_idx (exception_id)
);
DELETE FROM allocation_exception_events;
DELETE FROM allocation_exceptions;
INSERT INTO allocation_exceptions (code, category, severity, survey_id, supplier_id, title, message, session_ref, txn_ref, respondent_ref, device, country, attempt, entered_at, trace, owner_id, status, raised_at) VALUES
 ('AEX-004101', 'Stuck session', 'High', 1, 5, 'In the client survey for 3.5 h', 'The respondent was sent to Insight Research Group 3.5 h ago and no status has come back. The survey''s LOI is 24 min, so the session is flagged after 72 min.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 213 MINUTE, '%y%m%d'), '-3113'), 'TXN-679461479', 'pid_ac51cf', 'Tablet', 'FR', 1, NOW() - INTERVAL 213 MINUTE, '[[72,"No status after 72 min (3 × LOI). Flagged as stuck."]]', 3, 'Open', NOW() - INTERVAL 141 MINUTE),
 ('AEX-004102', 'Stuck session', 'High', 1, 5, 'In the client survey for 4.3 h', 'The respondent was sent to Insight Research Group 4.3 h ago and no status has come back. The survey''s LOI is 24 min, so the session is flagged after 72 min.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 258 MINUTE, '%y%m%d'), '-3142'), 'TXN-337741732', 'pid_cb3cc5', 'Mobile', 'FR', 1, NOW() - INTERVAL 258 MINUTE, '[[72,"No status after 72 min (3 × LOI). Flagged as stuck."]]', 3, 'Open', NOW() - INTERVAL 186 MINUTE),
 ('AEX-004103', 'Stuck session', 'High', 4, 2, 'In the client survey for 3.2 h', 'The respondent was sent to Acme Corporation 3.2 h ago and no status has come back. The survey''s LOI is 22 min, so the session is flagged after 66 min.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 191 MINUTE, '%y%m%d'), '-3152'), 'TXN-871306419', 'pid_d80f8f', 'Tablet', 'JP', 1, NOW() - INTERVAL 191 MINUTE, '[[66,"No status after 66 min (3 × LOI). Flagged as stuck."]]', 5, 'Open', NOW() - INTERVAL 125 MINUTE),
 ('AEX-004104', 'Stuck session', 'Medium', 6, 4, 'In the client survey for 2.5 h', 'The respondent was sent to NorthStar Research 2.5 h ago and no status has come back. The survey''s LOI is 15 min, so the session is flagged after 45 min.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 149 MINUTE, '%y%m%d'), '-3182'), 'TXN-368255496', 'pid_eb3185', 'Mobile', 'AU', 2, NOW() - INTERVAL 149 MINUTE, '[[45,"No status after 45 min (3 × LOI). Flagged as stuck."]]', 5, 'Open', NOW() - INTERVAL 104 MINUTE),
 ('AEX-004105', 'Stuck session', 'Medium', 10, 9, 'In the client survey for 2.3 h', 'The respondent was sent to NorthStar Research 2.3 h ago and no status has come back. The survey''s LOI is 15 min, so the session is flagged after 45 min.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 138 MINUTE, '%y%m%d'), '-3200'), 'TXN-158311277', 'pid_515ff4', 'Desktop', 'UK', 1, NOW() - INTERVAL 138 MINUTE, '[[45,"No status after 45 min (3 × LOI). Flagged as stuck."]]', 5, 'Open', NOW() - INTERVAL 93 MINUTE),
 ('AEX-004106', 'Stuck session', 'Medium', 12, 3, 'In the client survey for 2.9 h', 'The respondent was sent to Global Consumer Insights 2.9 h ago and no status has come back. The survey''s LOI is 21 min, so the session is flagged after 63 min.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 173 MINUTE, '%y%m%d'), '-3239'), 'TXN-225301265', 'pid_6f9ed8', 'Tablet', 'IN', 2, NOW() - INTERVAL 173 MINUTE, '[[63,"No status after 63 min (3 × LOI). Flagged as stuck."]]', 3, 'Open', NOW() - INTERVAL 110 MINUTE),
 ('AEX-004107', 'Stuck session', 'High', 6, 4, 'In the client survey for 3.6 h', 'The respondent was sent to NorthStar Research 3.6 h ago and no status has come back. The survey''s LOI is 15 min, so the session is flagged after 45 min.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 218 MINUTE, '%y%m%d'), '-3252'), 'TXN-700221419', 'pid_1c6edd', 'Tablet', 'AU', 1, NOW() - INTERVAL 218 MINUTE, '[[45,"No status after 45 min (3 × LOI). Flagged as stuck."]]', 5, 'Open', NOW() - INTERVAL 173 MINUTE),
 ('AEX-004108', 'Stuck session', 'Medium', 4, 2, 'In the client survey for 1.6 h', 'The respondent was sent to Acme Corporation 1.6 h ago and no status has come back. The survey''s LOI is 22 min, so the session is flagged after 66 min.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 94 MINUTE, '%y%m%d'), '-3280'), 'TXN-254141449', 'pid_61dc81', 'Mobile', 'JP', 1, NOW() - INTERVAL 94 MINUTE, '[[66,"No status after 66 min (3 × LOI). Flagged as stuck."]]', 5, 'Open', NOW() - INTERVAL 28 MINUTE),
 ('AEX-004109', 'Missing status', 'High', 1, 3, 'No status from Insight Research Group after 24 h', 'No return redirect and no server-to-server callback came back within 24 hours. The session was closed as Pending and the supplier has not had a status.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 3070 MINUTE, '%y%m%d'), '-3318'), 'TXN-251864578', 'pid_2205f9', 'Desktop', 'FR', 1, NOW() - INTERVAL 3070 MINUTE, '[[1440,"No return redirect or callback in 24 h. Session closed as Pending."]]', 3, 'Open', NOW() - INTERVAL 1630 MINUTE),
 ('AEX-004110', 'Missing status', 'High', 6, 3, 'No status from NorthStar Research after 24 h', 'No return redirect and no server-to-server callback came back within 24 hours. The session was closed as Pending and the supplier has not had a status.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 2860 MINUTE, '%y%m%d'), '-3330'), 'TXN-218007087', 'pid_cda56f', 'Mobile', 'AU', 1, NOW() - INTERVAL 2860 MINUTE, '[[1440,"No return redirect or callback in 24 h. Session closed as Pending."]]', 5, 'Open', NOW() - INTERVAL 1420 MINUTE),
 ('AEX-004111', 'Missing status', 'High', 4, 3, 'No status from Acme Corporation after 24 h', 'No return redirect and no server-to-server callback came back within 24 hours. The session was closed as Pending and the supplier has not had a status.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 2536 MINUTE, '%y%m%d'), '-3364'), 'TXN-020806193', 'pid_8dd7d5', 'Mobile', 'JP', 1, NOW() - INTERVAL 2536 MINUTE, '[[1440,"No return redirect or callback in 24 h. Session closed as Pending."]]', 5, 'Open', NOW() - INTERVAL 1096 MINUTE),
 ('AEX-004112', 'Missing status', 'High', 12, 3, 'No status from Global Consumer Insights after 24 h', 'No return redirect and no server-to-server callback came back within 24 hours. The session was closed as Pending and the supplier has not had a status.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 2279 MINUTE, '%y%m%d'), '-3391'), 'TXN-954223036', 'pid_33981d', 'Mobile', 'IN', 1, NOW() - INTERVAL 2279 MINUTE, '[[1440,"No return redirect or callback in 24 h. Session closed as Pending."]]', 3, 'Open', NOW() - INTERVAL 839 MINUTE),
 ('AEX-004113', 'Missing status', 'High', 1, 3, 'No status from Insight Research Group after 24 h', 'No return redirect and no server-to-server callback came back within 24 hours. The session was closed as Pending and the supplier has not had a status.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 1972 MINUTE, '%y%m%d'), '-3416'), 'TXN-648923158', 'pid_6625a3', 'Mobile', 'FR', 2, NOW() - INTERVAL 1972 MINUTE, '[[1440,"No return redirect or callback in 24 h. Session closed as Pending."]]', 3, 'Waiting on Client', NOW() - INTERVAL 532 MINUTE),
 ('AEX-004114', 'Missing status', 'High', 10, 9, 'No status from NorthStar Research after 24 h', 'No return redirect and no server-to-server callback came back within 24 hours. The session was closed as Pending and the supplier has not had a status.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 1738 MINUTE, '%y%m%d'), '-3428'), 'TXN-492832422', 'pid_30b753', 'Tablet', 'UK', 1, NOW() - INTERVAL 1738 MINUTE, '[[1440,"No return redirect or callback in 24 h. Session closed as Pending."]]', 5, 'Open', NOW() - INTERVAL 298 MINUTE),
 ('AEX-004115', 'Invalid redirect', 'High', 6, 7, 'Return URL signature does not match', 'The return redirect said Complete, but its hash does not match the one HBG signs with. NorthStar Research changed their redirect signing yesterday, so this may be a key mismatch rather than tampering.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 1260 MINUTE, '%y%m%d'), '-3451'), 'TXN-934198528', 'pid_16638f', 'Desktop', 'AU', 1, NOW() - INTERVAL 1260 MINUTE, '[[20,"Return redirect received: st=1&hash=9f2c…e41a (expected 51b0…77c3). Check failed."]]', 5, 'Open', NOW() - INTERVAL 1240 MINUTE),
 ('AEX-004116', 'Invalid redirect', 'High', 6, 7, 'Return URL signature does not match', 'The return redirect said Complete, but its hash does not match the one HBG signs with. NorthStar Research changed their redirect signing yesterday.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 893 MINUTE, '%y%m%d'), '-3464'), 'TXN-804653197', 'pid_68b255', 'Desktop', 'AU', 1, NOW() - INTERVAL 893 MINUTE, '[[19,"Return redirect received: st=1&hash=0d7a…a913 (expected c2e8…1f05). Check failed."]]', 5, 'Open', NOW() - INTERVAL 874 MINUTE),
 ('AEX-004117', 'Invalid redirect', 'High', 10, 9, 'Return URL signature does not match', 'The return redirect said Terminate, but its hash does not match the one HBG signs with. NorthStar Research changed their redirect signing yesterday.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 540 MINUTE, '%y%m%d'), '-3493'), 'TXN-997304797', 'pid_976f67', 'Tablet', 'UK', 2, NOW() - INTERVAL 540 MINUTE, '[[16,"Return redirect received: st=2&hash=77b1…09cd (expected 8e44…b2a0). Check failed."]]', 5, 'Open', NOW() - INTERVAL 524 MINUTE),
 ('AEX-004118', 'Invalid redirect', 'High', 4, 3, 'Unknown status code in return URL', 'Acme Corporation returned the respondent with status code 7, which is not in the redirect mapping for this survey (1 Complete, 2 Terminate, 3 Quota Full, 4 Security).', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 272 MINUTE, '%y%m%d'), '-3504'), 'TXN-685653209', 'pid_ac07f7', 'Mobile', 'JP', 1, NOW() - INTERVAL 272 MINUTE, '[[22,"Return redirect received: st=7&psid=EXT-2127-16. Check failed."]]', 5, 'Open', NOW() - INTERVAL 250 MINUTE),
 ('AEX-004119', 'Unresolved transaction', 'High', 1, 3, 'Complete without client confirmation', 'The return redirect says Complete, but Insight Research Group''s server-to-server confirmation has not arrived within 2 hours. Revenue is not booked and the supplier postback is held.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 319 MINUTE, '%y%m%d'), '-3532'), 'TXN-212984919', 'pid_ad25f5', 'Mobile', 'FR', 1, NOW() - INTERVAL 319 MINUTE, '[[28,"Return redirect: Complete after 28 min. Waiting for Insight Research Group confirmation."],[148,"No confirmation in 2 h. Supplier postback held."]]', 3, 'Open', NOW() - INTERVAL 171 MINUTE),
 ('AEX-004120', 'Unresolved transaction', 'High', 1, 3, 'Complete without client confirmation', 'The return redirect says Complete, but Insight Research Group''s server-to-server confirmation has not arrived within 2 hours. Revenue is not booked and the supplier postback is held.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 404 MINUTE, '%y%m%d'), '-3547'), 'TXN-331244707', 'pid_1e65c3', 'Desktop', 'FR', 1, NOW() - INTERVAL 404 MINUTE, '[[27,"Return redirect: Complete after 27 min. Waiting for Insight Research Group confirmation."],[147,"No confirmation in 2 h. Supplier postback held."]]', 3, 'Open', NOW() - INTERVAL 257 MINUTE),
 ('AEX-004121', 'Unresolved transaction', 'High', 1, 5, 'Complete without client confirmation', 'The return redirect says Complete, but Insight Research Group''s server-to-server confirmation has not arrived within 2 hours. Revenue is not booked and the supplier postback is held.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 519 MINUTE, '%y%m%d'), '-3568'), 'TXN-319821476', 'pid_7a48c9', 'Tablet', 'FR', 1, NOW() - INTERVAL 519 MINUTE, '[[27,"Return redirect: Complete after 27 min. Waiting for Insight Research Group confirmation."],[147,"No confirmation in 2 h. Supplier postback held."]]', 3, 'Open', NOW() - INTERVAL 372 MINUTE),
 ('AEX-004122', 'Unresolved transaction', 'High', 1, 3, 'Complete without client confirmation', 'The return redirect says Complete, but Insight Research Group''s server-to-server confirmation has not arrived within 2 hours. Revenue is not booked and the supplier postback is held.', CONCAT('RS-', DATE_FORMAT(NOW() - INTERVAL 589 MINUTE, '%y%m%d'), '-3582'), 'TXN-390084266', 'pid_18c9af', 'Mobile', 'FR', 1, NOW() - INTERVAL 589 MINUTE, '[[28,"Return redirect: Complete after 28 min. Waiting for Insight Research Group confirmation."],[148,"No confirmation in 2 h. Supplier postback held."]]', 3, 'Open', NOW() - INTERVAL 441 MINUTE),
 ('AEX-004123', 'Fallback overuse', 'Medium', 1, NULL, '31% of routed respondents needed a fallback', 'The 35–44 quota is at 160 of 170, so many first attempts end quota full and the respondent is routed to a second survey. Normal is about 15%.', NULL, NULL, NULL, NULL, NULL, 1, NULL, NULL, 3, 'Open', NOW() - INTERVAL 285 MINUTE),
 ('AEX-004124', 'No-match spike', 'Medium', NULL, 2, 'Insight Supply sending India traffic with no live India survey', '62% of Insight Supply Ltd. entries today come from India and end as no-match: the India surveys it was allocated to have closed. Each no-match is a respondent returned unused.', NULL, NULL, NULL, NULL, NULL, 1, NULL, NULL, 2, 'Open', NOW() - INTERVAL 360 MINUTE),
 ('AEX-004125', 'Split drift', 'Medium', 6, 4, 'Research Panel Co. delivering 12% against a 30% split', 'On Healthcare Professionals Pulse the split gives Research Panel Co. 30% of traffic, but it has delivered 12% of starts this week, so the survey is behind its pace.', NULL, NULL, NULL, NULL, NULL, 1, NULL, NULL, 4, 'Open', NOW() - INTERVAL 420 MINUTE),
 ('AEX-004126', 'Allocation cap reached', 'Low', 10, 9, 'Opinion Outpost Partners at its daily cap on Retail Media Study', 'Opinion Outpost Partners reached its daily cap of 100 starts at 11:20. Research Panel Co. is taking all traffic until midnight.', NULL, NULL, NULL, NULL, NULL, 1, NULL, NULL, 5, 'Open', NOW() - INTERVAL 220 MINUTE),
 ('AEX-004127', 'Blocked traffic', 'Low', NULL, 6, 'Digital Sample Network still sending respondents', 'Digital Sample Network is paused, but 14 respondents arrived from it today. Each one ended as a security term at entry.', NULL, NULL, NULL, NULL, NULL, 1, NULL, NULL, 2, 'Waiting on Client', NOW() - INTERVAL 385 MINUTE),
 ('AEX-004128', 'No-match spike', 'High', 1, NULL, 'All SUR-000001 traffic ending as no-match', 'The Female quota filled and the survey paused itself, so every respondent routed to it was returned.', NULL, NULL, NULL, NULL, NULL, 1, NULL, NULL, 3, 'Resolved', NOW() - INTERVAL 3175 MINUTE),
 ('AEX-004129', 'Split drift', 'Low', 6, 3, 'Audience Hub over its 40% split', 'Audience Hub took 55% of starts on Healthcare Professionals Pulse while SampleConnect had a sync delay.', NULL, NULL, NULL, NULL, NULL, 1, NULL, NULL, 4, 'Resolved', NOW() - INTERVAL 4560 MINUTE);
INSERT INTO allocation_exception_events (exception_id, user_id, note, created_at)
 SELECT x.id, v.u, v.n, v.t FROM allocation_exceptions x JOIN (
 SELECT 'AEX-004101' AS c, NULL AS u, 'Raised: stuck session.' AS n, NOW() - INTERVAL 141 MINUTE AS t
 UNION ALL SELECT 'AEX-004102' AS c, NULL AS u, 'Raised: stuck session.', NOW() - INTERVAL 186 MINUTE
 UNION ALL SELECT 'AEX-004103' AS c, NULL AS u, 'Raised: stuck session.', NOW() - INTERVAL 125 MINUTE
 UNION ALL SELECT 'AEX-004104' AS c, NULL AS u, 'Raised: stuck session.', NOW() - INTERVAL 104 MINUTE
 UNION ALL SELECT 'AEX-004105' AS c, NULL AS u, 'Raised: stuck session.', NOW() - INTERVAL 93 MINUTE
 UNION ALL SELECT 'AEX-004106' AS c, NULL AS u, 'Raised: stuck session.', NOW() - INTERVAL 110 MINUTE
 UNION ALL SELECT 'AEX-004107' AS c, NULL AS u, 'Raised: stuck session.', NOW() - INTERVAL 173 MINUTE
 UNION ALL SELECT 'AEX-004108' AS c, NULL AS u, 'Raised: stuck session.', NOW() - INTERVAL 28 MINUTE
 UNION ALL SELECT 'AEX-004109' AS c, NULL AS u, 'Raised: missing status.', NOW() - INTERVAL 1630 MINUTE
 UNION ALL SELECT 'AEX-004110' AS c, NULL AS u, 'Raised: missing status.', NOW() - INTERVAL 1420 MINUTE
 UNION ALL SELECT 'AEX-004111' AS c, NULL AS u, 'Raised: missing status.', NOW() - INTERVAL 1096 MINUTE
 UNION ALL SELECT 'AEX-004112' AS c, NULL AS u, 'Raised: missing status.', NOW() - INTERVAL 839 MINUTE
 UNION ALL SELECT 'AEX-004113' AS c, NULL AS u, 'Raised: missing status.', NOW() - INTERVAL 532 MINUTE
 UNION ALL SELECT 'AEX-004113' AS c, 3 AS u, 'Asked Insight Research Group for the status of this respondent.', NOW() - INTERVAL 472 MINUTE
 UNION ALL SELECT 'AEX-004114' AS c, NULL AS u, 'Raised: missing status.', NOW() - INTERVAL 298 MINUTE
 UNION ALL SELECT 'AEX-004115' AS c, NULL AS u, 'Raised: invalid redirect.', NOW() - INTERVAL 1240 MINUTE
 UNION ALL SELECT 'AEX-004116' AS c, NULL AS u, 'Raised: invalid redirect.', NOW() - INTERVAL 874 MINUTE
 UNION ALL SELECT 'AEX-004117' AS c, NULL AS u, 'Raised: invalid redirect.', NOW() - INTERVAL 524 MINUTE
 UNION ALL SELECT 'AEX-004118' AS c, NULL AS u, 'Raised: invalid redirect.', NOW() - INTERVAL 250 MINUTE
 UNION ALL SELECT 'AEX-004119' AS c, NULL AS u, 'Raised: unresolved transaction.', NOW() - INTERVAL 171 MINUTE
 UNION ALL SELECT 'AEX-004120' AS c, NULL AS u, 'Raised: unresolved transaction.', NOW() - INTERVAL 257 MINUTE
 UNION ALL SELECT 'AEX-004121' AS c, NULL AS u, 'Raised: unresolved transaction.', NOW() - INTERVAL 372 MINUTE
 UNION ALL SELECT 'AEX-004122' AS c, NULL AS u, 'Raised: unresolved transaction.', NOW() - INTERVAL 441 MINUTE
 UNION ALL SELECT 'AEX-004123' AS c, NULL AS u, 'Raised: fallback overuse.', NOW() - INTERVAL 285 MINUTE
 UNION ALL SELECT 'AEX-004123' AS c, 3 AS u, 'Asked Insight Research Group whether the 35–44 quota can go up.', NOW() - INTERVAL 260 MINUTE
 UNION ALL SELECT 'AEX-004124' AS c, NULL AS u, 'Raised: no-match spike.', NOW() - INTERVAL 360 MINUTE
 UNION ALL SELECT 'AEX-004125' AS c, NULL AS u, 'Raised: split drift.', NOW() - INTERVAL 420 MINUTE
 UNION ALL SELECT 'AEX-004126' AS c, NULL AS u, 'Raised: allocation cap reached.', NOW() - INTERVAL 220 MINUTE
 UNION ALL SELECT 'AEX-004127' AS c, NULL AS u, 'Raised: blocked traffic.', NOW() - INTERVAL 385 MINUTE
 UNION ALL SELECT 'AEX-004127' AS c, 2 AS u, 'Asked Digital Sample Network to take HBG out of their router.', NOW() - INTERVAL 340 MINUTE
 UNION ALL SELECT 'AEX-004128' AS c, NULL AS u, 'Raised: no-match spike.', NOW() - INTERVAL 3175 MINUTE
 UNION ALL SELECT 'AEX-004128' AS c, 3 AS u, 'Resolved: Client approved 20 extra female completes; target raised and the survey resumed.', NOW() - INTERVAL 2848 MINUTE
 UNION ALL SELECT 'AEX-004129' AS c, NULL AS u, 'Raised: split drift.', NOW() - INTERVAL 4560 MINUTE
 UNION ALL SELECT 'AEX-004129' AS c, 4 AS u, 'Resolved: SampleConnect sync caught up; split back to plan.', NOW() - INTERVAL 4260 MINUTE
 ) v ON v.c = x.code;
UPDATE allocation_exceptions SET resolved_by = 3, resolved_at = NOW() - INTERVAL 2848 MINUTE, decision = 'resolved' WHERE code = 'AEX-004128';
UPDATE allocation_exceptions SET resolved_by = 4, resolved_at = NOW() - INTERVAL 4260 MINUTE, decision = 'resolved' WHERE code = 'AEX-004129';
