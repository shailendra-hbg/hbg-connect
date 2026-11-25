<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <!-- Speeding Detection styles: shared classes from quality-dashboard.css + page-specific classes -->
    <link rel="stylesheet" href="<?php echo $base_url; ?>quality/css/quality-dashboard.css?v=<?php echo time(); ?>" type="text/css">
    <link rel="stylesheet" href="<?php echo $base_url; ?>quality/css/speeding-detection.css?v=<?php echo time(); ?>" type="text/css">

    <div class="content-wrapper">

        <div class="content clients-list speeding-detection">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-tachometer-alt"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Speeding Detection</h6>
                            <div class="client-meta" id="ruleSummary"></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <div class="btn-group range-switch mr-2" role="group">
                            <button type="button" class="btn btn-light-custom btn-sm" data-range="7">7 Days</button>
                            <button type="button" class="btn btn-light-custom btn-sm active" data-range="30">30 Days</button>
                            <button type="button" class="btn btn-light-custom btn-sm" data-range="all">To Date</button>
                        </div>
                        <button id="exportSpeed" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <button id="openSettings" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-cog"></i> Speeding Rules
                        </button>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Completes Checked </div>
                            <div class="summary-value" id="sumChecked"> 0 </div>
                            <div class="summary-change" id="sumCheckedSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-check-double"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Speeders </div>
                            <div class="summary-value" id="sumSpeeders"> 0 </div>
                            <div class="summary-change" id="sumSpeedersSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-running"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Auto-Rejected </div>
                            <div class="summary-value" id="sumRejected"> 0 </div>
                            <div class="summary-change" id="sumRejectedSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-times-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Waiting for Review </div>
                            <div class="summary-value" id="sumPending"> 0 </div>
                            <div class="summary-change" id="sumPendingSub"></div>
                            <div class="summary-icon green"><i class="fas fa-tasks"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- CHART + SUPPLIERS -->
            <div class="row">
                <div class="col-lg-8 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card qd-chart mb-0">
                        <div class="d-flex justify-content-between align-items-start flex-wrap">
                            <div>
                                <div class="chart-title">Interview Length vs Median</div>
                                <div class="chart-sub" id="chartSub"></div>
                            </div>
                            <select id="chartSurvey" class="custom-select chart-select"><option value="">All surveys</option></select>
                        </div>
                        <div class="chart-wrap"><canvas id="loiChart"></canvas></div>
                        <div class="qd-legend">
                            <span class="lg"><span class="sw" style="background:#a33b3b;height:8px;width:8px;vertical-align:0"></span>Auto-rejected</span>
                            <span class="lg"><span class="sw" style="background:#d9a800;height:8px;width:8px;vertical-align:0"></span>Flagged</span>
                            <span class="lg"><span class="sw" style="background:#3f4bb0;height:8px;width:8px;vertical-align:0"></span>Normal</span>
                        </div>
                    </div>
                </div>
                <div class="col-lg-4 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card qd-chart mb-0">
                        <div class="chart-title">Speeders by Supplier</div>
                        <div class="chart-sub">Share of each supplier's completes that sped</div>
                        <ul class="reason-list" id="supList"></ul>
                    </div>
                </div>
            </div>

            <!-- SURVEY THRESHOLDS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-stopwatch"></i> </div>
                        <div>
                            <h3 class="card-title">Survey Thresholds</h3>
                            <div class="section-subtitle"> Speed limits are a share of each survey's actual median LOI. A survey can override the default. </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="surveyTable" class="table custom-table speed-surveys">
                        <thead>
                            <tr>
                                <th>Survey</th>
                                <th>LOI</th>
                                <th>Thresholds</th>
                                <th class="text-right">Completes</th>
                                <th class="text-right">Speeders</th>
                                <th class="text-right">Rejected</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>

            <!-- SPEEDERS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"> <i class="fas fa-running"></i> </div>
                        <div>
                            <h3 class="card-title">Speeding Completes</h3>
                            <div class="section-subtitle"> Flagged completes wait for review. Upheld ones are rejected and not paid to the supplier. </div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="speedSearch" class="form-control" placeholder="Respondent, survey, supplier...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-3 col-md-4 mb-2 mb-lg-0">
                            <select id="surveyFilter" class="custom-select"><option value=""> All Surveys </option></select>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="supplierFilter" class="custom-select"><option value=""> All Suppliers </option></select>
                        </div>
                        <div class="col-lg-3 col-md-4 mb-2 mb-lg-0">
                            <select id="reviewFilter" class="custom-select">
                                <option value=""> All Review Status </option>
                                <option>Pending</option>
                                <option>Upheld</option>
                                <option>Overturned</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-12">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="speedTable" class="table custom-table speeders-table">
                        <thead>
                            <tr>
                                <th>Completed</th>
                                <th>Respondent</th>
                                <th>Survey</th>
                                <th>Supplier</th>
                                <th>LOI vs Median</th>
                                <th>Action</th>
                                <th>Review</th>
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
        SPEEDING RULES MODAL (default or one survey)
    ========================================================= -->
    <div class="modal fade" id="ruleModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <form id="ruleForm" novalidate>
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="ruleTitle">Speeding Rules</h5>
                        <small class="text-muted" id="ruleSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="setting-row">
                        <label for="rFlag" class="mb-0">Flag below<span class="s-help">Complete goes to review</span></label>
                        <div class="input-group input-group-sm"><input type="number" id="rFlag" class="form-control" min="5" max="90" required><div class="input-group-append"><span class="input-group-text">% of median</span></div></div>
                    </div>
                    <div class="setting-row">
                        <label for="rReject" class="mb-0">Reject below<span class="s-help">Complete is rejected straight away</span></label>
                        <div class="input-group input-group-sm"><input type="number" id="rReject" class="form-control" min="1" max="89" required><div class="input-group-append"><span class="input-group-text">% of median</span></div></div>
                    </div>
                    <div class="setting-row" id="minWrap">
                        <label for="rMin" class="mb-0">Minimum completes<span class="s-help">Median is trusted after this many completes; before that the target LOI is used</span></label>
                        <div class="input-group input-group-sm"><input type="number" id="rMin" class="form-control" min="5" max="500" required></div>
                    </div>
                    <div class="invalid-feedback d-block mt-2" id="ruleError" style="display:none !important"></div>
                    <small class="form-text text-muted mt-2" id="rulePreview"></small>
                    <div class="form-group mt-3 mb-0">
                        <label for="rReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="rReason" class="form-control" rows="2" style="height:auto" required></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom mr-auto" id="ruleClear"><i class="fas fa-undo"></i> Use Default</button>
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="submit" class="btn btn-primary btn-sm border-radius"> Save </button>
                </div>
                </form>
            </div>
        </div>
    </div>

    <!-- =========================================================
        REVIEW MODAL
    ========================================================= -->
    <div class="modal fade" id="reviewModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="reviewTitle">Review</h5>
                        <small class="text-muted" id="reviewSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="small mb-3" id="reviewText"></div>
                    <div class="form-group mb-0">
                        <label for="reviewReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="reviewReason" class="form-control" rows="2" style="height:auto"></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="reviewOk"> Confirm </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — same surveys, suppliers and allocations as the other pages
            In production: GET /api/quality/speeding?from=&to=&survey=&supplier=&review=
            ===================================================== */
            var TODAY = '2026-10-19', USER = 'You';
            var DEFAULT = { flag: 40, reject: 25, min: 30 };
            /* id: [name, client, country, target LOI, completes, start, end, devices, status] */
            var SURVEYS = {
                'SUR-000001': ['New Car Purchase Intent 2026', 'Cint', 'US', 12, 412, '2026-10-02', '2026-10-31', 'DMT', 'Live'],
                'SUR-000002': ['New Car Purchase Intent 2026 (CA)', 'Cint', 'CA', 12, 88, '2026-10-05', '2026-10-31', 'DM', 'Live'],
                'SUR-000003': ['Cloud Security Buyers (B2B)', 'Dynata', 'UK', 20, 143, '2026-09-28', '2026-10-25', 'D', 'Live'],
                'SUR-000004': ['Cloud Security Buyers (B2B) DE', 'Dynata', 'DE', 20, 37, '2026-09-28', '2026-10-25', 'D', 'Paused'],
                'SUR-000005': ['Snack Brand Health Wave 7', 'Toluna', 'IN', 15, 1000, '2026-09-01', '2026-09-30', 'DMT', 'Reconciliation'],
                'SUR-000006': ['Snack Brand Health Wave 7 (EN)', 'Toluna', 'IN', 15, 600, '2026-09-01', '2026-09-30', 'DMT', 'Closed'],
                'SUR-000008': ['Video Streaming Subscriptions', 'PureSpectrum', 'AU', 10, 221, '2026-10-08', '2026-11-08', 'DMT', 'Live'],
                'SUR-000013': ['Smart Speaker Ownership', 'Dynata', 'US', 11, 198, '2026-10-10', '2026-11-10', 'DMT', 'Live'],
                'SUR-000014': ['Smart Speaker Ownership (MX)', 'Dynata', 'MX', 11, 46, '2026-10-10', '2026-11-10', 'DM', 'Live'],
                'SUR-000015': ['Holiday Travel Plans 2026', 'Toluna', 'UK', 14, 500, '2026-09-15', '2026-10-15', 'DMT', 'Closed'],
                'SUR-000016': ['Type 2 Diabetes Patient Journey', 'Ipsos', 'DE', 22, 54, '2026-10-06', '2026-11-15', 'DM', 'Live'],
                'SUR-000018': ['SMB Owners: Payroll Tools (B2B)', 'Kantar', 'IN', 16, 150, '2026-09-10', '2026-10-10', 'D', 'Reconciliation']
            };
            /* Survey-level overrides: B2B and medical surveys have long open-ends, so their limits differ */
            var OVERRIDE = { 'SUR-000003': { flag: 35, reject: 20, by: 'Priya K.' }, 'SUR-000016': { flag: 45, reject: 25, by: 'Daniel R.' } };
            var SUPPLIERS = {
                'SUP-000001': { name: 'Panel Network Global', status: 'Active', markets: ['US', 'CA', 'UK', 'AU', 'DE', 'FR', 'MX'], devices: 'DMT', quality: 92, fraud: 1.2 },
                'SUP-000002': { name: 'Insight Supply Ltd.', status: 'Active', markets: ['US', 'CA', 'UK', 'DE', 'IN', 'SG', 'JP'], devices: 'DMT', quality: 88, fraud: 1.8 },
                'SUP-000003': { name: 'Audience Hub', status: 'Active', markets: ['US', 'UK', 'AU', 'JP', 'SG'], devices: 'DMT', quality: 81, fraud: 2.6 },
                'SUP-000004': { name: 'Research Panel Co.', status: 'Active', markets: ['US', 'CA', 'FR', 'DE', 'MX'], devices: 'DM', quality: 85, fraud: 2.0 },
                'SUP-000005': { name: 'Mobile Pulse', status: 'Active', markets: ['US', 'IN', 'SG'], devices: 'M', quality: 64, fraud: 6.8 },
                'SUP-000006': { name: 'B2B Voices', status: 'Active', markets: ['US', 'UK', 'DE'], devices: 'D', quality: 90, fraud: 1.0 },
                'SUP-000007': { name: 'HBG Owned Panel', status: 'Active', markets: ['US', 'UK', 'IN', 'AU'], devices: 'DMT', quality: 94, fraud: 0.6 },
                'SUP-000008': { name: 'Rewards Republic', status: 'Suspended', markets: ['US', 'AU'], devices: 'MT', quality: 58, fraud: 9.4 }
            };
            var SUP_COLOR = { 'SUP-000001': '#3f4bb0', 'SUP-000002': '#2a9d88', 'SUP-000003': '#d9a800', 'SUP-000004': '#b0478a', 'SUP-000005': '#e07b39', 'SUP-000006': '#5b8fd6', 'SUP-000007': '#6c6d6d', 'SUP-000008': '#a33b3b' };
            var CLIENT_BLOCKS = { 'Cint': ['SUP-000003'], 'Dynata': ['SUP-000005'] };
            /* Same allocation rule as Supplier Eligibility: SUR-000001 is set by hand, others use the two best-quality suppliers */
            var FULL = { 'SUR-000001': [['SUP-000001', 0.5], ['SUP-000002', 0.3], ['SUP-000007', 0.2]] };
            function allocs(id) {
                if (FULL[id]) { return FULL[id]; }
                var s = SURVEYS[id], blocked = CLIENT_BLOCKS[s[1]] || [];
                var picks = Object.keys(SUPPLIERS).filter(function(k) {
                    var p = SUPPLIERS[k];
                    return p.status === 'Active' && p.markets.indexOf(s[2]) > -1 && blocked.indexOf(k) < 0 && p.fraud <= 5 && s[7].split('').some(function(d) { return p.devices.indexOf(d) > -1; });
                }).sort(function(x, y) { return SUPPLIERS[y].quality - SUPPLIERS[x].quality; }).slice(0, 2);
                return picks.length === 1 ? [[picks[0], 1]] : [[picks[0], 0.6], [picks[1], 0.4]];
            }

            function seeded(str) {
                var h = 1779033703 ^ str.length;
                for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
                return function() {
                    h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16;
                    return (h >>> 0) / 4294967296;
                };
            }
            function ymd(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
            function addDays(d, n) { var x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); return ymd(x); }
            function daysBetween(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000); }
            function dayLabel(d) { return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
            function lastDay(s) { return s[6] < TODAY ? s[6] : TODAY; }
            function limits(id) { return OVERRIDE[id] || DEFAULT; }

            /* Per survey: actual median LOI and one record per speeding complete */
            var SPEEDERS = [], MEDIAN = {}, SUPS = {};
            $.each(SURVEYS, function(id, s) {
                var r = seeded('speed' + id), days = daysBetween(s[5], lastDay(s)) + 1;
                MEDIAN[id] = Math.round(s[3] * (0.88 + r() * 0.25) * 10) / 10;
                SUPS[id] = allocs(id).map(function(a) { return { sup: a[0], completes: Math.round(s[4] * a[1]) }; });
                $.each(SUPS[id], function(i, a) {
                    var rate = 0.015 + (100 - SUPPLIERS[a.sup].quality) * 0.0032, n = Math.round(a.completes * rate * (0.7 + r() * 0.6)), lim = limits(id);
                    for (var j = 0; j < n; j++) {
                        var ratio = 0.1 + Math.pow(r(), 0.8) * (lim.flag / 100 - 0.1 - 0.005);
                        var date = addDays(s[5], Math.floor(r() * days)), action = ratio * 100 < lim.reject ? 'Rejected' : 'Flagged';
                        var age = daysBetween(date, TODAY), review = action === 'Rejected' ? 'Upheld' : (age <= 6 ? 'Pending' : (r() < 0.72 ? 'Upheld' : 'Overturned'));
                        SPEEDERS.push({
                            id: 'SPD-' + id.slice(-3) + '-' + (i + 1) + ('00' + j).slice(-3), sid: id, sup: a.sup, date: date, time: ('0' + Math.floor(r() * (date === TODAY ? 15 : 24))).slice(-2) + ':' + ('0' + Math.floor(r() * 60)).slice(-2),
                            resp: 'RSP-0' + (204118 + Math.floor(r() * 12000)), loi: Math.max(1, Math.round(MEDIAN[id] * ratio * 10) / 10), ratio: ratio, action: action, review: review,
                            straight: r() < 0.35, note: review === 'Pending' ? '' : (action === 'Rejected' ? 'Auto-rejected' : (review === 'Upheld' ? 'Upheld by Priya K.' : 'Overturned by Daniel R.'))
                        });
                    }
                });
            });

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function pct(a, b) { return b ? a / b * 100 : 0; }
            function swatch(sup) { return '<span style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px;background:' + SUP_COLOR[sup] + '"></span>'; }
            /* Review colours come from the shared a- classes in quality-dashboard.css */
            var REVIEW_CLASS = { Pending: 'a-warning', Upheld: 'a-blocked', Overturned: 'a-normal' };

            /* Range */
            var range = '30';
            function rangeStart() { return range === 'all' ? '0000-00-00' : addDays(TODAY, -(+range - 1)); }
            function inRange(d) { return d >= rangeStart() && d <= TODAY; }
            /* Completes in range: fieldwork days that fall in the range, as a share of all fieldwork days */
            function completesInRange(id, sup) {
                var s = SURVEYS[id], last = lastDay(s), all = daysBetween(s[5], last) + 1;
                var from = s[5] > rangeStart() ? s[5] : rangeStart(), inDays = last < from ? 0 : daysBetween(from, last) + 1;
                var list = SUPS[id].filter(function(a) { return !sup || a.sup === sup; });
                return Math.round(list.reduce(function(t, a) { return t + a.completes; }, 0) * inDays / all);
            }

            /* Filter options */
            $.each(SURVEYS, function(id, s) { $('#surveyFilter, #chartSurvey').append(new Option(id + ' · ' + s[0], id)); });
            $.each(SUPPLIERS, function(k, s) { $('#supplierFilter').append(new Option(s.name, k)); });

            /* =====================================================
            SURVEY THRESHOLDS TABLE
            ===================================================== */
            var surveyTable = $('#surveyTable').DataTable({
                data: Object.keys(SURVEYS).map(function(id) { return { id: id, completes: 0, speeders: 0, rejected: 0, pending: 0 }; /* counts are filled in by render() */ }),
                paging: false,
                info: false,
                scrollX: true,
                autoWidth: false,
                order: [[4, 'desc']],
                rowId: 'id',
                columns: [
                    { data: 'id', render: function(d, t) {
                        var s = SURVEYS[d];
                        return t === 'display' ? '<a class="sup-name" href="../survey/survey-performance.php?id=' + d + '">' + esc(s[0]) + '</a><span class="sub-value">' + d + ' · ' + esc(s[1]) + ' · ' + s[2] + ' · ' + s[8] + '</span>' : d + ' ' + s[0] + ' ' + s[1]; } },
                    { data: 'id', render: function(d, t) {
                        var s = SURVEYS[d], m = MEDIAN[d];
                        return t === 'display' ? '<div class="loi-text">' + m.toFixed(1) + ' min median</div><span class="sub-value">target ' + s[3] + ' min</span>' : m; } },
                    { data: 'id', orderable: false, render: function(d, t) {
                        var l = limits(d), m = MEDIAN[d];
                        if (t !== 'display') { return ''; }
                        return '<div class="threshold-pair">Flag under <b>' + (m * l.flag / 100).toFixed(1) + ' min</b> (' + l.flag + '%)<br>Reject under <b>' + (m * l.reject / 100).toFixed(1) + ' min</b> (' + l.reject + '%)</div>' + (OVERRIDE[d] ? '<span class="override-tag">Survey override · ' + esc(OVERRIDE[d].by) + '</span>' : ''); } },
                    { data: 'id', className: 'num', render: function(d, t, r) { return t === 'display' ? num(r.completes) : r.completes; } },
                    { data: 'id', className: 'num', render: function(d, t, r) {
                        var p = pct(r.speeders, r.completes);
                        return t === 'display' ? num(r.speeders) + '<div class="sub-value ' + (p > 5 ? 'rate-warn' : '') + '">' + (r.completes ? p.toFixed(1) + '% of completes' : '') + '</div>' : p; } },
                    { data: 'id', className: 'num', render: function(d, t, r) { return t === 'display' ? num(r.rejected) + '<div class="sub-value">' + r.pending + ' pending</div>' : r.rejected; } },
                    { data: 'id', orderable: false, render: function() {
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                            '<button type="button" class="dropdown-item js-limits"><i class="fas fa-sliders-h"></i> Edit Thresholds</button>' +
                            '<button type="button" class="dropdown-item js-show"><i class="fas fa-list"></i> Show Speeders</button>' +
                            '<button type="button" class="dropdown-item js-chart"><i class="fas fa-chart-bar"></i> Show LOI Chart</button></div></div>'; } }
                ],
                dom: 'rt'
            });

            /* =====================================================
            SPEEDERS TABLE
            ===================================================== */
            var table = $('#speedTable').DataTable({
                data: SPEEDERS,
                pageLength: 10,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[0, 'desc']],
                rowId: 'id',
                columns: [
                    { data: 'date', render: function(d, t, r) { return t === 'display' ? '<span style="white-space:nowrap;font-size:12px">' + dayLabel(d) + ', ' + r.time + '</span>' : d + ' ' + r.time; } },
                    { data: 'resp', render: function(d, t) { return t === 'display' ? '<a class="sup-name" href="respondent-quality.php?id=' + d + '">' + d + '</a>' : d; } },
                    { data: 'sid', render: function(d, t) { return t === 'display' ? '<div style="font-size:12px">' + esc(SURVEYS[d][0]) + '</div><span class="sub-value">' + d + '</span>' : d + ' ' + SURVEYS[d][0]; } },
                    { data: 'sup', render: function(d, t) { return t === 'display' ? '<span style="font-size:12px;white-space:nowrap">' + swatch(d) + esc(SUPPLIERS[d].name) + '</span>' : SUPPLIERS[d].name; } },
                    { data: 'ratio', render: function(d, t, r) {
                        if (t !== 'display') { return d; }
                        var l = limits(r.sid), color = d * 100 < l.reject ? '#a33b3b' : '#d9a800';
                        return '<div class="ratio-cell"><span class="loi-text">' + r.loi.toFixed(1) + ' of ' + MEDIAN[r.sid].toFixed(1) + ' min</span> <span class="sub-value" style="display:inline">' + Math.round(d * 100) + '%</span>' +
                            '<div class="ratio-bar"><span style="width:' + Math.min(100, d * 100).toFixed(1) + '%;background:' + color + '"></span></div>' + (r.straight ? '<span class="sub-value">also straightlined</span>' : '') + '</div>'; } },
                    { data: 'action', render: function(d, t) { return t === 'display' ? '<span class="act-text ' + d.toLowerCase() + '">' + d + '</span>' : d; } },
                    { data: 'review', render: function(d, t, r) { return t === 'display' ? '<span class="status-badge ' + REVIEW_CLASS[d] + '">' + d + '</span>' + (r.note ? '<span class="sub-value" style="white-space:normal;min-width:100px"> ' + esc(r.note) + '</span>' : '') : d; } },
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, r) {
                        if (r.action === 'Rejected') { return '<a class="btn btn-sm action-btn" href="respondent-quality.php?id=' + r.resp + '" title="Respondent profile"><i class="fas fa-eye"></i></a>'; }
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                            (r.review !== 'Upheld' ? '<button type="button" class="dropdown-item text-danger js-review" data-act="Upheld"><i class="fas fa-times"></i> Uphold and Reject</button>' : '') +
                            (r.review !== 'Overturned' ? '<button type="button" class="dropdown-item js-review" data-act="Overturned"><i class="fas fa-check"></i> Overturn and Accept</button>' : '') +
                            '<a class="dropdown-item" href="respondent-quality.php?id=' + r.resp + '"><i class="fas fa-eye"></i> Respondent Profile</a></div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No speeding completes.',
                    zeroRecords: 'No speeding completes match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ speeding completes',
                    infoEmpty: 'Showing 0 speeding completes',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });

            function passes(r) {
                var sv = $('#surveyFilter').val(), sup = $('#supplierFilter').val(), rv = $('#reviewFilter').val();
                return inRange(r.date) && (!sv || r.sid === sv) && (!sup || r.sup === sup) && (!rv || r.review === rv);
            }
            $.fn.dataTable.ext.search.push(function(settings, data, index, r) { return settings.nTable.id !== 'speedTable' || passes(r); });

            /* =====================================================
            RENDER (summary, chart, supplier list, survey table follow range and supplier)
            ===================================================== */
            var chart = null;
            function speedersFor(id, sup) { return SPEEDERS.filter(function(r) { return inRange(r.date) && (!id || r.sid === id) && (!sup || r.sup === sup); }); }
            function render() {
                table.draw();
                var sup = $('#supplierFilter').val();
                /* Survey table */
                surveyTable.rows().every(function() {
                    var d = this.data(), list = speedersFor(d.id, sup);
                    d.completes = completesInRange(d.id, sup); d.speeders = list.length;
                    d.rejected = list.filter(function(r) { return r.action === 'Rejected' || r.review === 'Upheld'; }).length;
                    d.pending = list.filter(function(r) { return r.review === 'Pending'; }).length;
                });
                surveyTable.rows().invalidate().draw(false);

                /* Summary */
                var ids = $('#surveyFilter').val() ? [$('#surveyFilter').val()] : Object.keys(SURVEYS);
                var comp = 0, list = [];
                $.each(ids, function(i, id) { comp += completesInRange(id, sup); list = list.concat(speedersFor(id, sup)); });
                var auto = list.filter(function(r) { return r.action === 'Rejected'; }).length, pend = list.filter(function(r) { return r.review === 'Pending'; }).length;
                var upheld = list.filter(function(r) { return r.action === 'Flagged' && r.review === 'Upheld'; }).length, over = list.filter(function(r) { return r.review === 'Overturned'; }).length;
                var label = range === 'all' ? 'fieldwork to date' : 'last ' + range + ' days';
                $('#sumChecked').text(num(comp)); $('#sumCheckedSub').text(label);
                $('#sumSpeeders').text(num(list.length)); $('#sumSpeedersSub').text(pct(list.length, comp).toFixed(1) + '% of completes');
                $('#sumRejected').text(num(auto)); $('#sumRejectedSub').text('plus ' + num(upheld) + ' rejected on review, ' + num(over) + ' overturned');
                $('#sumPending').text(num(pend)); $('#sumPendingSub').text(pend ? 'flagged completes to review' : 'nothing waiting');

                /* Suppliers */
                var bySup = {};
                $.each(ids, function(i, id) { $.each(SUPS[id], function(j, a) { if (sup && a.sup !== sup) { return; } var x = bySup[a.sup] = bySup[a.sup] || { comp: 0, sp: 0 }; x.comp += completesInRange(id, a.sup); }); });
                $.each(list, function(i, r) { if (bySup[r.sup]) { bySup[r.sup].sp++; } });
                var keys = Object.keys(bySup).filter(function(k) { return bySup[k].comp; }).sort(function(a, b) { return pct(bySup[b].sp, bySup[b].comp) - pct(bySup[a].sp, bySup[a].comp); });
                var maxP = Math.max.apply(null, keys.map(function(k) { return pct(bySup[k].sp, bySup[k].comp); }).concat([1]));
                $('#supList').html(keys.length ? keys.map(function(k) {
                    var p = pct(bySup[k].sp, bySup[k].comp);
                    return '<li><div class="rl-top"><span class="rl-name">' + swatch(k) + esc(SUPPLIERS[k].name) + '</span><span class="rl-n">' + p.toFixed(1) + '% <small>' + num(bySup[k].sp) + ' of ' + num(bySup[k].comp) + '</small></span></div><div class="rl-bar"><span style="width:' + (p / maxP * 100).toFixed(1) + '%"></span></div></li>';
                }).join('') : '<li class="text-muted">No completes in this range.</li>');

                renderChart();
            }

            /* LOI histogram in 10% steps of the median; normal completes follow a bell curve around the median */
            function renderChart() {
                var id = $('#chartSurvey').val(), sup = $('#supplierFilter').val(), ids = id ? [id] : Object.keys(SURVEYS), l = id ? limits(id) : DEFAULT;
                var comp = 0, sp = [];
                $.each(ids, function(i, x) { comp += completesInRange(x, sup); sp = sp.concat(speedersFor(x, sup)); });
                var labels = [], vals = [], colors = [];
                for (var b = 0; b < 20; b++) { labels.push(b * 10 + '%'); vals.push(0); }
                labels.push('200%+'); vals.push(0);
                $.each(sp, function(i, r) { vals[Math.min(20, Math.floor(r.ratio * 10))]++; });
                var normal = Math.max(0, comp - sp.length), dens = [], dsum = 0;
                for (b = 0; b <= 20; b++) { var c = b * 10 + 5, v = b * 10 < l.flag ? 0 : Math.exp(-Math.pow((c - 105) / 32, 2) / 2) + (b === 20 ? 0.02 : 0); dens.push(v); dsum += v; }
                $.each(dens, function(b, v) { vals[b] += Math.round(normal * v / dsum); });
                $.each(labels, function(b) { var lo = b * 10; colors.push(lo + 10 <= l.reject ? '#a33b3b' : (lo + 10 <= l.flag ? '#d9a800' : '#3f4bb0')); });
                $('#chartSub').text((id ? id + ' · median ' + MEDIAN[id].toFixed(1) + ' min' : 'All surveys, as a share of each survey\'s median') + ' · flag under ' + l.flag + '%, reject under ' + l.reject + '%');
                if (chart) { chart.destroy(); }
                chart = new Chart(document.getElementById('loiChart'), {
                    type: 'bar',
                    data: { labels: labels, datasets: [{ label: 'Completes', data: vals, backgroundColor: colors, borderRadius: 4, maxBarThickness: 16 }] },
                    options: {
                        responsive: true, maintainAspectRatio: false,
                        plugins: { legend: { display: false }, tooltip: { backgroundColor: '#202654', padding: 10, callbacks: { title: function(x) { var i = x[0].dataIndex; return i === 20 ? '200% of median or more' : i * 10 + '% to ' + (i * 10 + 10) + '% of median'; }, label: function(x) { return ' ' + num(x.raw) + ' completes'; } } } },
                        scales: {
                            x: { grid: { display: false }, border: { display: false }, ticks: { color: '#8a8b8b', font: { size: 10 }, maxRotation: 0, autoSkip: false, callback: function(v, i) { return i % 2 ? '' : labels[i]; } } },
                            y: { beginAtZero: true, border: { display: false }, grid: { color: '#eef0f2' }, ticks: { color: '#8a8b8b', font: { size: 11 }, maxTicksLimit: 5, precision: 0 } }
                        }
                    }
                });
            }

            $('#surveyFilter, #supplierFilter, #reviewFilter').on('change', render);
            $('#chartSurvey').on('change', renderChart);
            var searchTimer;
            $('#speedSearch').on('keyup', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { table.search(v).draw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#speedSearch').val()).draw(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#speedSearch').val(''); $('#surveyFilter, #supplierFilter, #reviewFilter, #chartSurvey').val(''); table.search(''); render(); });
            $('.range-switch .btn').on('click', function() {
                $('.range-switch .btn').removeClass('active'); $(this).addClass('active');
                range = String($(this).data('range')); render();
            });
            $('#surveyTable').on('click', '.js-show', function() {
                $('#surveyFilter').val(surveyTable.row($(this).closest('tr')).data().id); render();
                $('html, body').animate({ scrollTop: $('#speedTable').closest('.custom-card').offset().top - 70 }, 300);
            });
            $('#surveyTable').on('click', '.js-chart', function() {
                $('#chartSurvey').val(surveyTable.row($(this).closest('tr')).data().id); renderChart();
                $('html, body').animate({ scrollTop: $('#loiChart').closest('.custom-card').offset().top - 70 }, 300);
            });

            /* =====================================================
            THRESHOLDS: default (header button) or one survey (table)
            ===================================================== */
            var editingId = null;
            function ruleSummary() { $('#ruleSummary').text('Completes faster than ' + DEFAULT.flag + '% of the survey median are flagged for review; under ' + DEFAULT.reject + '% they are rejected straight away. ' + Object.keys(OVERRIDE).length + ' surveys have their own limits.'); }
            function preview() {
                var f = +$('#rFlag').val(), r = +$('#rReject').val(), bad = !(f > r) || !f || !r;
                $('#ruleError').text('Reject must be lower than flag.').attr('style', bad && f && r ? '' : 'display:none !important');
                if (editingId && !bad) { var m = MEDIAN[editingId]; $('#rulePreview').text('On this survey: flag under ' + (m * f / 100).toFixed(1) + ' min, reject under ' + (m * r / 100).toFixed(1) + ' min (median ' + m.toFixed(1) + ' min).'); }
                else if (!editingId) { $('#rulePreview').text('Applies to every survey without its own limits. Changes apply to new completes only.'); }
                return !bad;
            }
            function openRules(id) {
                editingId = id;
                var l = id ? limits(id) : DEFAULT;
                $('#ruleForm').removeClass('was-validated');
                $('#ruleTitle').text(id ? 'Survey Thresholds' : 'Default Speeding Rules');
                $('#ruleSub').text(id ? id + ' · ' + SURVEYS[id][0] : 'All surveys');
                $('#rFlag').val(l.flag); $('#rReject').val(l.reject); $('#rMin').val(DEFAULT.min); $('#rReason').val('');
                $('#minWrap').toggle(!id); $('#rMin').prop('required', !id);
                $('#ruleClear').toggle(!!(id && OVERRIDE[id]));
                preview();
                $('#ruleModal').modal('show');
            }
            $('#openSettings').on('click', function() { openRules(null); });
            $('#surveyTable').on('click', '.js-limits', function() { openRules(surveyTable.row($(this).closest('tr')).data().id); });
            $('#rFlag, #rReject').on('input', preview);
            $('#ruleForm').on('submit', function(e) {
                e.preventDefault();
                var ok = preview();
                if (!this.checkValidity() || !ok) { $(this).addClass('was-validated'); return; }
                /* In production: PUT /api/quality/speeding-rules (default) or /api/surveys/{id}/speeding-rules, with { flag, reject, min, reason } */
                var vals = { flag: +$('#rFlag').val(), reject: +$('#rReject').val() };
                if (editingId) { OVERRIDE[editingId] = $.extend(vals, { by: USER }); }
                else { DEFAULT = $.extend(vals, { min: +$('#rMin').val() }); }
                $('#ruleModal').modal('hide');
                ruleSummary(); render();
            });
            $('#ruleClear').on('click', function() {
                if (!$.trim($('#rReason').val())) { $('#rReason').addClass('is-invalid'); $('#ruleForm').addClass('was-validated'); return; }
                delete OVERRIDE[editingId];
                $('#ruleModal').modal('hide');
                ruleSummary(); render();
            });

            /* =====================================================
            REVIEW: uphold or overturn a flagged complete
            ===================================================== */
            var reviewing = null;
            $('#speedTable').on('click', '.js-review', function() {
                var r = table.row($(this).closest('tr')).data(), act = $(this).data('act');
                reviewing = { r: r, act: act };
                $('#reviewTitle').text(act === 'Upheld' ? 'Uphold and Reject' : 'Overturn and Accept');
                $('#reviewSub').text(r.resp + ' · ' + r.sid + ' · ' + r.loi.toFixed(1) + ' of ' + MEDIAN[r.sid].toFixed(1) + ' min');
                $('#reviewText').text(act === 'Upheld' ? 'The complete is rejected, not billed to the client and not paid to ' + SUPPLIERS[r.sup].name + '. The respondent loses 8 quality points for speeding.' : 'The complete is accepted and counts toward quota, billing and supplier payment.');
                $('#reviewReason').val('').removeClass('is-invalid');
                $('#reviewModal').modal('show');
            });
            $('#reviewOk').on('click', function() {
                var reason = $.trim($('#reviewReason').val());
                $('#reviewReason').toggleClass('is-invalid', !reason);
                if (!reason || !reviewing) { return; }
                /* In production: POST /api/quality/speeding/{id}/review with { decision, reason } */
                reviewing.r.review = reviewing.act;
                reviewing.r.note = (reviewing.act === 'Upheld' ? 'Upheld' : 'Overturned') + ' by ' + USER;
                reviewing = null;
                $('#reviewModal').modal('hide');
                table.rows().invalidate(); render();
            });

            /* =====================================================
            EXPORT
            ===================================================== */
            $('#exportSpeed').on('click', function() {
                var rows = [['Completed', 'Respondent', 'Survey ID', 'Survey', 'Supplier ID', 'Supplier', 'LOI (min)', 'Median LOI (min)', '% of Median', 'Also Straightlined', 'Action', 'Review', 'Note']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(r) {
                    rows.push([r.date + ' ' + r.time, r.resp, r.sid, SURVEYS[r.sid][0], r.sup, SUPPLIERS[r.sup].name, r.loi.toFixed(1), MEDIAN[r.sid].toFixed(1), Math.round(r.ratio * 100), r.straight ? 'Yes' : 'No', r.action, r.review, r.note]);
                });
                var csv = rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
                var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a');
                link.href = url; link.download = 'hbg-speeding-completes.csv';
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            });

            /* Deep link: ?id=SUR-000001 filters the speeders and the chart to one survey */
            var params = new URLSearchParams(window.location.search);
            if (params.get('id') && SURVEYS[params.get('id')]) { $('#surveyFilter, #chartSurvey').val(params.get('id')); }
            ruleSummary();
            render();
        });
    </script>

<?php include("../footer.php") ?>
