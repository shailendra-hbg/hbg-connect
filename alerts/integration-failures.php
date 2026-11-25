<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list integration-failures">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-plug"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Integration Failures</h6>
                            <div class="client-meta" id="dataStamp"></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <a class="btn btn-light-custom btn-sm mr-2" href="api-exceptions.php"><i class="fas fa-bug"></i> API Exceptions</a>
                        <a class="btn btn-primary border-radius btn-sm" href="../reports/api-reports.php"><i class="fas fa-plug"></i> API Reports</a>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Integrations With Problems </div>
                            <div class="summary-value" id="sumProblem"> 0 </div>
                            <div class="summary-change" id="sumProblemSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-plug"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Downtime, Last 30 Days </div>
                            <div class="summary-value" id="sumDown"> 0 </div>
                            <div class="summary-change" id="sumDownSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-power-off"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Sync Jobs With Problems </div>
                            <div class="summary-value" id="sumSync"> 0 </div>
                            <div class="summary-change" id="sumSyncSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-sync-alt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Failed Postbacks Today </div>
                            <div class="summary-value" id="sumPost"> 0 </div>
                            <div class="summary-change" id="sumPostSub"></div>
                            <div class="summary-icon green"><i class="fas fa-reply"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- INTEGRATION STATUS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-heartbeat"></i> </div>
                        <div>
                            <h3 class="card-title">Integration Status</h3>
                            <div class="section-subtitle">Health on the last 24 hours, as on API Reports. Click an integration for its incidents and change log.</div>
                        </div>
                    </div>
                    <select id="dirFilter" class="custom-select w-auto">
                        <option value=""> Demand and Supply </option>
                        <option value="Demand">Demand APIs</option>
                        <option value="Supply">Supply APIs</option>
                    </select>
                </div>
                <div class="table-responsive">
                    <table id="intTable" class="table custom-table fin-table mb-0">
                        <thead>
                            <tr>
                                <th>Integration</th>
                                <th>Health</th>
                                <th class="num">Failure Rate, 24 h</th>
                                <th class="num">Uptime, 30 Days</th>
                                <th>Last Successful Call</th>
                                <th>Open Problems</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>

            <!-- SYNC JOBS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon primary"> <i class="fas fa-sync-alt"></i> </div>
                        <div>
                            <h3 class="card-title">Sync Jobs</h3>
                            <div class="section-subtitle">Scheduled survey, quota and status syncs with demand partners, and the jobs that push to suppliers</div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="syncTable" class="table custom-table fin-table mb-0">
                        <thead>
                            <tr>
                                <th>Job</th>
                                <th>Integration</th>
                                <th>Schedule</th>
                                <th>Last Run</th>
                                <th>Result</th>
                                <th class="num">Failed Today</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>

            <!-- INCIDENTS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon warning"> <i class="fas fa-power-off"></i> </div>
                        <div>
                            <h3 class="card-title">Outages, Last 30 Days</h3>
                            <div class="section-subtitle">Times an integration could not be reached at all. Short blips under 10 minutes are included.</div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="incTable" class="table custom-table fin-table mb-0">
                        <thead>
                            <tr>
                                <th>Incident</th>
                                <th>Integration</th>
                                <th>Started</th>
                                <th class="num">Duration</th>
                                <th class="num">Calls Failed</th>
                                <th>Cause</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        INTEGRATION MODAL
    ========================================================= -->
    <div class="modal fade" id="intModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-xl">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title mb-2" id="iTitle">Integration</h5>
                        <small class="text-muted" id="iSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="detail-grid mb-3" id="iGrid"></div>
                    <div class="row">
                        <div class="col-lg-6">
                            <div class="section-subtitle font-weight-bold mb-2">Last 14 Days</div>
                            <div class="table-responsive mb-3">
                                <table class="table mini-table" id="iDays">
                                    <thead><tr><th>Day</th><th class="num">Calls</th><th class="num">Failure Rate</th><th class="num">Downtime</th><th>Main Failure</th></tr></thead>
                                    <tbody></tbody>
                                </table>
                            </div>
                        </div>
                        <div class="col-lg-6">
                            <div class="section-subtitle font-weight-bold mb-2">Open Problems</div>
                            <ul class="fin-history mb-3" id="iProblems"></ul>
                            <div class="section-subtitle font-weight-bold mb-2">Change Log</div>
                            <ul class="fin-history" id="iChanges"></ul>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <span class="small text-muted mr-auto" id="iTestResult"></span>
                    <button type="button" class="btn btn-sm btn-light-custom" id="iPause"><i class="fas fa-pause"></i> Pause</button>
                    <button type="button" class="btn btn-sm btn-light-custom" id="iTest"><i class="fas fa-vial"></i> Test Connection</button>
                    <a class="btn btn-sm btn-primary border-radius" id="iExceptions" href="api-exceptions.php"><i class="fas fa-bug"></i> API Exceptions</a>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — the same 60 days of API logs and downtime as API Reports and API Exceptions, so health,
            uptime and failure counts agree; sync jobs, outages and the change log are built on top of them
            In production: GET /api/integrations/health · GET /api/integrations/{id}/incidents|changes · GET /api/sync-jobs
            POST /api/integrations/{id}/test|pause|resume · POST /api/sync-jobs/{id}/run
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
            function agg(days, ints, ep) {
                var t = { calls: 0, fail: 0, err: {}, w50: 0, w95: 0, down: 0, minutes: 0 };
                TYPES.forEach(function(x) { t.err[x] = 0; });
                ints.forEach(function(I) {
                    days.forEach(function(x) { t.down += DOWN[I.id][x[0]] * x[1]; t.minutes += 1440 * (x[0] === LAST ? PART : 1) * x[1]; });
                    ENDPOINTS[I.dir].forEach(function(E) {
                        if (ep && E[0] !== ep) { return; }
                        days.forEach(function(x) {
                            var L = LOG[I.id][E[0]][x[0]], c = L.calls * x[1];
                            t.calls += c; t.w50 += L.p50 * c; t.w95 += L.p95 * c;
                            $.each(L.err, function(k, v) { t.err[k] += v * x[1]; t.fail += v * x[1]; });
                        });
                    });
                });
                t.p50 = t.calls ? t.w50 / t.calls : 0; t.p95 = t.calls ? t.w95 / t.calls : 0; t.rate = pct(t.fail, t.calls);
                t.uptime = t.minutes ? 100 - pct(t.down, t.minutes) : 100;
                t.top = TYPES.slice().sort(function(a, b) { return t.err[b] - t.err[a]; })[0];
                return t;
            }
            /* Health on the last 24 hours: Down under 95% uptime; Degraded above 2% failures, any endpoint above 5%, or p95 above 1.5 s */
            var DAY24 = [[LAST - 1, 1 - PART], [LAST, 1]];
            function health(I) {
                if (I.disabledOn) { return 'Disabled'; }
                var a = agg(DAY24, [I]);
                if (a.uptime < 95) { return 'Down'; }
                var worst = ENDPOINTS[I.dir].reduce(function(m, E) { var e = agg(DAY24, [I], E[0]); return Math.max(m, e.calls >= 50 ? e.rate : 0); }, 0);
                return a.rate > 2 || worst > 5 || a.p95 > 1500 ? 'Degraded' : 'Healthy';
            }
            var HEALTH_CLASS = { 'Healthy': 'survey-live', 'Degraded': 'survey-paused', 'Down': 'survey-closed', 'Disabled': 'survey-archived' };
            function healthBadge(I) { var h = health(I); return '<span class="status-badge ' + HEALTH_CLASS[h] + '">' + h + '</span>'; }
            function lastSuccess(I) {
                if (I.disabledOn) { return { on: I.disabledOn, at: I.disabledAt }; }
                return { on: TODAY, at: '13:5' + (+I.id.slice(-1) % 10) };
            }
            function partnerName(I) { return I.dir === 'Demand' ? I.partner : I.name; }
            var MINUTE_NOW = NOW_HOUR * 60;
            function hm(m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); }
            function stamp(ts) { var d = ts.slice(0, 10); return (d === TODAY ? 'Today' : noYear(d)) + ', ' + ts.slice(11); }
            function badge(cls, text) { return '<span class="status-badge ' + cls + '">' + text + '</span>'; }
            function mins(m) { return m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '') : m + ' min'; }
            var MONTH30 = []; for (var i = LAST - 29; i <= LAST; i++) { MONTH30.push([i, 1]); }
            $('#dataStamp').text('Integration health, outages and sync job failures for every demand and supply integration. Data to ' + fmtDay(TODAY) + ', ' + NOW + '.');

            /* Open exceptions and alerts, as on API Exceptions and Critical Alerts */
            var PROBLEMS = {
                'INT-003': [['ERR-000411', 'Critical', 'Survey Detail mapping failures since 06:00; status sync stopped for SUR-000005']],
                'INT-015': [['ERR-000409', 'High', 'Outcome postbacks returning 500 since Oct 5; retries recovering most']],
                'INT-001': [['ERR-000412', 'Low', 'Some inventory surveys sent without a length of interview']]
            };
            var PAUSED = {};
            var CHANGES = {
                'INT-001': [['2026-10-06 10:20', 'System', 'Region quotas (4) for SUR-000001 added by the Cint quota sync'], ['2026-08-12 11:00', 'Arjun T.', 'Moved to Cint Exchange API v2.3']],
                'INT-002': [['2026-10-16 10:00', 'Arjun T.', 'Dynata migration finished; monitoring back to normal thresholds'], ['2026-10-13 18:00', 'Arjun T.', 'Dynata gave notice of a platform migration on Oct 14 and 15']],
                'INT-003': [['2026-10-12 05:05', 'Neha R.', 'Client secret updated after Toluna rotated it; integration resumed'], ['2026-10-12 02:12', 'System', 'Integration paused automatically after authentication failures'], ['2026-09-02 15:30', 'Neha R.', 'Status mapping reviewed for API v1.4']],
                'INT-004': [['2026-10-17 13:40', 'Arjun T.', 'Quota polling interval changed from 60 s to 90 s']],
                'INT-015': [['2026-10-15 12:25', 'Neha R.', 'Postback retries kept at 6 attempts over 2 h while Mobile Pulse fixes MP-2231']],
                'INT-018': [['2026-10-10 09:12', 'Kiran P.', 'Integration disabled: supplier suspended after a fraud spike']]
            };
            INTEGRATIONS.forEach(function(I) { CHANGES[I.id] = (CHANGES[I.id] || []).concat([[I.live + ' 10:00', I.owner, 'Went live in production on ' + I.version]]); });

            /* =====================================================
            OUTAGES: each day with downtime in the last 30 days
            ===================================================== */
            var CAUSES = ['Partner endpoint stopped responding; recovered without action', 'Connection resets from the partner\'s load balancer', 'TLS handshake failures during a partner certificate change', 'Partner returned 503 during their maintenance window'];
            var KNOWN = {
                'INT-003|2026-10-12': [130, 'Authentication: Toluna rotated the client secret. Integration paused until the credential was updated.', 'ERR-000402'],
                'INT-002|2026-10-14': [600, 'Dynata platform migration: endpoints unreachable between timeouts', 'ERR-000405']
            };
            var INCIDENTS = [];
            INTEGRATIONS.forEach(function(I) {
                var r = seeded('outage|' + I.id);
                for (var i = LAST - 29; i <= LAST; i++) {
                    var m = DOWN[I.id][i];
                    if (!m) { continue; }
                    var k = KNOWN[I.id + '|' + DATES[i]], start = k ? k[0] : Math.floor(r() * (i === LAST ? MINUTE_NOW - m : 1440 - m)), calls = 0;
                    ENDPOINTS[I.dir].forEach(function(E) { calls += LOG[I.id][E[0]][i].calls / (i === LAST ? MINUTE_NOW : 1440) * m; });
                    INCIDENTS.push({ id: '', int: I.id, day: DATES[i], start: start, minutes: m, calls: Math.round(calls), cause: k ? k[1] : CAUSES[Math.floor(r() * CAUSES.length)], exc: k ? k[2] : null });
                }
            });
            INCIDENTS.sort(function(a, b) { return (a.day + hm(a.start)).localeCompare(b.day + hm(b.start)); });
            INCIDENTS.forEach(function(x, n) { x.id = 'INC-' + ('00000' + (2201 + n)).slice(-6); });

            /* =====================================================
            SYNC JOBS: [job, integration, endpoint, schedule, minutes between runs]
            ===================================================== */
            var JOBS = [];
            INTEGRATIONS.forEach(function(I) {
                var list = I.dir === 'Demand' ? [['Survey inventory sync', 'inv', 'Every 5 minutes', 5], ['Quota sync', 'quota', 'Every 15 minutes', 15], ['Survey status sync', 'detail', 'Every 15 minutes', 15], ['Reconciliation upload', 'recon', 'When a file is approved', 0]]
                    : [['Survey availability push', 'offers', 'Every 10 minutes', 10], ['Outcome postback delivery', 'postback', 'Queue, continuous', 1]];
                list.forEach(function(j) { JOBS.push({ id: 'JOB-' + I.id.slice(-3) + '-' + j[1], name: j[0], int: I.id, ep: j[1], schedule: j[2], every: j[3] }); });
            });
            function jobState(J) {
                var I = byId(J.int), L = LOG[I.id][J.ep][LAST], failed = 0;
                $.each(L.err, function(k, v) { failed += v; });
                var last = J.every ? MINUTE_NOW - (MINUTE_NOW % J.every) - (J.every > 1 ? 0 : 1) : null, s = { failed: failed, last: last, result: 'OK', note: 'all items synced' };
                if (I.disabledOn) { return { failed: 0, last: null, lastText: 'Stopped ' + noYear(I.disabledOn) + ', ' + I.disabledAt, result: 'Disabled', note: 'integration disabled' }; }
                if (PAUSED[I.id]) { return { failed: failed, last: null, lastText: 'Paused at ' + PAUSED[I.id], result: 'Paused', note: 'integration paused by hand' }; }
                if (J.int === 'INT-003' && J.ep === 'detail') { s.result = 'Partial'; s.note = '1 survey skipped: SUR-000005 has an unmapped status'; }
                if (J.int === 'INT-001' && J.ep === 'inv') { s.result = 'Partial'; s.note = 'surveys without a length of interview skipped'; }
                if (J.int === 'INT-015' && J.ep === 'postback') { s.result = 'Degraded'; s.note = num(failed) + ' postbacks failed today; retries running'; }
                if (J.int === 'INT-001' && J.ep === 'quota') { s.note = 'last failure Oct 18, 22:40 (503), recovered on retry'; }
                if (J.ep === 'recon') { s.last = null; s.lastText = 'Oct 3, 11:20'; s.note = 'September files uploaded'; }
                if (s.last != null) { s.lastText = 'Today, ' + hm(s.last); }
                return s;
            }
            var JOB_CLASS = { 'OK': 'survey-live', 'Partial': 'survey-paused', 'Degraded': 'survey-paused', 'Failing': 'survey-closed', 'Paused': 'survey-draft', 'Disabled': 'survey-archived' };

            /* =====================================================
            SUMMARY
            ===================================================== */
            function healthOf(I) { return PAUSED[I.id] ? 'Paused' : health(I); }
            var STATE_CLASS = $.extend({ 'Paused': 'survey-draft' }, HEALTH_CLASS);
            function renderSummary() {
                var bad = INTEGRATIONS.filter(function(I) { var h = healthOf(I); return h === 'Degraded' || h === 'Down'; });
                $('#sumProblem').text(bad.length + ' of ' + INTEGRATIONS.filter(function(I) { return !I.disabledOn; }).length); $('#sumProblemSub').text(bad.length ? bad.map(function(I) { return I.partner.indexOf('SUP-') === 0 ? I.name : I.partner; }).join(', ') + ' · 1 disabled' : 'all healthy');
                var down = INCIDENTS.reduce(function(t, x) { return t + x.minutes; }, 0);
                $('#sumDown').text(mins(down)); $('#sumDownSub').text(INCIDENTS.length + ' outages · ' + INCIDENTS.filter(function(x) { return x.minutes >= 60; }).length + ' over an hour');
                var failing = JOBS.filter(function(J) { var s = jobState(J).result; return s !== 'OK' && s !== 'Disabled'; });
                $('#sumSync').text(failing.length + ' of ' + JOBS.length); $('#sumSyncSub').text(failing.map(function(J) { return byId(J.int).partner.indexOf('SUP-') === 0 ? byId(J.int).name : byId(J.int).partner; }).filter(function(v, i, a) { return a.indexOf(v) === i; }).join(', ') || 'all running');
                var post = 0, postCalls = 0; INTEGRATIONS.forEach(function(I) { if (I.dir === 'Supply') { var L = LOG[I.id].postback[LAST]; postCalls += L.calls; $.each(L.err, function(k, v) { post += v; }); } });
                $('#sumPost').text(num(post)); $('#sumPostSub').text(pct(post, postCalls).toFixed(2) + '% of ' + num(postCalls) + ' postbacks · retries running');
            }

            /* =====================================================
            INTEGRATION STATUS
            ===================================================== */
            function renderIntegrations() {
                var dir = $('#dirFilter').val(), order = { 'Down': 0, 'Degraded': 1, 'Paused': 2, 'Healthy': 3, 'Disabled': 4 };
                var list = INTEGRATIONS.filter(function(I) { return !dir || I.dir === dir; }).sort(function(a, b) { return order[healthOf(a)] - order[healthOf(b)] || (a.id < b.id ? -1 : 1); });
                $('#intTable tbody').html(list.map(function(I) {
                    var h = healthOf(I), d = agg(DAY24, [I]), m = agg(MONTH30, [I]), ls = lastSuccess(I), probs = PROBLEMS[I.id] || [];
                    return '<tr class="clickable" data-id="' + I.id + '"><td><div class="fin-name">' + esc(I.name) + '</div><div class="sub-value">' + I.id + ' · ' + I.dir + ' · ' + I.version + ' · ' + esc(I.owner) + '</div></td>' +
                        '<td>' + badge(STATE_CLASS[h], h) + '</td>' +
                        '<td class="num">' + (d.calls ? '<div class="' + (d.rate > 2 ? 'margin-low' : '') + '">' + d.rate.toFixed(2) + '%</div><div class="sub-value">' + num(d.fail) + ' of ' + num(d.calls) + '</div>' : '<div class="text-muted">-</div>') + '</td>' +
                        '<td class="num">' + m.uptime.toFixed(2) + '%<div class="sub-value">' + (m.down ? mins(Math.round(m.down)) + ' down' : 'no downtime') + '</div></td>' +
                        '<td class="small">' + (ls.on === TODAY ? 'Today' : noYear(ls.on)) + ', ' + ls.at + (I.disabledOn ? '<div class="sub-value">supplier suspended</div>' : '') + '</td>' +
                        '<td class="small">' + (probs.length ? probs.map(function(p) { return '<a href="api-exceptions.php?id=' + p[0] + '">' + p[0] + '</a> ' + p[1]; }).join('<br>') : '<div class="text-muted">none</div>') + '</td>' +
                        '<td><div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                        '<button type="button" class="dropdown-item js-int" data-act="view"> <i class="fas fa-eye"></i> View</button>' +
                        (I.disabledOn ? '' : '<button type="button" class="dropdown-item js-int" data-act="test"><i class="fas fa-vial"></i> Test Connection</button>' +
                        '<button type="button" class="dropdown-item js-int" data-act="pause"><i class="fas fa-' + (PAUSED[I.id] ? 'play' : 'pause') + '"></i> ' + (PAUSED[I.id] ? 'Resume' : 'Pause') + '</button>') +
                        '<a class="dropdown-item" href="api-exceptions.php?integration=' + I.id + '"><i class="fas fa-bug"></i> API Exceptions</a>' +
                        '<a class="dropdown-item" href="../reports/api-reports.php?integration=' + I.id + '"><i class="fas fa-plug"></i> API Reports</a></div></div></td></tr>';
                }).join(''));
            }
            $('#dirFilter').on('change', renderIntegrations);
            $('#intTable').on('click', 'tbody tr.clickable', function(e) { if ($(e.target).closest('.dropdown, a').length) { return; } openIntegration($(this).data('id')); });
            $('#intTable').on('click', '.js-int', function() {
                var id = $(this).closest('tr').data('id'), k = $(this).data('act');
                if (k === 'view') { openIntegration(id); }
                if (k === 'pause') { togglePause(byId(id)); }
                if (k === 'test') { openIntegration(id); testConnection(byId(id)); }
            });

            /* In production: POST /api/integrations/{id}/pause|resume, written to the Audit Log */
            function togglePause(I) {
                if (!PAUSED[I.id]) {
                    if (!window.confirm('Pause ' + I.name + '? HBG stops calling it and its sync jobs stop. ' + (I.dir === 'Demand' ? 'Surveys from ' + I.partner + ' stop taking new respondents.' : 'No respondents are sent to this supplier.'))) { return false; }
                    PAUSED[I.id] = NOW; CHANGES[I.id].unshift([TODAY + ' ' + NOW, USER, 'Integration paused by hand']);
                } else { delete PAUSED[I.id]; CHANGES[I.id].unshift([TODAY + ' ' + NOW, USER, 'Integration resumed']); }
                renderAll(); return true;
            }
            /* In production: POST /api/integrations/{id}/test calls the partner's health or a read-only endpoint */
            function testConnection(I) {
                var E = ENDPOINTS[I.dir][0], ok = !PROBLEMS[I.id] || I.id !== 'INT-015', lat = Math.round(I.p50 * E[5]);
                var text = PAUSED[I.id] ? 'Paused: resume the integration to test it.' : (ok ? 'Test passed: ' + E[2] + ' ' + E[3] + ' returned 200 in ' + ms(lat) + '. Credentials valid.' : 'Test call passed (200 in ' + ms(lat) + '), but postbacks are still failing. See ERR-000409.');
                $('#iTestResult').text(text);
                CHANGES[I.id].unshift([TODAY + ' ' + NOW, USER, 'Connection test: ' + text]);
                renderChanges(I);
            }

            /* =====================================================
            SYNC JOBS
            ===================================================== */
            function renderJobs() {
                var dir = $('#dirFilter').val(), order = { 'Failing': 0, 'Degraded': 1, 'Partial': 2, 'Paused': 3, 'OK': 4, 'Disabled': 5 };
                var list = JOBS.filter(function(J) { return !dir || byId(J.int).dir === dir; }).map(function(J) { return { J: J, s: jobState(J) }; })
                    .sort(function(a, b) { return order[a.s.result] - order[b.s.result] || (a.J.int < b.J.int ? -1 : 1); });
                $('#syncTable tbody').html(list.map(function(x) {
                    var J = x.J, s = x.s, I = byId(J.int), E = ENDPOINTS[I.dir].filter(function(e) { return e[0] === J.ep; })[0];
                    return '<tr data-id="' + J.id + '"><td><div class="fin-name">' + esc(J.name) + '</div><div class="sub-value">' + J.id + ' · ' + E[2] + ' ' + esc(E[3]) + '</div></td>' +
                        '<td class="small">' + esc(I.name) + '<div class="sub-value">' + I.dir + '</div></td><td class="small">' + J.schedule + '</td>' +
                        '<td class="small">' + esc(s.lastText || '-') + '</td>' +
                        '<td>' + badge(JOB_CLASS[s.result], s.result) + '<div class="sub-value">' + esc(s.note) + '</div></td>' +
                        '<td class="num">' + (s.failed ? '<div class="' + (s.result !== 'OK' ? 'margin-low' : '') + '">' + num(s.failed) + '</div>' : '0') + '</td>' +
                        '<td><div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                        (s.result === 'Disabled' || s.result === 'Paused' || !J.every ? '' : '<button type="button" class="dropdown-item js-job" data-act="run"><i class="fas fa-play"></i> Run Now</button>') +
                        '<a class="dropdown-item" href="api-exceptions.php?integration=' + I.id + '"><i class="fas fa-bug"></i> Failed Calls</a></div></div></td></tr>';
                }).join(''));
            }
            /* In production: POST /api/sync-jobs/{id}/run */
            $('#syncTable').on('click', '.js-job', function() {
                var J = JOBS.filter(function(j) { return j.id === $(this).closest('tr').data('id'); }, this)[0], s = jobState(J);
                CHANGES[J.int].unshift([TODAY + ' ' + NOW, USER, J.name + ' run by hand: ' + (s.result === 'OK' ? 'completed' : s.note)]);
                window.alert(J.name + ' for ' + byId(J.int).name + ' ran at ' + NOW + '. Result: ' + s.result + (s.result === 'OK' ? '.' : ', ' + s.note + '.'));
            });

            /* =====================================================
            OUTAGES
            ===================================================== */
            function renderIncidents() {
                var dir = $('#dirFilter').val(), list = INCIDENTS.filter(function(x) { return !dir || byId(x.int).dir === dir; }).slice().reverse();
                $('#incTable tbody').html(list.length ? list.map(function(x) {
                    var I = byId(x.int);
                    return '<tr><td><div class="fin-name">' + x.id + '</div>' + (x.exc ? '<div class="sub-value"><a href="api-exceptions.php?id=' + x.exc + '&state=all">' + x.exc + '</a></div>' : '') + '</td>' +
                        '<td class="small">' + esc(I.name) + '<div class="sub-value">' + I.dir + '</div></td><td class="small">' + stamp(x.day + ' ' + hm(x.start)) + '</td>' +
                        '<td class="num' + (x.minutes >= 60 ? ' margin-low' : '') + '">' + mins(x.minutes) + '</td><td class="num">' + num(x.calls) + '</td>' +
                        '<td class="small">' + esc(x.cause) + '</td><td>' + badge('survey-live', 'Resolved') + '<div class="sub-value">back at ' + hm(x.start + x.minutes) + '</div></td></tr>';
                }).join('') : '<tr><td colspan="7" class="text-center text-muted small">No outages in the last 30 days.</td></tr>');
            }

            /* =====================================================
            INTEGRATION DETAIL
            ===================================================== */
            var viewing = null;
            function renderChanges(I) { $('#iChanges').html(CHANGES[I.id].slice().sort(function(a, b) { return b[0].localeCompare(a[0]); }).slice(0, 8).map(function(c) { return '<li>' + esc(c[2]) + '<span class="fh-meta">' + esc(c[1]) + ' · ' + stamp(c[0]) + '</span></li>'; }).join('')); }
            function openIntegration(id) {
                var I = viewing = byId(id), h = healthOf(I), m = agg(MONTH30, [I]), ls = lastSuccess(I), E0 = ENDPOINTS[I.dir];
                $('#iTitle').text(I.name);
                $('#iSub').html(I.id + ' · ' + I.dir + ' API · ' + badge(STATE_CLASS[h], h));
                var info = [['Partner', I.dir === 'Demand' ? I.partner : I.partner + ', ' + I.name], ['Version and Environment', I.version + ', Production'], ['Authentication', I.auth], ['Technical Owner', I.owner],
                    ['Live Since', fmtDay(I.live)], ['Uptime, 30 Days', m.uptime.toFixed(2) + '% (' + (m.down ? mins(Math.round(m.down)) + ' down' : 'no downtime') + ')'], ['Failure Rate, 30 Days', m.rate.toFixed(2) + '% of ' + num(m.calls) + ' calls'], ['Last Successful Call', (ls.on === TODAY ? 'Today' : fmtDay(ls.on)) + ', ' + ls.at]];
                $('#iGrid').html(info.map(function(x) { return '<div><div class="label">' + x[0] + '</div><div class="value">' + esc(x[1]) + '</div></div>'; }).join(''));
                var rows = [];
                for (var i = LAST; i >= LAST - 13; i--) {
                    var a = agg([[i, 1]], [I]);
                    rows.push('<tr><td>' + noYear(DATES[i]) + (i === LAST ? ' (to ' + NOW + ')' : '') + '</td><td class="num">' + num(a.calls) + '</td><td class="num' + (a.rate > 2 ? ' margin-low' : '') + '">' + (a.calls ? a.rate.toFixed(2) + '%' : '-') + '</td><td class="num">' + (DOWN[I.id][i] ? mins(DOWN[I.id][i]) : '-') + '</td><td class="small">' + (a.fail ? a.top : '-') + '</td></tr>');
                }
                $('#iDays tbody').html(rows.join(''));
                var probs = (PROBLEMS[I.id] || []).map(function(p) { return '<li><a href="api-exceptions.php?id=' + p[0] + '">' + p[0] + '</a> · ' + p[1] + '<span class="fh-meta">' + esc(p[2]) + '</span></li>'; });
                if (I.disabledOn) { probs.push('<li>Disabled since ' + noYear(I.disabledOn) + ', ' + I.disabledAt + '<span class="fh-meta">Supplier suspended. Re-enable it from Supplier Management once the suspension is lifted.</span></li>'); }
                $('#iProblems').html(probs.join('') || '<li class="text-muted">None open</li>');
                renderChanges(I);
                $('#iTestResult').text('');
                $('#iPause, #iTest').toggle(!I.disabledOn); $('#iPause').html('<i class="fas fa-' + (PAUSED[I.id] ? 'play' : 'pause') + '"></i> ' + (PAUSED[I.id] ? 'Resume' : 'Pause'));
                $('#iExceptions').attr('href', 'api-exceptions.php?integration=' + I.id);
                $('#intModal').modal('show');
            }
            $('#iTest').on('click', function() { testConnection(viewing); });
            $('#iPause').on('click', function() { if (togglePause(viewing)) { openIntegration(viewing.id); } });

            function renderAll() { renderSummary(); renderIntegrations(); renderJobs(); renderIncidents(); }
            $('#dirFilter').on('change', function() { renderJobs(); renderIncidents(); });

            /* Deep links: ?integration=INT-003 opens it, ?direction=Supply */
            var params = new URLSearchParams(window.location.search);
            if (params.get('direction')) { $('#dirFilter').val(params.get('direction')); }
            renderAll();
            if (params.get('integration') && byId(params.get('integration'))) { openIntegration(params.get('integration')); }
        });
    </script>

<?php include("../footer.php") ?>
