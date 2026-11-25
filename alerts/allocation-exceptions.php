<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list allocation-exceptions">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-random"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Allocation Exceptions</h6>
                            <div class="client-meta" id="dataStamp"></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <button id="exportCsv" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-file-csv"></i> CSV
                        </button>
                        <a class="btn btn-primary border-radius btn-sm" href="../routing/routing-history.php"><i class="fas fa-route"></i> Routing History</a>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Open Exceptions </div>
                            <div class="summary-value" id="sumOpen"> 0 </div>
                            <div class="summary-change" id="sumOpenSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-random"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Stuck Sessions </div>
                            <div class="summary-value" id="sumStuck"> 0 </div>
                            <div class="summary-change" id="sumStuckSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-hourglass-half"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Missing or Invalid Status </div>
                            <div class="summary-value" id="sumStatus"> 0 </div>
                            <div class="summary-change" id="sumStatusSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-question-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Unresolved Transactions </div>
                            <div class="summary-value" id="sumTxn"> 0 </div>
                            <div class="summary-change" id="sumTxnSub"></div>
                            <div class="summary-icon green"><i class="fas fa-receipt"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- EXCEPTIONS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon danger"> <i class="fas fa-random"></i> </div>
                        <div>
                            <h3 class="card-title">Routing and Allocation Exceptions</h3>
                            <div class="section-subtitle">Respondent sessions that need a decision, and allocations that are not behaving as set up</div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="excSearch" class="form-control" placeholder="Session, transaction, survey, supplier...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="catFilter" class="custom-select"><option value=""> All Categories </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="surveyFilter" class="custom-select"><option value=""> All Surveys </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="supFilter" class="custom-select"><option value=""> All Suppliers </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="stateFilter" class="custom-select">
                                <option value="active">Open and Waiting</option>
                                <option value="Open">Open</option>
                                <option value="Waiting on Client">Waiting on Client</option>
                                <option value="Resolved">Resolved</option>
                                <option value="">All</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-6">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="excTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th>Severity</th>
                                <th>Exception</th>
                                <th>Survey and Supplier</th>
                                <th>Session or Scope</th>
                                <th>Raised</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        EXCEPTION MODAL
    ========================================================= -->
    <div class="modal fade" id="excModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-xl">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title mb-2" id="xTitle">Exception</h5>
                        <small class="text-muted" id="xSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <p class="small mb-3" id="xMessage"></p>
                    <div class="detail-grid mb-3" id="xGrid"></div>
                    <div class="row">
                        <div class="col-lg-6">
                            <div class="section-subtitle font-weight-bold mb-2" id="xTraceTitle">Session Trace</div>
                            <ul class="fin-history mb-3" id="xTrace"></ul>
                        </div>
                        <div class="col-lg-6">
                            <div id="xForm">
                                <div class="form-group">
                                    <label for="xAction">Decision</label>
                                    <select id="xAction" class="custom-select"></select>
                                    <small class="form-text text-muted" id="xActionHelp"></small>
                                </div>
                                <div class="form-group">
                                    <label for="xNote">Note</label>
                                    <textarea id="xNote" class="form-control" rows="2" placeholder="Why, or what the client or supplier said"></textarea>
                                    <div class="invalid-feedback">A note is needed for this decision.</div>
                                </div>
                            </div>
                            <div class="section-subtitle font-weight-bold mb-2">Activity</div>
                            <ul class="fin-history" id="xHistory"></ul>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <a class="btn btn-light-custom btn-sm mr-auto" id="xLink" href="#"><i class="fas fa-external-link-alt"></i> Open</a>
                    <button type="button" class="btn btn-sm btn-light-custom" data-dismiss="modal"> Close </button>
                    <button type="button" class="btn btn-sm btn-primary border-radius" id="xApply"><i class="fas fa-check"></i> Apply Decision</button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — the PRD's operational exceptions on respondent sessions (stuck sessions, missing status,
            invalid redirect, unresolved transaction) and allocation exceptions on live surveys. Surveys, suppliers and
            allocations are the ones on Supplier Allocation and Routing History.
            In production: GET /api/routing/exceptions · POST /api/routing/exceptions/{id}/decision · GET /api/routing/sessions/{id}
            ===================================================== */
            var TODAY = '2026-10-19', NOW = '14:00', USER = 'You';
            var SUPPLIERS = {
                'SUP-000001': 'Panel Network Global', 'SUP-000002': 'Insight Supply Ltd.', 'SUP-000003': 'Audience Hub', 'SUP-000004': 'Research Panel Co.',
                'SUP-000005': 'Mobile Pulse', 'SUP-000006': 'B2B Voices', 'SUP-000007': 'HBG Owned Panel', 'SUP-000008': 'Rewards Republic'
            };
            /* Live surveys: [name, client, external ID, country, LOI, client CPI, allocated suppliers] */
            var SURVEYS = {
                'SUR-000001': ['New Car Purchase Intent 2026', 'Cint', 'CNT-88412031', 'US', 12, 3.25, ['SUP-000001', 'SUP-000002', 'SUP-000007']],
                'SUR-000002': ['New Car Purchase Intent 2026 (CA)', 'Cint', 'CNT-88412044', 'CA', 12, 3.60, ['SUP-000001', 'SUP-000002']],
                'SUR-000003': ['Cloud Security Buyers (B2B)', 'Dynata', 'DYN-5530192', 'UK', 20, 14.50, ['SUP-000007', 'SUP-000001']],
                'SUR-000008': ['Video Streaming Subscriptions', 'PureSpectrum', 'PS-0049321', 'AU', 10, 2.40, ['SUP-000007', 'SUP-000001']],
                'SUR-000013': ['Smart Speaker Ownership', 'Dynata', 'DYN-5541870', 'US', 11, 2.75, ['SUP-000007', 'SUP-000001']],
                'SUR-000014': ['Smart Speaker Ownership (MX)', 'Dynata', 'DYN-5541871', 'MX', 11, 1.85, ['SUP-000001', 'SUP-000004']],
                'SUR-000016': ['Type 2 Diabetes Patient Journey', 'Ipsos', 'IPS-PJ-1022', 'DE', 22, 22.00, ['SUP-000001', 'SUP-000006']]
            };
            var SEV_CLASS = { 'Critical': 'survey-closed', 'High': 'survey-paused', 'Medium': 'survey-testing', 'Low': 'survey-archived' };
            var STATE_CLASS = { 'Open': 'survey-ready', 'Waiting on Client': 'survey-draft', 'Resolved': 'survey-live' };
            /* Decisions for each category: [key, label, what happens, note needed, new status] */
            var ALLOC_ACTIONS = [['note', 'Add a note only', 'Keeps the exception open.', true, null], ['resolve', 'Resolve', 'Closes the exception. Say what was changed.', true, 'Resolved']];
            var CATS = {
                'Stuck session': ['Session', [['dropout', 'Close as Dropout', 'The supplier gets a dropout status. No revenue or supplier cost.', false, 'Resolved'], ['ask', 'Ask the client for a status', 'Sent to the account owner to chase; stays as Waiting on Client.', false, 'Waiting on Client']]],
                'Missing status': ['Session', [['complete', 'Set as Complete', 'Counts a complete for the client and the supplier. Needs the client\'s confirmation in the note.', true, 'Resolved'], ['terminate', 'Set as Terminate', 'The supplier gets a terminate status.', false, 'Resolved'], ['quota', 'Set as Quota Full', 'The supplier gets a quota full status.', false, 'Resolved'], ['dropout', 'Set as Dropout', 'The supplier gets a dropout status.', false, 'Resolved'], ['ask', 'Ask the client for a status', 'Sent to the account owner to chase; stays as Waiting on Client.', false, 'Waiting on Client']]],
                'Invalid redirect': ['Session', [['accept', 'Accept as Complete', 'Counts the complete although the signature failed. Needs a reason.', true, 'Resolved'], ['terminate', 'Accept as Terminate', 'The supplier gets a terminate status.', false, 'Resolved'], ['reject', 'Reject as Security Term', 'Treated as a tampered redirect. The supplier gets a security term.', false, 'Resolved']]],
                'Unresolved transaction': ['Session', [['resend', 'Ask the client to confirm again', 'Requests the server-to-server confirmation again; stays as Waiting on Client.', false, 'Waiting on Client'], ['confirm', 'Mark as Complete', 'The client confirmed another way. Sends the supplier postback. Needs a note.', true, 'Resolved'], ['reverse', 'Reverse the Complete', 'Not a complete after all. The supplier gets a terminate status. Needs a note.', true, 'Resolved']]],
                'Fallback overuse': ['Allocation', ALLOC_ACTIONS], 'No-match spike': ['Allocation', ALLOC_ACTIONS], 'Allocation cap reached': ['Allocation', ALLOC_ACTIONS],
                'Split drift': ['Allocation', ALLOC_ACTIONS], 'Blocked traffic': ['Allocation', ALLOC_ACTIONS]
            };
            var OUTCOME = { dropout: 'Dropout', complete: 'Complete', terminate: 'Terminate', quota: 'Quota Full', accept: 'Complete', reject: 'Security term', confirm: 'Complete', reverse: 'Terminate' };

            function seeded(str) {
                var h = 1779033703 ^ str.length;
                for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
                return function() { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
            }
            function ymd(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
            function addDays(s, n) { var d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(Math.round(v || 0)).toLocaleString(); }
            function money(v) { return '$' + Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function noYear(s) { return fmtDay(s).replace(/, \d{4}$/, ''); }
            function pad(n, w) { return ('000000000' + n).slice(-(w || 2)); }
            /* Minutes are counted from midnight today; negative is an earlier day */
            function tsOf(m) { var d = Math.floor(m / 1440), r = m - d * 1440; return addDays(TODAY, d) + ' ' + pad(Math.floor(r / 60)) + ':' + pad(r % 60); }
            var NOW_MIN = 14 * 60;
            function minsOf(ts) { return Math.round((new Date(ts.replace(' ', 'T') + ':00') - new Date(TODAY + 'T00:00:00')) / 60000); }
            function stamp(ts) { var d = ts.slice(0, 10); return (d === TODAY ? 'Today' : noYear(d)) + ', ' + ts.slice(11, 16); }
            function span(m) { return m < 60 ? m + ' min' : (m < 2880 ? (m / 60).toFixed(1).replace('.0', '') + ' h' : Math.round(m / 1440) + ' days'); }
            function badge(cls, text) { return '<span class="status-badge ' + cls + '">' + text + '</span>'; }
            $('#dataStamp').text('Respondent sessions and supplier allocations that need a decision. Data to ' + fmtDay(TODAY) + ', ' + NOW + '.');

            /* =====================================================
            SESSION EXCEPTIONS
            ===================================================== */
            var r = seeded('allocation-exceptions'), EXC = [], seq = 0, sesSeq = 3100;
            function pick(a) { return a[Math.floor(r() * a.length)]; }
            function session(sid, entryMin) {
                var S = SURVEYS[sid], sup = pick(S[6]), dev = pick(['Desktop', 'Mobile', 'Mobile', 'Tablet']);
                sesSeq += 1 + Math.floor(r() * 40);
                var d = tsOf(entryMin).slice(2, 10).replace(/-/g, '');
                return { id: 'RS-' + d + '-' + pad(sesSeq % 10000, 4), txn: 'TXN-' + pad(Math.floor(r() * 1e9), 9), ref: 'pid_' + Math.floor(r() * 0xffffff).toString(16), sup: sup, entry: entryMin, device: dev, country: S[3], attempt: r() < 0.8 ? 1 : 2 };
            }
            function trace(x) {
                var s = x.session, S = SURVEYS[x.sid], m = s.entry, out = [];
                out.push([tsOf(m), 'Entry from ' + SUPPLIERS[s.sup] + ' · ' + s.country + ' · ' + s.device + ' · ' + s.ref]);
                out.push([tsOf(m), 'Security checks passed: fingerprint, duplicate and geo-IP']);
                out.push([tsOf(m + 1), (s.attempt === 2 ? 'First survey was quota full; fallback to ' : 'Routed to ') + x.sid + ' (allocation ' + SUPPLIERS[s.sup] + ')']);
                out.push([tsOf(m + 1), 'Redirected to ' + S[1] + ' survey ' + S[2]]);
                return out.concat(x.extra);
            }
            function add(cat, sev, sid, entryMin, raisedMin, title, msg, extra) {
                var s = session(sid, entryMin), x = { id: 'AEX-' + pad(4100 + (++seq), 6), cat: cat, sev: sev, sid: sid, sup: s.sup, session: s, raised: tsOf(raisedMin), title: title, msg: msg, status: 'Open', log: [], extra: [] };
                x.extra = (extra || []).map(function(e) { return [tsOf(e[0]), e[1]]; });
                x.log.push([x.raised, 'System', 'Raised: ' + cat.toLowerCase() + '.']);
                EXC.push(x); return x;
            }
            var STUCK_SURVEYS = ['SUR-000001', 'SUR-000001', 'SUR-000003', 'SUR-000008', 'SUR-000013', 'SUR-000014', 'SUR-000016', 'SUR-000002'];
            STUCK_SURVEYS.forEach(function(sid) {
                var S = SURVEYS[sid], elapsed = 3 * S[4] + 10 + Math.floor(r() * 200), entry = NOW_MIN - elapsed;
                add('Stuck session', elapsed > 180 ? 'High' : 'Medium', sid, entry, entry + 3 * S[4], 'In the client survey for ' + span(elapsed), 'The respondent was sent to ' + S[1] + ' ' + span(elapsed) + ' ago and no status has come back. The survey\'s LOI is ' + S[4] + ' min, so the session is flagged after ' + 3 * S[4] + ' min.',
                    [[entry + 3 * S[4], 'No status after ' + 3 * S[4] + ' min (3 × LOI). Flagged as stuck.']]);
            });
            ['SUR-000001', 'SUR-000013', 'SUR-000003', 'SUR-000014', 'SUR-000001', 'SUR-000008'].forEach(function(sid, i) {
                var entry = -2880 + 600 + i * 260 + Math.floor(r() * 120), S = SURVEYS[sid];
                var x = add('Missing status', 'High', sid, entry, entry + 1440, 'No status from ' + S[1] + ' after 24 h', 'No return redirect and no server-to-server callback came back within 24 hours. The session was closed as Pending and the supplier has not had a status.',
                    [[entry + 1440, 'No return redirect or callback in 24 h. Session closed as Pending.']]);
                if (i === 4) { x.status = 'Waiting on Client'; x.log.push([tsOf(entry + 1500), 'Rohan D.', 'Asked Cint for the status of this respondent.']); }
            });
            [['SUR-000013', 'Return URL signature does not match', 'The return redirect said Complete, but its hash does not match the one HBG signs with. Dynata changed their redirect signing on Oct 18, so this may be a key mismatch rather than tampering.', 'st=1&hash=9f2c…e41a (expected 51b0…77c3)'],
                ['SUR-000013', 'Return URL signature does not match', 'The return redirect said Complete, but its hash does not match the one HBG signs with. Dynata changed their redirect signing on Oct 18.', 'st=1&hash=0d7a…a913 (expected c2e8…1f05)'],
                ['SUR-000013', 'Return URL signature does not match', 'The return redirect said Terminate, but its hash does not match the one HBG signs with. Dynata changed their redirect signing on Oct 18.', 'st=2&hash=77b1…09cd (expected 8e44…b2a0)'],
                ['SUR-000008', 'Unknown status code in return URL', 'PureSpectrum returned the respondent with status code 7, which is not in the redirect mapping for this survey (1 Complete, 2 Terminate, 3 Quota Full, 4 Security).', 'st=7&psid=PS-0049321']
            ].forEach(function(v, i) {
                var S = SURVEYS[v[0]], entry = (i < 3 ? -400 + i * 380 : 610) + Math.floor(r() * 60), back = entry + S[4] + Math.floor(r() * 6);
                add('Invalid redirect', 'High', v[0], entry, back, v[1], v[2], [[back, 'Return redirect received: ' + v[3] + '. Check failed.']]);
            });
            [0, 1, 2, 3].forEach(function(i) {
                var S = SURVEYS['SUR-000001'], entry = NOW_MIN - 300 - i * 95 - Math.floor(r() * 30), back = entry + S[4] + Math.floor(r() * 5);
                add('Unresolved transaction', 'High', 'SUR-000001', entry, back + 120, 'Complete without client confirmation', 'The return redirect says Complete, but Cint\'s server-to-server confirmation has not arrived within 2 hours. Revenue is not booked and the supplier postback is held.',
                    [[back, 'Return redirect: Complete after ' + (back - entry) + ' min. Waiting for Cint confirmation.'], [back + 120, 'No confirmation in 2 h. Supplier postback held.']]);
            });

            /* =====================================================
            ALLOCATION EXCEPTIONS
            ===================================================== */
            function alloc(cat, sev, sid, sup, raisedMin, title, msg, owner, status, notes, resolved) {
                var x = { id: 'AEX-' + pad(4100 + (++seq), 6), cat: cat, sev: sev, sid: sid, sup: sup, session: null, raised: tsOf(raisedMin), title: title, msg: msg, owner: owner, status: status || 'Open', log: [[tsOf(raisedMin), 'System', 'Raised: ' + cat.toLowerCase() + '.']], extra: [] };
                (notes || []).forEach(function(n) { x.log.push([tsOf(n[0]), n[1], n[2]]); });
                if (resolved) { x.log.push([tsOf(resolved[0]), resolved[1], 'Resolved: ' + resolved[2]]); x.resolvedAt = tsOf(resolved[0]); x.resolvedBy = resolved[1]; }
                EXC.push(x); return x;
            }
            alloc('Fallback overuse', 'Medium', 'SUR-000001', null, 615, '31% of routed respondents needed a fallback', 'The 35–44 quota is at 160 of 170, so many first attempts end quota full and the respondent is routed to a second survey. Normal is about 15%.', 'Priya K.', 'Open',
                [[640, 'Priya K.', 'Asked Cint whether the 35–44 quota can go up, as with Female on Oct 17.']]);
            alloc('No-match spike', 'Medium', null, 'SUP-000002', 540, 'Insight Supply sending India traffic with no live India survey', '62% of Insight Supply Ltd. entries today come from India and end as no-match: the Snack Brand Health surveys there have closed. Each no-match is a respondent returned unused.', 'Kiran P.', 'Open', []);
            alloc('Split drift', 'Medium', 'SUR-000014', 'SUP-000004', 480, 'Research Panel Co. delivering 22% against a 40% split', 'On Smart Speaker Ownership (MX) the split is 60% Panel Network Global and 40% Research Panel Co., but Research Panel Co. has delivered 22% of starts this week, so the survey is behind its pace.', 'Leo M.', 'Open', []);
            alloc('Allocation cap reached', 'Low', 'SUR-000003', 'SUP-000007', 680, 'HBG Owned Panel at its daily cap on Cloud Security Buyers', 'HBG Owned Panel reached its daily cap of 75 starts at 11:20. Panel Network Global is taking all traffic until midnight.', 'Daniel O.', 'Open', []);
            alloc('Blocked traffic', 'Low', null, 'SUP-000008', 515, 'Rewards Republic still sending respondents', 'Rewards Republic was suspended on Oct 10, but 14 respondents arrived from it today. Each one ended as a security term at entry.', 'Kiran P.', 'Waiting on Client',
                [[560, 'Kiran P.', 'Asked Rewards Republic to take HBG out of their router.']]);
            alloc('No-match spike', 'High', 'SUR-000001', null, -2880 + 545, 'All SUR-000001 traffic ending as no-match', 'The Female quota filled at 230 of 230 and the survey paused itself, so every respondent routed to it was returned.', 'Priya K.', 'Resolved', [], [-2880 + 872, 'Priya K.', 'Cint approved 20 extra female completes; target raised to 250 and the survey resumed.']);
            alloc('Split drift', 'Low', 'SUR-000008', 'SUP-000001', -1440 * 3 + 600, 'Panel Network Global over its 40% split', 'Panel Network Global took 55% of starts on Video Streaming Subscriptions while HBG Owned Panel had a sync delay.', 'Leo M.', 'Resolved', [], [-1440 * 3 + 900, 'Leo M.', 'HBG Owned Panel sync caught up; split back to 60/40.']);
            EXC.forEach(function(x) { if (!x.owner) { x.owner = x.cat === 'Stuck session' || x.cat === 'Missing status' || x.cat === 'Unresolved transaction' ? (SURVEYS[x.sid][1] === 'Cint' || SURVEYS[x.sid][1] === 'Toluna' ? 'Rohan D.' : 'Sara L.') : 'Daniel O.'; } });
            EXC.sort(function(a, b) { return a.raised < b.raised ? 1 : -1; });
            function byId(id) { return EXC.filter(function(x) { return x.id === id; })[0]; }
            function active(x) { return x.status !== 'Resolved'; }

            /* =====================================================
            SUMMARY
            ===================================================== */
            function renderSummary() {
                var act = EXC.filter(active);
                $('#sumOpen').text(act.length); $('#sumOpenSub').text(act.filter(function(x) { return x.session; }).length + ' sessions · ' + act.filter(function(x) { return !x.session; }).length + ' allocations');
                var stuck = act.filter(function(x) { return x.cat === 'Stuck session'; }), oldest = stuck.map(function(x) { return NOW_MIN - x.session.entry; }).sort(function(a, b) { return b - a; })[0];
                $('#sumStuck').text(stuck.length); $('#sumStuckSub').text(stuck.length ? 'longest in survey ' + span(oldest) : 'none');
                var st = act.filter(function(x) { return x.cat === 'Missing status' || x.cat === 'Invalid redirect'; });
                $('#sumStatus').text(st.length); $('#sumStatusSub').text(act.filter(function(x) { return x.cat === 'Missing status'; }).length + ' missing · ' + act.filter(function(x) { return x.cat === 'Invalid redirect'; }).length + ' invalid redirects');
                var tx = act.filter(function(x) { return x.cat === 'Unresolved transaction'; });
                $('#sumTxn').text(tx.length); $('#sumTxnSub').text(tx.length ? money(tx.reduce(function(t, x) { return t + SURVEYS[x.sid][5]; }, 0)) + ' revenue not booked' : 'none');
            }

            /* =====================================================
            TABLE
            ===================================================== */
            Object.keys(CATS).forEach(function(c) { $('#catFilter').append(new Option(c, c)); });
            Object.keys(SURVEYS).forEach(function(s) { $('#surveyFilter').append(new Option(s + ' · ' + SURVEYS[s][0], s)); });
            Object.keys(SUPPLIERS).forEach(function(k) { $('#supFilter').append(new Option(SUPPLIERS[k], k)); });
            var SEVS = ['Critical', 'High', 'Medium', 'Low'];
            var table = $('#excTable').DataTable({
                data: EXC,
                pageLength: 10,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[0, 'asc']],
                columns: [
                    { data: 'sev', render: function(d, t, x) { return t === 'display' ? badge(SEV_CLASS[d], d) : (t === 'sort' || t === 'type' ? (active(x) ? 0 : 4) + SEVS.indexOf(d) + (NOW_MIN - minsOf(x.raised) + 10000) / 1e6 : d); } },
                    { data: 'title', render: function(d, t, x) {
                        if (t !== 'display') { return [x.id, d, x.cat, x.msg].join(' '); }
                        return '<span class="fin-name">' + esc(d) + '</span><span class="sub-value">' + x.id + ' · ' + x.cat + '</span>'; } },
                    { data: 'sid', render: function(d, t, x) {
                        var s = d ? d + ' · ' + SURVEYS[d][0] : 'All surveys', sub = (d ? SURVEYS[d][1] + ' · ' : '') + (x.sup ? SUPPLIERS[x.sup] : 'all suppliers');
                        return t === 'display' ? '<div class="small">' + esc(s) + '</div><div class="sub-value">' + esc(sub) + '</div>' : s + ' ' + sub; } },
                    { data: 'id', render: function(d, t, x) {
                        if (!x.session) { return t === 'display' ? '<div class="small">Allocation</div><div class="sub-value">' + esc(x.owner) + '</div>' : 'Allocation'; }
                        var s = x.session;
                        return t === 'display' ? '<div class="small">' + s.id + '</div><div class="sub-value">' + s.txn + ' · entered ' + stamp(tsOf(s.entry)) + '</div>' : [s.id, s.txn, s.ref].join(' '); } },
                    { data: 'raised', render: function(d, t) { return t === 'display' ? '<div class="small">' + stamp(d) + '</div><div class="sub-value">' + span(NOW_MIN - minsOf(d)) + ' ago</div>' : d; } },
                    { data: 'status', render: function(d, t, x) {
                        if (t !== 'display') { return d; }
                        var sub = d === 'Resolved' ? (x.decision ? x.decision + ' · ' : '') + 'by ' + x.resolvedBy : (d === 'Waiting on Client' ? 'chased by ' + x.log[x.log.length - 1][1] : 'owner ' + x.owner);
                        return badge(STATE_CLASS[d], d) + '<div class="sub-value">' + esc(sub) + '</div>'; } },
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, x) {
                        if (t !== 'display') { return ''; }
                        var link = x.session ? '<a class="dropdown-item" href="../routing/routing-history.php?session=' + x.session.id + '"><i class="fas fa-route"></i> Routing History</a>' : (x.sid ? '<a class="dropdown-item" href="../routing/supplier-allocation.php?id=' + x.sid + '"><i class="fas fa-sliders-h"></i> Supplier Allocation</a>' : '<a class="dropdown-item" href="../routing/traffic-distribution.php"><i class="fas fa-random"></i> Traffic Distribution</a>');
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                            '<button type="button" class="dropdown-item js-x"> <i class="fas fa-eye"></i> ' + (active(x) ? 'Review and Decide' : 'View') + '</button>' + link + '</div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No exceptions.',
                    zeroRecords: 'No exceptions match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ exceptions',
                    infoEmpty: 'Showing 0 exceptions',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            $.fn.dataTable.ext.search.push(function(settings, data, index, x) {
                if (settings.nTable.id !== 'excTable') { return true; }
                var c = $('#catFilter').val(), s = $('#surveyFilter').val(), p = $('#supFilter').val(), st = $('#stateFilter').val();
                if (st === 'active' && !active(x)) { return false; }
                if (st && st !== 'active' && x.status !== st) { return false; }
                return (!c || x.cat === c) && (!s || x.sid === s) && (!p || x.sup === p);
            });
            function redraw() { table.rows().invalidate(); table.draw(false); renderSummary(); }
            $('#catFilter, #surveyFilter, #supFilter, #stateFilter').on('change', function() { table.draw(); });
            var searchTimer;
            $('#excSearch').on('input', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { table.search(v).draw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#excSearch').val()).draw(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#excSearch').val(''); $('#catFilter, #surveyFilter, #supFilter').val(''); $('#stateFilter').val('active'); table.search('').draw(); });
            $('#excTable').on('click', '.js-x', function() { openExc(table.row($(this).closest('tr')).data().id); });
            $('#excTable').on('click', 'tbody tr', function(e) { if ($(e.target).closest('.dropdown, a').length) { return; } var x = table.row(this).data(); if (x) { openExc(x.id); } });

            /* =====================================================
            DETAIL AND DECISION
            ===================================================== */
            var viewing = null;
            function actionsOf(x) { return CATS[x.cat][1].filter(function(a) { return !(x.status === 'Waiting on Client' && a[4] === 'Waiting on Client'); }); }
            function openExc(id) {
                var x = viewing = byId(id), S = x.sid ? SURVEYS[x.sid] : null, s = x.session;
                $('#xTitle').text(x.title);
                $('#xSub').html(badge(SEV_CLASS[x.sev], x.sev) + ' ' + badge(STATE_CLASS[x.status], x.status) + ' <span class="ml-1">' + x.id + ' · ' + x.cat + '</span>');
                $('#xMessage').text(x.msg);
                var info = [['Survey', S ? x.sid + ' · ' + S[0] : 'All surveys'], ['Client', S ? S[1] + ' · ' + S[2] : '-'], ['Supplier', x.sup ? SUPPLIERS[x.sup] + ' · ' + x.sup : 'All suppliers'], ['Owner', x.owner]];
                if (s) { info = info.concat([['Session', s.id], ['Transaction', s.txn], ['Supplier Respondent ID', s.ref], ['Entered', stamp(tsOf(s.entry)) + ' · ' + s.device], ['Client CPI', money(S[5])], ['Survey LOI', S[4] + ' min'], ['Raised', stamp(x.raised)], ['Final Status', x.final || 'Pending']]); }
                else { info.push(['Raised', stamp(x.raised)]); }
                $('#xGrid').html(info.map(function(v) { return '<div><div class="label">' + v[0] + '</div><div class="value">' + esc(v[1]) + '</div></div>'; }).join(''));
                $('#xTraceTitle, #xTrace').toggle(!!s);
                if (s) { $('#xTrace').html(trace(x).slice().reverse().map(function(l) { return '<li>' + esc(l[1]) + '<span class="fh-meta">' + stamp(l[0]) + '</span></li>'; }).join('')); }
                var acts = actionsOf(x);
                $('#xAction').html(acts.map(function(a) { return '<option value="' + a[0] + '">' + a[1] + '</option>'; }).join('')).trigger('change');
                $('#xNote').val('').removeClass('is-invalid');
                $('#xForm, #xApply').toggle(active(x));
                renderLog(x);
                $('#xLink').attr('href', s ? '../routing/routing-history.php?session=' + s.id : (x.sid ? '../routing/supplier-allocation.php?id=' + x.sid : '../routing/traffic-distribution.php')).html('<i class="fas fa-external-link-alt"></i> ' + (s ? 'Routing History' : (x.sid ? 'Supplier Allocation' : 'Traffic Distribution')));
                $('#excModal').modal('show');
            }
            function renderLog(x) { $('#xHistory').html(x.log.slice().reverse().map(function(l) { return '<li>' + esc(l[2]) + '<span class="fh-meta">' + esc(l[1]) + ' · ' + stamp(l[0]) + '</span></li>'; }).join('')); }
            $('#xAction').on('change', function() {
                var a = CATS[viewing.cat][1].filter(function(v) { return v[0] === $('#xAction').val(); })[0];
                if (a) { $('#xActionHelp').text(a[2] + (a[3] ? '' : ' Note optional.')); }
                $('#xNote').removeClass('is-invalid');
            });
            $('#xNote').on('input', function() { $(this).removeClass('is-invalid'); });
            /* In production: POST /api/routing/exceptions/{id}/decision; a status decision also sends the supplier postback and is written to the Audit Log */
            $('#xApply').on('click', function() {
                var x = viewing, a = CATS[x.cat][1].filter(function(v) { return v[0] === $('#xAction').val(); })[0], note = $.trim($('#xNote').val()), at = TODAY + ' ' + NOW;
                if (a[3] && !note) { $('#xNote').addClass('is-invalid').trigger('focus'); return; }
                var text = a[1] + (note ? ': ' + note : '');
                if (OUTCOME[a[0]]) { x.final = OUTCOME[a[0]]; text += '. Supplier postback sent to ' + SUPPLIERS[x.sup] + ': ' + x.final.toLowerCase() + '.'; }
                x.log.push([at, USER, text]);
                if (a[4]) { x.status = a[4]; }
                if (a[4] === 'Resolved') { x.resolvedBy = USER; x.resolvedAt = at; x.decision = x.final || 'resolved'; }
                redraw(); openExc(x.id);
            });

            /* =====================================================
            EXPORT
            ===================================================== */
            $('#exportCsv').on('click', function() {
                var rows = [['Exception ID', 'Category', 'Severity', 'Title', 'Survey', 'Client', 'Supplier', 'Session', 'Transaction', 'Entered', 'Raised', 'Owner', 'Status', 'Final Status', 'Message']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(x) {
                    var S = x.sid ? SURVEYS[x.sid] : null, s = x.session;
                    rows.push([x.id, x.cat, x.sev, x.title, x.sid || '', S ? S[1] : '', x.sup ? SUPPLIERS[x.sup] : '', s ? s.id : '', s ? s.txn : '', s ? tsOf(s.entry) : '', x.raised, x.owner, x.status, x.final || '', x.msg]);
                });
                var url = URL.createObjectURL(new Blob([rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n')], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a'); link.href = url; link.download = 'hbg-allocation-exceptions-' + TODAY + '.csv';
                document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
            });

            /* Deep links: ?category=Stuck%20session, ?id=SUR-000001 filters a survey, ?supplier=SUP-000002, ?exception=AEX-004101 opens one */
            var params = new URLSearchParams(window.location.search);
            if (CATS[params.get('category')]) { $('#catFilter').val(params.get('category')); }
            if (SURVEYS[params.get('id')]) { $('#surveyFilter').val(params.get('id')); }
            if (SUPPLIERS[params.get('supplier')]) { $('#supFilter').val(params.get('supplier')); }
            table.draw(); renderSummary();
            if (params.get('exception') && byId(params.get('exception'))) { openExc(params.get('exception')); }
        });
    </script>

<?php include("../footer.php") ?>
