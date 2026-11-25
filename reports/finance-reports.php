<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list finance-reports">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2">
                        <div class="section-icon purple"> <i class="fas fa-chart-pie"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Finance Reports</h6>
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
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="viewBy" class="custom-select">
                                <option value="client">By Client</option>
                                <option value="supplier">By Supplier</option>
                                <option value="month">By Month</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="clientFilter" class="custom-select"><option value=""> All Clients </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="supFilter" class="custom-select"><option value=""> All Suppliers </option></select>
                        </div>
                        <div class="col-lg-5 col-md-6 small text-muted" id="periodText"></div>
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
                            <div class="summary-label"> Revenue </div>
                            <div class="summary-value" id="sumRev"> $0 </div>
                            <div class="summary-change" id="sumRevSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-dollar-sign"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Supplier Cost </div>
                            <div class="summary-value" id="sumCost"> $0 </div>
                            <div class="summary-change" id="sumCostSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-hand-holding-usd"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Gross Margin </div>
                            <div class="summary-value" id="sumMargin"> $0 </div>
                            <div class="summary-change" id="sumMarginSub"></div>
                            <div class="summary-icon green"><i class="fas fa-percentage"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Revenue Reconciled </div>
                            <div class="summary-value" id="sumRecon"> 0% </div>
                            <div class="summary-change" id="sumReconSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-balance-scale"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- CHARTS -->
            <div class="row">
                <div class="col-xl-8 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card fin-chart mb-0">
                        <div class="chart-title">Revenue, Cost and Margin, Last 12 Months</div>
                        <div class="chart-sub" id="trendSub"></div>
                        <div class="chart-wrap"><canvas id="trendChart"></canvas></div>
                    </div>
                </div>
                <div class="col-xl-4 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card fin-chart mb-0">
                        <div class="chart-title" id="marginTitle">Margin by Client</div>
                        <div class="chart-sub" id="marginSub"></div>
                        <div class="chart-wrap"><canvas id="marginChart"></canvas></div>
                    </div>
                </div>
            </div>

            <!-- REVENUE, COST AND MARGIN STATEMENT -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-table"></i> </div>
                        <div>
                            <h3 class="card-title" id="finTitle">Revenue, Cost and Margin by Client</h3>
                            <div class="section-subtitle" id="finSub"></div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="finTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th id="finFirst">Client</th>
                                <th class="num">Completes</th>
                                <th class="num">Rejected</th>
                                <th class="num">Revenue</th>
                                <th class="num">Supplier Cost</th>
                                <th class="num">Gross Margin</th>
                                <th class="num">Share</th>
                                <th>Reconciliation</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                        <tfoot><tr><td>Total</td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num"></td><td></td><td></td></tr></tfoot>
                    </table>
                </div>
            </div>

            <!-- RECONCILIATION -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon warning"> <i class="fas fa-balance-scale"></i> </div>
                        <div>
                            <h3 class="card-title">Reconciliation by Month</h3>
                            <div class="section-subtitle">Completes reported against what clients approved and what suppliers are paid for, last 6 months</div>
                        </div>
                    </div>
                    <a class="btn btn-light-custom btn-sm" href="../finance/reconciliation.php"><i class="fas fa-balance-scale"></i> Reconciliation</a>
                </div>
                <div class="table-responsive">
                    <table id="recTable" class="table custom-table fin-table mb-0">
                        <thead>
                            <tr>
                                <th>Month</th>
                                <th class="num">Reported</th>
                                <th class="num">Client Approved</th>
                                <th class="num">Supplier Payable</th>
                                <th class="num">Revenue</th>
                                <th class="num">Supplier Cost</th>
                                <th class="num">Gross Margin</th>
                                <th>Status</th>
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
                            <div class="section-subtitle">This report sent by email with the period, view and filters saved at the time</div>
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
        DETAIL MODAL
    ========================================================= -->
    <div class="modal fade" id="finModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-xl">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="fmTitle">Detail</h5>
                        <small class="text-muted" id="fmSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="detail-grid mb-3" id="fmGrid"></div>
                    <div class="section-subtitle font-weight-bold mb-2" id="fmMonthsTitle">Month by Month</div>
                    <div class="table-responsive mb-3">
                        <table class="table mini-table" id="fmMonths">
                            <thead>
                                <tr>
                                    <th>Month</th>
                                    <th class="num">Completes</th>
                                    <th class="num">Rejected</th>
                                    <th class="num">Revenue</th>
                                    <th class="num">Average CPI</th>
                                    <th class="num">Supplier Cost</th>
                                    <th class="num">Average Cost</th>
                                    <th class="num">Gross Margin</th>
                                    <th class="num">Margin %</th>
                                </tr>
                            </thead>
                            <tbody></tbody>
                        </table>
                    </div>
                    <div class="section-subtitle font-weight-bold mb-2" id="fmSplitTitle">Split</div>
                    <div class="table-responsive">
                        <table class="table mini-table" id="fmSplit">
                            <thead>
                                <tr>
                                    <th id="fmSplitFirst">Name</th>
                                    <th class="num">Completes</th>
                                    <th class="num">Rejected</th>
                                    <th class="num">Revenue</th>
                                    <th class="num">Supplier Cost</th>
                                    <th class="num">Gross Margin</th>
                                    <th class="num">Margin %</th>
                                </tr>
                            </thead>
                            <tbody></tbody>
                        </table>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-sm btn-light-custom mr-auto" id="fmDownload"><i class="fas fa-file-download"></i> Download</button>
                    <button type="button" class="btn btn-sm btn-light-custom" data-dismiss="modal"> Close </button>
                    <a class="btn btn-sm btn-primary border-radius" id="fmLink" href="../finance/client-billing.php"><i class="fas fa-file-invoice-dollar"></i> Client Billing</a>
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
                        <small class="text-muted">Finance Reports</small>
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
                    <button type="button" class="btn btn-sm btn-light-custom" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-sm btn-primary border-radius" id="sSave"> Save Schedule </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — the Finance Dashboard's monthly client x supplier totals and reconciliation status,
            so revenue, cost and margin match it and the other report pages
            In production: GET /api/reports/finance?period=&view=&client=&supplier= · GET/POST /api/reports/schedules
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
            var FIN_OWNERS = ['Anita S.', 'Rahul M.'];
            var GROUPS = ['Finance', 'Leadership', 'Account Owners'];
            var SCHEDULES = [
                { id: 'SCH-0013', name: 'Monthly finance pack', freq: 'monthly', day: 3, time: '09:00', groups: ['Finance', 'Leadership'], emails: [], format: 'Excel', filters: { period: 'last', view: 'client' }, active: true, by: 'Anita S.', lastRun: '2026-10-03' },
                { id: 'SCH-0014', name: 'Weekly supplier margin', freq: 'weekly', day: 1, time: '08:30', groups: ['Finance'], emails: [], format: 'CSV', filters: { period: 'mtd', view: 'supplier' }, active: true, by: 'Rahul M.', lastRun: '2026-10-19' }
            ];
            var schedSeq = 14;

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(Math.round(v || 0)).toLocaleString(); }
            function money(v, dp) { dp = dp == null ? 0 : dp; return (v < 0 ? '-$' : '$') + Math.abs(Number(v || 0)).toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
            function pct(a, b) { return b ? a / b * 100 : 0; }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function noYear(s) { return fmtDay(s).replace(/, \d{4}$/, ''); }
            var RECON_CLASS = { 'Reconciled': 'c-reconciled', 'In Progress': 'c-progress', 'Open': 'c-open', 'Discrepancy': 'c-discrepancy', 'In Field': 'c-field' };
            /* Which status a group of client months shows: the one that needs the most attention */
            var RECON_ORDER = ['Discrepancy', 'Open', 'In Progress', 'In Field', 'Reconciled'];
            function reconBadge(s) { return '<span class="status-badge ' + RECON_CLASS[s] + '">' + s + '</span>'; }
            $('#dataStamp').text('Revenue, supplier cost, margin and reconciliation by client, supplier and month. Data to ' + fmtDay(TODAY) + ', ' + NOW + '. Amounts in USD.');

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
            /* Totals for a list of [month, weight]; client and sup narrow it. rec reported, appr client approved, pay supplier payable.
               Absorbed cost is what HBG pays suppliers for completes the client rejected (see UNPAID_SHARE) */
            function agg(list, client, sup) {
                var t = { rec: 0, rej: 0, appr: 0, rev: 0, pay: 0, cost: 0, absorbed: 0, recRev: 0, status: {} };
                list.forEach(function(x) {
                    $.each(DATA[x[0]], function(c, row) {
                        if (client && c !== client) { return; }
                        var rev = 0;
                        $.each(row, function(k, v) {
                            if (sup && k !== sup) { return; }
                            ['rec', 'rej', 'appr', 'rev', 'pay', 'cost'].forEach(function(f) { t[f] += v[f] * x[1]; });
                            t.absorbed += (v.pay ? v.cost * (v.pay - v.appr) / v.pay : 0) * x[1]; rev += v.rev * x[1];
                        });
                        if (rev > 0.5) { var st = RECON_STATUS[c][x[0]]; t.status[st] = (t.status[st] || 0) + rev; if (st === 'Reconciled') { t.recRev += rev; } }
                    });
                });
                t.margin = t.rev - t.cost; t.mPct = pct(t.margin, t.rev);
                t.worst = RECON_ORDER.filter(function(s) { return t.status[s]; })[0] || 'In Field';
                return t;
            }
            function delta(now, prev, higherIsGood, asPts) {
                if (!prev && !asPts) { return '<span class="delta flat">no comparison</span>'; }
                var d = asPts ? now - prev : (now - prev) / prev * 100;
                if (Math.abs(d) < (asPts ? 0.05 : 0.5)) { return '<span class="delta flat">no change</span>'; }
                return '<span class="delta ' + ((d > 0) === higherIsGood ? 'good' : 'bad') + '">' + (d > 0 ? '+' : '') + d.toFixed(1) + (asPts ? ' pts' : '%') + '</span>';
            }

            $.each(CLIENTS, function(c) { $('#clientFilter').append(new Option(c, c)); });
            $.each(SUPPLIERS, function(k, S) { $('#supFilter').append(new Option(S.name, k)); });

            /* =====================================================
            ROWS: one per client, supplier or month, inside the client and supplier filters
            ===================================================== */
            var VIEW_NAME = { client: 'Client', supplier: 'Supplier', month: 'Month' };
            function rowsOf(view, P) {
                var cl = $('#clientFilter').val() || null, sp = $('#supFilter').val() || null;
                if (view === 'month') {
                    return P.now.slice().reverse().map(function(x) { var a = agg([x], cl, sp); a.key = String(x[0]); a.name = MONTH[x[0]].long + (x[0] === CUR ? ' (to date)' : ''); a.prev = null; return a; });
                }
                var keys = view === 'client' ? Object.keys(CLIENTS).filter(function(c) { return !cl || c === cl; }) : Object.keys(SUPPLIERS).filter(function(k) { return !sp || k === sp; });
                return keys.map(function(k) {
                    var c = view === 'client' ? k : cl, s = view === 'supplier' ? k : sp, a = agg(P.now, c, s);
                    a.key = k; a.name = view === 'client' ? k : SUPPLIERS[k].name; a.prev = agg(P.prev, c, s);
                    return a;
                }).filter(function(a) { return a.rec > 0.5 || a.prev.rec > 0.5; }).sort(function(a, b) { return b.rev - a.rev; });
            }
            function rowSub(view, a) {
                if (view === 'client') { return 'Net ' + CLIENTS[a.key].terms + ' · CPI ' + money(a.appr ? a.rev / a.appr : 0, 2); }
                if (view === 'supplier') { return (SUPPLIERS[a.key].suspendedOn ? 'Suspended ' + noYear(SUPPLIERS[a.key].suspendedOn) + ' · ' : '') + 'cost ' + money(a.pay ? a.cost / a.pay : 0, 2) + ' a complete'; }
                return 'CPI ' + money(a.appr ? a.rev / a.appr : 0, 2) + ' · cost ' + money(a.pay ? a.cost / a.pay : 0, 2);
            }

            /* =====================================================
            RENDER
            ===================================================== */
            function render() {
                var P = periodOf(period), view = $('#viewBy').val();
                var cl = $('#clientFilter').val(), sp = $('#supFilter').val();
                $('#periodText').text(periodLabel(period) + ', compared with ' + prevLabel(period) + (cl || sp ? '. Showing ' + [cl, sp ? SUPPLIERS[sp].name : ''].filter(Boolean).join(' with ') + ' only.' : '. Revenue is client-approved completes at the client CPI; cost is supplier-payable completes at the supplier CPI.'));
                renderSummary(P); renderTable(view, P); renderRecon(); renderCharts(view, P);
            }
            function renderSummary(P) {
                var cl = $('#clientFilter').val() || null, sp = $('#supFilter').val() || null, a = agg(P.now, cl, sp), b = agg(P.prev, cl, sp), vs = ' vs ' + prevLabel(period);
                $('#sumRev').text(money(a.rev)); $('#sumRevSub').html(delta(a.rev, b.rev, true) + vs);
                $('#sumCost').text(money(a.cost)); $('#sumCostSub').html(pct(a.cost, a.rev).toFixed(1) + '% of revenue · ' + delta(a.cost, b.cost, false));
                $('#sumMargin').text(money(a.margin)); $('#sumMarginSub').html('<span class="' + (a.mPct < MIN_MARGIN ? 'margin-low' : '') + '">' + a.mPct.toFixed(1) + '% margin</span> · ' + delta(a.mPct, b.mPct, true, true));
                var open = RECON_ORDER.filter(function(s) { return s !== 'Reconciled' && a.status[s]; }).map(function(s) { return money(a.status[s]) + ' ' + s.toLowerCase(); });
                $('#sumRecon').text(pct(a.recRev, a.rev).toFixed(0) + '%'); $('#sumReconSub').text(open.length ? open.join(' · ') : 'all reconciled');
            }
            function reconCell(view, a) {
                var months = Object.keys(a.status).length ? a.worst : 'In Field';
                var note = a.worst === 'Reconciled' ? 'all months closed' : pct(a.recRev, a.rev).toFixed(0) + '% of revenue reconciled';
                return reconBadge(months) + '<span class="sub-value"> ' + note + '</span>';
            }
            function renderTable(view, P) {
                var rows = rowsOf(view, P), cl = $('#clientFilter').val() || null, sp = $('#supFilter').val() || null, tot = agg(P.now, cl, sp);
                $('#finTitle').text('Revenue, Cost and Margin by ' + VIEW_NAME[view]); $('#finFirst').text(VIEW_NAME[view]);
                $('#finSub').text(periodLabel(period) + (view === 'month' ? '' : '. Change is against ' + prevLabel(period)) + '. Click a row for the detail.');
                $('#finTable tbody').html(rows.length ? rows.map(function(a) {
                    var b = a.prev;
                    return '<tr class="clickable" data-key="' + esc(a.key) + '"><td><span class="fin-name">' + esc(a.name) + '</span><span class="sub-value">' + esc(rowSub(view, a)) + '</span></td>' +
                        '<td class="num">' + num(a.rec) + '<div class="sub-value">' + num(a.appr) + ' approved</div></td>' +
                        '<td class="num"><span class="' + (pct(a.rej, a.rec) > 5 ? 'margin-low' : '') + '">' + num(a.rej) + ' </span><span class="sub-value"> ' + pct(a.rej, a.rec).toFixed(1) + '%</span></td>' +
                        '<td class="num"><b>' + money(a.rev) + ' </b><span class="sub-value"> ' + (b ? delta(a.rev, b.rev, true) : '&nbsp;') + '</span></td>' +
                        '<td class="num">' + money(a.cost) + '<div class="sub-value"> ' + pct(a.cost, a.rev).toFixed(1) + '% · ' + money(a.absorbed) + ' absorbed</div></td>' +
                        '<td class="num"><b>' + money(a.margin) + ' </b><div class="sub-value"><span class="' + (a.mPct < MIN_MARGIN ? 'margin-low' : '') + '"> ' + a.mPct.toFixed(1) + '% </span> ' + (b ? ' · ' + delta(a.mPct, b.mPct, true, true) : '') + '</div></td>' +
                        '<td class="num">' + pct(a.rev, tot.rev).toFixed(1) + '%</td> ' +
                        '<td> ' + reconCell(view, a) + '</td>' +
                        '<td><div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                        '<button type="button" class="dropdown-item js-view"> <i class="fas fa-eye"></i> View Detail</button>' + rowLinks(view, a.key) + '</div></div></td></tr>';
                }).join('') : '<tr><td colspan="9" class="text-center text-muted small">No completes for these filters in this period.</td></tr>');
                var f = $('#finTable tfoot td');
                f.eq(1).text(num(tot.rec)); f.eq(2).text(num(tot.rej) + ' · ' + pct(tot.rej, tot.rec).toFixed(1) + '%'); f.eq(3).text(money(tot.rev));
                f.eq(4).text(money(tot.cost)); f.eq(5).text(money(tot.margin) + ' · ' + tot.mPct.toFixed(1) + '%'); f.eq(6).text(rows.length ? '100%' : '');
            }
            function rowLinks(view, key) {
                if (view === 'client') { return '<a class="dropdown-item" href="../finance/client-billing.php?client=' + encodeURIComponent(key) + '"><i class="fas fa-file-invoice-dollar"></i> Client Billing</a><a class="dropdown-item" href="client-reports.php?client=' + encodeURIComponent(key) + '"><i class="fas fa-building"></i> Client Reports</a>'; }
                if (view === 'supplier') { return '<a class="dropdown-item" href="../finance/supplier-payments.php?supplier=' + key + '"><i class="fas fa-hand-holding-usd"></i> Supplier Payments</a><a class="dropdown-item" href="supplier-reports.php?supplier=' + key + '"><i class="fas fa-people-carry"></i> Supplier Reports</a>'; }
                return '<a class="dropdown-item" href="../finance/reconciliation.php?month=' + MONTH[+key].key + '"><i class="fas fa-balance-scale"></i> Reconciliation</a>';
            }
            $('#finTable').on('click', 'tbody tr.clickable', function(e) { if ($(e.target).closest('.dropdown').length) { return; } openDetail($('#viewBy').val(), String($(this).data('key'))); });
            $('#finTable').on('click', '.js-view', function() { openDetail($('#viewBy').val(), String($(this).closest('tr').data('key'))); });

            /* Reconciliation for the last 6 months, newest first, inside the client and supplier filters */
            function renderRecon() {
                var cl = $('#clientFilter').val() || null, sp = $('#supFilter').val() || null, html = '';
                for (var i = CUR; i >= CUR - 5; i--) {
                    var a = agg([[i, 1]], cl, sp);
                    var open = Object.keys(CLIENTS).filter(function(c) { return (!cl || c === cl) && RECON_STATUS[c][i] !== 'Reconciled' && agg([[i, 1]], c, sp).rev > 0.5; });
                    var note = i === CUR ? 'month in field' : (open.length ? open.map(function(c) { return c + ' ' + RECON_STATUS[c][i].toLowerCase(); }).join(', ') : 'all clients closed');
                    html += '<tr><td><span class="fin-name">' + MONTH[i].long + '</span>' + (i === CUR ? '<span class="sub-value">to date</span>' : '') + '</td>' +
                        '<td class="num">' + num(a.rec) + '</td>' +
                        '<td class="num">' + num(a.appr) + ' <div class="sub-value">' + num(a.rej) + ' rejected · ' + pct(a.rej, a.rec).toFixed(1) + '%</div></td>' +
                        '<td class="num">' + num(a.pay) + ' <div class="sub-value">' + num(a.pay - a.appr) + ' paid, rejected</div></td>' +
                        '<td class="num">' + money(a.rev) + '</td><td class="num">' + money(a.cost) + '<div class="sub-value">' + money(a.absorbed) + ' absorbed</div></td>' +
                        '<td class="num"><b>' + money(a.margin) + '</b><div class="sub-value ' + (a.mPct < MIN_MARGIN ? 'margin-low' : '') + '"> ' + a.mPct.toFixed(1) + '%</div></td>' +
                        '<td>' + reconBadge(a.worst) + '<span class="sub-value"> ' + esc(note) + '</span></td></tr>';
                }
                $('#recTable tbody').html(html);
            }

            /* =====================================================
            CHARTS
            ===================================================== */
            var trendChart = null, marginChart = null;
            function renderCharts(view, P) {
                var cl = $('#clientFilter').val() || null, sp = $('#supFilter').val() || null;
                var months = []; for (var i = CUR - 11; i <= CUR; i++) { months.push(i); }
                var M = months.map(function(i) { return agg([[i, 1]], cl, sp); });
                $('#trendSub').text('Bars are revenue and supplier cost; the line is gross margin as a share of revenue. The current month is to date.');
                var tick = { font: { size: 11 }, color: '#545454' };
                if (trendChart) { trendChart.destroy(); }
                trendChart = new Chart(document.getElementById('trendChart'), {
                    type: 'bar',
                    data: { labels: months.map(function(i) { return MONTH[i].label + (i === CUR ? ' (to date)' : ''); }), datasets: [
                        { type: 'line', label: 'Margin %', data: M.map(function(a) { return +a.mPct.toFixed(1); }), borderColor: '#2a9d88', backgroundColor: '#2a9d88', borderWidth: 2, pointRadius: 3, tension: 0.3, yAxisID: 'y1', order: 1 },
                        { label: 'Revenue', data: M.map(function(a) { return Math.round(a.rev); }), backgroundColor: '#3f4bb0', maxBarThickness: 16, borderRadius: 5, order: 2 },
                        { label: 'Supplier cost', data: M.map(function(a) { return Math.round(a.cost); }), backgroundColor: '#e07b39', maxBarThickness: 16, borderRadius: 5, order: 3 }
                    ] },
                    options: { responsive: true, maintainAspectRatio: false, animation: false, interaction: { mode: 'index', intersect: false },
                        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } }, tooltip: { callbacks: { label: function(x) { return ' ' + x.dataset.label + ': ' + (x.dataset.yAxisID === 'y1' ? x.raw.toFixed(1) + '%' : money(x.raw)); } } } },
                        scales: { x: { grid: { display: false }, ticks: $.extend({ autoSkip: false }, tick) },
                            y: { beginAtZero: true, grid: { color: '#eef0f2' }, ticks: $.extend({ callback: function(v) { return '$' + (v >= 1000 ? (v / 1000) + 'k' : v); } }, tick) },
                            y1: { position: 'right', beginAtZero: true, suggestedMax: 60, grid: { display: false }, ticks: $.extend({ callback: function(v) { return v + '%'; } }, tick) } } }
                });
                /* Margin % by supplier in the supplier view, otherwise by client; red is under the minimum margin */
                var bySup = view === 'supplier';
                var keys = bySup ? Object.keys(SUPPLIERS).filter(function(k) { return !sp || k === sp; }) : Object.keys(CLIENTS).filter(function(c) { return !cl || c === cl; });
                var vals = keys.map(function(k) { return agg(P.now, bySup ? cl : k, bySup ? k : sp); }).map(function(a, i) { return { k: keys[i], a: a }; }).filter(function(x) { return x.a.rev > 0.5; });
                $('#marginTitle').text('Margin by ' + (bySup ? 'Supplier' : 'Client'));
                $('#marginSub').text(periodLabel(period) + '. Red is under the ' + MIN_MARGIN + '% minimum margin.');
                if (marginChart) { marginChart.destroy(); }
                marginChart = new Chart(document.getElementById('marginChart'), {
                    type: 'bar',
                    data: { labels: vals.map(function(x) { return bySup ? SUPPLIERS[x.k].name : x.k; }), datasets: [
                        { label: 'Margin %', data: vals.map(function(x) { return +x.a.mPct.toFixed(1); }), backgroundColor: vals.map(function(x) { return x.a.mPct < MIN_MARGIN ? '#a33b3b' : '#2a9d88'; }), borderRadius: 5, maxBarThickness: 16 }
                    ] },
                    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: false,
                        plugins: { legend: { display: false }, tooltip: { callbacks: { label: function(x) { var a = vals[x.dataIndex].a; return ' ' + x.raw + '% · ' + money(a.margin) + ' on ' + money(a.rev); } } } },
                        scales: { x: { beginAtZero: true, grid: { color: '#eef0f2' }, ticks: $.extend({ callback: function(v) { return v + '%'; } }, tick) }, y: { grid: { display: false }, ticks: tick } } }
                });
            }

            /* =====================================================
            DETAIL: a client, a supplier or a month
            ===================================================== */
            var viewing = null;
            function scopeOf(kind, key) {
                var cl = $('#clientFilter').val() || null, sp = $('#supFilter').val() || null;
                return { client: kind === 'client' ? key : cl, sup: kind === 'supplier' ? key : sp };
            }
            function detailMonths(kind, key) {
                var s = scopeOf(kind, key), out = [];
                for (var i = CUR; i >= CUR - 11; i--) { var a = agg([[i, 1]], s.client, s.sup); a.m = i; out.push(a); }
                return out;
            }
            /* The other side of the money: a client's suppliers, a supplier's clients, a month's clients */
            function detailSplit(kind, key) {
                var s = scopeOf(kind, key), list = kind === 'month' ? [[+key, 1]] : periodOf(period).now;
                var keys = kind === 'client' ? Object.keys(SUPPLIERS).filter(function(k) { return !s.sup || k === s.sup; }) : Object.keys(CLIENTS).filter(function(c) { return !s.client || c === s.client; });
                return keys.map(function(k) {
                    var a = kind === 'client' ? agg(list, s.client, k) : agg(list, k, s.sup);
                    a.name = kind === 'client' ? SUPPLIERS[k].name : k; return a;
                }).filter(function(a) { return a.rec > 0.5; }).sort(function(a, b) { return b.rev - a.rev; });
            }
            function monthRow(label, a) {
                return '<tr><td>' + label + '</td><td class="num">' + num(a.rec) + '</td><td class="num">' + num(a.rej) + '</td><td class="num">' + money(a.rev) + '</td><td class="num">' + money(a.appr ? a.rev / a.appr : 0, 2) + '</td>' +
                    '<td class="num">' + money(a.cost) + '</td><td class="num">' + money(a.pay ? a.cost / a.pay : 0, 2) + '</td><td class="num">' + money(a.margin) + '</td><td class="num' + (a.mPct < MIN_MARGIN ? ' margin-low' : '') + '">' + a.mPct.toFixed(1) + '%</td></tr>';
            }
            function openDetail(kind, key) {
                viewing = { kind: kind, key: key };
                var s = scopeOf(kind, key), list = kind === 'month' ? [[+key, 1]] : periodOf(period).now, a = agg(list, s.client, s.sup);
                var name = kind === 'client' ? key : (kind === 'supplier' ? SUPPLIERS[key].name : MONTH[+key].long);
                var narrow = [kind !== 'client' && s.client, kind !== 'supplier' && s.sup ? SUPPLIERS[s.sup].name : ''].filter(Boolean);
                $('#fmTitle').text(name);
                $('#fmSub').text((kind === 'month' ? (+key === CUR ? 'To ' + fmtDay(TODAY) : 'Whole month') : periodLabel(period)) + (narrow.length ? ' · ' + narrow.join(' with ') + ' only' : ''));
                var info = [['Revenue', money(a.rev)], ['Supplier Cost', money(a.cost)], ['Gross Margin', money(a.margin) + ' (' + a.mPct.toFixed(1) + '%)'], ['Absorbed Cost', money(a.absorbed) + ' on ' + num(a.pay - a.appr) + ' rejected completes'],
                    ['Completes', num(a.rec) + ' reported, ' + num(a.appr) + ' approved'], ['Client Rejection Rate', pct(a.rej, a.rec).toFixed(1) + '%'], ['Average Client CPI', money(a.appr ? a.rev / a.appr : 0, 2)], ['Average Supplier Cost', money(a.pay ? a.cost / a.pay : 0, 2)]];
                if (kind === 'client') { info.push(['Payment Terms', 'Net ' + CLIENTS[key].terms]); }
                if (kind === 'supplier') { info.push(['Status', SUPPLIERS[key].suspendedOn ? 'Suspended ' + fmtDay(SUPPLIERS[key].suspendedOn) : 'Active']); }
                info.push(['Revenue Reconciled', pct(a.recRev, a.rev).toFixed(0) + '% · ' + a.worst]);
                $('#fmGrid').html(info.map(function(x) { return '<div><div class="label">' + x[0] + '</div><div class="value">' + esc(x[1]) + '</div></div>'; }).join(''));
                $('#fmMonthsTitle').toggle(kind !== 'month'); $('#fmMonths').closest('.table-responsive').toggle(kind !== 'month');
                if (kind !== 'month') { $('#fmMonths tbody').html(detailMonths(kind, key).map(function(r) { return monthRow(MONTH[r.m].long + (r.m === CUR ? ' (to date)' : ''), r); }).join('')); }
                var split = detailSplit(kind, key);
                $('#fmSplitTitle').text(kind === 'client' ? 'Suppliers Used' : 'Clients Served'); $('#fmSplitFirst').text(kind === 'client' ? 'Supplier' : 'Client');
                $('#fmSplit tbody').html(split.length ? split.map(function(r) {
                    return '<tr><td>' + esc(r.name) + '</td><td class="num">' + num(r.rec) + '</td><td class="num">' + num(r.rej) + '</td><td class="num">' + money(r.rev) + '</td><td class="num">' + money(r.cost) + '</td><td class="num">' + money(r.margin) + '</td><td class="num' + (r.mPct < MIN_MARGIN ? ' margin-low' : '') + '">' + r.mPct.toFixed(1) + '%</td></tr>';
                }).join('') : '<tr><td colspan="7" class="text-center text-muted small">No completes in this period.</td></tr>');
                var link = kind === 'client' ? ['../finance/client-billing.php?client=' + encodeURIComponent(key), 'fa-file-invoice-dollar', 'Client Billing'] : (kind === 'supplier' ? ['../finance/supplier-payments.php?supplier=' + key, 'fa-hand-holding-usd', 'Supplier Payments'] : ['../finance/reconciliation.php?month=' + MONTH[+key].key, 'fa-balance-scale', 'Reconciliation']);
                $('#fmLink').attr('href', link[0]).html('<i class="fas ' + link[1] + '"></i> ' + link[2]);
                $('#finModal').modal('show');
            }
            $('#fmDownload').on('click', function() {
                if (!viewing) { return; }
                var k = viewing.kind, key = viewing.key, name = $('#fmTitle').text();
                var rows = [[VIEW_NAME[k], name], ['Period', $('#fmSub').text()], []];
                if (k !== 'month') {
                    rows.push(['Month', 'Completes', 'Rejected', 'Revenue (USD)', 'Average CPI (USD)', 'Supplier Cost (USD)', 'Average Cost (USD)', 'Gross Margin (USD)', 'Margin %']);
                    detailMonths(k, key).forEach(function(r) { rows.push([MONTH[r.m].key, Math.round(r.rec), Math.round(r.rej), r.rev.toFixed(2), (r.appr ? r.rev / r.appr : 0).toFixed(2), r.cost.toFixed(2), (r.pay ? r.cost / r.pay : 0).toFixed(2), r.margin.toFixed(2), r.mPct.toFixed(1)]); });
                    rows.push([]);
                }
                rows.push([k === 'client' ? 'Supplier' : 'Client', 'Completes', 'Rejected', 'Revenue (USD)', 'Supplier Cost (USD)', 'Gross Margin (USD)', 'Margin %']);
                detailSplit(k, key).forEach(function(r) { rows.push([r.name, Math.round(r.rec), Math.round(r.rej), r.rev.toFixed(2), r.cost.toFixed(2), r.margin.toFixed(2), r.mPct.toFixed(1)]); });
                csv(rows, 'hbg-finance-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '') + '-' + TODAY + '.csv');
            });

            /* =====================================================
            EXPORTS
            ===================================================== */
            function exportRows() {
                var view = $('#viewBy').val(), P = periodOf(period), rows = rowsOf(view, P);
                var head = [VIEW_NAME[view], 'Period', 'Completes', 'Approved', 'Rejected', 'Rejection %', 'Supplier Payable', 'Revenue (USD)', 'Supplier Cost (USD)', 'Absorbed Cost (USD)', 'Gross Margin (USD)', 'Margin %', 'Revenue Change %', 'Revenue Reconciled %', 'Reconciliation'];
                return [head].concat(rows.map(function(a) {
                    return [a.name, periodLabel(period), Math.round(a.rec), Math.round(a.appr), Math.round(a.rej), pct(a.rej, a.rec).toFixed(1), Math.round(a.pay), a.rev.toFixed(2), a.cost.toFixed(2), a.absorbed.toFixed(2), a.margin.toFixed(2), a.mPct.toFixed(1), a.prev && a.prev.rev ? ((a.rev - a.prev.rev) / a.prev.rev * 100).toFixed(1) : '', pct(a.recRev, a.rev).toFixed(1), a.worst];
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
            $('#exportCsv').on('click', function() { csv(exportRows(), 'hbg-finance-report-' + $('#viewBy').val() + '-' + period + '-' + TODAY + '.csv'); });
            $('#exportXls').on('click', function() { xls(exportRows(), 'hbg-finance-report-' + $('#viewBy').val() + '-' + period + '-' + TODAY + '.xls'); });

            /* =====================================================
            FILTERS
            ===================================================== */
            $('#periodSwitch .btn').on('click', function() { period = $(this).data('period'); $('#periodSwitch .btn').removeClass('active'); $(this).addClass('active'); render(); });
            $('#viewBy, #clientFilter, #supFilter').on('change', render);
            $('#resetFilters').on('click', function() { $('#viewBy').val('client'); $('#clientFilter, #supFilter').val(''); $('#periodSwitch .btn[data-period="mtd"]').trigger('click'); });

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
            function filterText(f) { return PERIOD_NAME[f.period || 'mtd'] + ' · by ' + (f.view || 'client') + ' · ' + ([f.client, f.supplier ? SUPPLIERS[f.supplier].name : ''].filter(Boolean).join(', ') || 'everyone'); }
            function renderSchedules() {
                $('#schedTable tbody').html(SCHEDULES.length ? SCHEDULES.map(function(s) {
                    return '<tr data-id="' + s.id + '"><td><span class="fin-name">' + esc(s.name) + '</span><span class="sub-value">' + s.id + ' · ' + esc(s.by) + '</span></td><td class="small">' + freqText(s) + '</td>' +
                        '<td class="small">' + esc(s.groups.concat(s.emails).join(', ')) + ' </td><td class="small">' + esc(filterText(s.filters)) + '</td><td class="small">' + s.format + '</td>' +
                        '<td class="small">' + (s.active ? fmtDay(nextRun(s)) : '<div class="text-muted">paused</div>') + (s.lastRun ? '<div class="sub-value">last sent ' + noYear(s.lastRun) + '</div>' : '') + '</td>' +
                        '<td><div class="status-badge ' + (s.active ? 'survey-live">Active' : 'survey-paused">Paused') + '</div></td>' +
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
                draftFilters = s ? s.filters : { period: period, view: $('#viewBy').val(), client: $('#clientFilter').val() || undefined, supplier: $('#supFilter').val() || undefined };
                $('#schedTitle').text(s ? 'Edit Schedule' : 'Schedule Report');
                $('#schedModal .is-invalid').removeClass('is-invalid');
                $('#sName').val(s ? s.name : 'Finance report'); $('#sFreq').val(s ? s.freq : 'monthly'); fillDays(); $('#sDay').val(s ? s.day : 1); $('#sTime').val(s ? s.time : '08:00');
                $('.js-grp').each(function() { this.checked = s ? s.groups.indexOf(this.value) > -1 : this.value === 'Finance'; });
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
                if (k === 'apply') { $('#viewBy').val(s.filters.view || 'client'); $('#clientFilter').val(s.filters.client || ''); $('#supFilter').val(s.filters.supplier || ''); $('#periodSwitch .btn[data-period="' + (s.filters.period || 'mtd') + '"]').trigger('click'); $('html, body').animate({ scrollTop: 0 }, 200); }
                renderSchedules();
            });

            /* Deep links: ?view=supplier, ?client=Toluna, ?supplier=SUP-000005, ?period=last */
            var params = new URLSearchParams(window.location.search);
            if (VIEW_NAME[params.get('view')]) { $('#viewBy').val(params.get('view')); }
            if (params.get('client') && CLIENTS[params.get('client')]) { $('#clientFilter').val(params.get('client')); }
            if (params.get('supplier') && SUPPLIERS[params.get('supplier')]) { $('#supFilter').val(params.get('supplier')); }
            if (params.get('period') && PERIOD_NAME[params.get('period')]) { period = params.get('period'); $('#periodSwitch .btn').removeClass('active').filter('[data-period="' + period + '"]').addClass('active'); }
            render(); renderSchedules();
        });
    </script>

<?php include("../footer.php") ?>
