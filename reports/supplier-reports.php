<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list supplier-reports">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2">
                        <div class="section-icon purple"> <i class="fas fa-truck"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Supplier Reports</h6>
                            <div class="client-meta" id="dataStamp"></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <div class="btn-group range-switch mr-2" role="group" id="periodSwitch">
                            <button type="button" class="btn btn-light-custom btn-sm active" data-period="mtd">This Month</button>
                            <button type="button" class="btn btn-light-custom btn-sm" data-period="last">Last Month</button>
                            <button type="button" class="btn btn-light-custom btn-sm" data-period="q">3 Months</button>
                            <button type="button" class="btn btn-light-custom btn-sm" data-period="ytd">Year to Date</button>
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
                        <div class="col-lg-3 col-md-6 mb-2 mb-lg-0">
                            <select id="supFilter" class="custom-select"><option value=""> All Suppliers </option></select>
                        </div>
                        <div class="col-lg-8 col-md-6 small text-muted" id="periodText"></div>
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
                            <div class="summary-label"> Traffic Sent </div>
                            <div class="summary-value" id="sumTraffic"> 0 </div>
                            <div class="summary-change" id="sumTrafficSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-random"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Completes </div>
                            <div class="summary-value" id="sumComp"> 0 </div>
                            <div class="summary-change" id="sumCompSub"></div>
                            <div class="summary-icon green"><i class="fas fa-check-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Supplier Cost </div>
                            <div class="summary-value" id="sumCost"> 0 </div>
                            <div class="summary-change" id="sumCostSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-hand-holding-usd"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Client Rejection Rate </div>
                            <div class="summary-value" id="sumRej"> 0 </div>
                            <div class="summary-change" id="sumRejSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-user-times"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- CHARTS -->
            <div class="row">
                <div class="col-xl-8 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card fin-chart mb-0">
                        <div class="chart-title" id="trendTitle">Margin Contribution by Supplier, Last 12 Months</div>
                        <div class="chart-sub" id="trendSub">Client revenue less supplier cost on each supplier's completes. The current month is to date.</div>
                        <div class="chart-wrap"><canvas id="trendChart"></canvas></div>
                    </div>
                </div>
                <div class="col-xl-4 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card fin-chart mb-0">
                        <div class="chart-title">Quality Signals</div>
                        <div class="chart-sub" id="qualSub"></div>
                        <div class="chart-wrap"><canvas id="qualChart"></canvas></div>
                    </div>
                </div>
            </div>

            <!-- SUPPLIER TABLE -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-table"></i> </div>
                        <div>
                            <h3 class="card-title">Supplier Performance</h3>
                            <div class="section-subtitle" id="supSub"></div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="supTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th>Supplier</th>
                                <th class="num">Traffic</th>
                                <th class="num">Completes</th>
                                <th class="num">Quality</th>
                                <th class="num">Rejected</th>
                                <th class="num">Cost</th>
                                <th class="num">Margin Contribution</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                        <tfoot><tr><td>Total</td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num"></td><td></td><td></td></tr></tfoot>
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
                            <div class="section-subtitle">This report sent by email with the period and supplier saved at the time</div>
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
        SUPPLIER MODAL
    ========================================================= -->
    <div class="modal fade" id="supModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-xl">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="supTitle">Supplier</h5>
                        <small class="text-muted" id="supModalSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="detail-grid mb-3" id="supGrid"></div>
                    <div class="section-subtitle font-weight-bold mb-2">Month by Month</div>
                    <div class="table-responsive mb-3">
                        <table class="table mini-table" id="supMonths">
                            <thead>
                                <tr>
                                    <th>Month</th>
                                    <th class="num">Traffic</th>
                                    <th class="num">Completes</th>
                                    <th class="num">Conversion</th>
                                    <th class="num">Rejected</th>
                                    <th class="num">Rejection Rate</th>
                                    <th class="num">Payable</th>
                                    <th class="num">Cost</th>
                                    <th class="num">Average CPI</th>
                                    <th class="num">Margin Contribution</th>
                                </tr>
                            </thead>
                            <tbody></tbody>
                        </table>
                    </div>
                    <div class="section-subtitle font-weight-bold mb-2" id="supCliTitle">Clients Served</div>
                    <div class="table-responsive">
                        <table class="table mini-table" id="supClients">
                            <thead>
                                <tr>
                                    <th>Client</th>
                                    <th class="num">Completes</th>
                                    <th class="num">Share</th>
                                    <th class="num">Rejected</th>
                                    <th class="num">Rejection Rate</th>
                                    <th class="num">Revenue</th>
                                    <th class="num">Cost</th>
                                    <th class="num">Margin</th>
                                </tr>
                            </thead>
                            <tbody></tbody>
                        </table>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm mr-auto" id="supDownload"><i class="fas fa-file-download"></i> Download</button>
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Close </button>
                    <a class="btn btn-light-custom btn-sm" id="supQuality" href="../quality/quality-dashboard.php"><i class="fas fa-shield-alt"></i> Quality</a>
                    <a class="btn btn-primary border-radius btn-sm" id="supPayments" href="../finance/supplier-payments.php"><i class="fas fa-hand-holding-usd"></i> Supplier Payments</a>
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
                        <small class="text-muted">Supplier Reports</small>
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
                    <button type="button" class="btn btn-primary border-radius btn-sm" id="sSave"> Save Schedule </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — the Finance Dashboard's monthly client x supplier totals, so cost, margin and
            rejections match it; quality score and fraud rate from the Quality Dashboard
            In production: GET /api/reports/suppliers?period=&supplier= · GET/POST /api/reports/schedules
            ===================================================== */
            var TODAY = '2026-10-19', NOW = '14:00', MONTHS = 24, USER = 'You', MIN_MARGIN = 30;
            /* Client terms and price level. cpi is the average client CPI across that client's surveys;
               costFactor is how hard the client's audiences are to source (Toluna's low CPIs leave a thin margin) */
            var CLIENTS = {
                'Cint': { share: 30, cpi: 2.95, terms: 30, costFactor: 1.0 },
                'Dynata': { share: 25, cpi: 3.70, terms: 45, costFactor: 0.96 },
                'Toluna': { share: 18, cpi: 1.55, terms: 30, costFactor: 1.2 },
                'PureSpectrum': { share: 14, cpi: 2.60, terms: 30, costFactor: 1.04 },
                'Kantar': { share: 8, cpi: 6.40, terms: 45, costFactor: 0.92 },
                'Ipsos': { share: 5, cpi: 19.50, terms: 60, costFactor: 0.86 }
            };
            /* Supplier volume share, cost as a share of the client CPI, and client rejection rate (follows quality score) */
            var SUPPLIERS = {
                'SUP-000001': { name: 'Panel Network Global', share: 520, costRatio: 0.64, rej: 2.4 },
                'SUP-000002': { name: 'Insight Supply Ltd.', share: 260, costRatio: 0.66, rej: 3.0 },
                'SUP-000003': { name: 'Audience Hub', share: 150, costRatio: 0.62, rej: 4.6 },
                'SUP-000004': { name: 'Research Panel Co.', share: 150, costRatio: 0.65, rej: 3.6 },
                'SUP-000005': { name: 'Mobile Pulse', share: 120, costRatio: 0.55, rej: 9.0 },
                'SUP-000006': { name: 'B2B Voices', share: 60, costRatio: 0.72, rej: 2.0 },
                'SUP-000007': { name: 'HBG Owned Panel', share: 400, costRatio: 0.45, rej: 1.5 },
                'SUP-000008': { name: 'Rewards Republic', share: 90, costRatio: 0.58, rej: 12.0, suspendedOn: '2026-10-10' }
            };
            var SUP_COLOR = { 'SUP-000001': '#3f4bb0', 'SUP-000002': '#2a9d88', 'SUP-000003': '#d9a800', 'SUP-000004': '#b0478a', 'SUP-000005': '#e07b39', 'SUP-000006': '#5b8fd6', 'SUP-000007': '#6c6d6d', 'SUP-000008': '#a33b3b' };
            var CLIENT_BLOCKS = { 'Cint': ['SUP-000003'], 'Dynata': ['SUP-000005'] };
            /* HBG does not pay suppliers for completes a client rejects for quality; it absorbs the rest (quota overage, client-side errors) */
            var UNPAID_SHARE = 0.8;

            function seeded(str) {
                var h = 1779033703 ^ str.length;
                for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
                return function() {
                    h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16;
                    return (h >>> 0) / 4294967296;
                };
            }
            function ymd(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
            function addDays(s, n) { var d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
            function daysBetween(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000); }
            var rnd = seeded('finance-dashboard');

            /* Months: index MONTHS - 1 is the current month (Oct 2026, to date) */
            var T = new Date(TODAY + 'T00:00:00'), DAY = T.getDate();
            var MONTH = [];
            for (var m = 0; m < MONTHS; m++) {
                var first = new Date(T.getFullYear(), T.getMonth() - (MONTHS - 1 - m), 1), days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
                MONTH.push({ key: ymd(first).slice(0, 7), label: first.toLocaleDateString('en-US', { month: 'short' }), long: first.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }), days: days, year: first.getFullYear(), month: first.getMonth() });
            }
            var CUR = MONTHS - 1;
            /* Fraction of each month that has happened: the current month is partial */
            function sofar(i) { return i === CUR ? DAY / MONTH[i].days : 1; }

            /* DATA[m][client][sup] = { rec, rej, appr, rev, pay, cost } */
            var DATA = [];
            var supTotal = Object.keys(SUPPLIERS).reduce(function(t, k) { return t + SUPPLIERS[k].share; }, 0);
            for (m = 0; m < MONTHS; m++) {
                var month = {}, M = MONTH[m];
                /* Volume grows about 1.5% a month, with a December dip and a September research peak */
                var season = M.month === 11 ? 0.82 : (M.month === 8 ? 1.1 : (M.month === 7 ? 0.9 : 1));
                var base = 7400 * Math.pow(1.015, m) * season * (0.94 + rnd() * 0.12) * sofar(m);
                $.each(CLIENTS, function(c, C) {
                    month[c] = {};
                    var blocked = CLIENT_BLOCKS[c] || [], allowed = Object.keys(SUPPLIERS).filter(function(k) { return blocked.indexOf(k) < 0; });
                    var tot = allowed.reduce(function(t, k) { return t + SUPPLIERS[k].share; }, 0);
                    var cpi = C.cpi * (1 + (m - CUR) * 0.004) * (0.97 + rnd() * 0.06);
                    allowed.forEach(function(k) {
                        var S = SUPPLIERS[k], share = S.share / tot;
                        /* Rewards Republic stopped on its suspension date */
                        if (S.suspendedOn && M.key + '-01' > S.suspendedOn) { share = 0; }
                        if (S.suspendedOn && M.key === S.suspendedOn.slice(0, 7)) { share *= (+S.suspendedOn.slice(-2) - 1) / DAY; }
                        var rec = Math.floor(base * C.share / 100 * share * (0.85 + rnd() * 0.3) + rnd());
                        var rej = Math.floor(rec * S.rej / 100 * (0.7 + rnd() * 0.6) + rnd());
                        var appr = rec - rej, pay = rec - Math.round(rej * UNPAID_SHARE);
                        var scpi = cpi * S.costRatio * C.costFactor * (0.96 + rnd() * 0.08);
                        month[c][k] = { rec: rec, rej: rej, appr: appr, rev: appr * cpi, pay: pay, cost: pay * scpi };
                    });
                });
                DATA.push(month);
            }

            /* Reconciliation by client and month: older months are reconciled; last month is still open for two clients; the current month is in field */
            var RECON_STATUS = {};
            $.each(CLIENTS, function(c) {
                RECON_STATUS[c] = MONTH.map(function(M, i) { return i === CUR ? 'In Field' : (i === CUR - 1 && (c === 'Toluna' || c === 'Kantar') ? (c === 'Toluna' ? 'Discrepancy' : 'In Progress') : 'Reconciled'); });
            });
            /* Quality score and fraud rate now (quality, fraud) and 90 days ago (q0, f0), as on the Quality Dashboard */
            var QUALITY = {
                'SUP-000001': { quality: 92, q0: 91, fraud: 1.2, f0: 1.3 },
                'SUP-000002': { quality: 88, q0: 89, fraud: 1.8, f0: 1.6 },
                'SUP-000003': { quality: 81, q0: 85, fraud: 2.6, f0: 2.0 },
                'SUP-000004': { quality: 85, q0: 84, fraud: 2.0, f0: 2.1 },
                'SUP-000005': { quality: 64, q0: 72, fraud: 6.8, f0: 4.2 },
                'SUP-000006': { quality: 90, q0: 89, fraud: 1.0, f0: 1.0 },
                'SUP-000007': { quality: 94, q0: 93, fraud: 0.6, f0: 0.7 },
                'SUP-000008': { quality: 58, q0: 69, fraud: 9.4, f0: 6.1 }
            };
            /* Payment terms and supply owner (Supplier Payments) */
            var SUP_PAY = {
                'SUP-000001': { terms: 45, method: 'Wire (USD)', owner: 'Kiran P.' }, 'SUP-000002': { terms: 45, method: 'Wire (USD)', owner: 'Kiran P.' },
                'SUP-000003': { terms: 45, method: 'ACH', owner: 'Leo M.' }, 'SUP-000004': { terms: 30, method: 'ACH', owner: 'Leo M.' },
                'SUP-000005': { terms: 45, method: 'Wire (USD)', owner: 'Kiran P.' }, 'SUP-000006': { terms: 30, method: 'ACH', owner: 'Leo M.' },
                'SUP-000007': { terms: 30, method: 'Internal transfer', owner: 'Kiran P.', internal: true }, 'SUP-000008': { terms: 45, method: 'Wire (USD)', owner: 'Leo M.' }
            };
            var QUALITY_MIN = 70, FRAUD_MAX = 5;
            var GROUPS = ['Supply Owners', 'Quality', 'Finance', 'Leadership'];
            var SCHEDULES = [
                { id: 'SCH-0010', name: 'Weekly supplier scorecard', freq: 'weekly', day: 1, time: '08:30', groups: ['Supply Owners', 'Quality'], emails: [], format: 'Excel', filters: { period: 'mtd' }, active: true, by: 'Kiran P.', lastRun: '2026-10-19' }
            ];
            var schedSeq = 12;

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(Math.round(v || 0)).toLocaleString(); }
            function money(v, dp) { dp = dp == null ? 0 : dp; return (v < 0 ? '-$' : '$') + Math.abs(Number(v || 0)).toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
            function pct(a, b) { return b ? a / b * 100 : 0; }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function noYear(s) { return fmtDay(s).replace(/, \d{4}$/, ''); }
            function supStatus(k) { return SUPPLIERS[k].suspendedOn ? 'Suspended' : 'Active'; }
            function statusBadge(k) { var s = supStatus(k); return '<span class="status-badge ' + (s === 'Active' ? 'survey-live' : 'survey-closed') + '">' + s + '</span>'; }
            $('#dataStamp').text('Traffic, completes, conversion, quality, cost and margin contribution for each supplier. Data to ' + fmtDay(TODAY) + ', ' + NOW + '. Amounts in USD.');

            /* =====================================================
            TRAFFIC: each client's traffic exactly as on Client Reports (completes over the conversion of its surveys),
            split across suppliers by their completes, with better-quality panels needing fewer starts per complete
            ===================================================== */
            var CLIENT_CONV = { 'Cint': 0.28108, 'Dynata': 0.10264, 'Toluna': 0.36700, 'PureSpectrum': 0.28701, 'Kantar': 0.08201, 'Ipsos': 0.05739 };
            function supFactor(k) { return 0.75 + QUALITY[k].quality / 400; }
            var STARTS = DATA.map(function(month, mi) {
                var o = {};
                $.each(month, function(c, row) {
                    var rec = 0, w = 0, r = seeded('client-traffic|' + c + '|' + mi);
                    $.each(row, function(k, v) { rec += v.rec; w += v.rec / supFactor(k); });
                    var total = rec / (CLIENT_CONV[c] * (0.93 + r() * 0.14));
                    o[c] = {};
                    $.each(row, function(k, v) { o[c][k] = w ? total * (v.rec / supFactor(k)) / w : 0; });
                });
                return o;
            });

            /* =====================================================
            PERIODS: the Finance Dashboard's periods, so the totals agree
            ===================================================== */
            var period = 'mtd';
            function periodOf(p) {
                var now = [], prev = [];
                if (p === 'mtd') { now = [[CUR, 1]]; prev = [[CUR - 1, Math.min(1, DAY / MONTH[CUR - 1].days)]]; }
                else if (p === 'last') { now = [[CUR - 1, 1]]; prev = [[CUR - 2, 1]]; }
                else if (p === 'q') { now = [[CUR - 2, 1], [CUR - 1, 1], [CUR, 1]]; prev = [[CUR - 5, 1], [CUR - 4, 1], [CUR - 3, Math.min(1, DAY / MONTH[CUR - 3].days)]]; }
                else { for (var i = 0; i < MONTHS; i++) { if (MONTH[i].year === MONTH[CUR].year) { now.push([i, 1]); if (i - 12 >= 0) { prev.push([i - 12, i === CUR ? DAY / MONTH[i - 12].days : 1]); } } } }
                return { now: now, prev: prev };
            }
            function periodLabel(p) { var M = MONTH[CUR]; return { mtd: M.label + ' 1 to ' + DAY, last: MONTH[CUR - 1].long, q: MONTH[CUR - 2].label + ' to ' + M.label + ' ' + DAY, ytd: 'Jan 1 to ' + M.label + ' ' + DAY + ', ' + M.year }[p]; }
            function prevLabel(p) { return { mtd: 'same days last month', last: MONTH[CUR - 2].long, q: 'previous 3 months', ytd: 'same period last year' }[p]; }
            function agg(list, sup, client) {
                var t = { starts: 0, rec: 0, rej: 0, appr: 0, rev: 0, pay: 0, cost: 0 };
                list.forEach(function(x) {
                    $.each(DATA[x[0]], function(c, row) {
                        if (client && c !== client) { return; }
                        $.each(row, function(k, v) {
                            if (sup && k !== sup) { return; }
                            t.starts += STARTS[x[0]][c][k] * x[1];
                            ['rec', 'rej', 'appr', 'rev', 'pay', 'cost'].forEach(function(f) { t[f] += v[f] * x[1]; });
                        });
                    });
                });
                return t;
            }
            function delta(now, prev, higherIsGood, asPts) {
                if (!prev && !asPts) { return '<span class="delta flat">no comparison</span>'; }
                var d = asPts ? now - prev : (now - prev) / prev * 100;
                if (Math.abs(d) < (asPts ? 0.05 : 0.5)) { return '<span class="delta flat">no change</span>'; }
                return '<span class="delta ' + ((d > 0) === higherIsGood ? 'good' : 'bad') + '">' + (d > 0 ? '+' : '') + d.toFixed(1) + (asPts ? ' pts' : '%') + '</span>';
            }

            $.each(SUPPLIERS, function(k, S) { $('#supFilter').append(new Option(S.name, k)); });

            /* =====================================================
            RENDER
            ===================================================== */
            function render() {
                var sp = $('#supFilter').val(), P = periodOf(period);
                $('#periodText').html(esc(periodLabel(period)) + ', compared with ' + esc(prevLabel(period)) + '. The current month is still in field and has not been reconciled.');
                renderSummary(sp, P); renderTable(sp, P); renderCharts(sp, P);
            }
            function renderSummary(sp, P) {
                var a = agg(P.now, sp), b = agg(P.prev, sp), vs = ' vs ' + prevLabel(period);
                $('#sumTraffic').text(num(a.starts)); $('#sumTrafficSub').html(delta(a.starts, b.starts, true) + vs);
                $('#sumComp').text(num(a.rec)); $('#sumCompSub').html(pct(a.rec, a.starts).toFixed(1) + '% conversion · ' + delta(pct(a.rec, a.starts), pct(b.rec, b.starts), true, true));
                $('#sumCost').text(money(a.cost)); $('#sumCostSub').html(pct(a.cost, a.rev).toFixed(1) + '% of revenue · ' + money(a.rev - a.cost) + ' margin contribution');
                $('#sumRej').text(pct(a.rej, a.rec).toFixed(1) + '%'); $('#sumRejSub').html(num(a.rej) + ' rejected by clients · ' + delta(pct(a.rej, a.rec), pct(b.rej, b.rec), false, true) + vs);
            }
            function renderTable(sp, P) {
                var tot = agg(P.now), rows = Object.keys(SUPPLIERS).filter(function(k) { return !sp || k === sp; }), sum = { starts: 0, rec: 0, rej: 0, rev: 0, cost: 0 };
                $('#supSub').text(periodLabel(period) + '. Change is against ' + prevLabel(period) + '. Click a supplier for month-by-month detail.');
                $('#supTable tbody').html(rows.map(function(k) {
                    var a = agg(P.now, k), b = agg(P.prev, k), Q = QUALITY[k], mc = a.rev - a.cost, m = pct(mc, a.rev);
                    $.each(sum, function(f) { sum[f] += a[f]; });
                    var qLow = Q.quality < QUALITY_MIN, fHigh = Q.fraud > FRAUD_MAX;
                    return '<tr class="clickable" data-sup="' + k + '"><td><span class="fin-name">' + esc(SUPPLIERS[k].name) + '</span><span class="sub-value">' + k + ' · ' + esc(SUP_PAY[k].owner) + '</span></td>' +
                        '<td class="num">' + num(a.starts) + ' <div class="sub-value"> ' + delta(a.starts, b.starts, true) + '</div></td>' +
                        '<td class="num">' + num(a.rec) + '<div class="sub-value">' + pct(a.rec, a.starts).toFixed(1) + '% conversion</div></td>' +
                        '<td class="num"><span class="' + (qLow ? 'margin-low' : '') + '"> ' + Q.quality + '</span><span class="sub-value"> ' + delta(Q.quality, Q.q0, true, true).replace(' pts', '') + ' · <span class="' + (fHigh ? 'margin-low' : '') + '">' + Q.fraud.toFixed(1) + '% fraud</span></span></td>' +
                        '<td class="num">' + num(a.rej) + ' <span class="sub-value">' + pct(a.rej, a.rec).toFixed(1) + '% · ' + delta(pct(a.rej, a.rec), pct(b.rej, b.rec), false, true) + '</span></td>' +
                        '<td class="num"><b>' + money(a.cost) + ' </b> <div class="sub-value">CPI ' + money(a.pay ? a.cost / a.pay : 0, 2) + '</div></td>' +
                        '<td class="num">' + money(mc) + ' <div class="sub-value"><span class=" ' + (m < MIN_MARGIN ? 'margin-low' : '') + ' "> ' + m.toFixed(1) + '%</span> · ' + pct(mc, tot.rev - tot.cost).toFixed(1) + '% of total</div></td>' +
                        '<td>' + statusBadge(k) + (SUPPLIERS[k].suspendedOn ? '<div class="sub-value"> since ' + noYear(SUPPLIERS[k].suspendedOn) + '</div>' : '') + '</td>' +
                        '<td><div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                        '<button type="button" class="dropdown-item js-view"> <i class="fas fa-eye"></i> View Report</button>' +
                        '<a class="dropdown-item" href="../finance/supplier-payments.php?supplier=' + k + '"><i class="fas fa-hand-holding-usd"></i> Supplier Payments</a>' +
                        '<a class="dropdown-item" href="../quality/quality-dashboard.php?supplier=' + k + '"><i class="fas fa-shield-alt"></i> Quality Dashboard</a></div></div></td></tr>';
                }).join(''));
                var f = $('#supTable tfoot td');
                f.eq(1).text(num(sum.starts)); f.eq(2).text(num(sum.rec) + ' · ' + pct(sum.rec, sum.starts).toFixed(1) + '%'); f.eq(4).text(num(sum.rej) + ' · ' + pct(sum.rej, sum.rec).toFixed(1) + '%');
                f.eq(5).text(money(sum.cost)); f.eq(6).text(money(sum.rev - sum.cost) + ' · ' + pct(sum.rev - sum.cost, sum.rev).toFixed(1) + '%');
            }
            $('#supTable').on('click', 'tbody tr', function(e) { if ($(e.target).closest('.dropdown').length) { return; } openSupplier($(this).data('sup')); });
            $('#supTable').on('click', '.js-view', function() { openSupplier($(this).closest('tr').data('sup')); });

            /* =====================================================
            CHARTS
            ===================================================== */
            var trendChart = null, qualChart = null;
            function renderCharts(sp, P) {
                var months = []; for (var i = CUR - 11; i <= CUR; i++) { months.push(i); }
                var labels = months.map(function(i) { return MONTH[i].label + (i === CUR ? ' (to date)' : ''); });
                var sets;
                if (sp) {
                    $('#trendTitle').text(SUPPLIERS[sp].name + ': Cost, Margin Contribution and Rejection, Last 12 Months');
                    sets = [
                        { type: 'line', label: 'Rejection rate %', data: months.map(function(i) { var a = agg([[i, 1]], sp); return +pct(a.rej, a.rec).toFixed(2); }), borderColor: '#a33b3b', backgroundColor: '#a33b3b', borderWidth: 2, pointRadius: 3, tension: 0.3, yAxisID: 'y1', order: 1 },
                        { type: 'bar', label: 'Supplier cost', data: months.map(function(i) { return Math.round(agg([[i, 1]], sp).cost); }), backgroundColor: '#e07b39', maxBarThickness: 16, borderRadius: 5, stack: 'v', yAxisID: 'y', order: 2 },
                        { type: 'bar', label: 'Margin contribution', data: months.map(function(i) { var a = agg([[i, 1]], sp); return Math.round(a.rev - a.cost); }), backgroundColor: SUP_COLOR[sp], maxBarThickness: 16, borderRadius: 5, stack: 'v', yAxisID: 'y', order: 3 }
                    ];
                } else {
                    $('#trendTitle').text('Margin Contribution by Supplier, Last 12 Months');
                    sets = Object.keys(SUPPLIERS).map(function(k) { return { type: 'bar', label: SUPPLIERS[k].name, data: months.map(function(i) { var a = agg([[i, 1]], k); return Math.round(a.rev - a.cost); }), backgroundColor: SUP_COLOR[k], maxBarThickness: 16, borderRadius: 5, stack: 'mc' }; });
                }
                var tick = { font: { size: 11 }, color: '#545454' };
                var scales = { x: { stacked: true, grid: { display: false }, ticks: $.extend({ autoSkip: false }, tick) }, y: { stacked: true, beginAtZero: true, grid: { color: '#eef0f2' }, ticks: $.extend({ callback: function(v) { return '$' + (v >= 1000 ? (v / 1000) + 'k' : v); } }, tick) } };
                if (sp) { scales.y1 = { position: 'right', beginAtZero: true, grid: { display: false }, ticks: $.extend({ callback: function(v) { return v + '%'; } }, tick) }; }
                if (trendChart) { trendChart.destroy(); }
                trendChart = new Chart(document.getElementById('trendChart'), {
                    type: 'bar', data: { labels: labels, datasets: sets },
                    options: { responsive: true, maintainAspectRatio: false, animation: false, interaction: { mode: 'index', intersect: false },
                        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } }, tooltip: { callbacks: { label: function(x) { return ' ' + x.dataset.label + ': ' + (x.dataset.yAxisID === 'y1' ? x.raw.toFixed(1) + '%' : money(x.raw)); } } } },
                        scales: scales }
                });
                /* Client rejection and fraud rate for each supplier */
                var ks = Object.keys(SUPPLIERS).filter(function(k) { return !sp || k === sp; });
                $('#qualSub').text('Client rejection for ' + periodLabel(period) + '; fraud rate over the last 90 days. Fraud above ' + FRAUD_MAX + '% blocks routing.');
                if (qualChart) { qualChart.destroy(); }
                qualChart = new Chart(document.getElementById('qualChart'), {
                    type: 'bar',
                    data: { labels: ks.map(function(k) { return SUPPLIERS[k].name; }), datasets: [
                        { label: 'Client rejection %', data: ks.map(function(k) { var a = agg(P.now, k); return +pct(a.rej, a.rec).toFixed(1); }), backgroundColor: '#e07b39', borderRadius: 3 },
                        { label: 'Fraud %', data: ks.map(function(k) { return QUALITY[k].fraud; }), backgroundColor: '#a33b3b', borderRadius: 3 }
                    ] },
                    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: false,
                        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } }, tooltip: { callbacks: { label: function(x) { return ' ' + x.dataset.label + ': ' + x.raw + '%'; } } } },
                        scales: { x: { beginAtZero: true, grid: { color: '#eef0f2' }, ticks: $.extend({ callback: function(v) { return v + '%'; } }, tick) }, y: { grid: { display: false }, ticks: tick } } }
                });
            }

            /* =====================================================
            SUPPLIER REPORT
            ===================================================== */
            var viewing = null;
            function supMonths(k) { var out = []; for (var i = CUR; i >= CUR - 11; i--) { var a = agg([[i, 1]], k); a.m = i; out.push(a); } return out; }
            function supClients(k, P) { return Object.keys(CLIENTS).map(function(c) { var a = agg(P.now, k, c); a.client = c; return a; }).filter(function(a) { return a.rec > 0.5; }).sort(function(a, b) { return b.rec - a.rec; }); }
            function openSupplier(k) {
                viewing = k;
                var P = periodOf(period), a = agg(P.now, k), Q = QUALITY[k], S = SUPPLIERS[k], SP = SUP_PAY[k];
                var blocked = Object.keys(CLIENT_BLOCKS).filter(function(c) { return CLIENT_BLOCKS[c].indexOf(k) > -1; });
                $('#supTitle').text(S.name + ' · Supplier Report');
                $('#supModalSub').html(k + ' · ' + statusBadge(k) + ' · ' + esc(periodLabel(period)));
                var info = [['Supply Owner', SP.owner], ['Payment', 'Net ' + SP.terms + ', ' + SP.method], ['Quality Score', Q.quality + ' (was ' + Q.q0 + ' 90 days ago)'], ['Fraud Rate', Q.fraud.toFixed(1) + '% (was ' + Q.f0.toFixed(1) + '%)'],
                    ['Cost', money(a.cost)], ['Margin Contribution', money(a.rev - a.cost) + ' (' + pct(a.rev - a.cost, a.rev).toFixed(1) + '%)'], ['Client Rejection', pct(a.rej, a.rec).toFixed(1) + '%'], ['Blocked By', blocked.length ? blocked.join(', ') : 'No client']];
                if (S.suspendedOn) { info.push(['Suspended', fmtDay(S.suspendedOn) + ': fraud rate and quality score below the routing limits. Payments are on hold.']); }
                $('#supGrid').html(info.map(function(x) { return '<div' + (x[0] === 'Suspended' ? ' class="full"' : '') + '><span>' + x[0] + ' : </span><b> ' + esc(x[1]) + '</b></div>'; }).join(''));
                $('#supMonths tbody').html(supMonths(k).map(function(r) {
                    var mc = r.rev - r.cost, m = pct(mc, r.rev);
                    return '<tr><td>' + MONTH[r.m].long + (r.m === CUR ? ' (to date)' : '') + '</td><td class="num">' + num(r.starts) + '</td><td class="num">' + num(r.rec) + '</td><td class="num">' + (r.starts ? pct(r.rec, r.starts).toFixed(1) + '%' : '—') + '</td>' +
                        '<td class="num">' + num(r.rej) + '</td><td class="num">' + (r.rec ? pct(r.rej, r.rec).toFixed(1) + '%' : '—') + '</td><td class="num">' + num(r.pay) + '</td><td class="num">' + money(r.cost) + '</td>' +
                        '<td class="num">' + money(r.pay ? r.cost / r.pay : 0, 2) + '</td><td class="num">' + money(mc) + (r.rev ? ' <span class="' + (m < MIN_MARGIN ? 'margin-low' : 'text-muted') + '">(' + m.toFixed(1) + '%)</span>' : '') + '</td></tr>';
                }).join(''));
                $('#supCliTitle').text('Clients Served, ' + periodLabel(period));
                var cl = supClients(k, P);
                $('#supClients tbody').html(cl.length ? cl.map(function(c) {
                    var m = pct(c.rev - c.cost, c.rev);
                    return '<tr><td>' + esc(c.client) + '</td><td class="num">' + num(c.rec) + '</td><td class="num">' + pct(c.rec, a.rec).toFixed(1) + '%</td><td class="num">' + num(c.rej) + '</td>' +
                        '<td class="num' + (pct(c.rej, c.rec) > 5 ? ' margin-low' : '') + '">' + pct(c.rej, c.rec).toFixed(1) + '%</td><td class="num">' + money(c.rev) + '</td><td class="num">' + money(c.cost) + '</td><td class="num' + (m < MIN_MARGIN ? ' margin-low' : '') + '">' + m.toFixed(1) + '%</td></tr>';
                }).join('') : '<tr><td colspan="8" class="text-muted">No completes in this period.</td></tr>');
                $('#supPayments').attr('href', '../finance/supplier-payments.php?supplier=' + k);
                $('#supQuality').attr('href', '../quality/quality-dashboard.php?supplier=' + k);
                $('#supModal').modal('show');
            }
            $('#supDownload').on('click', function() {
                var k = viewing;
                if (!k) { return; }
                var rows = [['Supplier', SUPPLIERS[k].name, k], ['Period', periodLabel(period)], [], ['Month', 'Traffic', 'Completes', 'Conversion %', 'Rejected', 'Rejection %', 'Payable Completes', 'Cost (USD)', 'Average CPI (USD)', 'Revenue (USD)', 'Margin Contribution (USD)', 'Margin %']];
                supMonths(k).forEach(function(r) { rows.push([MONTH[r.m].key, Math.round(r.starts), Math.round(r.rec), r.starts ? pct(r.rec, r.starts).toFixed(1) : '', Math.round(r.rej), r.rec ? pct(r.rej, r.rec).toFixed(1) : '', Math.round(r.pay), r.cost.toFixed(2), (r.pay ? r.cost / r.pay : 0).toFixed(2), r.rev.toFixed(2), (r.rev - r.cost).toFixed(2), r.rev ? pct(r.rev - r.cost, r.rev).toFixed(1) : '']); });
                csv(rows, 'hbg-supplier-report-' + k + '-' + TODAY + '.csv');
            });

            /* =====================================================
            EXPORTS
            ===================================================== */
            var HEAD = ['Supplier ID', 'Supplier', 'Status', 'Period', 'Traffic', 'Completes', 'Conversion %', 'Quality Score', 'Fraud %', 'Rejected', 'Rejection %', 'Payable Completes', 'Cost (USD)', 'Average CPI (USD)', 'Revenue (USD)', 'Margin Contribution (USD)', 'Margin %', 'Share of Margin %', 'Supply Owner'];
            function exportRows() {
                var sp = $('#supFilter').val(), P = periodOf(period), tot = agg(P.now);
                return [HEAD].concat(Object.keys(SUPPLIERS).filter(function(k) { return !sp || k === sp; }).map(function(k) {
                    var a = agg(P.now, k), Q = QUALITY[k];
                    return [k, SUPPLIERS[k].name, supStatus(k), periodLabel(period), Math.round(a.starts), Math.round(a.rec), pct(a.rec, a.starts).toFixed(1), Q.quality, Q.fraud.toFixed(1), Math.round(a.rej), pct(a.rej, a.rec).toFixed(1), Math.round(a.pay), a.cost.toFixed(2), (a.pay ? a.cost / a.pay : 0).toFixed(2), a.rev.toFixed(2), (a.rev - a.cost).toFixed(2), pct(a.rev - a.cost, a.rev).toFixed(1), pct(a.rev - a.cost, tot.rev - tot.cost).toFixed(1), SUP_PAY[k].owner];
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
            $('#exportCsv').on('click', function() { csv(exportRows(), 'hbg-supplier-report-' + period + '-' + TODAY + '.csv'); });
            $('#exportXls').on('click', function() { xls(exportRows(), 'hbg-supplier-report-' + period + '-' + TODAY + '.xls'); });

            /* =====================================================
            FILTERS
            ===================================================== */
            $('#periodSwitch .btn').on('click', function() { period = $(this).data('period'); $('#periodSwitch .btn').removeClass('active'); $(this).addClass('active'); render(); });
            $('#supFilter').on('change', render);
            $('#resetFilters').on('click', function() { $('#supFilter').val(''); $('#periodSwitch .btn[data-period="mtd"]').trigger('click'); });

            /* =====================================================
            SCHEDULED DELIVERIES
            ===================================================== */
            var WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            var PERIOD_NAME = { mtd: 'This month', last: 'Last month', q: '3 months', ytd: 'Year to date' };
            function nextRun(s) {
                for (var i = s.time <= NOW ? 1 : 0; i < 40; i++) {
                    var x = addDays(TODAY, i), dt = new Date(x + 'T00:00:00');
                    if (s.freq === 'daily' || (s.freq === 'weekly' && dt.getDay() === s.day) || (s.freq === 'monthly' && dt.getDate() === s.day)) { return x; }
                }
                return TODAY;
            }
            function freqText(s) { return s.freq === 'daily' ? 'Daily' : (s.freq === 'weekly' ? 'Every ' + WEEKDAYS[s.day] : 'Monthly on day ' + s.day) + ', ' + s.time; }
            function filterText(f) { return PERIOD_NAME[f.period || 'mtd'] + ' · ' + (f.supplier ? SUPPLIERS[f.supplier].name : 'All suppliers'); }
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
                draftFilters = s ? s.filters : { period: period, supplier: $('#supFilter').val() || undefined };
                $('#schedTitle').text(s ? 'Edit Schedule' : 'Schedule Report');
                $('#schedModal .is-invalid').removeClass('is-invalid');
                $('#sName').val(s ? s.name : 'Supplier report'); $('#sFreq').val(s ? s.freq : 'weekly'); fillDays(); $('#sDay').val(s ? s.day : 1); $('#sTime').val(s ? s.time : '08:00');
                $('.js-grp').each(function() { this.checked = s ? s.groups.indexOf(this.value) > -1 : this.value === 'Supply Owners'; });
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
                if (k === 'apply') { $('#supFilter').val(s.filters.supplier || ''); $('#periodSwitch .btn[data-period="' + (s.filters.period || 'mtd') + '"]').trigger('click'); $('html, body').animate({ scrollTop: 0 }, 200); }
                renderSchedules();
            });

            /* Deep links: ?supplier=SUP-000005, ?period=last */
            var params = new URLSearchParams(window.location.search);
            if (params.get('supplier') && SUPPLIERS[params.get('supplier')]) { $('#supFilter').val(params.get('supplier')); }
            if (params.get('period') && PERIOD_NAME[params.get('period')]) { period = params.get('period'); $('#periodSwitch .btn').removeClass('active').filter('[data-period="' + period + '"]').addClass('active'); }
            render(); renderSchedules();
        });
    </script>

<?php include("../footer.php") ?>
