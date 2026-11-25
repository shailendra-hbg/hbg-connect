<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list api-reports">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-plug"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">API Reports</h6>
                            <div class="client-meta" id="dataStamp"></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <div class="btn-group range-switch mr-2" role="group" id="periodSwitch">
                            <button type="button" class="btn btn-light-custom btn-sm" data-period="1">Today</button>
                            <button type="button" class="btn btn-light-custom btn-sm active" data-period="7">7 Days</button>
                            <button type="button" class="btn btn-light-custom btn-sm" data-period="30">30 Days</button>
                        </div>
                        <button id="exportCsv" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-file-csv"></i> CSV
                        </button>
                        <button id="exportXls" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-file-excel"></i> Excel
                        </button>
                        <button id="scheduleBtn" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-clock"></i> Schedule Report
                        </button>
                    </div>
                </div>
            </div>

            <!-- FILTERS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="filter-row">
                    <div class="row align-items-center">
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="dirFilter" class="custom-select">
                                <option value=""> Demand and Supply </option>
                                <option value="Demand">Demand APIs</option>
                                <option value="Supply">Supply APIs</option>
                            </select>
                        </div>
                        <div class="col-lg-3 col-md-6 mb-2 mb-lg-0">
                            <select id="intFilter" class="custom-select"><option value=""> All Integrations </option></select>
                        </div>
                        <div class="col-lg-6 col-md-6 small text-muted" id="periodText"></div>
                        <div class="col-lg-1 col-md-6">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> API Calls </div>
                            <div class="summary-value" id="sumCalls"> 0 </div>
                            <div class="summary-change" id="sumCallsSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-exchange-alt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Failure Rate </div>
                            <div class="summary-value" id="sumErr"> 0% </div>
                            <div class="summary-change" id="sumErrSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-exclamation-triangle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Latency, 95th Percentile </div>
                            <div class="summary-value" id="sumLat"> 0 ms </div>
                            <div class="summary-change" id="sumLatSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-stopwatch"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Integration Health </div>
                            <div class="summary-value" id="sumHealth"> 0 </div>
                            <div class="summary-change" id="sumHealthSub"></div>
                            <div class="summary-icon green"><i class="fas fa-heartbeat"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- CHARTS -->
            <div class="row">
                <div class="col-xl-6 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card fin-chart mb-0">
                        <div class="chart-title">Calls and Failure Rate by Day</div>
                        <div class="chart-sub" id="callsSub"></div>
                        <div class="chart-wrap"><canvas id="callsChart"></canvas></div>
                    </div>
                </div>
                <div class="col-xl-6 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card fin-chart mb-0">
                        <div class="chart-title">Latency by Day</div>
                        <div class="chart-sub">Median and 95th percentile response time, weighted by calls</div>
                        <div class="chart-wrap"><canvas id="latChart"></canvas></div>
                    </div>
                </div>
            </div>

            <!-- INTEGRATION HEALTH -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-heartbeat"></i> </div>
                        <div>
                            <h3 class="card-title">Integration Health</h3>
                            <div class="section-subtitle">Health is judged on the last 24 hours. Click an integration for its endpoints and recent errors.</div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="intTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th>Integration</th>
                                <th class="num">Calls</th>
                                <th class="num">Failures</th>
                                <th class="num">Latency</th>
                                <th class="num">Uptime</th>
                                <th>Last Successful Call</th>
                                <th>Health</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                        <tfoot><tr><td>Total</td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num"></td><td></td><td></td><td></td></tr></tfoot>
                    </table>
                </div>
            </div>

            <!-- FAILURES BY TYPE -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon warning"> <i class="fas fa-bug"></i> </div>
                        <div>
                            <h3 class="card-title">Failures by Type</h3>
                            <div class="section-subtitle">Error categories from the API request and response logs</div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="errTable" class="table custom-table fin-table mb-0">
                        <thead>
                            <tr>
                                <th>Type</th>
                                <th class="num">Failures</th>
                                <th class="num">Share</th>
                                <th>Most Affected</th>
                                <th>Endpoint</th>
                                <th>Last Seen</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>

            <!-- SCHEDULED -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-paper-plane"></i> </div>
                        <div>
                            <h3 class="card-title">Scheduled Deliveries</h3>
                            <div class="section-subtitle">This report sent by email with the period and integration saved at the time</div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="schedTable" class="table custom-table fin-table mb-0">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Frequency</th>
                                <th>Recipients</th>
                                <th>Filters</th>
                                <th>Format</th>
                                <th>Next Run</th>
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
        INTEGRATION MODAL
    ========================================================= -->
    <div class="modal fade" id="intModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-xl">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="intTitle">Integration</h5>
                        <small class="text-muted" id="intSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="detail-grid mb-3" id="intGrid"></div>
                    <div class="section-subtitle font-weight-bold mb-2">Endpoints</div>
                    <div class="table-responsive mb-3">
                        <table class="table mini-table" id="intEndpoints">
                            <thead>
                                <tr>
                                    <th>Endpoint</th>
                                    <th>Method and Path</th>
                                    <th class="num">Calls</th>
                                    <th class="num">Failures</th>
                                    <th class="num">Failure Rate</th>
                                    <th class="num">Median</th>
                                    <th class="num">95th Percentile</th>
                                    <th class="num">Timeout</th>
                                    <th class="num">Rate Limit</th>
                                </tr>
                            </thead>
                            <tbody></tbody>
                        </table>
                    </div>
                    <div class="section-subtitle font-weight-bold mb-2">Recent Failures</div>
                    <div class="table-responsive">
                        <table class="table mini-table" id="intErrors">
                            <thead>
                                <tr>
                                    <th>When</th>
                                    <th>Endpoint</th>
                                    <th>Type</th>
                                    <th class="num">HTTP</th>
                                    <th class="num">Latency</th>
                                    <th class="num">Retries</th>
                                    <th>Correlation ID</th>
                                </tr>
                            </thead>
                            <tbody></tbody>
                        </table>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm mr-auto" id="intDownload"><i class="fas fa-file-download"></i> Download</button>
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Close </button>
                    <a class="btn btn-primary btn-sm border-radius" id="intFailures" href="../alerts/integration-failures.php"><i class="fas fa-exclamation-circle"></i> Integration Failures</a>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        SCHEDULE MODAL
    ========================================================= -->
    <div class="modal fade" id="schedModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="schedTitle">Schedule Report</h5>
                        <small class="text-muted">API Reports</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label for="sName">Name <span class="text-danger">*</span></label>
                        <input id="sName" class="form-control">
                        <div class="invalid-feedback">Give the schedule a name.</div>
                    </div>
                    <div class="form-row">
                        <div class="form-group col-md-4">
                            <label for="sFreq">Frequency</label>
                            <select id="sFreq" class="custom-select">
                                <option value="daily">Daily</option>
                                <option value="weekly">Weekly</option>
                                <option value="monthly">Monthly</option>
                            </select>
                        </div>
                        <div class="form-group col-md-4" id="sDayWrap">
                            <label for="sDay" id="sDayLabel">Day</label>
                            <select id="sDay" class="custom-select"></select>
                        </div>
                        <div class="form-group col-md-4">
                            <label for="sTime">Time (IST)</label>
                            <input type="time" id="sTime" class="form-control" value="08:00">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Send to <span class="text-danger">*</span></label>
                        <div id="sGroups"></div>
                        <input id="sEmails" class="form-control mt-2" placeholder="Other email addresses, separated by commas">
                        <div class="invalid-feedback" id="sEmailsError"></div>
                    </div>
                    <div class="form-row">
                        <div class="form-group col-md-6">
                            <label for="sFormat">Format</label>
                            <select id="sFormat" class="custom-select">
                                <option>Excel</option>
                                <option>CSV</option>
                            </select>
                        </div>
                        <div class="form-group col-md-6">
                            <label>Filters</label>
                            <div class="small" id="sFilters"></div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="sSave"> Save Schedule </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — daily API request and response logs (PRD Entity 28) rolled up by integration and endpoint
            for 60 days. Respondent entry and postback volumes follow the traffic on Client and Supplier Reports.
            Kantar and Ipsos send work manually, so they have no demand API.
            In production: GET /api/reports/api?from=&to=&direction=&integration= · GET/POST /api/reports/schedules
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
            var GROUPS = ['Integration Team', 'Operations', 'Leadership'];
            var SCHEDULES = [
                { id: 'SCH-0012', name: 'Daily API health', freq: 'daily', day: 1, time: '07:30', groups: ['Integration Team', 'Operations'], emails: [], format: 'Excel', filters: { period: '1' }, active: true, by: 'Arjun T.', lastRun: '2026-10-19' }
            ];
            var schedSeq = 13;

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
            $('#dataStamp').text('API calls, latency, failures and integration health for every demand and supply integration. Data to ' + fmtDay(TODAY) + ', ' + NOW + '.');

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

            /* =====================================================
            AGGREGATION
            ===================================================== */
            var period = '7';
            function range(p) {
                var n = +p, now = [], prev = [];
                for (var i = LAST - n + 1; i <= LAST; i++) { now.push([i, 1]); }
                if (n === 1) { prev = [[LAST - 1, PART]]; } else { for (var j = LAST - 2 * n + 1; j <= LAST - n; j++) { prev.push([j, j === LAST - n ? PART : 1]); } }
                return { now: now, prev: prev };
            }
            function periodLabel(p) { return { '1': 'Today to ' + NOW, '7': noYear(DATES[LAST - 6]) + ' to ' + noYear(TODAY), '30': noYear(DATES[LAST - 29]) + ' to ' + noYear(TODAY) }[p]; }
            function prevLabel(p) { return { '1': 'yesterday to ' + NOW, '7': 'the previous 7 days', '30': 'the previous 30 days' }[p]; }
            function scope() {
                var dir = $('#dirFilter').val(), id = $('#intFilter').val();
                return INTEGRATIONS.filter(function(I) { return (!dir || I.dir === dir) && (!id || I.id === id); });
            }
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
            function delta(now, prev, higherIsGood, asPts) {
                if (!prev && !asPts) { return '<span class="delta flat">no comparison</span>'; }
                var d = asPts ? now - prev : (now - prev) / prev * 100;
                if (Math.abs(d) < (asPts ? 0.05 : 0.5)) { return '<span class="delta flat">no change</span>'; }
                return '<span class="delta ' + ((d > 0) === higherIsGood ? 'good' : 'bad') + '">' + (d > 0 ? '+' : '') + d.toFixed(asPts ? 2 : 1) + (asPts ? ' pts' : '%') + '</span>';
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

            INTEGRATIONS.forEach(function(I) { $('#intFilter').append(new Option(I.name + ' (' + I.dir.toLowerCase() + ')', I.id)); });

            /* =====================================================
            RENDER
            ===================================================== */
            function render() {
                var P = range(period), ints = scope();
                $('#periodText').html(esc(periodLabel(period)) + ', compared with ' + esc(prevLabel(period)) + '. Kantar and Ipsos send surveys manually, so they have no demand API.');
                renderSummary(P, ints); renderTable(P, ints); renderErrors(P, ints); renderCharts(ints);
            }
            function renderSummary(P, ints) {
                var a = agg(P.now, ints), b = agg(P.prev, ints);
                $('#sumCalls').text(num(a.calls)); $('#sumCallsSub').html(delta(a.calls, b.calls, true) + ' vs ' + prevLabel(period));
                $('#sumErr').text(a.rate.toFixed(2) + '%'); $('#sumErrSub').html(num(a.fail) + ' failed calls · ' + delta(a.rate, b.rate, false, true));
                $('#sumLat').text(ms(a.p95)); $('#sumLatSub').html('median ' + ms(a.p50) + ' · ' + delta(a.p95, b.p95, false));
                var hs = ints.map(function(I) { return { I: I, h: health(I) }; }), ok = hs.filter(function(x) { return x.h === 'Healthy'; }).length, live = hs.filter(function(x) { return x.h !== 'Disabled'; }).length;
                var bad = hs.filter(function(x) { return x.h === 'Degraded' || x.h === 'Down'; }), off = hs.filter(function(x) { return x.h === 'Disabled'; });
                $('#sumHealth').text(ok + ' of ' + live + ' healthy');
                $('#sumHealthSub').html((bad.length ? '<span class="margin-low">' + bad.map(function(x) { return esc(partnerName(x.I)) + ' ' + x.h.toLowerCase(); }).join(', ') + '</span>' : 'no integration degraded') + (off.length ? ' · ' + off.length + ' disabled' : ''));
            }
            function renderTable(P, ints) {
                var sum = { calls: 0, fail: 0, w95: 0, down: 0, minutes: 0 };
                $('#intTable tbody').html(ints.map(function(I) {
                    var a = agg(P.now, ints.length ? [I] : [], null), b = agg(P.prev, [I]), ls = lastSuccess(I);
                    sum.calls += a.calls; sum.fail += a.fail; sum.w95 += a.w95; sum.down += a.down; sum.minutes += a.minutes;
                    return '<tr class="clickable" data-id="' + I.id + '"><td><span class="fin-name">' + esc(I.name) + '</span><span class="sub-value">' + I.id + ' · ' + I.dir + ' · ' + I.version + '</span></td>' +
                        '<td class="num">' + num(a.calls) + ' <span class="sub-value"> ' + delta(a.calls, b.calls, true) + '</span></td>' +
                        '<td class="num"><div class="' + (a.rate > 2 ? 'margin-low' : '') + '">' + a.rate.toFixed(2) + '%</div><div class="sub-value">' + num(a.fail) + (a.fail ? ' · ' + a.top.replace(/ \(.*\)/, '').toLowerCase() : '') + '</div></td>' +
                        (a.calls ? '<td class="num"><div class="' + (a.p95 > 1500 ? 'margin-low' : '') + '">' + ms(a.p95) + '</div><div class="sub-value">median ' + ms(a.p50) + '</div></td>' : '<td class="num text-muted">-</td>') +
                        '<td class="num"><div class="' + (a.uptime < 99.5 ? 'margin-low' : '') + '">' + a.uptime.toFixed(2) + '%</div><div class="sub-value">' + (a.down ? num(a.down) + ' min down' : 'no downtime') + '</div></td>' +
                        '<td><div class="small">' + (ls.on === TODAY ? 'Today' : noYear(ls.on)) + ', ' + ls.at + '</div><div class="sub-value">' + (I.disabledOn ? 'supplier suspended' : esc(I.owner)) + '</div></td>' +
                        '<td>' + healthBadge(I) + '</td>' +
                        '<td><div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                        '<button type="button" class="dropdown-item js-view"> <i class="fas fa-eye"></i> View Report</button>' +
                        '<a class="dropdown-item" href="../alerts/integration-failures.php?integration=' + I.id + '"><i class="fas fa-exclamation-circle"></i> Integration Failures</a>' +
                        '<a class="dropdown-item" href="../alerts/api-exceptions.php?integration=' + I.id + '"><i class="fas fa-bug"></i> API Exceptions</a></div></div></td></tr>';
                }).join(''));
                var f = $('#intTable tfoot td');
                f.eq(1).text(num(sum.calls)); f.eq(2).text(pct(sum.fail, sum.calls).toFixed(2) + '% · ' + num(sum.fail)); f.eq(3).text(ms(sum.calls ? sum.w95 / sum.calls : 0)); f.eq(4).text((sum.minutes ? 100 - pct(sum.down, sum.minutes) : 100).toFixed(2) + '%');
            }
            $('#intTable').on('click', 'tbody tr', function(e) { if ($(e.target).closest('.dropdown').length) { return; } openIntegration(byId($(this).data('id'))); });
            $('#intTable').on('click', '.js-view', function() { openIntegration(byId($(this).closest('tr').data('id'))); });

            function renderErrors(P, ints) {
                var a = agg(P.now, ints);
                var rows = TYPES.map(function(t) {
                    var best = null, bestEp = null, last = null;
                    ints.forEach(function(I) {
                        var n = agg(P.now, [I]).err[t];
                        if (n && (!best || n > best.n)) { best = { I: I, n: n }; }
                        ENDPOINTS[I.dir].forEach(function(E) {
                            var m = agg(P.now, [I], E[0]).err[t];
                            if (m && (!bestEp || m > bestEp.n)) { bestEp = { E: E, n: m }; }
                            P.now.forEach(function(x) { if (LOG[I.id][E[0]][x[0]].err[t] && (!last || x[0] > last)) { last = x[0]; } });
                        });
                    });
                    return { t: t, n: a.err[t], best: best, ep: bestEp, last: last };
                }).filter(function(r) { return r.n > 0.5; }).sort(function(x, y) { return y.n - x.n; });
                $('#errTable tbody').html(rows.length ? rows.map(function(r) {
                    var note = r.best && NOTES[r.best.I.id + '|' + r.t];
                    return '<tr><td><span class="fin-name">' + r.t + '</span><span class="sub-value">HTTP ' + HTTP[r.t] + '</span></td><td class="num">' + num(r.n) + '</td><td class="num">' + pct(r.n, a.fail).toFixed(1) + '%</td>' +
                        '<td><div class="small">' + esc(r.best.I.name) + ' · ' + num(r.best.n) + '</div>' + (note ? '<div class="sub-value">' + esc(note) + '</div>' : '') + '</td>' +
                        '<td class="small">' + esc(r.ep.E[1]) + '</td><td class="small">' + (DATES[r.last] === TODAY ? 'Today' : noYear(DATES[r.last])) + '</td></tr>';
                }).join('') : '<tr><td colspan="6" class="text-center text-muted small">No failures in this period.</td></tr>');
            }

            /* =====================================================
            CHARTS: at least the last 7 days
            ===================================================== */
            var callsChart = null, latChart = null;
            function renderCharts(ints) {
                var n = Math.max(7, +period), idx = []; for (var i = LAST - n + 1; i <= LAST; i++) { idx.push(i); }
                var labels = idx.map(function(i) { return new Date(DATES[i] + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + (i === LAST ? ' (to ' + NOW + ')' : ''); });
                var days = idx.map(function(i) { return agg([[i, 1]], ints); });
                $('#callsSub').text((period === '1' ? 'Last 7 days. ' : '') + 'Bars are calls; the line is the share that failed.');
                var tick = { font: { size: 11 }, color: '#545454' };
                if (callsChart) { callsChart.destroy(); } if (latChart) { latChart.destroy(); }
                callsChart = new Chart(document.getElementById('callsChart'), {
                    type: 'bar',
                    data: { labels: labels, datasets: [
                        { type: 'line', label: 'Failure rate %', data: days.map(function(a) { return +a.rate.toFixed(2); }), borderColor: '#a33b3b', backgroundColor: '#a33b3b', borderWidth: 2, pointRadius: 2, tension: 0.3, yAxisID: 'y1', order: 1 },
                        { type: 'bar', label: 'Calls', data: days.map(function(a) { return Math.round(a.calls); }), backgroundColor: '#3f4bb0', maxBarThickness: 16, borderRadius: 5, yAxisID: 'y', order: 2 }
                    ] },
                    options: { responsive: true, maintainAspectRatio: false, animation: false, interaction: { mode: 'index', intersect: false },
                        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } }, tooltip: { callbacks: { label: function(x) { return ' ' + x.dataset.label + ': ' + (x.dataset.yAxisID === 'y1' ? x.raw + '%' : num(x.raw)); } } } },
                        scales: { x: { grid: { display: false }, ticks: $.extend({ maxRotation: 0, autoSkip: true, maxTicksLimit: 10 }, tick) }, y: { beginAtZero: true, grid: { color: '#eef0f2' }, ticks: $.extend({ callback: function(v) { return v >= 1000 ? (v / 1000) + 'k' : v; } }, tick) },
                            y1: { position: 'right', beginAtZero: true, grid: { display: false }, ticks: $.extend({ callback: function(v) { return v + '%'; } }, tick) } } }
                });
                latChart = new Chart(document.getElementById('latChart'), {
                    type: 'line',
                    data: { labels: labels, datasets: [
                        { label: '95th percentile', data: days.map(function(a) { return Math.round(a.p95); }), borderColor: '#e07b39', backgroundColor: '#e07b39', borderWidth: 2, pointRadius: 2, tension: 0.3 },
                        { label: 'Median', data: days.map(function(a) { return Math.round(a.p50); }), borderColor: '#2a9d88', backgroundColor: '#2a9d88', borderWidth: 2, pointRadius: 2, tension: 0.3 }
                    ] },
                    options: { responsive: true, maintainAspectRatio: false, animation: false, interaction: { mode: 'index', intersect: false },
                        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } }, tooltip: { callbacks: { label: function(x) { return ' ' + x.dataset.label + ': ' + ms(x.raw); } } } },
                        scales: { x: { grid: { display: false }, ticks: $.extend({ maxRotation: 0, autoSkip: true, maxTicksLimit: 10 }, tick) }, y: { beginAtZero: true, grid: { color: '#eef0f2' }, ticks: $.extend({ callback: function(v) { return v + ' ms'; } }, tick) } } }
                });
            }

            /* =====================================================
            INTEGRATION REPORT
            ===================================================== */
            var viewing = null;
            function recentFailures(I) {
                var r = seeded('recent|' + I.id), out = [];
                for (var i = LAST; i >= LAST - 13 && out.length < 10; i--) {
                    ENDPOINTS[I.dir].forEach(function(E) {
                        var L = LOG[I.id][E[0]][i];
                        $.each(L.err, function(t, n) {
                            if (!n || out.length >= 10) { return; }
                            var weight = Math.min(2, Math.ceil(n / 40));
                            for (var k = 0; k < weight && out.length < 10; k++) {
                                var h = i === LAST ? Math.floor(r() * NOW_HOUR) : Math.floor(r() * 24), m = Math.floor(r() * 60);
                                if (t === 'Mapping failure') { h = 6 + Math.floor(r() * (NOW_HOUR - 6)); }
                                if (t === 'Authentication' && DATES[i] === '2026-10-12') { h = 2 + Math.floor(r() * 3); }
                                out.push({ day: i, time: ('0' + h).slice(-2) + ':' + ('0' + m).slice(-2), ep: E[1], t: t, http: HTTP[t], lat: t === 'Timeout' ? E[6] : Math.round(L.p50 * (0.8 + r())), retries: t === 'Invalid payload' || t === 'Mapping failure' ? 0 : 1 + Math.floor(r() * 3), cor: 'cor-' + Math.floor(r() * 0xffffffff).toString(16).padStart(8, '0') });
                            }
                        });
                    });
                }
                return out.sort(function(a, b) { return a.day !== b.day ? b.day - a.day : (a.time < b.time ? 1 : -1); });
            }
            function openIntegration(I) {
                viewing = I;
                var P = range(period), a = agg(P.now, [I]), ls = lastSuccess(I);
                $('#intTitle').text(I.name + ' · API Report');
                $('#intSub').html(I.id + ' · ' + I.dir + ' API · ' + healthBadge(I) + ' · ' + esc(periodLabel(period)));
                var info = [['Partner', I.dir === 'Demand' ? I.partner : I.partner + ', ' + I.name], ['Version and Environment', I.version + ', Production'], ['Authentication', I.auth], ['Technical Owner', I.owner],
                    ['Calls', num(a.calls)], ['Failure Rate', a.rate.toFixed(2) + '% (' + num(a.fail) + ')'], ['Latency', 'median ' + ms(a.p50) + ', 95th ' + ms(a.p95)], ['Last Successful Call', (ls.on === TODAY ? 'Today' : fmtDay(ls.on)) + ', ' + ls.at]];
                var notes = TYPES.map(function(t) { return NOTES[I.id + '|' + t]; }).filter(Boolean);
                if (I.disabledOn) { notes.unshift('Disabled on ' + fmtDay(I.disabledOn) + ' when the supplier was suspended for fraud. No calls are sent or accepted.'); }
                if (notes.length) { info.push(['What Happened', notes.join(' ')]); }
                $('#intGrid').html(info.map(function(x) { return '<div' + (x[0] === 'What Happened' ? ' class="full"' : '') + '><span>' + x[0] + ' : </span><b> ' + esc(x[1]) + '</b></div>'; }).join(''));
                $('#intEndpoints tbody').html(ENDPOINTS[I.dir].map(function(E) {
                    var e = agg(P.now, [I], E[0]);
                    return '<tr><td>' + esc(E[1]) + '</td><td><code>' + E[2] + ' ' + esc(E[3]) + '</code></td><td class="num">' + num(e.calls) + '</td><td class="num">' + num(e.fail) + '</td>' +
                        '<td class="num' + (e.rate > 5 ? ' margin-low' : '') + '">' + (e.calls ? e.rate.toFixed(2) + '%' : '—') + '</td><td class="num">' + (e.calls ? ms(e.p50) : '—') + '</td><td class="num' + (e.p95 > 1500 ? ' margin-low' : '') + '">' + (e.calls ? ms(e.p95) : '—') + '</td>' +
                        '<td class="num">' + ms(E[6]) + '</td><td class="num">' + E[7] + '</td></tr>';
                }).join(''));
                var rf = recentFailures(I);
                $('#intErrors tbody').html(rf.length ? rf.map(function(x) {
                    return '<tr><td>' + (DATES[x.day] === TODAY ? 'Today' : noYear(DATES[x.day])) + ', ' + x.time + '</td><td>' + esc(x.ep) + '</td><td>' + x.t + '</td><td class="num">' + x.http + '</td><td class="num">' + ms(x.lat) + '</td><td class="num">' + x.retries + '</td><td><code>' + x.cor + '</code></td></tr>';
                }).join('') : '<tr><td colspan="7" class="text-muted">No failures in the last 14 days.</td></tr>');
                $('#intFailures').attr('href', '../alerts/integration-failures.php?integration=' + I.id);
                $('#intModal').modal('show');
            }
            $('#intDownload').on('click', function() {
                var I = viewing;
                if (!I) { return; }
                var rows = [['Integration', I.name, I.id], ['Direction', I.dir], [], ['Date', 'Endpoint', 'Calls', 'Failures', 'Failure Rate %', 'Median (ms)', '95th Percentile (ms)'].concat(TYPES)];
                range(period).now.forEach(function(x) {
                    ENDPOINTS[I.dir].forEach(function(E) {
                        var L = LOG[I.id][E[0]][x[0]], f = 0; $.each(L.err, function(k, v) { f += v; });
                        rows.push([DATES[x[0]], E[1], L.calls, f, L.calls ? pct(f, L.calls).toFixed(2) : '', Math.round(L.p50), Math.round(L.p95)].concat(TYPES.map(function(t) { return L.err[t] || 0; })));
                    });
                });
                csv(rows, 'hbg-api-report-' + I.id + '-' + TODAY + '.csv');
            });

            /* =====================================================
            EXPORTS
            ===================================================== */
            var HEAD = ['Integration ID', 'Integration', 'Direction', 'Partner', 'Version', 'Period', 'Calls', 'Failures', 'Failure Rate %', 'Median Latency (ms)', '95th Percentile (ms)', 'Uptime %', 'Minutes Down', 'Top Failure Type', 'Health', 'Technical Owner'];
            function exportRows() {
                var P = range(period);
                return [HEAD].concat(scope().map(function(I) {
                    var a = agg(P.now, [I]);
                    return [I.id, I.name, I.dir, I.partner, I.version, periodLabel(period), Math.round(a.calls), Math.round(a.fail), a.rate.toFixed(2), Math.round(a.p50), Math.round(a.p95), a.uptime.toFixed(2), Math.round(a.down), a.fail ? a.top : '', health(I), I.owner];
                }));
            }
            function save(blob, name) {
                var url = URL.createObjectURL(blob), link = document.createElement('a');
                link.href = url; link.download = name;
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            }
            function csv(rows, name) { save(new Blob([rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n')], { type: 'text/csv;charset=utf-8;' }), name); }
            function xls(rows, name) {
                var html = '<html><head><meta charset="utf-8"></head><body><table>' + rows.map(function(row, i) { return '<tr>' + row.map(function(v) { return (i ? '<td>' : '<th>') + esc(v) + (i ? '</td>' : '</th>'); }).join('') + '</tr>'; }).join('') + '</table></body></html>';
                save(new Blob(['﻿' + html], { type: 'application/vnd.ms-excel' }), name);
            }
            $('#exportCsv').on('click', function() { csv(exportRows(), 'hbg-api-report-' + period + 'd-' + TODAY + '.csv'); });
            $('#exportXls').on('click', function() { xls(exportRows(), 'hbg-api-report-' + period + 'd-' + TODAY + '.xls'); });

            /* =====================================================
            FILTERS
            ===================================================== */
            $('#periodSwitch .btn').on('click', function() { period = String($(this).data('period')); $('#periodSwitch .btn').removeClass('active'); $(this).addClass('active'); render(); });
            $('#dirFilter').on('change', function() {
                var dir = this.value;
                $('#intFilter option').each(function() { if (this.value) { var I = byId(this.value); $(this).toggle(!dir || I.dir === dir); } });
                if ($('#intFilter').val() && dir && byId($('#intFilter').val()).dir !== dir) { $('#intFilter').val(''); }
                render();
            });
            $('#intFilter').on('change', render);
            $('#resetFilters').on('click', function() { $('#dirFilter').val('').trigger('change'); $('#intFilter').val(''); $('#periodSwitch .btn[data-period="7"]').trigger('click'); });

            /* =====================================================
            SCHEDULED DELIVERIES
            ===================================================== */
            var WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            var PERIOD_NAME = { '1': 'Today', '7': '7 days', '30': '30 days' };
            function nextRun(s) {
                for (var i = s.time <= NOW ? 1 : 0; i < 40; i++) {
                    var x = addDays(TODAY, i), dt = new Date(x + 'T00:00:00');
                    if (s.freq === 'daily' || (s.freq === 'weekly' && dt.getDay() === s.day) || (s.freq === 'monthly' && dt.getDate() === s.day)) { return x; }
                }
                return TODAY;
            }
            function freqText(s) { return s.freq === 'daily' ? 'Daily' : (s.freq === 'weekly' ? 'Every ' + WEEKDAYS[s.day] : 'Monthly on day ' + s.day) + ', ' + s.time; }
            function filterText(f) { return PERIOD_NAME[f.period || '7'] + ' · ' + (f.integration ? byId(f.integration).name : (f.direction ? f.direction + ' APIs' : 'All integrations')); }
            function renderSchedules() {
                $('#schedTable tbody').html(SCHEDULES.length ? SCHEDULES.map(function(s) {
                    return '<tr data-id="' + s.id + '"><td><span class="fin-name">' + esc(s.name) + '</span><span class="sub-value">' + s.id + ' · ' + esc(s.by) + '</span></td><td class="small">' + freqText(s) + '</td>' +
                        '<td class="small">' + esc(s.groups.concat(s.emails).join(', ')) + '</td><td class="small">' + esc(filterText(s.filters)) + '</td><td class="small">' + s.format + '</td>' +
                        '<td class="small">' + (s.active ? fmtDay(nextRun(s)) : '<div class="text-muted">paused</div>') + (s.lastRun ? '<div class="sub-value">last sent ' + noYear(s.lastRun) + '</div>' : '') + '</td>' +
                        '<td><span class="status-badge ' + (s.active ? 'survey-live">Active' : 'survey-paused">Paused') + '</span></td>' +
                        '<td><div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                        '<button type="button" class="dropdown-item js-sch" data-act="apply"><i class="fas fa-filter"></i> Apply Its Filters</button>' +
                        '<button type="button" class="dropdown-item js-sch" data-act="edit"><i class="fas fa-pen"></i> Edit</button>' +
                        '<button type="button" class="dropdown-item js-sch" data-act="toggle"><i class="fas fa-' + (s.active ? 'pause' : 'play') + '"></i> ' + (s.active ? 'Pause' : 'Resume') + '</button>' +
                        '<button type="button" class="dropdown-item js-sch" data-act="run"><i class="fas fa-paper-plane"></i> Send Now</button>' +
                        '<button type="button" class="dropdown-item text-danger js-sch" data-act="delete"><i class="fas fa-trash"></i> Delete</button></div></div></td></tr>';
                }).join('') : '<tr><td colspan="8" class="text-center text-muted small">No scheduled deliveries. Use Schedule Report to add one.</td></tr>');
            }
            $('#sGroups').html(GROUPS.map(function(g, i) { return '<div class="custom-control custom-checkbox custom-control-inline"><input type="checkbox" class="custom-control-input js-grp" id="grp' + i + '" value="' + g + '"><label class="custom-control-label" for="grp' + i + '">' + g + '</label></div>'; }).join(''));
            function fillDays() {
                var f = $('#sFreq').val();
                $('#sDayWrap').toggle(f !== 'daily');
                $('#sDayLabel').text(f === 'weekly' ? 'Day of week' : 'Day of month');
                $('#sDay').html(f === 'weekly' ? WEEKDAYS.map(function(d, i) { return '<option value="' + i + '">' + d + '</option>'; }).join('') : Array.apply(null, { length: 28 }).map(function(x, i) { return '<option value="' + (i + 1) + '">' + (i + 1) + '</option>'; }).join(''));
            }
            $('#sFreq').on('change', fillDays);
            var editing = null, draftFilters = {};
            function openSchedule(s) {
                editing = s || null;
                draftFilters = s ? s.filters : { period: period, direction: $('#dirFilter').val() || undefined, integration: $('#intFilter').val() || undefined };
                $('#schedTitle').text(s ? 'Edit Schedule' : 'Schedule Report');
                $('#schedModal .is-invalid').removeClass('is-invalid');
                $('#sName').val(s ? s.name : 'API report'); $('#sFreq').val(s ? s.freq : 'weekly'); fillDays(); $('#sDay').val(s ? s.day : 1); $('#sTime').val(s ? s.time : '08:00');
                $('.js-grp').each(function() { this.checked = s ? s.groups.indexOf(this.value) > -1 : this.value === 'Integration Team'; });
                $('#sEmails').val(s ? s.emails.join(', ') : ''); $('#sFormat').val(s ? s.format : 'Excel');
                $('#sFilters').text(filterText(draftFilters) + (s ? '' : ' (what is on screen now)'));
                $('#schedModal').modal('show');
            }
            $('#scheduleBtn').on('click', function() { openSchedule(null); });
            $('#sName, #sEmails').on('input', function() { $(this).removeClass('is-invalid'); });
            $('#sSave').on('click', function() {
                var name = $.trim($('#sName').val()), groups = $('.js-grp:checked').map(function() { return this.value; }).get();
                var emails = $.trim($('#sEmails').val()) ? $('#sEmails').val().split(',').map(function(e) { return $.trim(e); }).filter(Boolean) : [];
                var bad = emails.filter(function(e) { return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); });
                $('#sName').toggleClass('is-invalid', !name);
                $('#sEmailsError').text(bad.length ? 'Check ' + bad.join(', ') + '.' : 'Pick a group or enter at least one email address.');
                $('#sEmails').toggleClass('is-invalid', bad.length > 0 || (!groups.length && !emails.length));
                if (!name || bad.length || (!groups.length && !emails.length)) { return; }
                var data = { name: name, freq: $('#sFreq').val(), day: +$('#sDay').val(), time: $('#sTime').val() || '08:00', groups: groups, emails: emails, format: $('#sFormat').val(), filters: draftFilters };
                /* In production: POST or PUT /api/reports/schedules */
                if (editing) { $.extend(editing, data); } else { schedSeq += 1; SCHEDULES.push($.extend({ id: 'SCH-' + ('0000' + schedSeq).slice(-4), active: true, by: USER, lastRun: '' }, data)); }
                $('#schedModal').modal('hide');
                renderSchedules();
            });
            $('#schedTable').on('click', '.js-sch', function() {
                var id = $(this).closest('tr').data('id'), s = SCHEDULES.filter(function(x) { return x.id === id; })[0], k = $(this).data('act');
                if (k === 'edit') { openSchedule(s); return; }
                if (k === 'toggle') { s.active = !s.active; }
                if (k === 'run') { s.lastRun = TODAY; }
                if (k === 'delete') { if (!window.confirm('Delete the schedule "' + s.name + '"? Its recipients stop getting this report.')) { return; } SCHEDULES.splice(SCHEDULES.indexOf(s), 1); }
                if (k === 'apply') { $('#dirFilter').val(s.filters.direction || '').trigger('change'); $('#intFilter').val(s.filters.integration || ''); $('#periodSwitch .btn[data-period="' + (s.filters.period || '7') + '"]').trigger('click'); $('html, body').animate({ scrollTop: 0 }, 200); }
                renderSchedules();
            });

            /* Deep links: ?integration=INT-003, ?direction=Supply, ?period=30 */
            var params = new URLSearchParams(window.location.search);
            if (params.get('direction')) { $('#dirFilter').val(params.get('direction')); }
            if (params.get('integration') && byId(params.get('integration'))) { $('#intFilter').val(params.get('integration')); }
            if (PERIOD_NAME[params.get('period')]) { period = params.get('period'); $('#periodSwitch .btn').removeClass('active').filter('[data-period="' + period + '"]').addClass('active'); }
            render(); renderSchedules();
        });
    </script>

<?php include("../footer.php") ?>
