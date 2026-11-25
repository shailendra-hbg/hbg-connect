<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>


    <div class="content-wrapper">

        <div class="content clients-list client-reports">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2">
                        <div class="section-icon purple"> <i class="fas fa-building"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Client Reports</h6>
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
                            <select id="clientFilter" class="custom-select"><option value=""> All Clients </option></select>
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
                            <div class="summary-label"> Traffic </div>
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
                            <div class="summary-label"> Revenue </div>
                            <div class="summary-value" id="sumRev"> $0 </div>
                            <div class="summary-change" id="sumRevSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-dollar-sign"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Client Rejection Rate </div>
                            <div class="summary-value" id="sumRej"> 0% </div>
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
                        <div class="chart-title" id="trendTitle">Revenue by Client, Last 12 Months</div>
                        <div class="chart-sub" id="trendSub">The current month is to date</div>
                        <div class="chart-wrap"><canvas id="trendChart"></canvas></div>
                    </div>
                </div>
                <div class="col-xl-4 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card fin-chart mb-0">
                        <div class="chart-title">Conversion and Rejection</div>
                        <div class="chart-sub" id="qualSub"></div>
                        <div class="chart-wrap"><canvas id="qualChart"></canvas></div>
                    </div>
                </div>
            </div>

            <!-- CLIENT TABLE -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-table"></i> </div>
                        <div>
                            <h3 class="card-title">Client Performance</h3>
                            <div class="section-subtitle" id="clientSub"></div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="clientTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th>Client</th>
                                <th class="num">Traffic</th>
                                <th class="num">Completes</th>
                                <th class="num">Rejected</th>
                                <th class="num">Revenue</th>
                                <th class="num">Margin</th>
                                <th class="num">Share</th>
                                <th>Projects</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                        <tfoot><tr><td>Total</td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num"></td><td></td><td></td></tr></tfoot>
                    </table>
                </div>
            </div>

            <!-- PROJECT PERFORMANCE -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"> <i class="fas fa-project-diagram"></i> </div>
                        <div>
                            <h3 class="card-title" id="projTitle">Project Performance</h3>
                            <div class="section-subtitle">Projects on the platform, all field dates. The full breakdown is in Project Reports.</div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="projTable" class="table custom-table fin-table mb-0">
                        <thead>
                            <tr>
                                <th>Project</th>
                                <th>Client</th>
                                <th>Delivery</th>
                                <th class="num">Conversion</th>
                                <th class="num">Revenue</th>
                                <th class="num">Margin</th>
                                <th>Status</th>
                                <th>Actions</th>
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
                            <div class="section-subtitle">This report sent by email with the period and client saved at the time</div>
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
        CLIENT MODAL
    ========================================================= -->
    <div class="modal fade" id="clientModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-xl">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="cTitle">Client</h5>
                        <small class="text-muted" id="cSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="detail-grid mb-3" id="cGrid"></div>
                    <div class="section-subtitle font-weight-bold mb-2">Month by Month</div>
                    <div class="table-responsive mb-3">
                        <table class="table mini-table" id="cMonths">
                            <thead>
                                <tr>
                                    <th>Month</th>
                                    <th class="num">Traffic</th>
                                    <th class="num">Completes</th>
                                    <th class="num">Conversion</th>
                                    <th class="num">Rejected</th>
                                    <th class="num">Rejection Rate</th>
                                    <th class="num">Revenue</th>
                                    <th class="num">Average CPI</th>
                                    <th class="num">Margin</th>
                                    <th>Reconciliation</th>
                                </tr>
                            </thead>
                            <tbody></tbody>
                        </table>
                    </div>
                    <div class="section-subtitle font-weight-bold mb-2" id="cSupTitle">Suppliers Serving This Client</div>
                    <div class="table-responsive">
                        <table class="table mini-table" id="cSuppliers">
                            <thead>
                                <tr>
                                    <th>Supplier</th>
                                    <th class="num">Completes</th>
                                    <th class="num">Share</th>
                                    <th class="num">Rejected by Client</th>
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
                    <button type="button" class="btn btn-light-custom btn-sm mr-auto" id="cDownload"><i class="fas fa-file-download"></i> Download</button>
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Close </button>
                    <a class="btn btn-primary btn-sm border-radius" id="cBilling" href="../finance/client-billing.php"><i class="fas fa-file-invoice-dollar"></i> Client Billing</a>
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
                        <small class="text-muted">Client Reports</small>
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
            SAMPLE DATA (DEMO) — the Finance Dashboard's monthly client x supplier totals, so revenue, margin and
            rejections match it; projects from the Survey List with the Survey Performance funnel, as on Project Reports
            In production: GET /api/reports/clients?period=&client= · GET/POST /api/reports/schedules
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
            /* [name, client, project ID, project, external ID, country, language, CPI, LOI, IR, required, completes, devices, status, source, start, end] */
            var BASICS = {
                'SUR-000001': ['New Car Purchase Intent 2026', 'Cint', 'PRJ-000001', 'Auto Intenders Q4', 'CNT-88412031', 'US', 'English', 3.25, 12, 28, 500, 412, 'DMT', 'Live', 'API', '2026-10-02', '2026-10-31'],
                'SUR-000002': ['New Car Purchase Intent 2026 (CA)', 'Cint', 'PRJ-000001', 'Auto Intenders Q4', 'CNT-88412044', 'CA', 'English', 3.60, 12, 24, 200, 88, 'DM', 'Live', 'API', '2026-10-05', '2026-10-31'],
                'SUR-000003': ['Cloud Security Buyers (B2B)', 'Dynata', 'PRJ-000002', 'IT Decision Makers 2026', 'DYN-5530192', 'UK', 'English', 14.50, 20, 8, 150, 143, 'D', 'Live', 'API', '2026-09-28', '2026-10-25'],
                'SUR-000004': ['Cloud Security Buyers (B2B) DE', 'Dynata', 'PRJ-000002', 'IT Decision Makers 2026', 'DYN-5530207', 'DE', 'German', 16.00, 20, 6, 100, 37, 'D', 'Paused', 'API', '2026-09-28', '2026-10-25'],
                'SUR-000005': ['Snack Brand Health Wave 7', 'Toluna', 'PRJ-000003', 'FMCG Snack Tracker', 'TOL-201145', 'IN', 'Hindi', 1.10, 15, 45, 1000, 1000, 'DMT', 'Reconciliation', 'API', '2026-09-01', '2026-09-30'],
                'SUR-000006': ['Snack Brand Health Wave 7 (EN)', 'Toluna', 'PRJ-000003', 'FMCG Snack Tracker', 'TOL-201146', 'IN', 'English', 1.10, 15, 52, 600, 600, 'DMT', 'Closed', 'API', '2026-09-01', '2026-09-30'],
                'SUR-000007': ['Oncologist Treatment Preferences', 'Ipsos', 'PRJ-000004', 'Healthcare HCP Panel', 'IPS-HC-7781', 'US', 'English', 85.00, 25, 4, 60, 0, 'D', 'Testing', 'Manual', '2026-10-21', '2026-11-20'],
                'SUR-000008': ['Video Streaming Subscriptions', 'PureSpectrum', 'PRJ-000005', 'Streaming Habits', 'PS-0049321', 'AU', 'English', 2.40, 10, 35, 400, 221, 'DMT', 'Live', 'API', '2026-10-08', '2026-11-08'],
                'SUR-000009': ['Video Streaming Subscriptions (FR)', 'PureSpectrum', 'PRJ-000005', 'Streaming Habits', 'PS-0049322', 'FR', 'French', 2.90, 10, 30, 300, 0, 'DM', 'Ready', 'API', '2026-10-20', '2026-11-08'],
                'SUR-000010': ['Digital Wallet Usage Study', 'Kantar', 'PRJ-000006', 'Fintech Adoption', 'KAN-310-77', 'SG', 'English', 4.75, 18, 22, 250, 0, 'M', 'Draft', 'Manual', '2026-10-28', '2026-11-30'],
                'SUR-000011': ['Digital Wallet Usage Study (JP)', 'Kantar', 'PRJ-000006', 'Fintech Adoption', 'KAN-310-78', 'JP', 'Japanese', 6.20, 18, 18, 200, 0, 'M', 'Draft', 'Manual', '2026-10-28', '2026-11-30'],
                'SUR-000012': ['Gen Z Apparel Shopping', 'Cint', 'PRJ-000007', 'Gen Z Fashion', 'CNT-88399120', 'US', 'English', 2.10, 8, 40, 800, 800, 'MT', 'Archived', 'API', '2026-07-01', '2026-07-31'],
                'SUR-000013': ['Smart Speaker Ownership', 'Dynata', 'PRJ-000008', 'Smart Home Devices', 'DYN-5541870', 'US', 'Spanish', 2.75, 11, 33, 350, 198, 'DMT', 'Live', 'API', '2026-10-10', '2026-11-10'],
                'SUR-000014': ['Smart Speaker Ownership (MX)', 'Dynata', 'PRJ-000008', 'Smart Home Devices', 'DYN-5541871', 'MX', 'Spanish', 1.85, 11, 12, 300, 46, 'DM', 'Live', 'API', '2026-10-10', '2026-11-10'],
                'SUR-000015': ['Holiday Travel Plans 2026', 'Toluna', 'PRJ-000009', 'Travel Recovery', 'TOL-201390', 'UK', 'English', 1.95, 14, 38, 500, 500, 'DMT', 'Closed', 'API', '2026-09-15', '2026-10-15'],
                'SUR-000016': ['Type 2 Diabetes Patient Journey', 'Ipsos', 'PRJ-000010', 'Pharma Patient Journey', 'IPS-PJ-1022', 'DE', 'German', 22.00, 22, 7, 120, 54, 'DM', 'Live', 'Manual', '2026-10-06', '2026-11-15'],
                'SUR-000017': ['Retail Media Ad Recall', 'PureSpectrum', 'PRJ-000011', 'Retail Media Study', 'PS-0050018', 'CA', 'French', 3.10, 9, 26, 250, 0, 'DMT', 'Testing', 'API', '2026-10-22', '2026-11-12'],
                'SUR-000018': ['SMB Owners: Payroll Tools (B2B)', 'Kantar', 'PRJ-000012', 'SMB Payroll Software', 'KAN-322-04', 'IN', 'English', 9.50, 16, 10, 150, 150, 'D', 'Reconciliation', 'Manual', '2026-09-10', '2026-10-10']
            };
            var FULL = { 'SUR-000001': { outcomes: { 'Complete': 412, 'Terminate': 980, 'Quota Full': 96, 'Quality Term': 41, 'Dropout': 210 }, suppliers: [['SUP-000001', 2.10, 214], ['SUP-000002', 2.25, 121], ['SUP-000007', 1.50, 77]] } };
            /* Account owner and the client's billing contact (Client Billing) */
            var ACCOUNTS = {
                'Cint': { owner: 'Rohan D.', contact: 'Accounts Payable, Cint', since: '2023-02' },
                'Dynata': { owner: 'Rohan D.', contact: 'Vendor Finance, Dynata', since: '2023-06' },
                'Toluna': { owner: 'Sara L.', contact: 'Finance Operations, Toluna', since: '2024-01' },
                'PureSpectrum': { owner: 'Sara L.', contact: 'Accounts Payable, PureSpectrum', since: '2024-04' },
                'Kantar': { owner: 'Rohan D.', contact: 'Procurement, Kantar', since: '2024-09' },
                'Ipsos': { owner: 'Sara L.', contact: 'Supplier Invoices, Ipsos', since: '2025-03' }
            };
            var CLIENT_COLOR = { 'Cint': '#3f4bb0', 'Dynata': '#2a9d88', 'Toluna': '#d9a800', 'PureSpectrum': '#b0478a', 'Kantar': '#e07b39', 'Ipsos': '#5b8fd6' };
            var GROUPS = ['Account Owners', 'Project Managers', 'Finance', 'Leadership'];
            var SCHEDULES = [
                { id: 'SCH-0009', name: 'Monthly client review', freq: 'monthly', day: 2, time: '09:00', groups: ['Account Owners', 'Leadership'], emails: [], format: 'Excel', filters: { period: 'last' }, active: true, by: 'Rohan D.', lastRun: '2026-10-02' }
            ];
            var schedSeq = 11;

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(Math.round(v || 0)).toLocaleString(); }
            function money(v, dp) { dp = dp == null ? 0 : dp; return (v < 0 ? '-$' : '$') + Math.abs(Number(v || 0)).toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
            function pct(a, b) { return b ? a / b * 100 : 0; }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function noYear(s) { return fmtDay(s).replace(/, \d{4}$/, ''); }
            function badge(s) { return '<span class="status-badge survey-' + s.toLowerCase() + '">' + s + '</span>'; }
            var RECON_CLASS = { 'Reconciled': 'c-reconciled', 'In Progress': 'c-progress', 'Open': 'c-open', 'Discrepancy': 'c-discrepancy', 'In Field': 'c-field' };
            $('#dataStamp').text('Traffic, conversion, revenue, client rejections and project performance for each client. Data to ' + fmtDay(TODAY) + ', ' + NOW + '. Amounts in USD.');

            /* =====================================================
            PROJECTS AND CONVERSION from the survey funnel (Survey Performance)
            ===================================================== */
            function funnel(sid) {
                var b = BASICS[sid];
                if (FULL[sid]) { return FULL[sid]; }
                var comp = b[11], starts = comp ? Math.round(comp / (b[9] / 100 * 0.82)) : 0, rest = starts - comp, supCpi = +(b[7] * 0.64).toFixed(2), c1 = Math.round(comp * 0.6);
                var term = Math.round(rest * 0.72), qf = Math.round(rest * 0.08), ql = Math.round(rest * 0.04);
                return { outcomes: { 'Complete': comp, 'Terminate': term, 'Quota Full': qf, 'Quality Term': ql, 'Dropout': Math.max(0, rest - term - qf - ql) }, suppliers: comp ? [['SUP-000001', supCpi, c1], ['SUP-000002', +(supCpi * 1.08).toFixed(2), comp - c1]] : [] };
            }
            var LIFE = ['Live', 'Paused', 'Setup', 'Draft', 'Reconciliation', 'Closed', 'Archived'];
            var PROJ = {};
            $.each(BASICS, function(sid, b) {
                var f = funnel(sid), starts = 0;
                $.each(f.outcomes, function(k, v) { starts += v; });
                var p = PROJ[b[2]] = PROJ[b[2]] || { id: b[2], name: b[3], client: b[1], required: 0, completes: 0, starts: 0, revenue: 0, cost: 0, est: 0, st: [], end: '' };
                p.required += b[10]; p.completes += b[11]; p.starts += starts; p.revenue += b[11] * b[7]; p.est += b[10] * b[7];
                p.cost += f.suppliers.reduce(function(t, x) { return t + x[1] * x[2]; }, 0);
                p.st.push(b[13] === 'Testing' || b[13] === 'Ready' ? 'Setup' : b[13]); if (b[16] > p.end) { p.end = b[16]; }
            });
            var PROJECTS = Object.keys(PROJ).map(function(k) { var p = PROJ[k]; p.status = LIFE.filter(function(s) { return p.st.indexOf(s) > -1; })[0]; return p; });
            /* Conversion (completes per start) by client, from its surveys */
            var CONV = {};
            $.each(CLIENTS, function(c) {
                var list = PROJECTS.filter(function(p) { return p.client === c && p.starts; });
                var s = list.reduce(function(t, p) { return t + p.starts; }, 0), k = list.reduce(function(t, p) { return t + p.completes; }, 0);
                CONV[c] = s ? k / s : 0.25;
            });
            /* Traffic per client per month: completes over that client's conversion, with a little month-to-month movement */
            var STARTS = DATA.map(function(month, mi) {
                var o = {};
                $.each(month, function(c, row) {
                    var rec = 0, r = seeded('client-traffic|' + c + '|' + mi);
                    $.each(row, function(k, v) { rec += v.rec; });
                    o[c] = rec / (CONV[c] * (0.93 + r() * 0.14));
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
            function agg(list, client, sup) {
                var t = { starts: 0, rec: 0, rej: 0, appr: 0, rev: 0, pay: 0, cost: 0 };
                list.forEach(function(x) {
                    $.each(DATA[x[0]], function(c, row) {
                        if (client && c !== client) { return; }
                        if (!sup) { t.starts += STARTS[x[0]][c] * x[1]; }
                        $.each(row, function(k, v) { if (sup && k !== sup) { return; } ['rec', 'rej', 'appr', 'rev', 'pay', 'cost'].forEach(function(f) { t[f] += v[f] * x[1]; }); });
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

            $.each(CLIENTS, function(c) { $('#clientFilter').append(new Option(c, c)); });

            /* =====================================================
            RENDER
            ===================================================== */
            function render() {
                var cl = $('#clientFilter').val(), P = periodOf(period);
                $('#periodText').html(esc(periodLabel(period)) + ', compared with ' + esc(prevLabel(period)) + '. The current month is still in field and has not been reconciled.');
                renderSummary(cl, P); renderTable(cl, P); renderProjects(cl); renderCharts(cl, P);
            }
            function renderSummary(cl, P) {
                var a = agg(P.now, cl), b = agg(P.prev, cl), vs = ' vs ' + prevLabel(period);
                $('#sumTraffic').text(num(a.starts)); $('#sumTrafficSub').html(delta(a.starts, b.starts, true) + vs);
                $('#sumComp').text(num(a.rec)); $('#sumCompSub').html(pct(a.rec, a.starts).toFixed(1) + '% conversion · ' + delta(pct(a.rec, a.starts), pct(b.rec, b.starts), true, true));
                $('#sumRev').text(money(a.rev)); $('#sumRevSub').html(delta(a.rev, b.rev, true) + vs + ' · <b class="' + (pct(a.rev - a.cost, a.rev) < MIN_MARGIN ? 'margin-low' : '') + '">' + pct(a.rev - a.cost, a.rev).toFixed(1) + '%</b> margin');
                $('#sumRej').text(pct(a.rej, a.rec).toFixed(1) + '%'); $('#sumRejSub').html(num(a.rej) + ' completes rejected · ' + delta(pct(a.rej, a.rec), pct(b.rej, b.rec), false, true) + vs);
            }
            function renderTable(cl, P) {
                var tot = agg(P.now), rows = Object.keys(CLIENTS).filter(function(c) { return !cl || c === cl; }), sum = { starts: 0, rec: 0, rej: 0, rev: 0, cost: 0 };
                $('#clientSub').text(periodLabel(period) + '. Change is against ' + prevLabel(period) + '. Click a client for month-by-month detail.');
                $('#clientTable tbody').html(rows.map(function(c) {
                    var a = agg(P.now, c), b = agg(P.prev, c), m = pct(a.rev - a.cost, a.rev), projs = PROJECTS.filter(function(p) { return p.client === c; }), live = projs.filter(function(p) { return p.status === 'Live'; }).length;
                    $.each(sum, function(k) { sum[k] += a[k]; });
                    return '<tr class="clickable" data-client="' + esc(c) + '"><td><div class="fin-name">' + esc(c) + '</div><div class="sub-value">' + esc(ACCOUNTS[c].owner) + ' · Net ' + CLIENTS[c].terms + '</div></td>' +
                        '<td class="num">' + num(a.starts) + '<div class="sub-value">' + delta(a.starts, b.starts, true) + '</div></td>' +
                        '<td class="num">' + num(a.rec) + '<div class="sub-value">' + pct(a.rec, a.starts).toFixed(1) + '% conversion</div></td>' +
                        '<td class="num">' + num(a.rej) + ' <span class="sub-value">' + pct(a.rej, a.rec).toFixed(1) + '% · ' + delta(pct(a.rej, a.rec), pct(b.rej, b.rec), false, true) + '</span></td>' +
                        '<td class="num"><b>' + money(a.rev) + ' </b> <span class="sub-value"> ' + delta(a.rev, b.rev, true) + ' · CPI ' + money(a.appr ? a.rev / a.appr : 0, 2) + '</span></td>' +
                        '<td class="num"><div class="' + (m < MIN_MARGIN ? 'margin-low' : '') + '">' + m.toFixed(1) + '%</div><div class="sub-value">' + money(a.rev - a.cost) + '</div></td>' +
                        '<td class="num">' + pct(a.rev, tot.rev).toFixed(1) + '%</td>' +
                        '<td><div class="small">' + projs.length + ' project' + (projs.length === 1 ? '' : 's') + '</div><div class="sub-value">' + (live ? live + ' live' : 'none live') + '</div></td>' +
                        '<td><div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                        '<button type="button" class="dropdown-item js-view"> <i class="fas fa-eye"></i> View Report</button>' +
                        '<a class="dropdown-item" href="project-reports.php?client=' + encodeURIComponent(c) + '"><i class="fas fa-project-diagram"></i> Project Reports</a>' +
                        '<a class="dropdown-item" href="../finance/client-billing.php?client=' + encodeURIComponent(c) + '"><i class="fas fa-file-invoice-dollar"></i> Client Billing</a></div></div></td></tr>';
                }).join(''));
                var f = $('#clientTable tfoot td');
                f.eq(1).text(num(sum.starts)); f.eq(2).text(num(sum.rec) + ' · ' + pct(sum.rec, sum.starts).toFixed(1) + '%'); f.eq(3).text(num(sum.rej) + ' · ' + pct(sum.rej, sum.rec).toFixed(1) + '%');
                f.eq(4).text(money(sum.rev)); f.eq(5).text(pct(sum.rev - sum.cost, sum.rev).toFixed(1) + '%'); f.eq(6).text(pct(sum.rev, tot.rev).toFixed(1) + '%');
            }
            $('#clientTable').on('click', 'tbody tr', function(e) { if ($(e.target).closest('.dropdown').length) { return; } openClient($(this).data('client')); });
            $('#clientTable').on('click', '.js-view', function() { openClient($(this).closest('tr').data('client')); });

            function renderProjects(cl) {
                var list = PROJECTS.filter(function(p) { return !cl || p.client === cl; }).sort(function(a, b) { return b.revenue - a.revenue; });
                $('#projTitle').text(cl ? 'Project Performance · ' + cl : 'Project Performance');
                $('#projTable tbody').html(list.map(function(p) {
                    var d = pct(p.completes, p.required), m = p.revenue ? pct(p.revenue - p.cost, p.revenue) : null;
                    return '<tr><td><span class="fin-name">' + esc(p.name) + '</span><span class="sub-value">' + p.id + '</span></td><td>' + esc(p.client) + '</td>' +
                        '<td><strong>' + num(p.completes) + '</strong> / ' + num(p.required) + ' <span class="sub-value d-inline">(' + d.toFixed(0) + '%)</span><div class="progress progress-completes"><div class="progress-bar' + (d >= 90 ? ' near' : '') + '" style="width:' + Math.min(100, d) + '%"></div></div></td>' +
                        '<td class="num">' + (p.starts ? pct(p.completes, p.starts).toFixed(1) + '%' : '<span class="text-muted">—</span>') + '</td>' +
                        '<td class="num"><b>' + money(p.revenue) + ' </b><div class="sub-value">of ' + money(p.est) + ' estimated</div></td>' +
                        '<td class="num">' + (m == null ? '<span class="text-muted">—</span>' : '<span class="' + (m < MIN_MARGIN ? 'margin-low' : '') + '">' + m.toFixed(1) + '%</span>') + '</td>' +
                        '<td>' + badge(p.status) + '</td>' +
                        '<td><a class="btn btn-sm action-btn" href="project-reports.php?id=' + p.id + '" title="Open in Project Reports"><img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"></a></td></tr>';
                }).join(''));
            }

            /* =====================================================
            CHARTS
            ===================================================== */
            var trendChart = null, qualChart = null;
            function renderCharts(cl, P) {
                var months = []; for (var i = CUR - 11; i <= CUR; i++) { months.push(i); }
                var labels = months.map(function(i) { return MONTH[i].label + (i === CUR ? ' (to date)' : ''); });
                var sets;
                if (cl) {
                    $('#trendTitle').text(cl + ': Revenue and Rejection Rate, Last 12 Months');
                    sets = [
                        { type: 'line', label: 'Rejection rate %', data: months.map(function(i) { var a = agg([[i, 1]], cl); return +pct(a.rej, a.rec).toFixed(2); }), borderColor: '#a33b3b', backgroundColor: '#a33b3b', borderWidth: 2, pointRadius: 3, tension: 0.3, yAxisID: 'y1', order: 1 },
                        { type: 'bar', label: 'Revenue', data: months.map(function(i) { return Math.round(agg([[i, 1]], cl).rev); }), backgroundColor: CLIENT_COLOR[cl], maxBarThickness: 15, borderRadius: 5, yAxisID: 'y', order: 2 }
                    ];
                } else {
                    $('#trendTitle').text('Revenue by Client, Last 12 Months');
                    sets = Object.keys(CLIENTS).map(function(c) { return { type: 'bar', label: c, data: months.map(function(i) { return Math.round(agg([[i, 1]], c).rev); }), backgroundColor: CLIENT_COLOR[c], maxBarThickness: 16, borderRadius: 5, stack: 'rev' }; });
                }
                var tick = { font: { size: 11 }, color: '#545454' };
                var scales = { x: { stacked: !cl, grid: { display: false }, ticks: $.extend({ autoSkip: false }, tick) }, y: { stacked: !cl, beginAtZero: true, grid: { color: '#eef0f2' }, ticks: $.extend({ callback: function(v) { return '$' + (v >= 1000 ? (v / 1000) + 'k' : v); } }, tick) } };
                if (cl) { scales.y1 = { position: 'right', beginAtZero: true, grid: { display: false }, ticks: $.extend({ callback: function(v) { return v + '%'; } }, tick) }; }
                if (trendChart) { trendChart.destroy(); }
                trendChart = new Chart(document.getElementById('trendChart'), {
                    type: 'bar', data: { labels: labels, datasets: sets },
                    options: { responsive: true, maintainAspectRatio: false, animation: false, interaction: { mode: 'index', intersect: false },
                        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } }, tooltip: { callbacks: { label: function(x) { return ' ' + x.dataset.label + ': ' + (x.dataset.yAxisID === 'y1' ? x.raw.toFixed(1) + '%' : money(x.raw)); } } } },
                        scales: scales }
                });
                /* Conversion and client rejection rate for each client in the period */
                var cs = Object.keys(CLIENTS).filter(function(c) { return !cl || c === cl; });
                $('#qualSub').text(periodLabel(period) + '. Conversion is completes per start; rejection is completes the client rejected.');
                if (qualChart) { qualChart.destroy(); }
                qualChart = new Chart(document.getElementById('qualChart'), {
                    type: 'bar',
                    data: { labels: cs, datasets: [
                        { label: 'Conversion %', data: cs.map(function(c) { var a = agg(P.now, c); return +pct(a.rec, a.starts).toFixed(1); }), backgroundColor: '#2a9d88', borderRadius: 5 },
                        { label: 'Rejection %', data: cs.map(function(c) { var a = agg(P.now, c); return +pct(a.rej, a.rec).toFixed(1); }), backgroundColor: '#a33b3b', borderRadius: 5 }
                    ] },
                    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: false,
                        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } }, tooltip: { callbacks: { label: function(x) { return ' ' + x.dataset.label + ': ' + x.raw + '%'; } } } },
                        scales: { x: { beginAtZero: true, grid: { color: '#eef0f2' }, ticks: $.extend({ callback: function(v) { return v + '%'; } }, tick) }, y: { grid: { display: false }, ticks: tick } } }
                });
            }

            /* =====================================================
            CLIENT REPORT
            ===================================================== */
            var viewing = null;
            function clientMonths(c) {
                var out = []; for (var i = CUR; i >= CUR - 11; i--) { var a = agg([[i, 1]], c); a.m = i; out.push(a); }
                return out;
            }
            function clientSuppliers(c, P) {
                return Object.keys(SUPPLIERS).map(function(k) { var a = agg(P.now, c, k); a.sup = k; return a; }).filter(function(a) { return a.rec > 0.5; }).sort(function(a, b) { return b.rec - a.rec; });
            }
            function openClient(c) {
                viewing = c;
                var P = periodOf(period), a = agg(P.now, c), A = ACCOUNTS[c], C = CLIENTS[c], projs = PROJECTS.filter(function(p) { return p.client === c; });
                $('#cTitle').text(c + ' · Client Report');
                $('#cSub').text(periodLabel(period) + ' · compared with ' + prevLabel(period));
                var info = [['Account Owner', A.owner], ['Billing Contact', A.contact], ['Client Since', new Date(A.since + '-01T00:00:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' })], ['Terms', 'Net ' + C.terms],
                    ['Revenue', money(a.rev)], ['Margin', pct(a.rev - a.cost, a.rev).toFixed(1) + '%'], ['Rejection Rate', pct(a.rej, a.rec).toFixed(1) + '%'], ['Projects', projs.length + ' (' + projs.filter(function(p) { return p.status === 'Live'; }).length + ' live)']];
                $('#cGrid').html(info.map(function(x) { return '<div><span>' + x[0] + ' : </span> <b> ' + esc(x[1]) + '</b></div>'; }).join(''));
                $('#cMonths tbody').html(clientMonths(c).map(function(r) {
                    var st = RECON_STATUS[c][r.m], m = pct(r.rev - r.cost, r.rev);
                    return '<tr><td>' + MONTH[r.m].long + (r.m === CUR ? ' (to date)' : '') + '</td><td class="num">' + num(r.starts) + '</td><td class="num">' + num(r.rec) + '</td><td class="num">' + pct(r.rec, r.starts).toFixed(1) + '%</td>' +
                        '<td class="num">' + num(r.rej) + '</td><td class="num">' + pct(r.rej, r.rec).toFixed(1) + '%</td><td class="num">' + money(r.rev) + '</td><td class="num">' + money(r.appr ? r.rev / r.appr : 0, 2) + '</td>' +
                        '<td class="num' + (m < MIN_MARGIN ? ' margin-low' : '') + '">' + m.toFixed(1) + '%</td><td><span class="status-badge ' + RECON_CLASS[st] + '">' + st + '</span></td></tr>';
                }).join(''));
                $('#cSupTitle').text('Suppliers Serving ' + c + ', ' + periodLabel(period));
                $('#cSuppliers tbody').html(clientSuppliers(c, P).map(function(s) {
                    var m = pct(s.rev - s.cost, s.rev);
                    return '<tr><td>' + esc(SUPPLIERS[s.sup].name) + '<div class="sub-value">' + s.sup + '</div></td><td class="num">' + num(s.rec) + '</td><td class="num">' + pct(s.rec, a.rec).toFixed(1) + '%</td><td class="num">' + num(s.rej) + '</td>' +
                        '<td class="num' + (pct(s.rej, s.rec) > 5 ? ' margin-low' : '') + '">' + pct(s.rej, s.rec).toFixed(1) + '%</td><td class="num">' + money(s.rev) + '</td><td class="num">' + money(s.cost) + '</td><td class="num' + (m < MIN_MARGIN ? ' margin-low' : '') + '">' + m.toFixed(1) + '%</td></tr>';
                }).join(''));
                $('#cBilling').attr('href', '../finance/client-billing.php?client=' + encodeURIComponent(c));
                $('#clientModal').modal('show');
            }
            $('#cDownload').on('click', function() {
                var c = viewing;
                if (!c) { return; }
                var rows = [['Client', c], ['Period', periodLabel(period)], [], ['Month', 'Traffic', 'Completes', 'Conversion %', 'Rejected', 'Rejection %', 'Revenue (USD)', 'Average CPI (USD)', 'Cost (USD)', 'Margin %', 'Reconciliation']];
                clientMonths(c).forEach(function(r) { rows.push([MONTH[r.m].key, Math.round(r.starts), Math.round(r.rec), pct(r.rec, r.starts).toFixed(1), Math.round(r.rej), pct(r.rej, r.rec).toFixed(1), r.rev.toFixed(2), (r.appr ? r.rev / r.appr : 0).toFixed(2), r.cost.toFixed(2), pct(r.rev - r.cost, r.rev).toFixed(1), RECON_STATUS[c][r.m]]); });
                csv(rows, 'hbg-client-report-' + c.toLowerCase() + '-' + TODAY + '.csv');
            });

            /* =====================================================
            EXPORTS
            ===================================================== */
            var HEAD = ['Client', 'Period', 'Traffic', 'Completes', 'Conversion %', 'Rejected', 'Rejection %', 'Approved', 'Revenue (USD)', 'Cost (USD)', 'Margin %', 'Share of Revenue %', 'Revenue Change %', 'Projects', 'Live Projects', 'Account Owner'];
            function exportRows() {
                var cl = $('#clientFilter').val(), P = periodOf(period), tot = agg(P.now);
                return [HEAD].concat(Object.keys(CLIENTS).filter(function(c) { return !cl || c === cl; }).map(function(c) {
                    var a = agg(P.now, c), b = agg(P.prev, c), projs = PROJECTS.filter(function(p) { return p.client === c; });
                    return [c, periodLabel(period), Math.round(a.starts), Math.round(a.rec), pct(a.rec, a.starts).toFixed(1), Math.round(a.rej), pct(a.rej, a.rec).toFixed(1), Math.round(a.appr), a.rev.toFixed(2), a.cost.toFixed(2), pct(a.rev - a.cost, a.rev).toFixed(1), pct(a.rev, tot.rev).toFixed(1), b.rev ? ((a.rev - b.rev) / b.rev * 100).toFixed(1) : '', projs.length, projs.filter(function(p) { return p.status === 'Live'; }).length, ACCOUNTS[c].owner];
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
            $('#exportCsv').on('click', function() { csv(exportRows(), 'hbg-client-report-' + period + '-' + TODAY + '.csv'); });
            $('#exportXls').on('click', function() { xls(exportRows(), 'hbg-client-report-' + period + '-' + TODAY + '.xls'); });

            /* =====================================================
            FILTERS
            ===================================================== */
            $('#periodSwitch .btn').on('click', function() { period = $(this).data('period'); $('#periodSwitch .btn').removeClass('active'); $(this).addClass('active'); render(); });
            $('#clientFilter').on('change', render);
            $('#resetFilters').on('click', function() { $('#clientFilter').val(''); $('#periodSwitch .btn[data-period="mtd"]').trigger('click'); });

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
            function filterText(f) { return PERIOD_NAME[f.period || 'mtd'] + ' · ' + (f.client || 'All clients'); }
            function renderSchedules() {
                $('#schedTable tbody').html(SCHEDULES.length ? SCHEDULES.map(function(s) {
                    return '<tr data-id="' + s.id + '"><td><span class="fin-name">' + esc(s.name) + '</span><span class="sub-value">' + s.id + ' · ' + esc(s.by) + '</span></td><td class="small">' + freqText(s) + '</td>' +
                        '<td class="small">' + esc(s.groups.concat(s.emails).join(', ')) + '</td><td class="small">' + esc(filterText(s.filters)) + '</td><td class="small">' + s.format + ' </td>' +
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
                draftFilters = s ? s.filters : { period: period, client: $('#clientFilter').val() || undefined };
                $('#schedTitle').text(s ? 'Edit Schedule' : 'Schedule Report');
                $('#schedModal .is-invalid').removeClass('is-invalid');
                $('#sName').val(s ? s.name : 'Client report'); $('#sFreq').val(s ? s.freq : 'monthly'); fillDays(); $('#sDay').val(s ? s.day : 1); $('#sTime').val(s ? s.time : '08:00');
                $('.js-grp').each(function() { this.checked = s ? s.groups.indexOf(this.value) > -1 : this.value === 'Account Owners'; });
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
                if (k === 'apply') { $('#clientFilter').val(s.filters.client || ''); $('#periodSwitch .btn[data-period="' + (s.filters.period || 'mtd') + '"]').trigger('click'); $('html, body').animate({ scrollTop: 0 }, 200); }
                renderSchedules();
            });

            /* Deep links: ?client=Toluna, ?period=last */
            var params = new URLSearchParams(window.location.search);
            if (params.get('client') && CLIENTS[params.get('client')]) { $('#clientFilter').val(params.get('client')); }
            if (params.get('period') && PERIOD_NAME[params.get('period')]) { period = params.get('period'); $('#periodSwitch .btn').removeClass('active').filter('[data-period="' + period + '"]').addClass('active'); }
            render(); renderSchedules();
        });
    </script>

<?php include("../footer.php") ?>
