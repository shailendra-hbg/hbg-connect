<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list survey-performance">

            <!-- CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-chart-line"></i> </div>
                        <div>
                            <div class="survey-title-row">
                                <h6 class="client-name mb-0">Survey Performance <span id="hdrStatus"></span></h6>
                            </div>
                            <div class="client-meta survey-meta-line" id="hdrMeta"></div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <a href="#" id="backLink" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-arrow-left"></i> Back to Details
                        </a>
                        <button type="button" class="btn btn-primary border-radius btn-sm" id="exportCsv">
                            <i class="fas fa-file-export"></i> Export CSV
                        </button>
                    </div>
                </div>
            </div>

            <!-- FILTERS -->
            <div class="card payslip-card position-relative flex-fill p-3 custom-card">
                <div class="perf-filters">
                    <div class="form-group">
                        <label for="fSupplier">Supplier</label>
                        <select id="fSupplier" class="custom-select custom-select-sm"><option value="">All suppliers</option></select>
                    </div>
                    <div class="form-group">
                        <label for="fRange">Date Range</label>
                        <select id="fRange" class="custom-select custom-select-sm">
                            <option value="all">Whole field period</option>
                            <option value="14">Last 14 days</option>
                            <option value="7">Last 7 days</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <button type="button" class="btn btn-primary border-radius" id="resetFilters"><i class="fas fa-undo"></i> Reset</button>
                    </div>
                    <div class="f-note" id="filterNote"></div>
                </div>
            </div>

            <div id="perfBody">

                <!-- KPIs (PRD 11.8.1 Survey Performance: traffic, starts, completes, conversion, IR, LOI, quality, revenue, cost, margin) -->
                <div class="row" id="perfKpis"></div>

                <div class="row">
                    <div class="col-lg-8 perf-section">
                        <div class="card payslip-card position-relative flex-fill p-3 custom-card h-100 mb-0">
                            <div class="chart-title">Daily Starts and Completes</div>
                            <div class="chart-sub" id="trendSub"></div>
                            <div class="chart-legend"><span class="swatch" style="background:#3f4bb0"></span>Starts <span class="swatch" style="background:#2a9d88"></span>Completes</div>
                            <div class="chart-wrap"><canvas id="trendChart" aria-label="Daily starts and completes" role="img"></canvas></div>
                        </div>
                    </div>
                    <div class="col-lg-4 perf-section">
                        <div class="card payslip-card position-relative flex-fill p-3 custom-card h-100 mb-0">
                            <div class="chart-title">Outcomes</div>
                            <div class="chart-sub">Share of starts, by HBG status</div>
                            <table class="table detail-table" id="outcomeTable">
                                <thead><tr><th>Status</th><th class="text-right">Count</th><th style="width:45%">Share</th></tr></thead>
                                <tbody></tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div class="row">
                    <div class="col-lg-8 perf-section">
                        <div class="card payslip-card position-relative flex-fill p-3 custom-card h-100 mb-0">
                            <div class="chart-title">Completes vs Target Pace</div>
                            <div class="chart-sub" id="paceSub"></div>
                            <div class="chart-legend"><span class="swatch" style="background:#2a9d88"></span>Cumulative completes <span class="swatch" style="background:#8a8b8b"></span>Even pace to target</div>
                            <div class="chart-wrap"><canvas id="paceChart" aria-label="Cumulative completes against even pace" role="img"></canvas></div>
                        </div>
                    </div>
                    <div class="col-lg-4 perf-section">
                        <div class="card payslip-card position-relative flex-fill p-3 custom-card h-100 mb-0">
                            <div class="chart-title">Bid vs Actual</div>
                            <div class="chart-sub">What the client was quoted against what fieldwork shows</div>
                            <table class="table detail-table bench-table" id="benchTable">
                                <thead><tr><th>Metric</th><th class="text-right">Bid</th><th class="text-right">Actual</th><th class="text-right"></th></tr></thead>
                                <tbody></tbody>
                            </table>
                            <div class="small text-muted mt-2" id="benchNote"></div>
                        </div>
                    </div>
                </div>

                <!-- SUPPLIER PERFORMANCE -->
                <div class="card payslip-card position-relative flex-fill p-3 custom-card perf-section">
                    <div class="d-flex justify-content-between align-items-center flex-wrap mb-2">
                        <div>
                            <div class="section-heading mb-0">Supplier Performance</div>
                            <div class="section-subtitle">Traffic, quality and commercials per supplier</div>
                        </div>
                        <a href="#" class="btn btn-light-custom btn-sm" id="eligLink"><i class="fas fa-user-check"></i> Supplier Eligibility</a>
                    </div>
                    <div class="table-responsive">
                        <table class="table detail-table sup-perf">
                            <thead><tr><th>Supplier</th><th class="text-right">Starts</th><th class="text-right">Completes</th><th class="text-right">Conversion</th><th class="text-right">Median LOI</th><th class="text-right">Quality Terms</th><th class="text-right">Supplier CPI</th><th class="text-right">Cost</th><th class="text-right">Revenue</th><th class="text-right">Margin</th><th>Share of Completes</th></tr></thead>
                            <tbody id="supBody"></tbody>
                            <tfoot id="supFoot"></tfoot>
                        </table>
                    </div>
                </div>

                <div class="row">
                    <!-- QUALITY -->
                    <div class="col-lg-5 perf-section">
                        <div class="card payslip-card position-relative flex-fill p-3 custom-card h-100 mb-0">
                            <div class="chart-title">Quality Terminations</div>
                            <div class="chart-sub" id="qualitySub"></div>
                            <table class="table detail-table" id="qualityTable">
                                <thead><tr><th>Reason</th><th class="text-right">Count</th><th style="width:45%">Share</th></tr></thead>
                                <tbody></tbody>
                            </table>
                        </div>
                    </div>
                    <!-- DAILY TABLE -->
                    <div class="col-lg-7 perf-section">
                        <div class="card payslip-card position-relative flex-fill p-3 custom-card h-100 mb-0">
                            <div class="chart-title">Daily Breakdown</div>
                            <div class="chart-sub">Newest day first</div>
                            <div class="daily-wrap">
                                <table class="table detail-table" id="dailyTable">
                                    <thead><tr><th>Date</th><th class="text-right">Starts</th><th class="text-right">Completes</th><th class="text-right">Conversion</th><th class="text-right">Revenue</th><th class="text-right">Margin</th></tr></thead>
                                    <tbody></tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO)
            In production: GET /api/surveys/{id}/performance?supplier=&from=&to=
            ===================================================== */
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
            var TODAY = '2026-10-19';
            var QUALITY_REASONS = ['Speeder', 'Straightliner', 'Duplicate', 'Geo mismatch', 'Fraud score'];

            /* SUR-000001 matches the sample on Survey Details */
            var FULL = {
                'SUR-000001': {
                    medianLoi: 13.4,
                    outcomes: { 'Complete': 412, 'Terminate': 980, 'Quota Full': 96, 'Quality Term': 41, 'Dropout': 210 },
                    quality: [15, 9, 7, 6, 4],
                    /* id, name, supplier CPI, starts, completes, median LOI, quality terms */
                    suppliers: [
                        ['SUP-000001', 'Panel Network Global', 2.10, 870, 214, 13.1, 18],
                        ['SUP-000002', 'Insight Supply Ltd.', 2.25, 520, 121, 14.0, 14],
                        ['SUP-000007', 'HBG Owned Panel', 1.50, 349, 77, 13.2, 9]
                    ],
                    daily: {
                        starts: [15, 22, 28, 35, 96, 118, 124, 131, 109, 88, 140, 152, 147, 133, 120, 102, 95, 84],
                        completes: [1, 2, 3, 4, 21, 27, 30, 33, 25, 20, 34, 38, 36, 33, 30, 24, 23, 28]
                    }
                }
            };

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function money(v, dp) { dp = dp == null ? 2 : dp; return '$' + Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
            function pct(a, b, dp) { return b ? (a / b * 100).toFixed(dp == null ? 1 : dp) + '%' : '—'; }
            function badge(s) { return '<span class="status-badge survey-' + s.toLowerCase() + '">' + s + '</span>'; }
            /* Local date parts, not toISOString(): in time zones ahead of UTC (such as India) toISOString() returns the previous day */
            function ymd(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
            function addDays(d, n) { var x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); return ymd(x); }
            function dayLabel(d) { return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); }
            function daysBetween(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000); }
            function bar(p, color) { return '<div class="d-flex align-items-center"><div class="progress quota-bar flex-fill mt-0 mr-2" style="min-width:60px"><div class="progress-bar" style="width:' + Math.min(100, p) + '%;background:' + color + '"></div></div><span class="small">' + p.toFixed(1) + '%</span></div>'; }

            /* =====================================================
            LOAD
            ===================================================== */
            var params = new URLSearchParams(window.location.search);
            var id = BASICS[params.get('id')] ? params.get('id') : 'SUR-000001';
            var b = BASICS[id];
            var S = { id: id, name: b[0], client: b[1], country: b[5], cpi: b[7], loi: b[8], ir: b[9], required: b[10], completes: b[11], status: b[13], source: b[14], start: b[15], end: b[16] };

            /* Field days run from the start date to today (or the end date if earlier) */
            var lastDay = S.end < TODAY ? S.end : TODAY;
            var DAYS = [];
            if (S.start <= lastDay) { for (var d = S.start; d <= lastDay; d = addDays(d, 1)) { DAYS.push(d); } }

            /* Build a demo record for surveys without a full sample (same formulas as Survey Details) */
            function spread(total, n, phase) {
                var w = [], sum = 0, out = [], used = 0;
                for (var i = 0; i < n; i++) { w.push(1 + 0.25 * Math.sin(i * 0.9 + phase)); sum += w[i]; }
                for (var j = 0; j < n; j++) { out.push(j === n - 1 ? total - used : Math.round(total * w[j] / sum)); used += out[j]; }
                return out;
            }
            function derive() {
                var comp = S.completes, starts = comp ? Math.round(comp / (S.ir / 100 * 0.82)) : 0;
                var term = Math.round((starts - comp) * 0.72), qf = Math.round((starts - comp) * 0.08), ql = Math.round((starts - comp) * 0.04);
                var drop = Math.max(0, starts - comp - term - qf - ql);
                var supCpi = +(S.cpi * 0.64).toFixed(2), c1 = Math.round(comp * 0.6), s1 = Math.round(starts * 0.6), q1 = Math.round(ql * 0.6);
                var loi = comp ? +(S.loi * 1.08).toFixed(1) : null;
                return {
                    medianLoi: loi,
                    outcomes: { 'Complete': comp, 'Terminate': term, 'Quota Full': qf, 'Quality Term': ql, 'Dropout': drop },
                    quality: [0.36, 0.22, 0.17, 0.15, 0.10].map(function(f, i, a) { return i === a.length - 1 ? ql - Math.round(ql * 0.36) - Math.round(ql * 0.22) - Math.round(ql * 0.17) - Math.round(ql * 0.15) : Math.round(ql * f); }),
                    suppliers: comp || starts ? [
                        ['SUP-000001', 'Panel Network Global', supCpi, s1, c1, loi, q1],
                        ['SUP-000002', 'Insight Supply Ltd.', +(supCpi * 1.08).toFixed(2), starts - s1, comp - c1, loi ? +(loi + 0.6).toFixed(1) : null, ql - q1]
                    ] : [],
                    daily: { starts: DAYS.length ? spread(starts, DAYS.length, 0) : [], completes: DAYS.length ? spread(comp, DAYS.length, 0) : [] }
                };
            }
            var P = FULL[id] || derive();
            /* Keep the sample's daily series aligned to the field days */
            if (P.daily.starts.length !== DAYS.length) {
                var st = 0, co = 0;
                $.each(P.daily.starts, function(i, v) { st += v; }); $.each(P.daily.completes, function(i, v) { co += v; });
                P.daily = { starts: DAYS.length ? spread(st, DAYS.length, 0) : [], completes: DAYS.length ? spread(co, DAYS.length, 0) : [] };
            }
            var TOTAL_STARTS = 0; $.each(P.outcomes, function(k, v) { TOTAL_STARTS += v; });

            document.title = 'Performance · ' + S.name + ' | HBG Connect';
            $('#hdrStatus').html(badge(S.status));
            $('#hdrMeta').html('<span><strong>' + S.id + '</strong></span><span>' + esc(S.name) + '</span><span>' + esc(S.client) + '</span><span>' + S.country + '</span><span>' + S.start + ' to ' + S.end + '</span>');
            $('#backLink').attr('href', 'survey-details.php?id=' + S.id);
            $('#eligLink').attr('href', 'supplier-eligibility.php?id=' + S.id);
            $.each(P.suppliers, function(i, x) { $('#fSupplier').append(new Option(x[1], x[0])); });

            /* =====================================================
            FILTERED VIEW
            Supplier filter scales outcomes and daily traffic by that supplier's share.
            Date range filter applies to the daily charts and table.
            ===================================================== */
            function view() {
                var sid = $('#fSupplier').val(), range = $('#fRange').val();
                var sup = sid ? P.suppliers.filter(function(x) { return x[0] === sid; })[0] : null;
                var shareS = sup ? (TOTAL_STARTS ? sup[3] / TOTAL_STARTS : 0) : 1;
                var shareC = sup ? (S.completes ? sup[4] / S.completes : 0) : 1;
                var outcomes = {};
                if (sup) {
                    var rest = sup[3] - sup[4] - sup[6], other = TOTAL_STARTS - S.completes - P.outcomes['Quality Term'];
                    $.each(P.outcomes, function(k, v) {
                        if (k === 'Complete') { outcomes[k] = sup[4]; }
                        else if (k === 'Quality Term') { outcomes[k] = sup[6]; }
                        else { outcomes[k] = other ? Math.round(rest * v / other) : 0; }
                    });
                } else { outcomes = $.extend({}, P.outcomes); }
                var starts = 0; $.each(outcomes, function(k, v) { starts += v; });
                var from = range === 'all' ? 0 : Math.max(0, DAYS.length - (+range));
                var days = DAYS.slice(from), ds = P.daily.starts.slice(from).map(function(v) { return Math.round(v * shareS); }), dc = P.daily.completes.slice(from).map(function(v) { return Math.round(v * shareC); });
                var cumBase = 0; for (var i = 0; i < from; i++) { cumBase += Math.round(P.daily.completes[i] * shareC); }
                var sups = sup ? [sup] : P.suppliers;
                var cost = sups.reduce(function(t, x) { return t + x[2] * x[4]; }, 0), completes = outcomes['Complete'];
                var quality = P.quality.map(function(v) { return sup ? Math.round(v * (P.outcomes['Quality Term'] ? sup[6] / P.outcomes['Quality Term'] : 0)) : v; });
                return {
                    sup: sup, outcomes: outcomes, starts: starts, completes: completes, cost: cost, revenue: completes * S.cpi,
                    loi: sup ? sup[5] : P.medianLoi, days: days, ds: ds, dc: dc, cumBase: cumBase, from: from,
                    required: sup ? Math.round(S.required * shareC) : S.required, quality: quality
                };
            }

            /* =====================================================
            RENDER
            ===================================================== */
            function renderKpis(v) {
                var term = v.outcomes['Terminate'] || 0, actualIr = v.completes + term ? v.completes / (v.completes + term) * 100 : 0;
                var ql = v.outcomes['Quality Term'] || 0, m = v.revenue - v.cost;
                var kpis = [
                    ['Starts', num(v.starts), 'all entries to date'],
                    ['Completes', num(v.completes), v.sup ? pct(v.completes, S.completes, 0) + ' of survey completes' : pct(v.completes, S.required, 0) + ' of ' + num(S.required) + ' target'],
                    ['Conversion', pct(v.completes, v.starts), 'completes / starts'],
                    ['Actual IR', v.starts ? actualIr.toFixed(1) + '%' : '—', 'bid ' + S.ir + '%'],
                    ['Median LOI', v.loi ? v.loi + ' min' : '—', 'bid ' + S.loi + ' min'],
                    ['Quality Terms', num(ql), v.starts ? pct(ql, v.starts) + ' of starts' : '—'],
                    ['Revenue', money(v.revenue, 0), money(S.cpi) + ' client CPI'],
                    ['Margin', money(m, 0), v.revenue ? pct(m, v.revenue) + ' · cost ' + money(v.cost, 0) : 'no completes yet']
                ];
                $('#perfKpis').html(kpis.map(function(k) { return '<div class="col-xl-3 col-md-6"><div class="card payslip-card position-relative flex-fill p-3 summary-card"><div class="class="card-body p-0""><div class="summary-label">' + k[0] + '</div><div class="summary-value">' + k[1] + '</div><div class="summary-change">' + k[2] + '</div></div></div></div>'; }).join(''));
            }
            function renderOutcomes(v) {
                $('#outcomeTable tbody').html($.map(v.outcomes, function(c, k) {
                    return '<tr><td>' + k + '</td><td class="text-right">' + num(c) + '</td><td>' + bar(v.starts ? c / v.starts * 100 : 0, '#3f4bb0') + '</td></tr>';
                }).join(''));
                var ql = v.outcomes['Quality Term'] || 0;
                $('#qualitySub').text(num(ql) + ' respondents removed by HBG quality checks' + (v.sup ? ' for ' + v.sup[1] : ''));
                $('#qualityTable tbody').html(ql ? QUALITY_REASONS.map(function(r, i) {
                    return '<tr><td>' + r + '</td><td class="text-right">' + num(v.quality[i]) + '</td><td>' + bar(v.quality[i] / ql * 100, '#3f4bb0') + '</td></tr>';
                }).join('') : '<tr><td colspan="3" class="text-center text-muted">No quality terminations</td></tr>');
            }
            function renderBench(v) {
                var term = v.outcomes['Terminate'] || 0, ir = v.completes + term ? v.completes / (v.completes + term) * 100 : null;
                var expConv = S.ir * 0.82, conv = v.starts ? v.completes / v.starts * 100 : null;
                function row(label, bid, act, unit, higherIsBetter) {
                    if (act == null) { return '<tr><td>' + label + '</td><td class="text-right">' + bid + unit + '</td><td class="text-right">—</td><td class="text-right"><span class="delta flat">no data</span></td></tr>'; }
                    var diff = act - bid, rel = bid ? diff / bid * 100 : 0, good = higherIsBetter ? diff >= 0 : diff <= 0;
                    var cls = Math.abs(rel) < 5 ? 'flat' : (good ? 'good' : 'bad');
                    return '<tr><td>' + label + '</td><td class="text-right">' + bid + unit + '</td><td class="text-right">' + act.toFixed(1) + unit + '</td><td class="text-right"><span class="delta ' + cls + '">' + (diff > 0 ? '+' : '') + rel.toFixed(0) + '%</span></td></tr>';
                }
                $('#benchTable tbody').html(row('Incidence rate', S.ir, ir, '%', true) + row('Length of interview', S.loi, v.loi, ' min', false) + row('Conversion', +expConv.toFixed(1), conv, '%', true));
                var notes = [];
                if (ir != null && ir < S.ir * 0.85) { notes.push('IR is more than 15% below bid. Consider a CPI change request with the client.'); }
                if (v.loi && v.loi > S.loi * 1.2) { notes.push('LOI is more than 20% over bid.'); }
                $('#benchNote').html(notes.length ? '<i class="fas fa-exclamation-triangle text-warning mr-1"></i>' + notes.join(' ') : 'Expected conversion assumes 82% of qualified starts complete.');
            }
            function renderSuppliers(v) {
                var rows = v.sup ? [v.sup] : P.suppliers;
                if (!rows.length) {
                    $('#supBody').html('<tr><td colspan="11" class="text-center text-muted">No supplier traffic yet</td></tr>'); $('#supFoot').empty(); return;
                }
                var tot = rows.reduce(function(t, x) { return { s: t.s + x[3], c: t.c + x[4], q: t.q + x[6], cost: t.cost + x[2] * x[4] }; }, { s: 0, c: 0, q: 0, cost: 0 });
                $('#supBody').html(rows.map(function(x) {
                    var cost = x[2] * x[4], rev = S.cpi * x[4], qr = x[3] ? x[6] / x[3] * 100 : 0;
                    return '<tr><td><a href="../supplier/supplier-details.php?id=' + x[0] + '"><strong>' + esc(x[1]) + '</strong></a><div class="sub-value">' + x[0] + '</div></td>' +
                        '<td class="text-right">' + num(x[3]) + '</td><td class="text-right">' + num(x[4]) + '</td><td class="text-right">' + pct(x[4], x[3]) + '</td>' +
                        '<td class="text-right">' + (x[5] ? x[5] + ' min' : '—') + '</td>' +
                        '<td class="text-right"><span class="' + (qr > 3 ? 'q-high' : '') + '">' + num(x[6]) + '</span><div class="sub-value">' + (x[3] ? qr.toFixed(1) + '%' : '—') + '</div></td>' +
                        '<td class="text-right">' + money(x[2]) + '</td><td class="text-right">' + money(cost, 0) + '</td><td class="text-right">' + money(rev, 0) + '</td>' +
                        '<td class="text-right ' + (rev - cost > 0 ? 'text-success' : 'text-muted') + '">' + (x[4] ? pct(rev - cost, rev) : '—') + '</td>' +
                        '<td><div class="share-bar"><div class="progress"><div class="progress-bar" style="width:' + (S.completes ? x[4] / S.completes * 100 : 0) + '%"></div></div><span class="small">' + pct(x[4], S.completes, 0) + '</span></div></td></tr>';
                }).join(''));
                var rev = S.cpi * tot.c;
                $('#supFoot').html(rows.length > 1 ? '<tr><td>Total</td><td class="text-right">' + num(tot.s) + '</td><td class="text-right">' + num(tot.c) + '</td><td class="text-right">' + pct(tot.c, tot.s) + '</td><td></td>' +
                    '<td class="text-right">' + num(tot.q) + '</td><td class="text-right">' + (tot.c ? money(tot.cost / tot.c) : '—') + '</td><td class="text-right">' + money(tot.cost, 0) + '</td><td class="text-right">' + money(rev, 0) + '</td>' +
                    '<td class="text-right">' + (tot.c ? pct(rev - tot.cost, rev) : '—') + '</td><td></td></tr>' : '');
            }
            function renderDaily(v) {
                var avgCpi = v.completes ? v.cost / v.completes : 0;
                $('#dailyTable tbody').html(v.days.length ? v.days.map(function(d, i) {
                    var rev = v.dc[i] * S.cpi, m = rev - v.dc[i] * avgCpi;
                    return '<tr><td>' + dayLabel(d) + '</td><td class="text-right">' + num(v.ds[i]) + '</td><td class="text-right">' + num(v.dc[i]) + '</td><td class="text-right">' + pct(v.dc[i], v.ds[i]) + '</td><td class="text-right">' + money(rev, 0) + '</td><td class="text-right">' + money(m, 0) + '</td></tr>';
                }).reverse().join('') : '<tr><td colspan="6" class="text-center text-muted">No field days yet</td></tr>');
            }

            /* Charts (Chart.js 4) */
            var trendChart = null, paceChart = null;
            var AXES = {
                x: { grid: { display: false }, ticks: { color: '#8a8b8b', font: { size: 11 }, maxRotation: 0, autoSkipPadding: 12 } },
                y: { beginAtZero: true, border: { display: false }, grid: { color: '#eef0f2' }, ticks: { color: '#8a8b8b', font: { size: 11 }, maxTicksLimit: 5 } }
            };
            function opts() {
                return { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
                    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#202654', padding: 10, boxPadding: 4 } }, scales: $.extend(true, {}, AXES) };
            }
            function line(label, data, color, dash) {
                return { label: label, data: data, borderColor: color, backgroundColor: color, borderWidth: 2, borderDash: dash || [], tension: 0.3, pointRadius: 0, pointHoverRadius: 5, pointHitRadius: 12 };
            }
            function renderCharts(v) {
                var labels = v.days.map(dayLabel);
                $('#trendSub').text(v.days.length ? labels[0] + ' to ' + labels[labels.length - 1] + (v.sup ? ' · ' + v.sup[1] : '') : 'No field days yet');
                /* Even pace: target spread over the whole field period */
                var total = daysBetween(S.start, S.end) + 1, cum = v.cumBase, cumData = [], paceData = [];
                $.each(v.days, function(i, d) {
                    cum += v.dc[i]; cumData.push(cum);
                    paceData.push(Math.round(v.required * (daysBetween(S.start, d) + 1) / total));
                });
                var behind = cumData.length ? paceData[paceData.length - 1] - cumData[cumData.length - 1] : 0;
                $('#paceSub').text(!cumData.length ? 'No field days yet' : (behind > 0 ? num(behind) + ' completes behind even pace' : num(-behind) + ' completes ahead of even pace') + ' for ' + num(v.required) + ' completes by ' + dayLabel(S.end));
                if (typeof Chart === 'undefined') { $('.chart-wrap').html('<div class="text-muted small">Chart.js is not loaded.</div>'); return; }
                if (trendChart) { trendChart.destroy(); }
                if (paceChart) { paceChart.destroy(); }
                trendChart = new Chart(document.getElementById('trendChart'), { type: 'line', data: { labels: labels, datasets: [line('Starts', v.ds, '#3f4bb0'), line('Completes', v.dc, '#2a9d88')] }, options: opts() });
                paceChart = new Chart(document.getElementById('paceChart'), { type: 'line', data: { labels: labels, datasets: [line('Cumulative completes', cumData, '#2a9d88'), line('Even pace', paceData, '#8a8b8b', [5, 4])] }, options: opts() });
            }

            function render() {
                if (!DAYS.length && !TOTAL_STARTS) {
                    $('#perfBody').html('<div class="card payslip-card p-3 custom-card"><div class="perf-empty"><i class="fas fa-chart-line"></i>This survey has not started fieldwork yet. Performance shows here once suppliers send traffic' + (S.start > TODAY ? ' (field start ' + dayLabel(S.start) + ').' : '.') + '</div></div>');
                    $('#fSupplier, #fRange, #resetFilters, #exportCsv').prop('disabled', true);
                    return;
                }
                var v = view();
                renderKpis(v); renderOutcomes(v); renderBench(v); renderSuppliers(v); renderDaily(v); renderCharts(v);
                var parts = [];
                if (v.sup) { parts.push(v.sup[1]); }
                if ($('#fRange').val() !== 'all') { parts.push('daily charts show the last ' + $('#fRange').val() + ' days'); }
                $('#filterNote').text(parts.length ? 'Showing ' + parts.join(', ') : 'Showing all suppliers to date');
            }
            $('#fSupplier, #fRange').on('change', render);
            $('#resetFilters').on('click', function() { $('#fSupplier').val(''); $('#fRange').val('all'); render(); });

            /* =====================================================
            EXPORT
            ===================================================== */
            function csvCell(v) { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
            $('#exportCsv').on('click', function() {
                var v = view(), rows = [['Survey', S.id, S.name], [], ['Supplier ID', 'Supplier', 'Starts', 'Completes', 'Conversion %', 'Median LOI', 'Quality Terms', 'Supplier CPI', 'Cost', 'Revenue']];
                $.each(v.sup ? [v.sup] : P.suppliers, function(i, x) { rows.push([x[0], x[1], x[3], x[4], x[3] ? (x[4] / x[3] * 100).toFixed(1) : '', x[5] || '', x[6], x[2].toFixed(2), (x[2] * x[4]).toFixed(2), (S.cpi * x[4]).toFixed(2)]); });
                rows.push([], ['Date', 'Starts', 'Completes']);
                $.each(v.days, function(i, d) { rows.push([d, v.ds[i], v.dc[i]]); });
                var blob = new Blob([rows.map(function(r) { return r.map(csvCell).join(','); }).join('\n')], { type: 'text/csv' });
                var a = document.createElement('a');
                a.href = URL.createObjectURL(blob); a.download = S.id + '-performance.csv';
                document.body.appendChild(a); a.click(); a.remove();
            });

            render();
        });
    </script>

<?php include("../footer.php") ?>
