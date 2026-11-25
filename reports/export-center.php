<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list export-center">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-file-export"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Export Center</h6>
                            <div class="client-meta" id="dataStamp"></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <button id="newExport" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-plus"></i> New Export
                        </button>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Exports This Month </div>
                            <div class="summary-value" id="sumExports"> 0 </div>
                            <div class="summary-change" id="sumExportsSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-file-export"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Ready to Download </div>
                            <div class="summary-value" id="sumReady"> 0 </div>
                            <div class="summary-change" id="sumReadySub"></div>
                            <div class="summary-icon green"><i class="fas fa-file-download"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Scheduled Reports </div>
                            <div class="summary-value" id="sumSched"> 0 </div>
                            <div class="summary-change" id="sumSchedSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-clock"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Failed, Last 7 Days </div>
                            <div class="summary-value" id="sumFailed"> 0 </div>
                            <div class="summary-change" id="sumFailedSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-exclamation-triangle"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- TEMPLATES -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"> <i class="fas fa-layer-group"></i> </div>
                        <div>
                            <h3 class="card-title">Report Templates</h3>
                            <div class="section-subtitle">Saved dimensions, metrics and filters. Export one now, change it in the builder or put it on a schedule.</div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="tplTable" class="table custom-table fin-table mb-0">
                        <thead>
                            <tr>
                                <th>Template</th>
                                <th>Contains</th>
                                <th>Date Range</th>
                                <th>Format</th>
                                <th>Last Exported</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>

            <!-- SCHEDULED REPORTS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-paper-plane"></i> </div>
                        <div>
                            <h3 class="card-title">Scheduled Reports</h3>
                            <div class="section-subtitle">Every scheduled delivery, including those set up on the report pages. Those are changed on their own page.</div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="schedTable" class="table custom-table fin-table mb-0">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Report Template</th>
                                <th>Frequency</th>
                                <th>Recipients</th>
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

            <!-- EXPORT HISTORY -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon warning"> <i class="fas fa-history"></i> </div>
                        <div>
                            <h3 class="card-title">Export History</h3>
                            <div class="section-subtitle">Files are kept for 7 days. Exports need the Report.Export permission, and each download is written to the Audit Log.</div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-4 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="histSearch" class="form-control" placeholder="Export ID, name, person, schedule...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="statusFilter" class="custom-select">
                                <option value=""> All Statuses </option>
                                <option>Ready</option>
                                <option>Processing</option>
                                <option>Emailed</option>
                                <option>Failed</option>
                                <option>Expired</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="formatFilter" class="custom-select">
                                <option value=""> All Formats </option>
                                <option>CSV</option>
                                <option>Excel</option>
                                <option>JSON</option>
                            </select>
                        </div>
                        <div class="col-lg-3 col-md-4 mb-2 mb-lg-0">
                            <select id="sourceFilter" class="custom-select">
                                <option value=""> Manual and Scheduled </option>
                                <option value="manual">Manual</option>
                                <option value="schedule">Scheduled</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-6">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="histTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th>Export</th>
                                <th>Contains</th>
                                <th>Format</th>
                                <th class="num">Rows</th>
                                <th>Requested</th>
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
        REPORT BUILDER MODAL
    ========================================================= -->
    <div class="modal fade" id="buildModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-xl">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="bTitle">New Export</h5>
                        <small class="text-muted">Custom Report Builder · commercial data by month, client and supplier</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="form-row">
                        <div class="form-group col-md-6">
                            <label for="bName">Name <span class="text-danger">*</span></label>
                            <input id="bName" class="form-control">
                            <div class="invalid-feedback">Give the export a name.</div>
                        </div>
                        <div class="form-group col-md-3">
                            <label for="bFormat">Format</label>
                            <select id="bFormat" class="custom-select">
                                <option>CSV</option>
                                <option>Excel</option>
                                <option>JSON</option>
                            </select>
                        </div>
                        <div class="form-group col-md-3">
                            <label for="bTotals">Totals Row</label>
                            <select id="bTotals" class="custom-select">
                                <option value="1">Include</option>
                                <option value="0">Leave out</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Dimensions <span class="text-danger">*</span></label>
                        <div id="bDims"></div>
                        <div class="invalid-feedback" id="bDimsError">Pick at least one dimension.</div>
                    </div>
                    <div class="form-group">
                        <label>Metrics <span class="text-danger">*</span></label>
                        <div id="bMetrics"></div>
                        <div class="invalid-feedback" id="bMetricsError">Pick at least one metric.</div>
                    </div>
                    <div class="form-row">
                        <div class="form-group col-md-3">
                            <label for="bFrom">From</label>
                            <select id="bFrom" class="custom-select"></select>
                        </div>
                        <div class="form-group col-md-3">
                            <label for="bTo">To</label>
                            <select id="bTo" class="custom-select"></select>
                        </div>
                        <div class="form-group col-md-3">
                            <label for="bClient">Client</label>
                            <select id="bClient" class="custom-select"><option value=""> All Clients </option></select>
                        </div>
                        <div class="form-group col-md-3">
                            <label for="bSupplier">Supplier</label>
                            <select id="bSupplier" class="custom-select"><option value=""> All Suppliers </option></select>
                        </div>
                    </div>
                    <div class="section-subtitle font-weight-bold mb-2" id="bPreviewTitle">Preview</div>
                    <div class="table-responsive">
                        <table class="table mini-table" id="bPreview">
                            <thead></thead>
                            <tbody></tbody>
                        </table>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-sm btn-light-custom mr-auto" id="bSaveTpl"><i class="fas fa-save"></i> Save as Template</button>
                    <button type="button" class="btn btn-sm btn-light-custom" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-sm btn-primary border-radius" id="bExport"><i class="fas fa-file-export"></i> Export</button>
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
                        <small class="text-muted" id="schedSub">Export Center</small>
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
                                <option>JSON</option>
                            </select>
                        </div>
                        <div class="form-group col-md-6">
                            <label>Report Template</label>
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
            SAMPLE DATA (DEMO) — the Finance Dashboard's monthly client x supplier totals and reconciliation status, so an
            export here matches the report pages; schedules are the ones set up on the report pages plus this page's own
            In production: GET/POST /api/exports · GET /api/exports/{id}/file · GET/POST /api/reports/templates · GET/POST /api/reports/schedules
            ===================================================== */
            var TODAY = '2026-10-19', NOW = '14:00', MONTHS = 24, USER = 'You', KEEP_DAYS = 7;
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
            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(Math.round(v || 0)).toLocaleString(); }
            function pct(a, b) { return b ? a / b * 100 : 0; }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function noYear(s) { return fmtDay(s).replace(/, \d{4}$/, ''); }
            function when(on, at) { return (on === TODAY ? 'Today' : (on === addDays(TODAY, -1) ? 'Yesterday' : noYear(on))) + ', ' + at; }
            $('#dataStamp').text('Build, save, schedule and download exports of commercial data. Data to ' + fmtDay(TODAY) + ', ' + NOW + '. Amounts in USD.');

            /* =====================================================
            BUILDER FIELDS: dimensions and metrics over DATA[month][client][supplier]
            ===================================================== */
            var DIMS = [['month', 'Month'], ['client', 'Client'], ['supplier', 'Supplier']];
            /* [key, column, value from the totals, decimals] */
            var METRICS = [
                ['rec', 'Reported Completes', function(a) { return a.rec; }, 0],
                ['appr', 'Client Approved', function(a) { return a.appr; }, 0],
                ['rej', 'Rejected', function(a) { return a.rej; }, 0],
                ['rejPct', 'Rejection %', function(a) { return pct(a.rej, a.rec); }, 1],
                ['pay', 'Supplier Payable', function(a) { return a.pay; }, 0],
                ['rev', 'Revenue (USD)', function(a) { return a.rev; }, 2],
                ['cpi', 'Average CPI (USD)', function(a) { return a.appr ? a.rev / a.appr : 0; }, 2],
                ['cost', 'Supplier Cost (USD)', function(a) { return a.cost; }, 2],
                ['scpi', 'Average Supplier Cost (USD)', function(a) { return a.pay ? a.cost / a.pay : 0; }, 2],
                ['absorbed', 'Absorbed Cost (USD)', function(a) { return a.absorbed; }, 2],
                ['margin', 'Gross Margin (USD)', function(a) { return a.rev - a.cost; }, 2],
                ['mPct', 'Margin %', function(a) { return pct(a.rev - a.cost, a.rev); }, 1],
                ['recon', 'Reconciliation', function(a) { return a.recon; }, null]
            ];
            function metric(k) { return METRICS.filter(function(m) { return m[0] === k; })[0]; }
            function firstOfYear() { for (var i = CUR; i > 0 && MONTH[i - 1].year === MONTH[CUR].year; i--) { } return i; }
            var RANGES = { mtd: [CUR, CUR, 'This month'], last: [CUR - 1, CUR - 1, 'Last month'], q: [CUR - 2, CUR, 'Last 3 months'], last12: [CUR - 11, CUR, 'Last 12 months'], ytd: [firstOfYear(), CUR, 'Year to date'] };
            function rangeOf(spec) { return spec.rel ? [RANGES[spec.rel][0], RANGES[spec.rel][1]] : [spec.from, spec.to]; }
            function rangeText(spec) {
                if (spec.rel) { return RANGES[spec.rel][2]; }
                var f = MONTH[spec.from].long, t = MONTH[spec.to].long + (spec.to === CUR ? ' (to date)' : '');
                return spec.from === spec.to ? t : f + ' to ' + t;
            }
            function containsText(spec) {
                return spec.dims.map(function(d) { return DIMS.filter(function(x) { return x[0] === d; })[0][1]; }).join(', ') + ' · ' + spec.metrics.length + ' metric' + (spec.metrics.length === 1 ? '' : 's');
            }
            function scopeText(spec) { return [spec.client, spec.supplier ? SUPPLIERS[spec.supplier].name : ''].filter(Boolean).join(', ') || 'all clients and suppliers'; }

            /* Rows of an export: one per combination of the chosen dimensions, newest month first */
            function build(spec) {
                var r = rangeOf(spec), groups = {}, order = [];
                for (var m = r[1]; m >= r[0]; m--) {
                    $.each(DATA[m], function(c, row) {
                        if (spec.client && c !== spec.client) { return; }
                        $.each(row, function(k, v) {
                            if (spec.supplier && k !== spec.supplier) { return; }
                            if (!v.rec) { return; }
                            var key = spec.dims.map(function(d) { return d === 'month' ? m : (d === 'client' ? c : k); }).join('|');
                            var g = groups[key];
                            if (!g) { g = groups[key] = { m: m, c: c, k: k, rec: 0, rej: 0, appr: 0, rev: 0, pay: 0, cost: 0, absorbed: 0, recon: RECON_STATUS[c][m] }; order.push(key); }
                            ['rec', 'rej', 'appr', 'rev', 'pay', 'cost'].forEach(function(f) { g[f] += v[f]; });
                            g.absorbed += v.pay ? v.cost * (v.pay - v.appr) / v.pay : 0;
                        });
                    });
                }
                var rows = order.map(function(key) { return groups[key]; });
                var byRev = spec.dims.indexOf('month') < 0;
                if (byRev) { rows.sort(function(a, b) { return b.rev - a.rev; }); }
                else { rows.sort(function(a, b) { return b.m - a.m || b.rev - a.rev; }); }
                return rows;
            }
            function table(spec, withTotals) {
                var rows = build(spec), head = spec.dims.map(function(d) { return DIMS.filter(function(x) { return x[0] === d; })[0][1]; }).concat(spec.metrics.map(function(k) { return metric(k)[1]; }));
                function line(a, label) {
                    return spec.dims.map(function(d, i) { return label != null ? (i ? '' : label) : (d === 'month' ? MONTH[a.m].key : (d === 'client' ? a.c : SUPPLIERS[a.k].name)); })
                        .concat(spec.metrics.map(function(k) { var M = metric(k), v = M[2](a); return M[3] == null ? (label != null ? '' : v) : (+v).toFixed(M[3]); }));
                }
                var out = rows.map(function(a) { return line(a); });
                if (withTotals && rows.length > 1) {
                    var t = { rec: 0, rej: 0, appr: 0, rev: 0, pay: 0, cost: 0, absorbed: 0 };
                    rows.forEach(function(a) { $.each(t, function(f) { t[f] += a[f]; }); });
                    out.push(line(t, 'Total'));
                }
                return { head: head, rows: out };
            }

            /* =====================================================
            TEMPLATES, SCHEDULES AND HISTORY
            ===================================================== */
            var TEMPLATES = [
                { id: 'TPL-001', name: 'Monthly P&L', by: 'Anita S.', format: 'Excel', spec: { dims: ['month'], metrics: ['rec', 'rev', 'cost', 'margin', 'mPct'], rel: 'last12' } },
                { id: 'TPL-002', name: 'Client invoicing file', by: 'Anita S.', format: 'CSV', spec: { dims: ['month', 'client'], metrics: ['appr', 'cpi', 'rev'], rel: 'last' } },
                { id: 'TPL-003', name: 'Supplier payable file', by: 'Rahul M.', format: 'CSV', spec: { dims: ['month', 'supplier'], metrics: ['pay', 'scpi', 'cost', 'absorbed'], rel: 'last' } },
                { id: 'TPL-004', name: 'Reconciliation file', by: 'Rahul M.', format: 'Excel', spec: { dims: ['month', 'client'], metrics: ['rec', 'appr', 'rej', 'rejPct', 'pay', 'rev', 'cost', 'recon'], rel: 'q' } },
                { id: 'TPL-005', name: 'Client and supplier detail', by: 'Rohan D.', format: 'CSV', spec: { dims: ['month', 'client', 'supplier'], metrics: ['rec', 'appr', 'rej', 'pay', 'rev', 'cost', 'margin'], rel: 'mtd' } },
                { id: 'TPL-006', name: 'Supplier margin', by: 'Kiran P.', format: 'Excel', spec: { dims: ['supplier'], metrics: ['rec', 'rej', 'rejPct', 'cost', 'margin', 'mPct'], rel: 'ytd' } }
            ];
            var tplSeq = 6;
            function tplById(id) { return TEMPLATES.filter(function(t) { return t.id === id; })[0]; }
            var GROUPS = ['Finance', 'Leadership', 'Account Owners', 'Supply Owners', 'Project Managers', 'Integration Team', 'Operations', 'Quality'];
            /* page: set up on a report page and changed there; tpl: this page's own, on a template. rows: what a page schedule sends */
            var SCHEDULES = [
                { id: 'SCH-0007', name: 'Weekly project delivery', page: ['project-reports.php', 'Project Reports'], rows: 12, freq: 'weekly', day: 1, time: '08:00', groups: ['Project Managers', 'Account Owners'], emails: [], format: 'Excel', active: true, by: 'Priya K.', lastRun: '2026-10-19' },
                { id: 'SCH-0009', name: 'Monthly client review', page: ['client-reports.php', 'Client Reports'], rows: 6, freq: 'monthly', day: 2, time: '09:00', groups: ['Account Owners', 'Leadership'], emails: [], format: 'Excel', active: true, by: 'Rohan D.', lastRun: '2026-10-02' },
                { id: 'SCH-0010', name: 'Weekly supplier scorecard', page: ['supplier-reports.php', 'Supplier Reports'], rows: 8, freq: 'weekly', day: 1, time: '08:30', groups: ['Supply Owners', 'Quality'], emails: [], format: 'Excel', active: true, by: 'Kiran P.', lastRun: '2026-10-19' },
                { id: 'SCH-0011', name: 'Month-end project commercials', page: ['project-reports.php', 'Project Reports'], rows: 12, freq: 'monthly', day: 1, time: '09:00', groups: ['Finance', 'Leadership'], emails: [], format: 'CSV', active: true, by: 'Anita S.', lastRun: '2026-10-01' },
                { id: 'SCH-0012', name: 'Daily API health', page: ['api-reports.php', 'API Reports'], rows: 12, freq: 'daily', day: 1, time: '07:30', groups: ['Integration Team', 'Operations'], emails: [], format: 'Excel', active: true, by: 'Arjun T.', lastRun: '2026-10-19' },
                { id: 'SCH-0013', name: 'Monthly finance pack', page: ['finance-reports.php', 'Finance Reports'], rows: 6, freq: 'monthly', day: 3, time: '09:00', groups: ['Finance', 'Leadership'], emails: [], format: 'Excel', active: true, by: 'Anita S.', lastRun: '2026-10-03' },
                { id: 'SCH-0014', name: 'Weekly supplier margin', page: ['finance-reports.php', 'Finance Reports'], rows: 8, freq: 'weekly', day: 1, time: '08:30', groups: ['Finance'], emails: [], format: 'CSV', active: true, by: 'Rahul M.', lastRun: '2026-10-19' },
                { id: 'SCH-0015', name: 'Monthly reconciliation file', tpl: 'TPL-004', freq: 'monthly', day: 4, time: '09:00', groups: ['Finance'], emails: [], format: 'Excel', active: true, by: 'Rahul M.', lastRun: '2026-10-04' },
                { id: 'SCH-0016', name: 'Weekly client and supplier detail', tpl: 'TPL-005', freq: 'weekly', day: 5, time: '17:00', groups: ['Account Owners', 'Supply Owners'], emails: [], format: 'CSV', active: false, by: 'Rohan D.', lastRun: '2026-10-09' }
            ];
            var schedSeq = 16;
            function schedById(id) { return SCHEDULES.filter(function(s) { return s.id === id; })[0]; }
            var WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            function runsOn(s, x) { var dt = new Date(x + 'T00:00:00'); return s.freq === 'daily' || (s.freq === 'weekly' && dt.getDay() === s.day) || (s.freq === 'monthly' && dt.getDate() === s.day); }
            function nextRun(s) { for (var i = s.time <= NOW ? 1 : 0; i < 40; i++) { var x = addDays(TODAY, i); if (runsOn(s, x)) { return x; } } return TODAY; }
            function freqText(s) { return s.freq === 'daily' ? 'Daily' : (s.freq === 'weekly' ? 'Every ' + WEEKDAYS[s.day] : 'Monthly on day ' + s.day) + ', ' + s.time; }

            /* History: every scheduled run of the last 12 days, and the manual exports */
            var HISTORY = [];
            function addHistory(h) { h.rows = h.rows != null ? h.rows : table(h.spec, true).rows.length; HISTORY.push(h); return h; }
            for (var d = 11; d >= 0; d--) {
                var x = addDays(TODAY, -d);
                SCHEDULES.forEach(function(s) {
                    if (!runsOn(s, x) || (x === TODAY && s.time > NOW) || (!s.active && x > s.lastRun)) { return; }
                    var T = s.tpl && tplById(s.tpl);
                    addHistory({ name: s.name, sched: s.id, by: s.by, on: x, at: s.time, format: s.format, tpl: s.tpl || null, spec: T ? $.extend(true, {}, T.spec) : null, page: s.page || null, rows: T ? null : s.rows, status: 'Emailed', to: s.groups.concat(s.emails) });
                });
            }
            [
                { tpl: 'TPL-001', by: 'Anita S.', on: '2026-10-08', at: '10:12', format: 'Excel' },
                { tpl: 'TPL-002', by: 'Anita S.', on: '2026-10-10', at: '11:40', format: 'CSV' },
                { tpl: 'TPL-003', by: 'Rahul M.', on: '2026-10-10', at: '11:52', format: 'CSV' },
                { name: 'Toluna September by supplier', by: 'Rahul M.', on: '2026-10-13', at: '15:05', format: 'Excel', spec: { dims: ['supplier'], metrics: ['rec', 'appr', 'rej', 'rejPct', 'rev', 'cost', 'margin', 'mPct'], from: CUR - 1, to: CUR - 1, client: 'Toluna' } },
                { tpl: 'TPL-006', by: 'Kiran P.', on: '2026-10-14', at: '09:20', format: 'Excel' },
                { name: 'Two years by client and supplier', by: 'Rohan D.', on: '2026-10-16', at: '16:45', format: 'JSON', spec: { dims: ['month', 'client', 'supplier'], metrics: METRICS.map(function(m) { return m[0]; }), from: 0, to: CUR }, status: 'Failed', error: 'Timed out after 120 seconds. Try a shorter date range or fewer dimensions.' },
                { tpl: 'TPL-004', by: 'Rahul M.', on: '2026-10-17', at: '12:30', format: 'Excel' },
                { tpl: 'TPL-005', by: 'Rohan D.', on: '2026-10-18', at: '10:05', format: 'CSV' },
                { name: 'Mobile Pulse rejections', by: 'Kiran P.', on: TODAY, at: '09:48', format: 'CSV', spec: { dims: ['month', 'client'], metrics: ['rec', 'rej', 'rejPct', 'pay', 'absorbed'], from: CUR - 5, to: CUR, supplier: 'SUP-000005' } },
                { tpl: 'TPL-001', by: 'Anita S.', on: TODAY, at: '11:15', format: 'Excel' }
            ].forEach(function(e) {
                var T = e.tpl && tplById(e.tpl);
                addHistory($.extend({ name: T ? T.name : e.name, tpl: e.tpl || null, spec: T ? $.extend(true, {}, T.spec) : e.spec, status: 'Ready' }, e));
            });
            HISTORY.sort(function(a, b) { return (a.on + a.at).localeCompare(b.on + b.at); });
            HISTORY.forEach(function(h, i) { h.id = 'EXP-' + ('000000' + (1201 + i)).slice(-6); });
            var expSeq = 1200 + HISTORY.length;
            function expires(h) { return addDays(h.on, KEEP_DAYS); }
            /* A stored file is gone after KEEP_DAYS days */
            function state(h) { return (h.status === 'Ready' || h.status === 'Emailed') && expires(h) < TODAY ? 'Expired' : h.status; }
            function hasFile(h) { var s = state(h); return (s === 'Ready' || s === 'Emailed') && !!h.spec; }
            var STATE_CLASS = { 'Ready': 'i-paid', 'Processing': 'i-due', 'Emailed': 'i-sent', 'Failed': 'i-overdue', 'Expired': 'i-draft' };

            /* =====================================================
            SUMMARY
            ===================================================== */
            function renderSummary() {
                var month = HISTORY.filter(function(h) { return h.on.slice(0, 7) === TODAY.slice(0, 7); });
                var manual = month.filter(function(h) { return !h.sched; }).length;
                $('#sumExports').text(num(month.length)); $('#sumExportsSub').text(manual + ' manual · ' + (month.length - manual) + ' scheduled');
                var ready = HISTORY.filter(function(h) { return state(h) === 'Ready'; });
                $('#sumReady').text(num(ready.length)); $('#sumReadySub').text(ready.length ? 'oldest kept until ' + noYear(ready.map(expires).sort()[0]) : 'nothing to download');
                var act = SCHEDULES.filter(function(s) { return s.active; }), next = act.slice().sort(function(a, b) { return (nextRun(a) + a.time).localeCompare(nextRun(b) + b.time); })[0];
                $('#sumSched').text(act.length + ' of ' + SCHEDULES.length); $('#sumSchedSub').text(next ? 'next: ' + next.name + ', ' + when(nextRun(next), next.time) : 'all paused');
                var failed = HISTORY.filter(function(h) { return h.status === 'Failed' && h.on >= addDays(TODAY, -6); });
                $('#sumFailed').text(failed.length); $('#sumFailedSub').text(failed.length ? 'latest: ' + failed[failed.length - 1].name : 'none');
            }

            /* =====================================================
            REPORT TEMPLATES
            ===================================================== */
            function renderTemplates() {
                $('#tplTable tbody').html(TEMPLATES.map(function(t) {
                    var last = HISTORY.filter(function(h) { return h.tpl === t.id; }).pop(), used = SCHEDULES.filter(function(s) { return s.tpl === t.id; });
                    return '<tr data-id="' + t.id + '"><td><span class="fin-name">' + esc(t.name) + '</span><span class="sub-value">' + t.id + ' · ' + esc(t.by) + (used.length ? ' · on ' + used.length + ' schedule' + (used.length === 1 ? '' : 's') : '') + '</span></td>' +
                        '<td class="small">' + esc(containsText(t.spec)) + '<div class="sub-value">' + esc(scopeText(t.spec)) + '</div></td>' +
                        '<td class="small">' + esc(rangeText(t.spec)) + '</td><td class="small">' + t.format + '</td>' +
                        '<td class="small">' + (last ? when(last.on, last.at) + '<div class="sub-value">' + esc(last.sched ? last.sched : last.by) + '</div>' : '<div class="text-muted">never</div>') + '</td>' +
                        '<td><div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                        '<button type="button" class="dropdown-item js-tpl" data-act="export"><i class="fas fa-file-export"></i> Export Now</button>' +
                        '<button type="button" class="dropdown-item js-tpl" data-act="edit"><i class="fas fa-sliders-h"></i> Open in Builder</button>' +
                        '<button type="button" class="dropdown-item js-tpl" data-act="schedule"><i class="fas fa-clock"></i> Schedule</button>' +
                        '<button type="button" class="dropdown-item text-danger js-tpl" data-act="delete"><i class="fas fa-trash"></i> Delete</button></div></div></td></tr>';
                }).join(''));
            }
            $('#tplTable').on('click', '.js-tpl', function() {
                var t = tplById($(this).closest('tr').data('id')), k = $(this).data('act');
                if (k === 'export') { queueExport({ name: t.name, tpl: t.id, spec: $.extend(true, {}, t.spec), format: t.format }); }
                if (k === 'edit') { openBuilder(t.spec, { tpl: t, name: t.name, format: t.format }); }
                if (k === 'schedule') { openSchedule(null, t); }
                if (k === 'delete') {
                    var used = SCHEDULES.filter(function(s) { return s.tpl === t.id; });
                    if (used.length) { window.alert(t.name + ' is used by ' + used.map(function(s) { return s.id; }).join(', ') + '. Delete or change those schedules first.'); return; }
                    if (!window.confirm('Delete the template "' + t.name + '"? Past exports made from it stay in the history.')) { return; }
                    TEMPLATES.splice(TEMPLATES.indexOf(t), 1); renderTemplates();
                }
            });

            /* =====================================================
            SCHEDULED REPORTS
            ===================================================== */
            function renderSchedules() {
                $('#schedTable tbody').html(SCHEDULES.map(function(s) {
                    var T = s.tpl && tplById(s.tpl);
                    var src = s.page ? '<a href="' + s.page[0] + '">' + s.page[1] + '</a><div class="sub-value">report page</div>' : esc(T ? T.name : 'Deleted template') + '<div class="sub-value">' + (T ? esc(rangeText(T.spec)) : '') + '</div>';
                    var items = s.page ? '<a class="dropdown-item" href="' + s.page[0] + '"><i class="fas fa-external-link-alt"></i> Change on ' + s.page[1] + '</a>' : '<button type="button" class="dropdown-item js-sch" data-act="edit"><i class="fas fa-pen"></i> Edit</button>';
                    items += '<button type="button" class="dropdown-item js-sch" data-act="toggle"><i class="fas fa-' + (s.active ? 'pause' : 'play') + '"></i> ' + (s.active ? 'Pause' : 'Resume') + '</button>' +
                        '<button type="button" class="dropdown-item js-sch" data-act="run"><i class="fas fa-paper-plane"></i> Send Now</button>';
                    if (!s.page) { items += '<button type="button" class="dropdown-item text-danger js-sch" data-act="delete"><i class="fas fa-trash"></i> Delete</button>'; }
                    return '<tr data-id="' + s.id + '"><td><span class="fin-name">' + esc(s.name) + '</span><span class="sub-value">' + s.id + ' · ' + esc(s.by) + '</span></td><td class="small">' + src + '</td><td class="small">' + freqText(s) + '</td>' +
                        '<td class="small">' + esc(s.groups.concat(s.emails).join(', ')) + '</td><td class="small">' + s.format + '</td>' +
                        '<td class="small">' + (s.active ? fmtDay(nextRun(s)) : '<div class="text-muted">paused</div>') + (s.lastRun ? '<div class="sub-value">last sent ' + noYear(s.lastRun) + '</div>' : '') + '</td>' +
                        '<td><span class="status-badge ' + (s.active ? 'survey-live">Active' : 'survey-paused">Paused') + '</span></td>' +
                        '<td><div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' + items + '</div></div></td></tr>';
                }).join(''));
            }
            $('#schedTable').on('click', '.js-sch', function() {
                var s = schedById($(this).closest('tr').data('id')), k = $(this).data('act');
                if (k === 'edit') { openSchedule(s, tplById(s.tpl)); return; }
                if (k === 'toggle') { s.active = !s.active; /* In production: PATCH /api/reports/schedules/{id} */ }
                if (k === 'run') {
                    var T = s.tpl && tplById(s.tpl), now = NOW;
                    s.lastRun = TODAY;
                    addHistory({ id: 'EXP-' + ('000000' + (++expSeq)).slice(-6), name: s.name, sched: s.id, by: s.by, on: TODAY, at: now, format: s.format, tpl: s.tpl || null, spec: T ? $.extend(true, {}, T.spec) : null, page: s.page || null, rows: T ? null : s.rows, status: 'Emailed', to: s.groups.concat(s.emails) });
                    redrawHistory();
                }
                if (k === 'delete') { if (!window.confirm('Delete the schedule "' + s.name + '"? Its recipients stop getting this report.')) { return; } SCHEDULES.splice(SCHEDULES.indexOf(s), 1); }
                renderSchedules(); renderTemplates(); renderSummary();
            });

            $('#sGroups').html(GROUPS.map(function(g, i) { return '<div class="custom-control custom-checkbox custom-control-inline"><input type="checkbox" class="custom-control-input js-grp" id="grp' + i + '" value="' + g + '"><label class="custom-control-label" for="grp' + i + '">' + g + '</label></div>'; }).join(''));
            function fillDays() {
                var f = $('#sFreq').val();
                $('#sDayWrap').toggle(f !== 'daily');
                $('#sDayLabel').text(f === 'weekly' ? 'Day of week' : 'Day of month');
                $('#sDay').html(f === 'weekly' ? WEEKDAYS.map(function(d, i) { return '<option value="' + i + '">' + d + '</option>'; }).join('') : Array.apply(null, { length: 28 }).map(function(x, i) { return '<option value="' + (i + 1) + '">' + (i + 1) + '</option>'; }).join(''));
            }
            $('#sFreq').on('change', fillDays);
            var editing = null, schedTpl = null;
            function openSchedule(s, t) {
                editing = s || null; schedTpl = t;
                $('#schedTitle').text(s ? 'Edit Schedule' : 'Schedule Report'); $('#schedSub').text(t.id + ' · ' + t.name);
                $('#schedModal .is-invalid').removeClass('is-invalid');
                $('#sName').val(s ? s.name : t.name); $('#sFreq').val(s ? s.freq : 'monthly'); fillDays(); $('#sDay').val(s ? s.day : 1); $('#sTime').val(s ? s.time : '08:00');
                $('.js-grp').each(function() { this.checked = s ? s.groups.indexOf(this.value) > -1 : this.value === 'Finance'; });
                $('#sEmails').val(s ? s.emails.join(', ') : ''); $('#sFormat').val(s ? s.format : t.format);
                $('#sFilters').text(t.name + ' · ' + rangeText(t.spec) + ' · ' + scopeText(t.spec));
                $('#schedModal').modal('show');
            }
            $('#sName, #sEmails').on('input', function() { $(this).removeClass('is-invalid'); });
            $('#sSave').on('click', function() {
                var name = $.trim($('#sName').val()), groups = $('.js-grp:checked').map(function() { return this.value; }).get();
                var emails = $.trim($('#sEmails').val()) ? $('#sEmails').val().split(',').map(function(e) { return $.trim(e); }).filter(Boolean) : [];
                var bad = emails.filter(function(e) { return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); });
                $('#sName').toggleClass('is-invalid', !name);
                $('#sEmailsError').text(bad.length ? 'Check ' + bad.join(', ') + '.' : 'Pick a group or enter at least one email address.');
                $('#sEmails').toggleClass('is-invalid', bad.length > 0 || (!groups.length && !emails.length));
                if (!name || bad.length || (!groups.length && !emails.length)) { return; }
                var data = { name: name, freq: $('#sFreq').val(), day: +$('#sDay').val(), time: $('#sTime').val() || '08:00', groups: groups, emails: emails, format: $('#sFormat').val(), tpl: schedTpl.id };
                /* In production: POST or PUT /api/reports/schedules */
                if (editing) { $.extend(editing, data); } else { schedSeq += 1; SCHEDULES.push($.extend({ id: 'SCH-' + ('0000' + schedSeq).slice(-4), active: true, by: USER, lastRun: '' }, data)); }
                $('#schedModal').modal('hide');
                renderSchedules(); renderTemplates(); renderSummary();
            });

            /* =====================================================
            REPORT BUILDER
            ===================================================== */
            $('#bDims').html(DIMS.map(function(d) { return '<div class="custom-control custom-checkbox custom-control-inline"><input type="checkbox" class="custom-control-input js-dim" id="bd-' + d[0] + '" value="' + d[0] + '"><label class="custom-control-label" for="bd-' + d[0] + '">' + d[1] + '</label></div>'; }).join(''));
            $('#bMetrics').html(METRICS.map(function(m) { return '<div class="custom-control custom-checkbox custom-control-inline"><input type="checkbox" class="custom-control-input js-met" id="bm-' + m[0] + '" value="' + m[0] + '"><label class="custom-control-label" for="bm-' + m[0] + '">' + m[1].replace(' (USD)', '') + '</label></div>'; }).join(''));
            for (var mi = CUR; mi >= 0; mi--) { $('#bFrom, #bTo').append(new Option(MONTH[mi].long + (mi === CUR ? ' (to date)' : ''), mi)); }
            $.each(CLIENTS, function(c) { $('#bClient').append(new Option(c, c)); });
            $.each(SUPPLIERS, function(k, S) { $('#bSupplier').append(new Option(S.name, k)); });
            var building = null;
            function readSpec() {
                var spec = { dims: $('.js-dim:checked').map(function() { return this.value; }).get(), metrics: $('.js-met:checked').map(function() { return this.value; }).get(), from: +$('#bFrom').val(), to: +$('#bTo').val() };
                if ($('#bClient').val()) { spec.client = $('#bClient').val(); }
                if ($('#bSupplier').val()) { spec.supplier = $('#bSupplier').val(); }
                /* Keep a template's relative range ("Last month") while its months are untouched */
                if (building && building.rel && RANGES[building.rel][0] === spec.from && RANGES[building.rel][1] === spec.to) { spec.rel = building.rel; delete spec.from; delete spec.to; }
                return spec;
            }
            /* Reconciliation status is kept per client and month, so it needs both */
            function reconAllowed() { return $('#bd-month').is(':checked') && $('#bd-client').is(':checked') && !$('#bd-supplier').is(':checked'); }
            function preview() {
                var ok = reconAllowed();
                $('#bm-recon').prop('disabled', !ok); if (!ok) { $('#bm-recon').prop('checked', false); }
                $('#bm-recon').next('label').attr('title', ok ? '' : 'Needs Month and Client, without Supplier');
                var spec = readSpec(), r = rangeOf(spec);
                $('#bTo').toggleClass('is-invalid', r[0] > r[1]);
                if (!spec.dims.length || !spec.metrics.length || r[0] > r[1]) {
                    $('#bPreviewTitle').text('Preview'); $('#bPreview thead').html(''); $('#bPreview tbody').html('<tr><td class="text-center text-muted small">' + (r[0] > r[1] ? 'The To month is before the From month.' : 'Pick at least one dimension and one metric to see the rows.') + '</td></tr>');
                    return;
                }
                var t = table(spec, $('#bTotals').val() === '1'), show = t.rows.slice(0, 8);
                if (t.rows.length > 8 && $('#bTotals').val() === '1') { show.push(t.rows[t.rows.length - 1]); }
                $('#bPreviewTitle').text('Preview · ' + num(t.rows.length) + ' row' + (t.rows.length === 1 ? '' : 's') + (t.rows.length > 8 ? ', first 8 shown' : ''));
                $('#bPreview thead').html('<tr>' + t.head.map(function(h, i) { return '<th' + (i >= spec.dims.length ? ' class="num"' : '') + '>' + esc(h) + '</th>'; }).join('') + '</tr>');
                $('#bPreview tbody').html(show.map(function(row) { return '<tr>' + row.map(function(v, i) { return '<td' + (i >= spec.dims.length ? ' class="num"' : '') + '>' + (row[0] === 'Total' ? '<b>' + esc(v) + '</b>' : esc(v)) + '</td>'; }).join('') + '</tr>'; }).join('') || '<tr><td colspan="' + t.head.length + '" class="text-center text-muted small">No completes for these filters.</td></tr>');
            }
            function openBuilder(spec, opts) {
                opts = opts || {}; building = { tpl: opts.tpl || null, rel: spec.rel || null };
                var r = rangeOf(spec);
                $('#bTitle').text(opts.tpl ? opts.tpl.name : 'New Export');
                $('#bName').val(opts.name || '').removeClass('is-invalid'); $('#bFormat').val(opts.format || 'CSV'); $('#bTotals').val('1');
                $('.js-dim').each(function() { this.checked = spec.dims.indexOf(this.value) > -1; });
                $('.js-met').each(function() { this.checked = spec.metrics.indexOf(this.value) > -1; });
                $('#bFrom').val(r[0]); $('#bTo').val(r[1]); $('#bClient').val(spec.client || ''); $('#bSupplier').val(spec.supplier || '');
                $('#bSaveTpl').html('<i class="fas fa-save"></i> ' + (opts.tpl && opts.tpl.by === USER ? 'Update Template' : 'Save as Template'));
                $('#bDimsError, #bMetricsError').hide();
                preview();
                $('#buildModal').modal('show');
            }
            $('#buildModal').on('change', '.js-dim, .js-met, select', preview);
            $('#bName').on('input', function() { $(this).removeClass('is-invalid'); });
            function validSpec() {
                var spec = readSpec(), r = rangeOf(spec), name = $.trim($('#bName').val());
                $('#bName').toggleClass('is-invalid', !name);
                $('#bDimsError').toggle(!spec.dims.length); $('#bMetricsError').toggle(!spec.metrics.length);
                return name && spec.dims.length && spec.metrics.length && r[0] <= r[1] ? { name: name, spec: spec } : null;
            }
            $('#newExport').on('click', function() { openBuilder({ dims: ['month', 'client'], metrics: ['rec', 'rev', 'cost', 'margin'], rel: 'mtd' }, { name: 'Custom export' }); });
            $('#bSaveTpl').on('click', function() {
                var v = validSpec(); if (!v) { return; }
                var t = building.tpl;
                /* In production: POST or PUT /api/reports/templates */
                if (t && t.by === USER) { t.name = v.name; t.spec = v.spec; t.format = $('#bFormat').val(); }
                else { tplSeq += 1; t = { id: 'TPL-' + ('000' + tplSeq).slice(-3), name: v.name, by: USER, format: $('#bFormat').val(), spec: v.spec }; TEMPLATES.push(t); building.tpl = t; }
                $('#bTitle').text(t.name); $('#bSaveTpl').html('<i class="fas fa-save"></i> Update Template');
                renderTemplates();
            });
            $('#bExport').on('click', function() {
                var v = validSpec(); if (!v) { return; }
                var t = building.tpl, same = t && JSON.stringify(t.spec) === JSON.stringify(v.spec);
                queueExport({ name: v.name, tpl: same ? t.id : null, spec: v.spec, format: $('#bFormat').val(), totals: $('#bTotals').val() === '1' });
                $('#buildModal').modal('hide');
            });

            /* =====================================================
            EXPORTS: queued, then ready to download
            ===================================================== */
            function queueExport(o) {
                var now = NOW;
                var h = addHistory($.extend({ id: 'EXP-' + ('000000' + (++expSeq)).slice(-6), by: USER, on: TODAY, at: now, status: 'Processing' }, o));
                /* In production: POST /api/exports, then poll GET /api/exports/{id} until the file is ready */
                setTimeout(function() { h.status = 'Ready'; redrawHistory(); }, 1500);
                redrawHistory(); renderTemplates();
            }
            function save(blob, name) {
                var url = URL.createObjectURL(blob), link = document.createElement('a');
                link.href = url; link.download = name;
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            }
            function download(h) {
                var t = table(h.spec, h.totals !== false), base = 'hbg-' + h.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + h.on;
                /* In production: GET /api/exports/{id}/file, which also writes the download to the Audit Log */
                if (h.format === 'CSV') { save(new Blob([[t.head].concat(t.rows).map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n')], { type: 'text/csv;charset=utf-8;' }), base + '.csv'); }
                else if (h.format === 'Excel') {
                    var html = '<html><head><meta charset="utf-8"></head><body><table>' + [t.head].concat(t.rows).map(function(row, i) { return '<tr>' + row.map(function(v) { return (i ? '<td>' : '<th>') + esc(v) + (i ? '</td>' : '</th>'); }).join('') + '</tr>'; }).join('') + '</table></body></html>';
                    save(new Blob(['﻿' + html], { type: 'application/vnd.ms-excel' }), base + '.xls');
                } else {
                    var rows = t.rows.map(function(row) { var o = {}; t.head.forEach(function(k, i) { o[k] = i >= h.spec.dims.length && row[i] !== '' && !isNaN(row[i]) ? +row[i] : row[i]; }); return o; });
                    save(new Blob([JSON.stringify({ export: h.id, name: h.name, range: rangeText(h.spec), generated: h.on + 'T' + h.at, rows: rows }, null, 2)], { type: 'application/json' }), base + '.json');
                }
            }

            /* =====================================================
            EXPORT HISTORY
            ===================================================== */
            var hist = $('#histTable').DataTable({
                data: HISTORY,
                pageLength: 10,
                lengthChange: false,
                autoWidth: false,
                order: [[4, 'desc']],
                columns: [
                    { data: 'name', render: function(d, t, x) {
                        if (t !== 'display') { return [x.id, d, x.sched, x.tpl, x.by].join(' '); }
                        return '<span class="fin-name">' + esc(d) + '</span><span class="sub-value">' + x.id + (x.tpl ? ' · ' + x.tpl : (x.page ? ' · ' + x.page[1] : ' · custom')) + '</span>'; } },
                    { data: 'id', orderable: false, render: function(d, t, x) {
                        if (!x.spec) { return t === 'display' ? '<div class="small">The report as on its page</div><div class="sub-value">with the schedule\'s saved period and filters</div>' : x.page[1]; }
                        return t === 'display' ? '<div class="small">' + esc(containsText(x.spec)) + '</div><div class="sub-value">' + esc(rangeText(x.spec)) + ' · ' + esc(scopeText(x.spec)) + '</div>' : containsText(x.spec); } },
                    { data: 'format', render: function(d, t) { return t === 'display' ? '<span class="small">' + d + '</span>' : d; } },
                    { data: 'rows', className: 'num', render: function(d, t, x) { return t === 'display' ? (x.status === 'Failed' ? '<span class="text-muted">-</span>' : num(d)) : d; } },
                    { data: 'on', render: function(d, t, x) {
                        if (t !== 'display') { return d + ' ' + x.at + ' ' + x.id; }
                        return '<div class="small">' + when(d, x.at) + '</div><div class="sub-value">' + (x.sched ? 'schedule ' + x.sched : esc(x.by)) + '</div>'; } },
                    { data: 'status', render: function(d, t, x) {
                        var s = state(x);
                        if (t !== 'display') { return s; }
                        var sub = s === 'Failed' ? x.error : (s === 'Expired' ? 'removed ' + noYear(expires(x)) : (s === 'Processing' ? 'building the file' : (s === 'Emailed' ? 'to ' + x.to.join(', ') : 'kept until ' + noYear(expires(x)))));
                        return '<div class="status-badge ' + STATE_CLASS[s] + '">' + s + '</div><div class="sub-value"> ' + esc(sub) + '</div>'; } },
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, x) {
                        if (t !== 'display') { return ''; }
                        var s = state(x), items = '';
                        if (hasFile(x)) { items += '<button type="button" class="dropdown-item js-h" data-act="download"><i class="fas fa-file-download"></i> Download</button>'; }
                        if (x.spec && s !== 'Processing') { items += '<button type="button" class="dropdown-item js-h" data-act="rerun"><i class="fas fa-redo"></i> ' + (s === 'Failed' ? 'Try Again' : 'Run Again') + '</button><button type="button" class="dropdown-item js-h" data-act="builder"><i class="fas fa-sliders-h"></i> Open in Builder</button>'; }
                        if (x.page) { items += '<a class="dropdown-item" href="' + x.page[0] + '"><i class="fas fa-external-link-alt"></i> Open ' + x.page[1] + '</a>'; }
                        if (s !== 'Processing' && !x.sched) { items += '<button type="button" class="dropdown-item text-danger js-h" data-act="delete"><i class="fas fa-trash"></i> Delete</button>'; }
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' + items + '</div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No exports yet.',
                    zeroRecords: 'No exports match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ exports',
                    infoEmpty: 'Showing 0 exports',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            function redrawHistory() { hist.clear().rows.add(HISTORY).draw(false); renderSummary(); }
            $('#histTable').on('click', '.js-h', function() {
                var x = hist.row($(this).closest('tr')).data(), k = $(this).data('act');
                if (k === 'download') { download(x); }
                if (k === 'rerun') { queueExport({ name: x.name, tpl: x.tpl, spec: $.extend(true, {}, x.spec), format: x.format, totals: x.totals }); }
                if (k === 'builder') { openBuilder(x.spec, { tpl: x.tpl ? tplById(x.tpl) : null, name: x.name, format: x.format }); }
                if (k === 'delete') { if (!window.confirm('Delete ' + x.id + ' "' + x.name + '" and its file?')) { return; } HISTORY.splice(HISTORY.indexOf(x), 1); redrawHistory(); renderTemplates(); }
            });
            $.fn.dataTable.ext.search.push(function(settings, data, index, x) {
                if (settings.nTable.id !== 'histTable') { return true; }
                var st = $('#statusFilter').val(), fm = $('#formatFilter').val(), src = $('#sourceFilter').val();
                return (!st || state(x) === st) && (!fm || x.format === fm) && (!src || (src === 'schedule') === !!x.sched);
            });
            $('#statusFilter, #formatFilter, #sourceFilter').on('change', function() { hist.draw(); });
            var searchTimer;
            $('#histSearch').on('input', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { hist.search(v).draw(); }, 300); });
            $('#searchBtn').on('click', function() { hist.search($('#histSearch').val()).draw(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#histSearch').val(''); $('#statusFilter, #formatFilter, #sourceFilter').val(''); hist.search('').draw(); });

            /* Deep links: ?status=Failed, ?template=TPL-004 opens it in the builder */
            var params = new URLSearchParams(window.location.search);
            if (STATE_CLASS[params.get('status')]) { $('#statusFilter').val(params.get('status')); hist.draw(); }
            renderSummary(); renderTemplates(); renderSchedules();
            if (tplById(params.get('template'))) { var T0 = tplById(params.get('template')); openBuilder(T0.spec, { tpl: T0, name: T0.name, format: T0.format }); }
        });
    </script>

<?php include("../footer.php") ?>
