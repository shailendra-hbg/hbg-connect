<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list api-exceptions">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-bug"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">API Exceptions</h6>
                            <div class="client-meta" id="dataStamp"></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <button id="exportCsv" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-file-csv"></i> Failed Calls CSV
                        </button>
                        <a class="btn btn-primary border-radius btn-sm" href="../reports/api-reports.php"><i class="fas fa-plug"></i> API Reports</a>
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
                            <div class="summary-icon danger"><i class="fas fa-bug"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Failed Calls Today </div>
                            <div class="summary-value" id="sumFailed"> 0 </div>
                            <div class="summary-change" id="sumFailedSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-times-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Recovered by Retry </div>
                            <div class="summary-value" id="sumRecovered"> 0 </div>
                            <div class="summary-change" id="sumRecoveredSub"></div>
                            <div class="summary-icon green"><i class="fas fa-redo"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Need Replay </div>
                            <div class="summary-value" id="sumReplay"> 0 </div>
                            <div class="summary-change" id="sumReplaySub"></div>
                            <div class="summary-icon primary"><i class="fas fa-inbox"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- EXCEPTIONS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon danger"> <i class="fas fa-bug"></i> </div>
                        <div>
                            <h3 class="card-title">Exceptions</h3>
                            <div class="section-subtitle">Failures grouped by integration, endpoint and error category (PRD Error / Incident), last 30 days</div>
                        </div>
                    </div>
                    <select id="excState" class="custom-select w-auto">
                        <option value="active">Open and Investigating</option>
                        <option value="Resolved">Resolved</option>
                        <option value="">All</option>
                    </select>
                </div>
                <div class="table-responsive">
                    <table id="excTable" class="table custom-table fin-table mb-0">
                        <thead>
                            <tr>
                                <th>Severity</th>
                                <th>Exception</th>
                                <th>Integration and Endpoint</th>
                                <th class="num">Occurrences</th>
                                <th>First and Latest</th>
                                <th>Retries</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>

            <!-- FAILED CALLS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon warning"> <i class="fas fa-list"></i> </div>
                        <div>
                            <h3 class="card-title">Failed Calls, Today</h3>
                            <div class="section-subtitle">Each failed request from the API request and response log, with its retries. Payloads are masked.</div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="callSearch" class="form-control" placeholder="Correlation ID, survey, endpoint...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-3 col-md-6 mb-2 mb-lg-0">
                            <select id="intFilter" class="custom-select"><option value=""> All Integrations </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="catFilter" class="custom-select"><option value=""> All Categories </option></select>
                        </div>
                        <div class="col-lg-3 col-md-6 mb-2 mb-lg-0">
                            <select id="retryFilter" class="custom-select">
                                <option value=""> All Retry Outcomes </option>
                                <option>Recovered</option>
                                <option>Retrying</option>
                                <option>Failed</option>
                                <option>Not retried</option>
                                <option>Replayed</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-6">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="callTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th>Time</th>
                                <th>Integration</th>
                                <th>Request</th>
                                <th>Category</th>
                                <th class="num">HTTP</th>
                                <th class="num">Latency</th>
                                <th>Retries</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>

            <!-- RETRY POLICY -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-redo"></i> </div>
                        <div>
                            <h3 class="card-title">Retry Policy</h3>
                            <div class="section-subtitle">How the platform retries each error category before a call needs a manual replay</div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="policyTable" class="table custom-table fin-table mb-0">
                        <thead>
                            <tr>
                                <th>Category</th>
                                <th class="num">HTTP</th>
                                <th class="num">Attempts</th>
                                <th>Delay and Backoff</th>
                                <th>After the Last Attempt</th>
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
                        <h5 class="modal-title" id="eTitle">Exception</h5>
                        <small class="text-muted" id="eSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <p class="small mb-3" id="eMessage"></p>
                    <div class="detail-grid mb-3" id="eGrid"></div>
                    <div class="row">
                        <div class="col-lg-5">
                            <div class="section-subtitle font-weight-bold mb-2">By Day</div>
                            <div class="table-responsive mb-3">
                                <table class="table mini-table" id="eDays">
                                    <thead><tr><th>Day</th><th class="num">Calls</th><th class="num">Failures</th><th class="num">Rate</th></tr></thead>
                                    <tbody></tbody>
                                </table>
                            </div>
                        </div>
                        <div class="col-lg-7">
                            <div class="form-row" id="eForm">
                                <div class="form-group col-md-6">
                                    <label for="eOwner">Owner</label>
                                    <select id="eOwner" class="custom-select"><option>Neha R.</option><option>Arjun T.</option></select>
                                </div>
                                <div class="form-group col-md-6">
                                    <label for="eStatus">Status</label>
                                    <select id="eStatus" class="custom-select"><option>Open</option><option>Investigating</option><option>Resolved</option></select>
                                </div>
                                <div class="form-group col-12">
                                    <label for="eNote">Note</label>
                                    <textarea id="eNote" class="form-control" rows="2" placeholder="Cause, fix or what the partner said. Resolving needs a note."></textarea>
                                    <div class="invalid-feedback">Say what fixed it.</div>
                                </div>
                            </div>
                            <div class="section-subtitle font-weight-bold mb-2">Activity</div>
                            <ul class="fin-history" id="eHistory"></ul>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <a class="btn btn-light-custom btn-sm mr-auto" id="eAlert" href="critical-alerts.php"><i class="fas fa-bell"></i> Alert</a>
                    <button type="button" class="btn btn-sm btn-light-custom" id="eCalls"><i class="fas fa-list"></i> Show Failed Calls</button>
                    <button type="button" class="btn btn-sm btn-light-custom" id="eReplay"><i class="fas fa-redo"></i> Replay Failed Calls</button>
                    <button type="button" class="btn btn-sm btn-primary border-radius" id="eSave"><i class="fas fa-save"></i> Save</button>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        CALL MODAL
    ========================================================= -->
    <div class="modal fade" id="callModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="cTitle">Failed Call</h5>
                        <small class="text-muted" id="cSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="detail-grid mb-3" id="cGrid"></div>
                    <div class="section-subtitle font-weight-bold mb-2">Request</div>
                    <pre class="small border rounded p-2 mb-3" id="cRequest"></pre>
                    <div class="section-subtitle font-weight-bold mb-2">Response</div>
                    <pre class="small border rounded p-2 mb-3" id="cResponse"></pre>
                    <div class="section-subtitle font-weight-bold mb-2">Attempts</div>
                    <ul class="fin-history" id="cAttempts"></ul>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom mr-auto" id="cCopy"><i class="fas fa-copy"></i> Copy Correlation ID</button>
                    <button type="button" class="btn btn-light-custom" data-dismiss="modal"> Close </button>
                    <button type="button" class="btn btn-primary border-radius" id="cReplay"><i class="fas fa-redo"></i> Replay</button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — the same 60 days of API request and response logs as API Reports, so the failure counts agree.
            Exceptions group failures by integration, endpoint and error category (PRD Entity 29: Error / Incident); today's failed
            calls are expanded from the log one by one with their retries (PRD Entity 28). Payloads are masked.
            In production: GET /api/exceptions · PATCH /api/exceptions/{id} · GET /api/logs?status=failed&from= · POST /api/logs/{id}/replay
            ===================================================== */
            var TODAY = '2026-10-19', NOW_HOUR = 14, NOW = '14:00', USER = 'You', DAYS = 60;
            var INTEGRATIONS = [
                { id: 'INT-001', name: 'Cint Marketplace API', partner: 'Cint', dir: 'Demand', version: 'v2.3', auth: 'API key', owner: 'Arjun T.', p50: 160, share: 0.35, live: '2023-03-14' },
                { id: 'INT-002', name: 'Dynata Demand API', partner: 'Dynata', dir: 'Demand', version: 'v3.1', auth: 'OAuth 2.0', owner: 'Arjun T.', p50: 220, share: 0.30, live: '2023-07-02' },
                { id: 'INT-003', name: 'Toluna Sample Exchange', partner: 'Toluna', dir: 'Demand', version: 'v1.4', auth: 'OAuth 2.0', owner: 'Neha R.', p50: 190, share: 0.20, live: '2024-01-22' },
                { id: 'INT-004', name: 'PureSpectrum Buyer API', partner: 'PureSpectrum', dir: 'Demand', version: 'v2.0', auth: 'API key', owner: 'Neha R.', p50: 140, share: 0.15, live: '2024-04-09' },
                { id: 'INT-011', name: 'Panel Network Global', partner: 'SUP-000001', dir: 'Supply', version: 'v1.2', auth: 'Signed URLs + API key', owner: 'Arjun T.', p50: 90, share: 0.34, live: '2023-02-20' },
                { id: 'INT-012', name: 'Insight Supply Ltd.', partner: 'SUP-000002', dir: 'Supply', version: 'v1.2', auth: 'Signed URLs + API key', owner: 'Arjun T.', p50: 110, share: 0.16, live: '2023-05-11' },
                { id: 'INT-013', name: 'Audience Hub', partner: 'SUP-000003', dir: 'Supply', version: 'v1.1', auth: 'Hashed URLs (SHA-256)', owner: 'Neha R.', p50: 130, share: 0.07, live: '2024-02-05' },
                { id: 'INT-014', name: 'Research Panel Co.', partner: 'SUP-000004', dir: 'Supply', version: 'v1.2', auth: 'Signed URLs + API key', owner: 'Neha R.', p50: 120, share: 0.09, live: '2024-03-18' },
                { id: 'INT-015', name: 'Mobile Pulse', partner: 'SUP-000005', dir: 'Supply', version: 'v1.0', auth: 'Hashed URLs (SHA-256)', owner: 'Neha R.', p50: 170, share: 0.05, live: '2025-01-27' },
                { id: 'INT-016', name: 'B2B Voices', partner: 'SUP-000006', dir: 'Supply', version: 'v1.2', auth: 'Signed URLs + API key', owner: 'Arjun T.', p50: 100, share: 0.04, live: '2024-11-04' },
                { id: 'INT-017', name: 'HBG Owned Panel', partner: 'SUP-000007', dir: 'Supply', version: 'v2.0', auth: 'Internal service token', owner: 'Arjun T.', p50: 40, share: 0.25, live: '2022-11-01' },
                { id: 'INT-018', name: 'Rewards Republic', partner: 'SUP-000008', dir: 'Supply', version: 'v1.0', auth: 'Hashed URLs (SHA-256)', owner: 'Neha R.', p50: 150, share: 0.03, live: '2025-06-16', disabledOn: '2026-10-10', disabledAt: '09:12' }
            ];
            /* [key, name, method, path, daily volume (fixed calls, or a multiple of respondent traffic), latency factor, timeout ms, rate limit] */
            var ENDPOINTS = {
                Demand: [
                    ['inv', 'Survey Inventory', 'GET', '/surveys', { fixed: 1440 }, 1.4, 3000, '120/min'],
                    ['detail', 'Survey Detail', 'GET', '/surveys/{id}', { fixed: 520 }, 1.1, 3000, '120/min'],
                    ['qual', 'Qualifications', 'GET', '/surveys/{id}/qualifications', { fixed: 380 }, 1.2, 3000, '120/min'],
                    ['quota', 'Quotas', 'GET', '/surveys/{id}/quotas', { fixed: 860 }, 1.0, 3000, '60/min'],
                    ['status', 'Status Webhook (in)', 'POST', '/hbg/webhooks/{partner}/status', { fixed: 45 }, 0.5, 5000, 'none'],
                    ['entry', 'Respondent Entry', 'GET', '/entry', { traffic: 1 }, 0.6, 2000, '600/min'],
                    ['recon', 'Reconciliation', 'POST', '/reconciliations', { fixed: 0.3 }, 3.0, 10000, '10/min']
                ],
                Supply: [
                    ['offers', 'Survey Availability (out)', 'POST', '/offers', { fixed: 290 }, 1.3, 3000, '60/min'],
                    ['elig', 'Eligibility', 'POST', '/hbg/supply/v1/eligibility', { traffic: 1.3 }, 0.5, 1500, '900/min'],
                    ['entry', 'Respondent Entry', 'GET', '/hbg/supply/v1/entry', { traffic: 1 }, 0.6, 1500, '900/min'],
                    ['postback', 'Outcome Postback (out)', 'POST', '/postback', { traffic: 1 }, 0.8, 5000, '600/min'],
                    ['report', 'Reporting', 'GET', '/hbg/supply/v1/reports', { fixed: 24 }, 2.5, 10000, '10/min']
                ]
            };
            var TYPES = ['Timeout', 'Server error (5xx)', 'Invalid payload', 'Rate limited (429)', 'Authentication', 'Mapping failure', 'Webhook failure'];
            var HTTP = { 'Timeout': 504, 'Server error (5xx)': 502, 'Invalid payload': 400, 'Rate limited (429)': 429, 'Authentication': 401, 'Mapping failure': 422, 'Webhook failure': 500 };
            var BASE_MIX = { 'Timeout': 0.35, 'Server error (5xx)': 0.3, 'Invalid payload': 0.2, 'Rate limited (429)': 0.15 };
            /* Respondent entries a day across all partners (about 38,600 so far in October, as on Client and Supplier Reports) */
            var TRAFFIC = 2030;

            function seeded(str) {
                var h = 1779033703 ^ str.length;
                for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
                return function() { h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
            }
            function ymd(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
            function addDays(s, n) { var d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
            function daysBetween(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000); }
            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(Math.round(v || 0)).toLocaleString(); }
            function pct(a, b) { return b ? a / b * 100 : 0; }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function noYear(s) { return fmtDay(s).replace(/, \d{4}$/, ''); }
            function ms(v) { return v >= 1000 ? (v / 1000).toFixed(2) + ' s' : num(v) + ' ms'; }
            function byId(id) { return INTEGRATIONS.filter(function(x) { return x.id === id; })[0]; }

            /* =====================================================
            LOGS: LOG[integration][endpoint][day] = { calls, err: {type: n}, p50, p95 }; DOWN[integration][day] = minutes down
            ===================================================== */
            var DATES = []; for (var d = DAYS - 1; d >= 0; d--) { DATES.push(addDays(TODAY, -d)); }
            var LAST = DAYS - 1, PART = NOW_HOUR / 24;
            var LOG = {}, DOWN = {};
            INTEGRATIONS.forEach(function(I) {
                var r = seeded('api|' + I.id);
                LOG[I.id] = {}; DOWN[I.id] = DATES.map(function() { return r() < 0.06 ? Math.round(r() * 6) : 0; });
                ENDPOINTS[I.dir].forEach(function(E) {
                    LOG[I.id][E[0]] = DATES.map(function(date, di) {
                        var wd = new Date(date + 'T00:00:00').getDay(), wk = wd === 0 || wd === 6 ? 0.8 : 1, grow = 1 + (di - LAST) * 0.002, frac = di === LAST ? PART : 1;
                        var calls = E[4].fixed != null ? E[4].fixed * (0.97 + r() * 0.06) : TRAFFIC * I.share * E[4].traffic * wk * grow * (0.9 + r() * 0.2);
                        if (E[4].fixed === 0.3) { calls = r() < 0.1 ? 1 + Math.floor(r() * 3) : 0; }
                        calls = Math.round(calls * frac);
                        var p50 = I.p50 * E[5] * (0.93 + r() * 0.14), p95 = p50 * (2.4 + r() * 0.5);
                        var err = {}, rate = 0.0025 + r() * 0.003;
                        $.each(BASE_MIX, function(t, w) { err[t] = Math.round(calls * rate * w + (calls >= 200 && r() < 0.3 ? 1 : 0)); });
                        /* Incidents */
                        if (I.disabledOn && date >= I.disabledOn) { var cut = date === I.disabledOn ? 9 / 24 : 0; calls = Math.round(calls * cut); $.each(err, function(t) { err[t] = Math.round(err[t] * cut); }); }
                        if (I.id === 'INT-003' && date === '2026-10-12') { err['Authentication'] = Math.round(calls * 3 / 24); }
                        if (I.id === 'INT-002' && (date === '2026-10-14' || date === '2026-10-15')) { p50 *= 3.2; p95 *= 4.1; err['Timeout'] += Math.round(calls * 0.04); }
                        if (I.id === 'INT-004' && date === '2026-10-17' && (E[0] === 'quota' || E[0] === 'inv')) { err['Rate limited (429)'] += Math.round(calls * (E[0] === 'quota' ? 0.06 : 0.03)); }
                        if (I.id === 'INT-015' && E[0] === 'postback' && date >= '2026-10-05') { err['Webhook failure'] = Math.round(calls * Math.min(0.09, 0.006 * (daysBetween('2026-10-05', date) + 1))); }
                        if (I.id === 'INT-003' && E[0] === 'detail' && date === TODAY) { err['Mapping failure'] = Math.round(calls * 0.57); }
                        return { calls: calls, err: err, p50: p50, p95: p95 };
                    });
                });
            });
            DOWN['INT-003'][DATES.indexOf('2026-10-12')] = 180;
            DOWN['INT-002'][DATES.indexOf('2026-10-14')] += 22;
            INTEGRATIONS.forEach(function(I) { if (I.disabledOn) { DATES.forEach(function(dt, i) { if (dt > I.disabledOn) { DOWN[I.id][i] = 0; } }); } DOWN[I.id][LAST] = Math.round(DOWN[I.id][LAST] * PART); });
            /* What happened, for the failure detail and the recent failures list */
            var NOTES = {
                'INT-003|Authentication': 'Oct 12, 02:10 to 05:10: tokens refused after Toluna rotated the client secret. Fixed by updating the stored credential.',
                'INT-002|Timeout': 'Oct 14 and 15: Dynata response times up to four times normal during their platform migration.',
                'INT-004|Rate limited (429)': 'Oct 17: quota polling went over PureSpectrum\'s 60 a minute limit after 2 new surveys synced. Polling was slowed to every 90 seconds.',
                'INT-015|Webhook failure': 'Since Oct 5: Mobile Pulse\'s postback endpoint returns 500 on a growing share of outcomes. Retries are recovering most of them.',
                'INT-003|Mapping failure': 'Since 06:00 today: Toluna sends a new status value for SUR-000005 that has no HBG status mapping, so status sync has stopped for that survey.'
            };
            var MINUTE_NOW = NOW_HOUR * 60;
            function hm(m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); }
            function stamp(ts) { var d = ts.slice(0, 10); return (d === TODAY ? 'Today' : noYear(d)) + ', ' + ts.slice(11); }
            function badge(cls, text) { return '<span class="status-badge ' + cls + '">' + text + '</span>'; }
            function epOf(I, key) { return ENDPOINTS[I.dir].filter(function(E) { return E[0] === key; })[0]; }
            var SEV_CLASS = { 'Critical': 'survey-closed', 'High': 'survey-paused', 'Medium': 'survey-testing', 'Low': 'survey-archived' };
            var STATE_CLASS = { 'Open': 'survey-ready', 'Investigating': 'survey-draft', 'Resolved': 'survey-live' };
            var RETRY_CLASS = { 'Recovered': 'c-reconciled', 'Replayed': 'c-reconciled', 'Retrying': 'c-open', 'Failed': 'c-discrepancy', 'Not retried': 'c-field' };
            $('#dataStamp').text('Failed API calls grouped into exceptions, with retries and replays. Data to ' + fmtDay(TODAY) + ', ' + NOW + '.');

            /* =====================================================
            RETRY POLICY by error category
            ===================================================== */
            var POLICY = {
                'Timeout': [3, '30 s, then doubling (30 s, 60 s)', 'Marked failed; replay by hand'],
                'Server error (5xx)': [3, '30 s, then doubling (30 s, 60 s)', 'Marked failed; replay by hand'],
                'Rate limited (429)': [5, 'Waits for the partner\'s Retry-After header, at least 60 s', 'Marked failed; polling slows down'],
                'Authentication': [1, 'Refreshes the token once, then stops', 'Integration paused and a Critical alert raised'],
                'Invalid payload': [0, 'Not retried: the same request fails again', 'Held until the payload or the partner data is fixed'],
                'Mapping failure': [0, 'Not retried: needs a mapping change', 'Held until the mapping is added, then replayed'],
                'Webhook failure': [6, '1, 2, 5, 15, 30 and 60 min (about 2 h in all)', 'Marked failed; replay by hand']
            };
            $('#policyTable tbody').html(TYPES.map(function(t) {
                var p = POLICY[t];
                return '<tr><td><span class="fin-name">' + t + '</span></td><td class="num">' + HTTP[t] + '</td><td class="num">' + (p[0] || '-') + '</td><td class="small">' + esc(p[1]) + '</td><td class="small">' + esc(p[2]) + '</td></tr>';
            }).join(''));

            /* =====================================================
            EXCEPTIONS: [id, integration, endpoints (all when empty), category, first day, last day (open when null), severity, status, owner, alert, title, sample error, notes, resolved]
            ===================================================== */
            var DEFS = [
                ['ERR-000411', 'INT-003', ['detail'], 'Mapping failure', TODAY, null, 'Critical', 'Investigating', 'Neha R.', 'ALT-000342', 'Unmapped Toluna survey status',
                    'Survey status "Reconciling" has no HBG status mapping (Toluna TOL-201145, HBG SUR-000005).',
                    [['2026-10-19 06:20', 'System', 'Raised: Survey Detail failure rate over 5%. Alert ALT-000342 sent to the Integration Team.'], ['2026-10-19 06:41', 'Neha R.', 'Status changed to Investigating.'], ['2026-10-19 07:05', 'Neha R.', 'Toluna added "Reconciling" as a status. Asked Toluna what it means before mapping it.']], null],
                ['ERR-000409', 'INT-015', ['postback'], 'Webhook failure', '2026-10-05', null, 'High', 'Investigating', 'Neha R.', 'ALT-000337', 'Mobile Pulse postback endpoint returning 500',
                    'POST /postback returned 500 "upstream unavailable" from Mobile Pulse.',
                    [['2026-10-15 11:30', 'System', 'Raised: postback failures over 5%. Alert ALT-000337 sent to the Integration Team.'], ['2026-10-15 12:10', 'Neha R.', 'Status changed to Investigating.'], ['2026-10-15 12:25', 'Neha R.', 'Mobile Pulse ticket MP-2231 open on their side. Retries stay on.']], null],
                ['ERR-000412', 'INT-001', ['inv'], 'Invalid payload', addDays(TODAY, -29), null, 'Low', 'Open', 'Arjun T.', null, 'Cint surveys sent without a length of interview',
                    'Field "loi" is null for some surveys in the inventory feed; those surveys are skipped until Cint sends it.',
                    [[addDays(TODAY, -29) + ' 09:00', 'System', 'Raised: recurring invalid payloads on Survey Inventory.']], null],
                ['ERR-000402', 'INT-003', [], 'Authentication', '2026-10-12', '2026-10-12', 'Critical', 'Resolved', 'Neha R.', 'ALT-000322', 'Toluna refusing HBG\'s token',
                    '401 invalid_client: the client secret is not valid.',
                    [['2026-10-12 02:12', 'System', 'Raised: every Toluna call failing with 401. Integration paused.'], ['2026-10-12 02:30', 'Neha R.', 'Status changed to Investigating.']], ['Neha R.', '2026-10-12 05:10', 'Toluna rotated the client secret. Updated the stored credential, resumed the integration and replayed the held calls.']],
                ['ERR-000405', 'INT-002', [], 'Timeout', '2026-10-14', '2026-10-15', 'High', 'Resolved', 'Arjun T.', 'ALT-000326', 'Dynata responses timing out',
                    'No response within the endpoint timeout (3.00 s on Survey Inventory).',
                    [['2026-10-14 09:30', 'System', 'Raised: 95th percentile latency over 1.5 s.'], ['2026-10-14 09:50', 'Arjun T.', 'Status changed to Investigating. Dynata confirmed a platform migration.']], ['Arjun T.', '2026-10-16 10:00', 'Dynata finished its migration. Latency back to normal; failed calls replayed.']],
                ['ERR-000407', 'INT-004', ['quota', 'inv'], 'Rate limited (429)', '2026-10-17', '2026-10-17', 'Medium', 'Resolved', 'Arjun T.', 'ALT-000330', 'PureSpectrum rate limiting quota polls',
                    '429 Too Many Requests: limit 60 per minute on /surveys/{id}/quotas.',
                    [['2026-10-17 10:05', 'System', 'Raised: rate limit responses on Quotas.'], ['2026-10-17 10:20', 'Arjun T.', 'Status changed to Investigating.']], ['Arjun T.', '2026-10-17 13:40', 'Quota polling slowed to every 90 seconds.']]
            ];
            function inWindow(X, date) { return date >= X.from && date <= (X.to || TODAY) && date >= DATES[LAST - 29]; }
            function covers(X, I, key, type) { return X.int === I.id && X.type === type && (!X.eps.length || X.eps.indexOf(key) > -1); }
            var EXC = DEFS.map(function(d) {
                var X = { id: d[0], int: d[1], eps: d[2], type: d[3], from: d[4], to: d[5], sev: d[6], status: d[7], owner: d[8], alert: d[9], title: d[10], sample: d[11], log: d[12].slice(), resolved: d[13] };
                if (X.resolved) { X.log.push([X.resolved[1], X.resolved[0], 'Resolved: ' + X.resolved[2]]); }
                var I = byId(X.int), first = null, last = null, n = 0, today = 0;
                ENDPOINTS[I.dir].forEach(function(E) {
                    if (X.eps.length && X.eps.indexOf(E[0]) < 0) { return; }
                    LOG[I.id][E[0]].forEach(function(L, i) {
                        var c = L.err[X.type] || 0;
                        if (!c || !inWindow(X, DATES[i])) { return; }
                        n += c; if (i === LAST) { today += c; }
                        if (!first || DATES[i] < first) { first = DATES[i]; } if (!last || DATES[i] > last) { last = DATES[i]; }
                    });
                });
                X.count = n; X.today = today; X.firstDay = first || X.from; X.lastDay = last || X.from;
                return X;
            });
            function excById(id) { return EXC.filter(function(X) { return X.id === id; })[0]; }

            /* =====================================================
            FAILED CALLS TODAY, one per failure in today's log
            ===================================================== */
            var SURVEY_REF = { 'INT-001': 'CNT-88412031', 'INT-002': 'DYN-5541870', 'INT-003': 'TOL-201145', 'INT-004': 'PS-0049321' };
            var CALLS = [], seq = 0;
            INTEGRATIONS.forEach(function(I) {
                var r = seeded('failed-today|' + I.id);
                ENDPOINTS[I.dir].forEach(function(E) {
                    var L = LOG[I.id][E[0]][LAST];
                    TYPES.forEach(function(t) {
                        for (var k = 0; k < (L.err[t] || 0); k++) {
                            var start = t === 'Mapping failure' ? 360 : 0, at = start + Math.floor(r() * (MINUTE_NOW - start));
                            var X = EXC.filter(function(x) { return covers(x, I, E[0], t) && inWindow(x, TODAY); })[0] || null;
                            var p = POLICY[t], outcome, tries;
                            if (!p[0]) { outcome = 'Not retried'; tries = 0; }
                            else if (t === 'Webhook failure') { tries = MINUTE_NOW - at < 120 ? 1 + Math.floor((MINUTE_NOW - at) / 25) : (r() < 0.8 ? 1 + Math.floor(r() * 4) : 6); outcome = MINUTE_NOW - at < 120 && r() < 0.6 ? 'Retrying' : (tries === 6 ? 'Failed' : 'Recovered'); }
                            else { var ok = r() < (t === 'Rate limited (429)' ? 0.95 : 0.85); tries = ok ? 1 + Math.floor(r() * (p[0] - 1)) : p[0]; outcome = MINUTE_NOW - at < 3 ? 'Retrying' : (ok ? 'Recovered' : 'Failed'); }
                            seq += 1;
                            CALLS.push({ id: 'LOG-' + (88410000 + seq), int: I.id, ep: E[0], type: t, at: hm(at), min: at, http: HTTP[t], lat: t === 'Timeout' ? E[6] : Math.round(L.p50 * (0.6 + r() * 0.8)), tries: tries, outcome: outcome, exc: X ? X.id : null,
                                cor: 'cor-' + Math.floor(r() * 0xffffffff).toString(16).padStart(8, '0'), ref: I.dir === 'Demand' && E[0] !== 'entry' ? (t === 'Mapping failure' ? 'TOL-201145' : SURVEY_REF[I.id]) : 'RSP-' + (5520000 + Math.floor(r() * 90000)), log: [] });
                        }
                    });
                });
            });
            function callById(id) { return CALLS.filter(function(c) { return c.id === id; })[0]; }
            function needsReplay(c) { return c.outcome === 'Failed' || c.outcome === 'Not retried'; }
            /* Calls held by an open mapping or payload exception fail again until it is fixed */
            function blocked(c) { var X = c.exc && excById(c.exc); return X && X.status !== 'Resolved' && !POLICY[c.type][0]; }

            /* =====================================================
            SUMMARY
            ===================================================== */
            function renderSummary() {
                var open = EXC.filter(function(X) { return X.status !== 'Resolved'; });
                $('#sumOpen').text(open.length); $('#sumOpenSub').text(open.filter(function(X) { return X.sev === 'Critical' || X.sev === 'High'; }).length + ' Critical or High');
                var calls = 0; INTEGRATIONS.forEach(function(I) { ENDPOINTS[I.dir].forEach(function(E) { calls += LOG[I.id][E[0]][LAST].calls; }); });
                $('#sumFailed').text(num(CALLS.length)); $('#sumFailedSub').text(pct(CALLS.length, calls).toFixed(2) + '% of ' + num(calls) + ' calls since midnight');
                var retried = CALLS.filter(function(c) { return c.outcome !== 'Not retried'; }), rec = retried.filter(function(c) { return c.outcome === 'Recovered' || c.outcome === 'Replayed'; });
                $('#sumRecovered').text(pct(rec.length, retried.length).toFixed(0) + '%'); $('#sumRecoveredSub').text(num(rec.length) + ' of ' + num(retried.length) + ' retried calls · ' + CALLS.filter(function(c) { return c.outcome === 'Retrying'; }).length + ' still retrying');
                var need = CALLS.filter(needsReplay);
                $('#sumReplay').text(num(need.length)); $('#sumReplaySub').text(need.filter(blocked).length + ' held until an exception is fixed');
            }

            /* =====================================================
            EXCEPTIONS TABLE
            ===================================================== */
            var SEVS = ['Critical', 'High', 'Medium', 'Low'];
            function retryText(X) {
                var mine = CALLS.filter(function(c) { return c.exc === X.id; });
                if (!mine.length) { return X.status === 'Resolved' ? 'failed calls replayed after the fix' : 'no failures today'; }
                if (!POLICY[X.type][0]) { var held = mine.filter(needsReplay).length; return held ? num(held) + ' held for the fix' : 'all replayed'; }
                var rec = mine.filter(function(c) { return c.outcome === 'Recovered' || c.outcome === 'Replayed'; }).length;
                return num(rec) + ' of ' + num(mine.length) + ' recovered today';
            }
            function renderExceptions() {
                var st = $('#excState').val();
                var list = EXC.filter(function(X) { return !st || (st === 'active' ? X.status !== 'Resolved' : X.status === st); })
                    .sort(function(a, b) { return (a.status === 'Resolved') - (b.status === 'Resolved') || SEVS.indexOf(a.sev) - SEVS.indexOf(b.sev) || (b.lastDay > a.lastDay ? 1 : -1); });
                $('#excTable tbody').html(list.length ? list.map(function(X) {
                    var I = byId(X.int), eps = X.eps.length ? X.eps.map(function(k) { return epOf(I, k)[1]; }).join(', ') : 'All endpoints';
                    var sub = X.status === 'Resolved' ? 'by ' + X.resolved[0] + ' · ' + stamp(X.resolved[1]) : X.owner;
                    return '<tr class="clickable" data-id="' + X.id + '"><td>' + badge(SEV_CLASS[X.sev], X.sev) + '</td>' +
                        '<td><span class="fin-name">' + esc(X.title) + '</span><span class="sub-value">' + X.id + ' · ' + X.type + ' · HTTP ' + HTTP[X.type] + '</span></td>' +
                        '<td class="small">' + esc(I.name) + '<div class="sub-value">' + esc(eps) + '</div></td>' +
                        '<td class="num">' + num(X.count) + '<div class="sub-value">' + (X.today ? num(X.today) + ' today' : 'none today') + '</div></td>' +
                        '<td class="small">' + noYear(X.firstDay) + (X.lastDay !== X.firstDay ? ' to ' + noYear(X.lastDay) : '') + '<div class="sub-value">' + (X.status === 'Resolved' ? 'ended' : 'ongoing') + '</div></td>' +
                        '<td class="small">' + esc(retryText(X)) + '<div class="sub-value">' + esc(POLICY[X.type][0] ? POLICY[X.type][0] + (POLICY[X.type][0] === 1 ? ' attempt' : ' attempts') : 'not retried') + '</div></td>' +
                        '<td>' + badge(STATE_CLASS[X.status], X.status) + '<div class="sub-value">' + esc(sub) + '</div></td>' +
                        '<td><div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                        '<button type="button" class="dropdown-item js-exc" data-act="view"><i class="fas fa-eye"></i> View</button>' +
                        '<button type="button" class="dropdown-item js-exc" data-act="calls"><i class="fas fa-list"></i> Show Failed Calls</button>' +
                        (X.alert ? '<a class="dropdown-item" href="critical-alerts.php?id=' + X.alert + '"><i class="fas fa-bell"></i> Alert ' + X.alert + '</a>' : '') +
                        '<a class="dropdown-item" href="integration-failures.php?integration=' + X.int + '"><i class="fas fa-plug"></i> Integration Failures</a></div></div></td></tr>';
                }).join('') : '<tr><td colspan="8" class="text-center text-muted small">No exceptions with this status.</td></tr>');
            }
            $('#excState').on('change', renderExceptions);
            $('#excTable').on('click', 'tbody tr.clickable', function(e) { if ($(e.target).closest('.dropdown').length) { return; } openException($(this).data('id')); });
            $('#excTable').on('click', '.js-exc', function() { var id = $(this).closest('tr').data('id'); if ($(this).data('act') === 'calls') { showCalls(id); } else { openException(id); } });

            /* =====================================================
            EXCEPTION DETAIL
            ===================================================== */
            var viewing = null;
            function openException(id) {
                var X = viewing = excById(id), I = byId(X.int), done = X.status === 'Resolved';
                $('#eTitle').text(X.title);
                $('#eSub').html(badge(SEV_CLASS[X.sev], X.sev) + ' ' + badge(STATE_CLASS[X.status], X.status) + ' <span class="ml-1">' + X.id + ' · ' + esc(I.name) + '</span>');
                $('#eMessage').html('<b>Error:</b> ' + esc(X.sample));
                var eps = X.eps.length ? X.eps.map(function(k) { var E = epOf(I, k); return E[2] + ' ' + E[3]; }).join(', ') : 'All endpoints';
                var mine = CALLS.filter(function(c) { return c.exc === X.id; });
                var info = [['Integration', I.name + ' · ' + I.id], ['Endpoint', eps], ['Category', X.type + ' (HTTP ' + HTTP[X.type] + ')'], ['Owner', X.owner],
                    ['Occurrences', num(X.count) + ' in the last 30 days, ' + num(X.today) + ' today'], ['First and Latest', noYear(X.firstDay) + ' to ' + noYear(X.lastDay)],
                    ['Retry Policy', POLICY[X.type][0] ? POLICY[X.type][0] + ' attempts, ' + POLICY[X.type][1] : POLICY[X.type][1]], ['Waiting for Replay', num(mine.filter(needsReplay).length) + ' calls today']];
                if (NOTES[X.int + '|' + X.type]) { info.push(['What Happened', NOTES[X.int + '|' + X.type]]); }
                $('#eGrid').html(info.map(function(x, i) { return '<div' + (i === 8 ? ' class="full"' : '') + '><div class="label">' + x[0] + '</div><div class="value">' + esc(x[1]) + '</div></div>'; }).join(''));
                var rows = [], start = Math.max(DATES.indexOf(X.firstDay) - 2, LAST - 29), end = X.to ? Math.min(LAST, DATES.indexOf(X.lastDay) + 2) : LAST;
                for (var i = end; i >= Math.max(start, end - 13); i--) {
                    var calls = 0, fail = 0;
                    ENDPOINTS[I.dir].forEach(function(E) { if (X.eps.length && X.eps.indexOf(E[0]) < 0) { return; } var L = LOG[I.id][E[0]][i]; calls += L.calls; if (inWindow(X, DATES[i])) { fail += L.err[X.type] || 0; } });
                    rows.push('<tr><td>' + noYear(DATES[i]) + (i === LAST ? ' (to ' + NOW + ')' : '') + '</td><td class="num">' + num(calls) + '</td><td class="num">' + num(fail) + '</td><td class="num' + (pct(fail, calls) > 5 ? ' margin-low' : '') + '">' + pct(fail, calls).toFixed(2) + '%</td></tr>');
                }
                $('#eDays tbody').html(rows.join(''));
                $('#eOwner').val(X.owner); $('#eStatus').val(X.status); $('#eNote').val('').removeClass('is-invalid'); $('#eForm').toggle(!done);
                renderLog(X);
                $('#eAlert').toggle(!!X.alert).attr('href', 'critical-alerts.php?id=' + X.alert).html('<i class="fas fa-bell"></i> Alert ' + X.alert);
                $('#eReplay').toggle(mine.filter(needsReplay).length > 0).html('<i class="fas fa-redo"></i> Replay ' + mine.filter(needsReplay).length + ' Failed Calls');
                $('#eSave').toggle(!done);
                $('#excModal').modal('show');
            }
            function renderLog(X) { $('#eHistory').html(X.log.slice().reverse().map(function(l) { return '<li>' + esc(l[2]) + '<span class="fh-meta">' + esc(l[1]) + ' · ' + stamp(l[0]) + '</span></li>'; }).join('')); }
            $('#eNote').on('input', function() { $(this).removeClass('is-invalid'); });
            /* In production: PATCH /api/exceptions/{id}, written to the Audit Log */
            $('#eSave').on('click', function() {
                var X = viewing, owner = $('#eOwner').val(), st = $('#eStatus').val(), note = $.trim($('#eNote').val()), at = TODAY + ' ' + NOW;
                if (st === 'Resolved' && !note) { $('#eNote').addClass('is-invalid').trigger('focus'); return; }
                if (owner !== X.owner) { X.log.push([at, USER, 'Assigned to ' + owner + '.']); X.owner = owner; }
                if (st === 'Resolved') { X.status = st; X.to = TODAY; X.resolved = [USER, at, note]; X.log.push([at, USER, 'Resolved: ' + note]); }
                else { if (st !== X.status) { X.log.push([at, USER, 'Status changed to ' + st + '.']); X.status = st; } if (note) { X.log.push([at, USER, note]); } }
                renderAll(); openException(X.id);
            });
            $('#eReplay').on('click', function() { replay(CALLS.filter(function(c) { return c.exc === viewing.id && needsReplay(c); })); openException(viewing.id); });
            $('#eCalls').on('click', function() { $('#excModal').modal('hide'); showCalls(viewing.id); });
            function showCalls(excId) {
                var X = excById(excId);
                $('#intFilter').val(X.int); $('#catFilter').val(X.type); $('#retryFilter').val(''); $('#callSearch').val(excId); calls.search(excId).draw();
                $('html, body').animate({ scrollTop: $('#callTable').offset().top - 140 }, 200);
            }

            /* =====================================================
            REPLAY: sends the stored request again
            ===================================================== */
            function replay(list) {
                if (!list.length) { return; }
                var held = list.filter(blocked);
                if (held.length === list.length) { window.alert('These calls fail again until ' + held[0].exc + ' is fixed. Resolve the exception first, then replay.'); return; }
                if (held.length) { window.alert(held.length + ' of these calls are held until ' + held[0].exc + ' is fixed. The other ' + (list.length - held.length) + ' are replayed.'); }
                /* In production: POST /api/logs/replay with the log IDs */
                list.filter(function(c) { return !blocked(c); }).forEach(function(c) { c.outcome = 'Replayed'; c.log.push([NOW, USER, 'Replayed by hand: ' + (c.type === 'Rate limited (429)' ? '200 OK after the rate window' : '200 OK')]); });
                renderAll();
            }

            /* =====================================================
            FAILED CALLS TABLE
            ===================================================== */
            INTEGRATIONS.forEach(function(I) { $('#intFilter').append(new Option(I.name, I.id)); });
            TYPES.forEach(function(t) { $('#catFilter').append(new Option(t, t)); });
            var calls = $('#callTable').DataTable({
                data: CALLS,
                pageLength: 10,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[0, 'desc']],
                columns: [
                    { data: 'min', render: function(d, t, c) { return t === 'display' ? '<div class="small">' + c.at + '</div><div class="sub-value">' + c.id + '</div>' : (t === 'filter' ? c.id + ' ' + c.at : d); } },
                    { data: 'int', render: function(d, t) { var I = byId(d); return t === 'display' ? '<div class="small">' + esc(I.name) + '</div><div class="sub-value">' + I.dir + '</div>' : I.name; } },
                    { data: 'ep', render: function(d, t, c) {
                        var E = epOf(byId(c.int), d);
                        if (t !== 'display') { return [E[1], E[3], c.ref, c.cor, c.exc].join(' '); }
                        return '<div class="small">' + E[2] + ' ' + esc(E[3].replace('{id}', c.ref).replace('{partner}', byId(c.int).partner.toLowerCase())) + '</div><div class="sub-value">' + esc(E[1]) + ' · ' + c.cor + '</div>'; } },
                    { data: 'type', render: function(d, t, c) { return t === 'display' ? '<div class="small">' + d + '</div><div class="sub-value">' + (c.exc ? c.exc : 'within normal rate') + '</div>' : d; } },
                    { data: 'http', className: 'num' },
                    { data: 'lat', className: 'num', render: function(d, t) { return t === 'display' ? ms(d) : d; } },
                    { data: 'outcome', render: function(d, t, c) {
                        if (t !== 'display') { return d; }
                        var sub = d === 'Not retried' ? (blocked(c) ? 'held for ' + c.exc : 'held') : (d === 'Replayed' ? 'by hand' : c.tries + ' of ' + POLICY[c.type][0] + ' attempts');
                        return badge(RETRY_CLASS[d], d) + '<span class="sub-value"> ' + esc(sub) + '</span>'; } },
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, c) {
                        if (t !== 'display') { return ''; }
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                            '<button type="button" class="dropdown-item js-call" data-act="view"><i class="fas fa-eye"></i> View Request</button>' +
                            (needsReplay(c) ? '<button type="button" class="dropdown-item js-call" data-act="replay"><i class="fas fa-redo"></i> Replay</button>' : '') +
                            (c.exc ? '<button type="button" class="dropdown-item js-call" data-act="exc"><i class="fas fa-bug"></i> Exception ' + c.exc + '</button>' : '') + '</div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No failed calls today.',
                    zeroRecords: 'No failed calls match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ failed calls',
                    infoEmpty: 'Showing 0 failed calls',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            $.fn.dataTable.ext.search.push(function(settings, data, index, c) {
                if (settings.nTable.id !== 'callTable') { return true; }
                var i = $('#intFilter').val(), t = $('#catFilter').val(), o = $('#retryFilter').val();
                return (!i || c.int === i) && (!t || c.type === t) && (!o || c.outcome === o);
            });
            $('#intFilter, #catFilter, #retryFilter').on('change', function() { calls.draw(); });
            var searchTimer;
            $('#callSearch').on('input', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { calls.search(v).draw(); }, 300); });
            $('#searchBtn').on('click', function() { calls.search($('#callSearch').val()).draw(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#callSearch').val(''); $('#intFilter, #catFilter, #retryFilter').val(''); calls.search('').draw(); });
            $('#callTable').on('click', '.js-call', function() {
                var c = calls.row($(this).closest('tr')).data(), k = $(this).data('act');
                if (k === 'replay') { replay([c]); }
                if (k === 'view') { openCall(c.id); }
                if (k === 'exc') { openException(c.exc); }
            });
            function renderAll() { calls.rows().invalidate(); calls.draw(false); renderExceptions(); renderSummary(); }

            /* =====================================================
            CALL DETAIL: masked request and response
            ===================================================== */
            var BODIES = {
                'Timeout': function() { return '(no response within the timeout)'; },
                'Server error (5xx)': function() { return '{\n  "error": "bad_gateway",\n  "message": "Upstream service unavailable"\n}'; },
                'Invalid payload': function() { return '{\n  "surveys": [\n    { "id": "CNT-88412031", "cpi": 3.25, "loi": null, "ir": 28 }\n  ]\n}\n\nHBG validation: field "loi" is required and must be a number.'; },
                'Rate limited (429)': function() { return 'Retry-After: 60\n{\n  "error": "rate_limited",\n  "limit": "60 per minute"\n}'; },
                'Authentication': function() { return '{\n  "error": "invalid_client"\n}'; },
                'Mapping failure': function() { return '{\n  "id": "TOL-201145",\n  "status": "Reconciling",\n  "completes": 1000\n}\n\nHBG mapping: Toluna status "Reconciling" has no HBG survey status.'; },
                'Webhook failure': function() { return '{\n  "error": "upstream unavailable"\n}'; }
            };
            var viewingCall = null;
            function openCall(id) {
                var c = viewingCall = callById(id), I = byId(c.int), E = epOf(I, c.ep), path = E[3].replace('{id}', c.ref).replace('{partner}', I.partner.toLowerCase());
                $('#cTitle').text(E[2] + ' ' + path);
                $('#cSub').html(esc(I.name) + ' · ' + esc(E[1]) + ' · ' + badge(RETRY_CLASS[c.outcome], c.outcome));
                var info = [['Log ID', c.id], ['Correlation ID', c.cor], ['Request Time', 'Today, ' + c.at], ['Category', c.type], ['HTTP Code', c.http], ['Latency', ms(c.lat) + (c.type === 'Timeout' ? ' (timeout)' : '')],
                    ['Exception', c.exc || 'None: within the normal failure rate'], ['Survey or Respondent', c.ref]];
                $('#cGrid').html(info.map(function(x) { return '<div><div class="label">' + x[0] + '</div><div class="value">' + esc(x[1]) + '</div></div>'; }).join(''));
                var auth = I.auth.indexOf('OAuth') > -1 ? 'Authorization: Bearer ****' + c.cor.slice(-4) : (I.auth.indexOf('API key') > -1 ? 'X-Api-Key: ****' + c.cor.slice(-4) : 'X-Signature: sha256=****' + c.cor.slice(-4));
                var body = E[2] === 'POST' ? '\n\n{\n  "respondent": "' + c.ref.slice(0, 4) + '****' + c.ref.slice(-2) + '",\n  "outcome": "complete",\n  "survey": "SUR-000008"\n}' : '';
                $('#cRequest').text(E[2] + ' ' + path + '\n' + auth + '\nX-Correlation-ID: ' + c.cor + '\nX-HBG-Integration: ' + I.id + body);
                $('#cResponse').text(c.http + '\n' + BODIES[c.type]());
                var tries = [], t0 = c.min;
                for (var i = 0; i < (c.outcome === 'Not retried' ? 0 : c.tries); i++) {
                    var last = i === c.tries - 1, okNow = last && c.outcome === 'Recovered';
                    t0 += c.type === 'Webhook failure' ? [1, 2, 5, 15, 30, 60][i] : (c.type === 'Rate limited (429)' ? 1 : Math.pow(2, i) * 0.5);
                    tries.push('<li>Retry ' + (i + 1) + ': ' + (okNow ? '200 OK' : c.http + ' ' + c.type.toLowerCase()) + '<span class="fh-meta">System · ' + hm(Math.min(MINUTE_NOW, Math.round(t0))) + '</span></li>');
                }
                if (c.outcome === 'Retrying') { tries.push('<li>Next retry scheduled<span class="fh-meta">System</span></li>'); }
                if (c.outcome === 'Not retried') { tries.push('<li>' + esc(POLICY[c.type][2]) + '<span class="fh-meta">System · ' + c.at + '</span></li>'); }
                c.log.forEach(function(l) { tries.push('<li>' + esc(l[2]) + '<span class="fh-meta">' + esc(l[1]) + ' · ' + l[0] + '</span></li>'); });
                $('#cAttempts').html('<li>First attempt: ' + c.http + ' ' + c.type.toLowerCase() + '<span class="fh-meta">System · ' + c.at + '</span></li>' + tries.join(''));
                $('#cReplay').toggle(needsReplay(c));
                $('#callModal').modal('show');
            }
            $('#cReplay').on('click', function() { replay([viewingCall]); openCall(viewingCall.id); });
            $('#cCopy').on('click', function() { if (navigator.clipboard) { navigator.clipboard.writeText(viewingCall.cor); } $(this).html('<i class="fas fa-check"></i> Copied'); var b = this; setTimeout(function() { $(b).html('<i class="fas fa-copy"></i> Copy Correlation ID'); }, 1500); });

            /* =====================================================
            EXPORT: the failed calls the filters show
            ===================================================== */
            $('#exportCsv').on('click', function() {
                var rows = [['Log ID', 'Time', 'Integration', 'Integration ID', 'Endpoint', 'Method', 'Path', 'Category', 'HTTP', 'Latency (ms)', 'Retry Outcome', 'Attempts', 'Exception', 'Correlation ID', 'Reference']];
                calls.rows({ search: 'applied', order: 'applied' }).data().each(function(c) { var I = byId(c.int), E = epOf(I, c.ep); rows.push([c.id, TODAY + ' ' + c.at, I.name, I.id, E[1], E[2], E[3], c.type, c.http, c.lat, c.outcome, c.tries, c.exc || '', c.cor, c.ref]); });
                var url = URL.createObjectURL(new Blob([rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n')], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a'); link.href = url; link.download = 'hbg-failed-calls-' + TODAY + '.csv';
                document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
            });

            /* Deep links: ?integration=INT-003 filters the failed calls, ?id=ERR-000411 opens an exception */
            var params = new URLSearchParams(window.location.search);
            if (params.get('integration') && byId(params.get('integration'))) { $('#intFilter').val(params.get('integration')); }
            if (params.get('state') === 'all') { $('#excState').val(''); }
            calls.draw(); renderExceptions(); renderSummary();
            if (params.get('id') && excById(params.get('id'))) { openException(params.get('id')); }
        });
    </script>

<?php include("../footer.php") ?>
