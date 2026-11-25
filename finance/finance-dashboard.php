<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>
    
    <div class="content-wrapper">

        <div class="content clients-list finance-dashboard">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-chart-pie"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Finance Dashboard</h6>
                            <div class="client-meta"> Revenue, supplier cost, gross margin and reconciliation across every client and supplier. All amounts in USD. <span id="dataStamp"></span></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center mt-2 flex-wrap">
                        <div class="btn-group range-switch mr-2" role="group" id="periodSwitch">
                            <button type="button" class="btn btn-light-custom btn-sm active" data-period="mtd">This Month</button>
                            <button type="button" class="btn btn-light-custom btn-sm" data-period="last">Last Month</button>
                            <button type="button" class="btn btn-light-custom btn-sm" data-period="q">3 Months</button>
                            <button type="button" class="btn btn-light-custom btn-sm" data-period="ytd">Year to Date</button>
                        </div>
                        <select id="clientFilter" class="custom-select custom-select-sm mr-2" style="width:auto"><option value="">All Clients</option></select>
                        <button id="exportFinance" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <a href="reconciliation.php" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-balance-scale"></i> Reconciliation
                        </a>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-4 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Revenue </div>
                            <div class="summary-value" id="sumRevenue"> $0 </div>
                            <div class="summary-change" id="sumRevenueSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-dollar-sign"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-4 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Supplier Cost </div>
                            <div class="summary-value" id="sumCost"> $0 </div>
                            <div class="summary-change" id="sumCostSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-truck-loading"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-4 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Gross Margin </div>
                            <div class="summary-value" id="sumMargin"> $0 </div>
                            <div class="summary-change" id="sumMarginSub"></div>
                            <div class="summary-icon green"><i class="fas fa-percentage"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-4 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Approved Completes </div>
                            <div class="summary-value" id="sumApproved"> 0 </div>
                            <div class="summary-change" id="sumApprovedSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-check-double"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-4 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Reconciliation Discrepancies </div>
                            <div class="summary-value" id="sumDisc"> 0 </div>
                            <div class="summary-change" id="sumDiscSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-not-equal"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-4 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Outstanding Reconciliations </div>
                            <div class="summary-value" id="sumOut"> 0 </div>
                            <div class="summary-change" id="sumOutSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-hourglass-half"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- CHARTS -->
            <div class="row">
                <div class="col-lg-8 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card fin-chart mb-0">
                        <div class="chart-title">Revenue, Cost and Margin by Month</div>
                        <div class="chart-sub" id="trendSub"></div>
                        <div class="chart-wrap"><canvas id="trendChart"></canvas></div>
                        <div class="fin-legend">
                            <span class="lg"><span class="sw" style="background:#3f4bb0"></span>Revenue</span>
                            <span class="lg"><span class="sw" style="background:#e07b39"></span>Supplier cost</span>
                            <span class="lg"><span class="sw" style="background:#2a9d88;height:3px;width:12px;vertical-align:2px"></span>Gross margin % (right axis)</span>
                            <span class="lg"><span class="sw" style="background:#a33b3b;height:2px;width:12px;vertical-align:3px"></span>Minimum margin</span>
                        </div>
                    </div>
                </div>
                <div class="col-lg-4 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card fin-chart mb-0">
                        <div class="chart-title">Margin by Client</div>
                        <div class="chart-sub" id="marginSub"></div>
                        <ul class="margin-list" id="marginList"></ul>
                    </div>
                </div>
            </div>

            <!-- CLIENT / SUPPLIER BREAKDOWN -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-table"></i> </div>
                        <div>
                            <h3 class="card-title" id="breakTitle">Revenue by Client</h3>
                            <div class="section-subtitle" id="breakSub"></div>
                        </div>
                    </div>
                    <div class="btn-group range-switch" role="group" id="viewSwitch">
                        <button type="button" class="btn btn-light-custom btn-sm active" data-view="client">By Client</button>
                        <button type="button" class="btn btn-light-custom btn-sm" data-view="supplier">By Supplier</button>
                    </div>
                </div>
                <div class="table-responsive" id="clientWrap">
                    <table id="clientTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th>Client</th>
                                <th class="num">HBG Completes</th>
                                <th class="num">Client Approved</th>
                                <th class="num">Revenue</th>
                                <th class="num">Supplier Cost</th>
                                <th class="num">Gross Margin</th>
                                <th>Reconciliation</th>
                                <th>Invoices</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                        <tfoot><tr><td>Total</td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num"></td><td></td><td></td></tr></tfoot>
                    </table>
                </div>
                <div class="table-responsive" id="supplierWrap" style="display:none">
                    <table id="supplierTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th>Supplier</th>
                                <th class="num">HBG Completes</th>
                                <th class="num">Payable</th>
                                <th class="num">Not Paid</th>
                                <th class="num">Avg CPI</th>
                                <th class="num">Supplier Cost</th>
                                <th class="num">Margin Earned</th>
                                <th>Payables</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                        <tfoot><tr><td>Total</td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num"></td><td></td></tr></tfoot>
                    </table>
                </div>
            </div>

            <!-- RECONCILIATION + BILLING -->
            <div class="row">
                <div class="col-xl-7 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card mb-0 h-100">
                        <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                            <div class="section-heading d-flex">
                                <div class="section-icon purple"> <i class="fas fa-balance-scale"></i> </div>
                                <div>
                                    <h3 class="card-title">Reconciliation Queue</h3>
                                    <div class="section-subtitle">HBG-recorded vs client-approved vs supplier-reported completes, by survey and period</div>
                                </div>
                            </div>
                            <a href="reconciliation.php" class="btn btn-light-custom btn-sm">View All</a>
                        </div>
                        <div class="table-responsive">
                            <table class="table custom-table fin-table mb-0" id="reconTable">
                                <thead>
                                    <tr>
                                        <th>Survey</th>
                                        <th class="num">HBG</th>
                                        <th class="num">Client</th>
                                        <th class="num">Supplier</th>
                                        <th class="num">Revenue at Stake</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody></tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div class="col-xl-5 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card fin-chart mb-0">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <div class="chart-title">Invoices and Payables</div>
                                <div class="chart-sub">Open amounts today, whatever the period selected</div>
                            </div>
                            <a href="invoices.php" class="btn btn-light-custom btn-sm">Invoices</a>
                        </div>
                        <div class="section-subtitle font-weight-bold mb-2 mt-1">Client invoices</div>
                        <div class="bill-grid mb-3" id="invoiceGrid"></div>
                        <div class="section-subtitle font-weight-bold mb-2">Supplier payables</div>
                        <div class="bill-grid" id="payableGrid"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — same clients, suppliers and surveys as the rest of the admin
            In production: GET /api/finance/summary?from=&to=&client= (monthly client x supplier totals from Financial Transactions)
            ===================================================== */
            var TODAY = '2026-10-19', MONTHS = 24, MIN_MARGIN = 30;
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
            var RECON_CLASS = { 'Reconciled': 'c-reconciled', 'In Progress': 'c-progress', 'Open': 'c-open', 'Discrepancy': 'c-discrepancy', 'In Field': 'c-field' };

            /* Survey-level reconciliation records (Entity 32). HBG counts match the survey list.
               In production: GET /api/finance/reconciliations?status=open */
            var RECON = [
                { id: 'REC-000214', sid: 'SUR-000005', name: 'Snack Brand Health Wave 7', client: 'Toluna', period: '2026-09', cpi: 1.10, hbg: 1000, clientN: 962, supN: 1008, status: 'Discrepancy', owner: 'Anita S.', opened: '2026-10-03', note: 'Client rejected 38 for speeding. Mobile Pulse reports 8 more completes than HBG recorded.' },
                { id: 'REC-000215', sid: 'SUR-000006', name: 'Snack Brand Health Wave 7 (EN)', client: 'Toluna', period: '2026-09', cpi: 1.10, hbg: 600, clientN: 591, supN: 600, status: 'Reconciled', owner: 'Anita S.', opened: '2026-10-03', note: '9 rejections accepted. Invoice adjusted.' },
                { id: 'REC-000219', sid: 'SUR-000018', name: 'SMB Owners: Payroll Tools (B2B)', client: 'Kantar', period: '2026-09', cpi: 9.50, hbg: 105, clientN: 101, supN: 105, status: 'In Progress', owner: 'Rahul M.', opened: '2026-10-06', note: 'Kantar is checking 4 completes flagged for open-end quality.' },
                { id: 'REC-000226', sid: 'SUR-000015', name: 'Holiday Travel Plans 2026', client: 'Toluna', period: '2026-10', cpi: 1.95, hbg: 500, clientN: 488, supN: 503, status: 'Open', owner: 'Anita S.', opened: '2026-10-17', note: 'Survey closed Oct 15. Client file received; supplier counts differ by 3.' },
                { id: 'REC-000227', sid: 'SUR-000018', name: 'SMB Owners: Payroll Tools (B2B)', client: 'Kantar', period: '2026-10', cpi: 9.50, hbg: 45, clientN: 45, supN: 46, status: 'Open', owner: 'Rahul M.', opened: '2026-10-12', note: 'Survey closed Oct 10. Waiting for the client file.' },
                { id: 'REC-000188', sid: 'SUR-000012', name: 'Gen Z Apparel Shopping', client: 'Cint', period: '2026-07', cpi: 2.10, hbg: 800, clientN: 786, supN: 800, status: 'Reconciled', owner: 'Rahul M.', opened: '2026-08-04', note: '14 rejections accepted. Invoiced and paid.' }
            ];

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function money(v, dp) { dp = dp == null ? 0 : dp; return (v < 0 ? '-$' : '$') + Math.abs(Number(v || 0)).toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
            function short(v) { var a = Math.abs(v); return a >= 1e6 ? '$' + (v / 1e6).toFixed(2) + 'M' : (a >= 1e4 ? '$' + (v / 1e3).toFixed(1) + 'k' : money(v)); }
            function pct(a, b) { return b ? a / b * 100 : 0; }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function monthLong(key) { return MONTH.filter(function(M) { return M.key === key; })[0].long; }
            function swatch(sup) { return '<span style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px;background:' + SUP_COLOR[sup] + '"></span>'; }
            $.each(CLIENTS, function(c) { $('#clientFilter').append(new Option(c, c)); });
            $('#dataStamp').text('Data to ' + fmtDay(TODAY) + ', 14:00.');

            /* =====================================================
            PERIODS: the months in the period, and the comparison months with the share of each to count
            ===================================================== */
            var period = 'mtd';
            function periodOf(p) {
                var now = [], prev = [];
                if (p === 'mtd') { now = [[CUR, 1]]; prev = [[CUR - 1, Math.min(1, DAY / MONTH[CUR - 1].days)]]; }
                else if (p === 'last') { now = [[CUR - 1, 1]]; prev = [[CUR - 2, 1]]; }
                else if (p === 'q') { now = [[CUR - 2, 1], [CUR - 1, 1], [CUR, 1]]; prev = [[CUR - 5, 1], [CUR - 4, 1], [CUR - 3, Math.min(1, DAY / MONTH[CUR - 3].days)]]; }
                else {
                    for (var i = 0; i < MONTHS; i++) { if (MONTH[i].year === MONTH[CUR].year) { now.push([i, 1]); if (i - 12 >= 0) { prev.push([i - 12, i === CUR ? DAY / MONTH[i - 12].days : 1]); } } }
                }
                return { now: now, prev: prev };
            }
            function periodLabel() {
                var M = MONTH[CUR];
                return { mtd: M.label + ' 1 to ' + DAY, last: MONTH[CUR - 1].long, q: MONTH[CUR - 2].label + ' to ' + M.label + ' ' + DAY, ytd: 'Jan 1 to ' + M.label + ' ' + DAY + ', ' + M.year }[period];
            }
            function prevLabel() { return { mtd: 'same days last month', last: MONTH[CUR - 2].long, q: 'previous 3 months', ytd: 'same period last year' }[period]; }
            /* Totals over a list of [month, weight], optionally for one client or one supplier */
            function agg(list, client, sup) {
                var t = { rec: 0, rej: 0, appr: 0, rev: 0, pay: 0, cost: 0 };
                list.forEach(function(x) {
                    $.each(DATA[x[0]], function(c, row) {
                        if (client && c !== client) { return; }
                        $.each(row, function(k, v) { if (sup && k !== sup) { return; } for (var f in t) { t[f] += v[f] * x[1]; } });
                    });
                });
                return t;
            }

            /* =====================================================
            SUMMARY
            ===================================================== */
            function delta(now, prev, higherIsGood, asPts) {
                if (!prev && !asPts) { return '<span class="delta flat">no comparison</span>'; }
                var d = asPts ? now - prev : (now - prev) / prev * 100;
                if (Math.abs(d) < (asPts ? 0.05 : 0.5)) { return '<span class="delta flat">no change</span>'; }
                return '<span class="delta ' + ((d > 0) === higherIsGood ? 'good' : 'bad') + '">' + (d > 0 ? '+' : '') + d.toFixed(1) + (asPts ? ' pts' : '%') + '</span>';
            }
            function renderSummary(cl) {
                var P = periodOf(period), a = agg(P.now, cl), b = agg(P.prev, cl), vs = ' vs ' + prevLabel();
                var mA = a.rev - a.cost, mB = b.rev - b.cost;
                $('#sumRevenue').text(money(a.rev)); $('#sumRevenueSub').html(delta(a.rev, b.rev, true) + vs);
                $('#sumCost').text(money(a.cost)); $('#sumCostSub').html(pct(a.cost, a.rev).toFixed(1) + '% of revenue · ' + delta(a.cost, b.cost, false) + vs);
                $('#sumMargin').text(money(mA)); $('#sumMarginSub').html('<b class="' + (pct(mA, a.rev) < MIN_MARGIN ? 'margin-low' : '') + '">' + pct(mA, a.rev).toFixed(1) + '%</b> margin · ' + delta(pct(mA, a.rev), pct(mB, b.rev), true, true) + vs);
                $('#sumApproved').text(num(Math.round(a.appr))); $('#sumApprovedSub').text(pct(a.appr, a.rec).toFixed(1) + '% of ' + num(Math.round(a.rec)) + ' HBG completes · ' + num(Math.round(a.rej)) + ' rejected by clients');
                var rec = RECON.filter(function(r) { return !cl || r.client === cl; });
                var disc = rec.filter(function(r) { return r.status !== 'Reconciled' && (r.hbg !== r.clientN || r.hbg !== r.supN); });
                var stake = disc.reduce(function(t, r) { return t + (r.hbg - r.clientN) * r.cpi; }, 0);
                $('#sumDisc').text(num(disc.length)); $('#sumDiscSub').text(disc.length ? money(stake) + ' revenue at stake across ' + plural(disc.length, 'survey') : 'every count matches');
                /* Outstanding = closed months not yet reconciled with the client */
                var out = [];
                $.each(RECON_STATUS, function(c, list) { if (cl && c !== cl) { return; } list.forEach(function(s, i) { if (i < CUR && s !== 'Reconciled') { out.push({ client: c, m: i }); } }); });
                var oldest = out.reduce(function(o, x) { return o === null || x.m < o ? x.m : o; }, null);
                $('#sumOut').text(num(out.length)); $('#sumOutSub').text(out.length ? out.map(function(x) { return x.client + ' ' + MONTH[x.m].label; }).join(', ') + ' · open ' + daysBetween(addDays(MONTH[oldest + 1].key + '-01', -1), TODAY) + ' days after month end' : 'every closed month is reconciled');
            }
            function plural(n, w) { return num(n) + ' ' + w + (n === 1 ? '' : 's'); }

            /* =====================================================
            CHARTS
            ===================================================== */
            var trendChart = null;
            function renderTrend(cl) {
                var show = MONTH.slice(MONTHS - 12), sel = periodOf(period).now.map(function(x) { return x[0]; });
                var rows = show.map(function(M, j) { return agg([[MONTHS - 12 + j, 1]], cl); });
                var isSel = show.map(function(M, j) { return sel.indexOf(MONTHS - 12 + j) > -1; });
                var fade = function(color) { return isSel.map(function(s) { return s ? color : color + '55'; }); };
                $('#trendSub').text('Last 12 months' + (cl ? ' for ' + cl : '') + '. The selected period is highlighted; ' + MONTH[CUR].label + ' is to date.');
                if (trendChart) { trendChart.destroy(); }
                trendChart = new Chart(document.getElementById('trendChart'), {
                    type: 'bar',
                    data: {
                        labels: show.map(function(M) { return M.label + (M.month === 0 ? ' ' + M.year : ''); }),
                        datasets: [
                            { type: 'line', label: 'Gross margin %', data: rows.map(function(r) { return +pct(r.rev - r.cost, r.rev).toFixed(1); }), borderColor: '#2a9d88', backgroundColor: '#2a9d88', borderWidth: 2, pointRadius: 3, tension: 0.3, yAxisID: 'y1', order: 0 },
                            { type: 'line', label: 'Minimum margin', data: show.map(function() { return MIN_MARGIN; }), borderColor: '#a33b3b', borderWidth: 1, borderDash: [4, 4], pointRadius: 0, yAxisID: 'y1', order: 1 },
                            { type: 'bar', label: 'Revenue', data: rows.map(function(r) { return Math.round(r.rev); }), backgroundColor: fade('#3f4bb0'), borderRadius: 4, maxBarThickness: 16, order: 2 },
                            { type: 'bar', label: 'Supplier cost', data: rows.map(function(r) { return Math.round(r.cost); }), backgroundColor: fade('#e07b39'), borderRadius: 4, maxBarThickness: 16, order: 3 }
                        ]
                    },
                    options: {
                        responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
                        plugins: { legend: { display: false }, tooltip: { backgroundColor: '#202654', padding: 10, boxPadding: 4, filter: function(x) { return x.dataset.label !== 'Minimum margin'; }, callbacks: { label: function(x) { return ' ' + x.dataset.label + ': ' + (x.dataset.yAxisID === 'y1' ? x.raw.toFixed(1) + '%' : money(x.raw)); } } } },
                        scales: {
                            x: { grid: { display: false }, border: { display: false }, ticks: { color: '#8a8b8b', font: { size: 11 }, maxRotation: 0, autoSkip: false } },
                            y: { beginAtZero: true, border: { display: false }, grid: { color: '#eef0f2' }, ticks: { color: '#8a8b8b', font: { size: 11 }, maxTicksLimit: 5, callback: function(v) { return short(v); } } },
                            y1: { position: 'right', min: 0, max: 60, border: { display: false }, grid: { display: false }, ticks: { color: '#2a9d88', font: { size: 11 }, stepSize: 15, callback: function(v) { return v + '%'; } } }
                        }
                    }
                });
            }
            function renderMargins(cl) {
                var P = periodOf(period).now, rows = Object.keys(CLIENTS).map(function(c) { var a = agg(P, c); return { c: c, rev: a.rev, m: pct(a.rev - a.cost, a.rev) }; }).sort(function(a, b) { return b.rev - a.rev; });
                $('#marginSub').text(periodLabel() + '. The mark on each bar is the ' + MIN_MARGIN + '% minimum margin.');
                $('#marginList').html(rows.map(function(r) {
                    var low = r.m < MIN_MARGIN;
                    return '<li' + (cl && cl !== r.c ? ' style="opacity:.45"' : '') + '><div class="ml-top"><span class="ml-name">' + esc(r.c) + '</span><span class="ml-n">' + short(r.rev) + ' · <b class="' + (low ? 'margin-low' : '') + '">' + r.m.toFixed(1) + '%</b></span></div>' +
                        '<div class="ml-bar' + (low ? ' low' : '') + '"><span style="width:' + Math.min(100, r.m / 60 * 100) + '%"></span><i style="left:' + (MIN_MARGIN / 60 * 100) + '%"></i></div></li>';
                }).join(''));
            }

            /* =====================================================
            BREAKDOWN TABLES
            ===================================================== */
            /* Invoice state of a client's latest closed month, from the reconciliation status and payment terms */
            function invoiceState(c) {
                var last = RECON_STATUS[c][CUR - 1], prevM = MONTH[CUR - 2];
                if (c === 'PureSpectrum') { return { label: 'Overdue', cls: 'i-overdue', sub: prevM.label + ' invoice, ' + daysBetween(addDays(MONTH[CUR - 1].key + '-08', 30), TODAY) + ' days late' }; }
                if (last !== 'Reconciled') { return { label: 'Draft', cls: 'i-draft', sub: MONTH[CUR - 1].label + ' waits for reconciliation' }; }
                return { label: 'Sent', cls: 'i-sent', sub: MONTH[CUR - 1].label + ' invoice due ' + new Date(addDays(addDays(MONTH[CUR].key + '-01', 7), CLIENTS[c].terms) + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) };
            }
            var clientTable = $('#clientTable').DataTable({
                data: [], paging: false, info: false, autoWidth: false, order: [[3, 'desc']], dom: 'rt',
                columns: [
                    { data: 'c', render: function(d, t) { return t === 'display' ? '<a class="fin-name" href="client-billing.php?client=' + encodeURIComponent(d) + '">' + esc(d) + '</a><span class="sub-value">Net ' + CLIENTS[d].terms + ' · avg CPI ' + money(CLIENTS[d].cpi, 2) + '</span>' : d; } },
                    { data: 'rec', className: 'num', render: function(d, t) { return t === 'display' ? num(Math.round(d)) : d; } },
                    { data: 'appr', className: 'num', render: function(d, t, r) { return t === 'display' ? num(Math.round(d)) + '<div class="sub-value">' + pct(d, r.rec).toFixed(1) + '% approved</div>' : d; } },
                    { data: 'rev', className: 'num', render: function(d, t) { return t === 'display' ? money(d) : d; } },
                    { data: 'cost', className: 'num', render: function(d, t) { return t === 'display' ? money(d) : d; } },
                    { data: 'm', className: 'num', render: function(d, t, r) { return t === 'display' ? money(d) + '<div class="sub-value ' + (r.mp < MIN_MARGIN ? 'margin-low' : '') + '">' + r.mp.toFixed(1) + '%</div>' : d; } },
                    { data: 'recon', render: function(d, t) { return t === 'display' ? '<span class="status-badge ' + RECON_CLASS[d] + '">' + d + '</span><div class="sub-value">' + MONTH[CUR - 1].long + '</div>' : d; } },
                    { data: 'inv', render: function(d, t) { return t === 'display' ? '<span class="status-badge ' + d.cls + '">' + d.label + '</span><div class="sub-value">' + esc(d.sub) + '</div>' : d.label; } }
                ]
            });
            /* Supplier payables follow the clients' reconciliation: a month is payable once every client it served has reconciled */
            /* Split of the last closed month's cost: approved for reconciled clients, pending for the rest */
            function payableSplit(k, cl) {
                var s = { approved: 0, pending: 0, open: [] };
                Object.keys(CLIENTS).forEach(function(c) {
                    var v = DATA[CUR - 1][c][k];
                    if ((cl && c !== cl) || !v || !v.cost) { return; }
                    if (RECON_STATUS[c][CUR - 1] === 'Reconciled') { s.approved += v.cost; } else { s.pending += v.cost; s.open.push(c); }
                });
                return s;
            }
            function payableState(k, cl) {
                var s = payableSplit(k, cl), M = MONTH[CUR - 1].label;
                if (k === 'SUP-000008') { return { label: 'On Hold', cls: 'i-overdue', sub: 'Held while the supplier is suspended' }; }
                if (!s.pending) { return { label: 'Approved', cls: 'i-approved', sub: M + ' payable, Net 45' }; }
                if (!s.approved) { return { label: 'Pending', cls: 'i-pending', sub: M + ' waits on ' + s.open.join(', ') }; }
                return { label: 'Part Approved', cls: 'i-approved', sub: money(s.pending) + ' of ' + M + ' waits on ' + s.open.join(', ') };
            }
            var supplierTable = $('#supplierTable').DataTable({
                data: [], paging: false, info: false, autoWidth: false, order: [[5, 'desc']], dom: 'rt',
                columns: [
                    { data: 'k', render: function(d, t) { return t === 'display' ? '<a class="fin-name" href="supplier-payments.php?supplier=' + d + '">' + swatch(d) + esc(SUPPLIERS[d].name) + '</a><span class="sub-value">' + d + '</span>' : SUPPLIERS[d].name; } },
                    { data: 'rec', className: 'num', render: function(d, t) { return t === 'display' ? num(Math.round(d)) : d; } },
                    { data: 'pay', className: 'num', render: function(d, t) { return t === 'display' ? num(Math.round(d)) : d; } },
                    { data: 'unpaid', className: 'num', render: function(d, t, r) { return t === 'display' ? num(Math.round(d)) + '<div class="sub-value">' + pct(d, r.rec).toFixed(1) + '% rejected</div>' : d; } },
                    { data: 'avg', className: 'num', render: function(d, t) { return t === 'display' ? money(d, 2) : d; } },
                    { data: 'cost', className: 'num', render: function(d, t, r) { return t === 'display' ? money(d) + '<div class="sub-value">' + r.share.toFixed(1) + '% of cost</div>' : d; } },
                    { data: 'm', className: 'num', render: function(d, t, r) { return t === 'display' ? money(d) + '<div class="sub-value ' + (r.mp < MIN_MARGIN ? 'margin-low' : '') + '">' + r.mp.toFixed(1) + '%</div>' : d; } },
                    { data: 'payable', render: function(d, t) { return t === 'display' ? '<span class="status-badge ' + d.cls + '">' + d.label + '</span><div class="sub-value">' + esc(d.sub) + '</div>' : d.label; } }
                ]
            });
            function renderTables(cl) {
                var P = periodOf(period).now;
                var crow = Object.keys(CLIENTS).filter(function(c) { return !cl || c === cl; }).map(function(c) {
                    var a = agg(P, c); return $.extend(a, { c: c, m: a.rev - a.cost, mp: pct(a.rev - a.cost, a.rev), recon: RECON_STATUS[c][CUR - 1], inv: invoiceState(c) });
                });
                var allCost = agg(P, cl).cost;
                var srow = Object.keys(SUPPLIERS).map(function(k) {
                    var a = agg(P, cl, k); return $.extend(a, { k: k, unpaid: a.rec - a.pay, avg: a.pay ? a.cost / a.pay : 0, share: pct(a.cost, allCost), m: a.rev - a.cost, mp: pct(a.rev - a.cost, a.rev), payable: payableState(k, cl) });
                }).filter(function(r) { return r.rec > 0; });
                clientTable.clear().rows.add(crow).draw();
                supplierTable.clear().rows.add(srow).draw();
                var t = agg(P, cl);
                $('#clientTable tfoot td').eq(1).text(num(Math.round(t.rec))); $('#clientTable tfoot td').eq(2).text(num(Math.round(t.appr)));
                $('#clientTable tfoot td').eq(3).text(money(t.rev)); $('#clientTable tfoot td').eq(4).text(money(t.cost)); $('#clientTable tfoot td').eq(5).text(money(t.rev - t.cost) + ' · ' + pct(t.rev - t.cost, t.rev).toFixed(1) + '%');
                $('#supplierTable tfoot td').eq(1).text(num(Math.round(t.rec))); $('#supplierTable tfoot td').eq(2).text(num(Math.round(t.pay))); $('#supplierTable tfoot td').eq(3).text(num(Math.round(t.rec - t.pay)));
                $('#supplierTable tfoot td').eq(4).text(money(t.pay ? t.cost / t.pay : 0, 2)); $('#supplierTable tfoot td').eq(5).text(money(t.cost)); $('#supplierTable tfoot td').eq(6).text(money(t.rev - t.cost));
                $('#breakSub').text(periodLabel() + (cl ? ' · ' + cl + ' only' : '') + '. Reconciliation, invoice and payable states are for ' + MONTH[CUR - 1].long + ', the last closed month.');
            }
            var view = 'client';
            $('#viewSwitch .btn').on('click', function() {
                $('#viewSwitch .btn').removeClass('active'); $(this).addClass('active');
                view = $(this).data('view');
                $('#clientWrap').toggle(view === 'client'); $('#supplierWrap').toggle(view === 'supplier');
                $('#breakTitle').text(view === 'client' ? 'Revenue by Client' : 'Cost by Supplier');
                (view === 'client' ? clientTable : supplierTable).columns.adjust();
            });

            /* =====================================================
            RECONCILIATION QUEUE AND BILLING
            ===================================================== */
            function renderRecon(cl) {
                var rows = RECON.filter(function(r) { return !cl || r.client === cl; }).sort(function(a, b) { return (a.status === 'Reconciled') - (b.status === 'Reconciled') || (b.opened > a.opened ? 1 : -1); });
                $('#reconTable tbody').html(rows.length ? rows.map(function(r) {
                    var dc = r.clientN - r.hbg, ds = r.supN - r.hbg;
                    var diff = function(d) { return d ? '<span class="sub-value margin-low">' + (d > 0 ? '+' : '') + d + '</span>' : '<div class="sub-value">matches</div>'; };
                    return '<tr><td><a class="fin-name" href="reconciliation.php?id=' + r.id + '">' + r.sid + '</a><div class="sub-value">' + esc(r.client) + ' · ' + monthLong(r.period) + ' · ' + esc(r.owner) + '</div></td>' +
                        '<td class="num">' + num(r.hbg) + '</td><td class="num">' + num(r.clientN) + diff(dc) + '</td><td class="num">' + num(r.supN) + diff(ds) + '</td>' +
                        '<td class="num">' + (r.status === 'Reconciled' ? '<span class="text-muted">settled</span>' : (dc ? money(-dc * r.cpi, 2) : '<div class="text-muted">none</div>')) + '</td>' +
                        '<td><span class="status-badge ' + RECON_CLASS[r.status] + '" title="' + esc(r.note) + '">' + r.status + '</span><div class="sub-value">opened ' + fmtDay(r.opened).replace(/, \d{4}$/, '') + '</div></td></tr>';
                }).join('') : '<tr><td colspan="6" class="text-center text-muted">No reconciliation records for this client.</td></tr>');
            }
            function renderBilling(cl) {
                /* Open client invoices: last closed month for reconciled clients (Sent), unreconciled clients (Draft), and the overdue one from the month before */
                var inv = { Draft: 0, Sent: 0, Overdue: 0, Paid: 0 }, n = { Draft: 0, Sent: 0, Overdue: 0, Paid: 0 };
                Object.keys(CLIENTS).forEach(function(c) {
                    if (cl && c !== cl) { return; }
                    var last = agg([[CUR - 1, 1]], c).rev, before = agg([[CUR - 2, 1]], c).rev;
                    var st = RECON_STATUS[c][CUR - 1] === 'Reconciled' ? 'Sent' : 'Draft';
                    inv[st] += last; n[st] += 1;
                    if (c === 'PureSpectrum') { inv.Overdue += before; n.Overdue += 1; } else { inv.Paid += before; n.Paid += 1; }
                });
                var IC = { Draft: ['i-draft', 'waiting for reconciliation'], Sent: ['i-sent', 'sent, not yet due'], Overdue: ['i-overdue', 'past the payment terms'], Paid: ['i-paid', 'paid in the last 30 days'] };
                $('#invoiceGrid').html(Object.keys(inv).map(function(s) {
                    return '<div class="bill-box"><div class="bb-label"><span class="status-badge ' + IC[s][0] + '">' + s + '</span><span class="bb-sub">' + plural(n[s], 'invoice') + '</span></div><div class="bb-value">' + money(inv[s]) + '</div><div class="bb-sub">' + IC[s][1] + '</div></div>';
                }).join(''));
                var pay = { Pending: 0, Approved: 0, 'On Hold': 0, Paid: 0 }, pn = { Pending: 0, Approved: 0, 'On Hold': 0, Paid: 0 };
                Object.keys(SUPPLIERS).forEach(function(k) {
                    var before = agg([[CUR - 2, 1]], cl, k).cost, s = payableSplit(k, cl);
                    if (k === 'SUP-000008') { if (s.approved + s.pending > 0) { pay['On Hold'] += s.approved + s.pending; pn['On Hold'] += 1; } }
                    else {
                        if (s.approved > 0) { pay.Approved += s.approved; pn.Approved += 1; }
                        if (s.pending > 0) { pay.Pending += s.pending; pn.Pending += 1; }
                    }
                    if (before > 0 && k !== 'SUP-000008') { pay.Paid += before; pn.Paid += 1; } else if (before > 0) { pay['On Hold'] += before; }
                });
                var PC = { Pending: ['i-pending', 'waiting for client reconciliation'], Approved: ['i-approved', 'due at Net 45'], 'On Hold': ['i-overdue', 'Rewards Republic, suspended'], Paid: ['i-paid', MONTH[CUR - 2].label + ' payables paid'] };
                $('#payableGrid').html(Object.keys(pay).map(function(s) {
                    return '<div class="bill-box"><div class="bb-label"><span class="status-badge ' + PC[s][0] + '">' + s + '</span><span class="bb-sub">' + plural(pn[s], 'supplier') + '</span></div><div class="bb-value">' + money(pay[s]) + '</div><div class="bb-sub">' + PC[s][1] + '</div></div>';
                }).join(''));
            }

            /* =====================================================
            RENDER, FILTERS, EXPORT
            ===================================================== */
            function render() {
                var cl = $('#clientFilter').val();
                renderSummary(cl); renderTrend(cl); renderMargins(cl); renderTables(cl); renderRecon(cl); renderBilling(cl);
            }
            $('#periodSwitch .btn').on('click', function() {
                $('#periodSwitch .btn').removeClass('active'); $(this).addClass('active');
                period = $(this).data('period'); render();
            });
            $('#clientFilter').on('change', render);

            $('#exportFinance').on('click', function() {
                var cl = $('#clientFilter').val();
                var rows = [['Period', periodLabel()], ['Client', cl || 'All clients'], [], ['Client', 'HBG Completes', 'Client Approved', 'Rejected', 'Revenue', 'Supplier Cost', 'Gross Margin', 'Margin %', 'Reconciliation (' + MONTH[CUR - 1].long + ')', 'Invoice']];
                clientTable.rows({ order: 'applied' }).data().each(function(r) { rows.push([r.c, Math.round(r.rec), Math.round(r.appr), Math.round(r.rej), r.rev.toFixed(2), r.cost.toFixed(2), r.m.toFixed(2), r.mp.toFixed(1), r.recon, r.inv.label]); });
                rows.push([], ['Supplier ID', 'Supplier', 'HBG Completes', 'Payable', 'Not Paid', 'Avg CPI', 'Supplier Cost', 'Margin Earned', 'Payable Status']);
                supplierTable.rows({ order: 'applied' }).data().each(function(r) { rows.push([r.k, SUPPLIERS[r.k].name, Math.round(r.rec), Math.round(r.pay), Math.round(r.unpaid), r.avg.toFixed(2), r.cost.toFixed(2), r.m.toFixed(2), r.payable.label]); });
                var csv = rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
                var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a');
                link.href = url; link.download = 'hbg-finance-' + period + '.csv';
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            });

            /* Deep link: ?client=Toluna */
            var params = new URLSearchParams(window.location.search);
            if (params.get('client') && CLIENTS[params.get('client')]) { $('#clientFilter').val(params.get('client')); }
            render();
        });
    </script>

<?php include("../footer.php") ?>
