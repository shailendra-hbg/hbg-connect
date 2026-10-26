<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list traffic-distribution">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-stream"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Traffic Distribution</h6>
                            <div class="client-meta"> How respondent traffic is actually split across suppliers, compared with each survey's target split. <span class="data-stamp" id="dataStamp"></span></div>
                        </div>
                    </div>
                    <div class="context-actions mt-2 d-flex align-items-center flex-wrap">
                        <div class="btn-group range-switch mr-2" role="group">
                            <button type="button" class="btn btn-light-custom btn-sm active" data-range="today">Today</button>
                            <button type="button" class="btn btn-light-custom btn-sm" data-range="7">7 Days</button>
                            <button type="button" class="btn btn-light-custom btn-sm" data-range="30">30 Days</button>
                            <button type="button" class="btn btn-light-custom btn-sm" data-range="all">To Date</button>
                        </div>
                        <button id="exportDist" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <a href="supplier-allocation.php" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-truck"></i> Supplier Allocation
                        </a>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Entries </div>
                            <div class="summary-value" id="sumEntries"> 0 </div>
                            <div class="summary-change" id="sumEntriesSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-sign-in-alt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Completes </div>
                            <div class="summary-value" id="sumCompletes"> 0 </div>
                            <div class="summary-change" id="sumCompletesSub"></div>
                            <div class="summary-icon green"><i class="fas fa-check-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Off-Target Splits </div>
                            <div class="summary-value" id="sumDrift"> 0 </div>
                            <div class="summary-change" id="sumDriftSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-balance-scale-right"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Rejected at Entry </div>
                            <div class="summary-value" id="sumReject"> 0 </div>
                            <div class="summary-change" id="sumRejectSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-shield-alt"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- FILTERS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-4 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="distSearch" class="form-control" placeholder="Search survey, ID, client...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="supplierFilter" class="custom-select"><option value=""> All Suppliers </option></select>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="clientFilter" class="custom-select"><option value=""> All Clients </option></select>
                        </div>
                        <div class="col-lg-3 col-md-4 mb-2 mb-lg-0">
                            <select id="driftFilter" class="custom-select">
                                <option value=""> All Surveys </option>
                                <option value="bad">Off target (over 10 pts)</option>
                                <option value="warn">Drifting (5 to 10 pts)</option>
                                <option value="ok">On target (under 5 pts)</option>
                                <option value="live">Live surveys only</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-12">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- CHARTS -->
            <div class="row">
                <div class="col-lg-8 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card td-chart mb-0">
                        <div class="chart-title">Entries by Supplier</div>
                        <div class="chart-sub" id="chartSub"></div>
                        <div class="chart-wrap"><canvas id="distChart"></canvas></div>
                        <div class="td-legend" id="chartLegend"></div>
                    </div>
                </div>
                <div class="col-lg-4 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card td-chart mb-0">
                        <div class="chart-title">Share of Traffic</div>
                        <div class="chart-sub">Entries per supplier across the surveys shown</div>
                        <ul class="share-list" id="shareList"></ul>
                    </div>
                </div>
            </div>

            <!-- SURVEY TABLE -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-random"></i> </div>
                        <div>
                            <h3 class="card-title">Distribution by Survey</h3>
                            <div class="section-subtitle"> Target split against actual starts. Open a row to see each supplier's funnel. </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="distTable" class="table custom-table dist-table">
                        <thead>
                            <tr>
                                <th class="exp-col"></th>
                                <th>Survey</th>
                                <th>Target vs Actual Split</th>
                                <th>Drift</th>
                                <th class="text-right">Entries</th>
                                <th class="text-right">Starts</th>
                                <th class="text-right">Completes</th>
                                <th>Outcomes</th>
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
        REBALANCE MODAL
    ========================================================= -->
    <div class="modal fade" id="rebalModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Rebalance Traffic Split</h5>
                        <small class="text-muted" id="rebalSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="method-help">Set a new target share for each active supplier. Shares must add up to 100%. Paused suppliers get no traffic and are not listed.</div>
                    <table class="table split-table rebal-table">
                        <thead>
                            <tr><th>Supplier</th><th class="text-right">Target now</th><th class="text-right">Actual</th><th>New target</th></tr>
                        </thead>
                        <tbody id="rebalBody"></tbody>
                    </table>
                    <div class="d-flex justify-content-between align-items-center flex-wrap mb-3">
                        <div class="split-sum" id="rebalSum"></div>
                        <div>
                            <button type="button" class="btn btn-light-custom btn-sm" id="rebalEven"><i class="fas fa-equals"></i> Even split</button>
                            <button type="button" class="btn btn-light-custom btn-sm" id="rebalActual"><i class="fas fa-magic"></i> Match actual</button>
                        </div>
                    </div>
                    <div class="modal-section">New split</div>
                    <div class="split-bar" id="rebalBar"></div>
                    <div class="split-legend mb-3" id="rebalLegend"></div>
                    <div class="form-group mb-0">
                        <label for="rebalReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="rebalReason" class="form-control" rows="2" style="height:auto"></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <a href="#" class="btn btn-light-custom mr-auto btn-sm" id="rebalLink"><i class="fas fa-user-check"></i> Supplier Eligibility</a>
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="rebalOk"> Save Split </button>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        PAUSE / RESUME SUPPLIER MODAL
    ========================================================= -->
    <div class="modal fade" id="toggleModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="toggleTitle">Pause Traffic</h5>
                        <small class="text-muted" id="toggleSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div id="toggleWarn"></div>
                    <div class="form-group mb-0">
                        <label for="toggleReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="toggleReason" class="form-control" rows="2" style="height:auto"></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="toggleOk"> Confirm </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — same allocations as Supplier Allocation
            In production: GET /api/traffic/distribution?from=&to=&supplier=&client=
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
            var TODAY = '2026-10-19', NOW_HOUR = 14;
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
            var FRAUD_MAX = 5;
            var FULL = {
                'SUR-000001': [
                    { sup: 'SUP-000001', status: 'Active', pct: 50, daily: 300, starts: 870, completes: 214 },
                    { sup: 'SUP-000002', status: 'Active', pct: 30, daily: 200, starts: 520, completes: 121 },
                    { sup: 'SUP-000007', status: 'Active', pct: 20, daily: 150, starts: 349, completes: 77 }
                ]
            };
            /* Same demo rule as Supplier Eligibility: the two best-quality suppliers that cover the market and device */
            function derive(b) {
                var comp = b[11], ir = b[9], starts = comp ? Math.round(comp / (ir / 100 * 0.82)) : 0;
                var c1 = Math.round(comp * 0.6), s1 = Math.round(starts * 0.6), blocked = CLIENT_BLOCKS[b[1]] || [];
                var picks = Object.keys(SUPPLIERS).filter(function(k) {
                    var s = SUPPLIERS[k];
                    return s.status === 'Active' && s.markets.indexOf(b[5]) > -1 && blocked.indexOf(k) < 0 && s.fraud <= FRAUD_MAX && b[12].split('').some(function(d) { return s.devices.indexOf(d) > -1; });
                }).sort(function(x, y) { return SUPPLIERS[y].quality - SUPPLIERS[x].quality; }).slice(0, 2);
                var shares = picks.length === 1 ? [[100, comp, starts]] : [[60, c1, s1], [40, comp - c1, starts - s1]];
                return picks.map(function(k, i) {
                    var sh = shares[i];
                    return { sup: k, status: 'Active', pct: sh[0], daily: Math.round(b[10] / (i ? 3 : 2)), starts: sh[2], completes: sh[1] };
                });
            }

            /* Repeatable pseudo-random numbers so the demo looks the same on every load */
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
            function dayLabel(d) { var x = new Date(d + 'T00:00:00'); return x.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
            /* Spread a total over weights so the parts add up exactly */
            function spread(total, weights) {
                var sum = weights.reduce(function(t, w) { return t + w; }, 0), cum = 0, prev = 0;
                return weights.map(function(w) { cum += w; var v = Math.round(total * cum / sum); var out = v - prev; prev = v; return out; });
            }
            var HOUR_CURVE = [0.3, 0.2, 0.15, 0.15, 0.2, 0.35, 0.6, 0.85, 1, 1.1, 1.15, 1.2, 1.25, 1.2, 1.15, 1.1, 1.1, 1.2, 1.35, 1.45, 1.4, 1.2, 0.9, 0.55];

            /* Allocations, each with its daily traffic (starts, completes, rejects at entry and outcomes) */
            var ALLOCS = [], SURVEYS = [];
            $.each(BASICS, function(sid, b) {
                var status = b[13];
                if (['Draft', 'Testing', 'Ready'].indexOf(status) > -1) { return; }
                var last = status === 'Live' ? TODAY : (status === 'Paused' ? addDays(TODAY, -1) : (b[16] < TODAY ? b[16] : TODAY));
                var days = [];
                for (var d = b[15]; d <= last; d = addDays(d, 1)) { days.push(d); }
                var list = (FULL[sid] || derive(b)).map(function(a, i) {
                    var rnd = seeded(sid + a.sup);
                    var w = days.map(function(d) { return (0.55 + rnd() * 0.9) * (d === TODAY ? (NOW_HOUR + 1) / 24 : 1); });
                    var starts = spread(a.starts, w), comps = spread(a.completes, w);
                    var rejRate = 0.03 + SUPPLIERS[a.sup].fraud * 0.015;
                    var byDay = {};
                    $.each(days, function(j, d) {
                        var s = starts[j], c = Math.min(comps[j], s), rest = s - c, terms = Math.round(rest * 0.6), qf = Math.round(rest * 0.15);
                        byDay[d] = { starts: s, completes: c, rejects: Math.round(s * rejRate), terms: terms, qf: qf, drop: rest - terms - qf };
                    });
                    var hours = null;
                    if (byDay[TODAY]) {
                        var hw = HOUR_CURVE.slice(0, NOW_HOUR + 1).map(function(x) { return x * (0.7 + rnd() * 0.6); });
                        hours = { starts: spread(byDay[TODAY].starts, hw), rejects: spread(byDay[TODAY].rejects, hw) };
                    }
                    return { id: 'AL-' + sid.slice(-4) + '-' + (i + 1), sid: sid, sup: a.sup, status: a.status, pct: a.pct, daily: a.daily, byDay: byDay, hours: hours };
                });
                if (!list.length) { return; }
                ALLOCS = ALLOCS.concat(list);
                SURVEYS.push({ sid: sid, survey: b[0], client: b[1], country: b[5], status: status, ir: b[9], allocs: list });
            });

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function pct(a, b) { return b ? a / b * 100 : 0; }
            function swatch(sup) { return '<span class="sw" style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px;background:' + SUP_COLOR[sup] + '"></span>'; }

            /* =====================================================
            AGGREGATION FOR THE SELECTED RANGE
            ===================================================== */
            var range = 'today';
            function rangeDays() {
                if (range === 'today') { return [TODAY]; }
                if (range === 'all') { return null; }
                var out = [];
                for (var i = +range - 1; i >= 0; i--) { out.push(addDays(TODAY, -i)); }
                return out;
            }
            function aggAlloc(a) {
                var days = rangeDays(), t = { entries: 0, starts: 0, completes: 0, rejects: 0, terms: 0, qf: 0, drop: 0 };
                $.each(a.byDay, function(d, v) {
                    if (days && days.indexOf(d) < 0) { return; }
                    t.starts += v.starts; t.completes += v.completes; t.rejects += v.rejects; t.terms += v.terms; t.qf += v.qf; t.drop += v.drop;
                });
                t.entries = t.starts + t.rejects;
                t.today = a.byDay[TODAY] ? a.byDay[TODAY].starts : 0;
                return t;
            }
            var MIN_TRAFFIC = 20;
            function aggSurvey(s) {
                var tot = { entries: 0, starts: 0, completes: 0, rejects: 0, terms: 0, qf: 0, drop: 0 }, rows = [];
                $.each(s.allocs, function(i, a) {
                    var t = aggAlloc(a);
                    $.each(tot, function(k) { tot[k] += t[k]; });
                    rows.push({ a: a, t: t });
                });
                var target = s.allocs.filter(function(a) { return a.status === 'Active'; }).reduce(function(x, a) { return x + a.pct; }, 0);
                var drift = null;
                if (tot.starts >= MIN_TRAFFIC) {
                    drift = 0;
                    $.each(rows, function(i, r) {
                        r.actual = pct(r.t.starts, tot.starts);
                        r.target = r.a.status === 'Active' ? (target ? r.a.pct / target * 100 : 0) : 0;
                        r.drift = r.actual - r.target;
                        drift = Math.max(drift, Math.abs(r.drift));
                    });
                } else {
                    $.each(rows, function(i, r) { r.actual = null; r.target = r.a.status === 'Active' ? (target ? r.a.pct / target * 100 : 0) : 0; r.drift = null; });
                }
                return { tot: tot, rows: rows, drift: drift };
            }
            function driftClass(d) { return d == null ? 'd-na' : (d > 10 ? 'd-bad' : (d >= 5 ? 'd-warn' : 'd-ok')); }
            function driftText(d) { return d == null ? 'Too little traffic' : (d < 0.5 ? 'On target' : d.toFixed(1) + ' pts'); }
            var AGG = {};
            function recompute() { AGG = {}; $.each(SURVEYS, function(i, s) { AGG[s.sid] = aggSurvey(s); }); }
            recompute();

            /* Filter options */
            $.each(SUPPLIERS, function(k, s) { $('#supplierFilter').append(new Option(s.name, k)); });
            var clients = []; $.each(SURVEYS, function(i, s) { if (clients.indexOf(s.client) < 0) { clients.push(s.client); } });
            $.each(clients.sort(), function(i, c) { $('#clientFilter').append(new Option(c, c)); });

            /* =====================================================
            DATATABLE (one row per survey, supplier funnel in a child row)
            ===================================================== */
            function splitBar(parts) {
                return '<div class="split-bar">' + parts.filter(function(p) { return p[1] > 0; }).map(function(p) {
                    return '<span style="width:' + p[1].toFixed(2) + '%;background:' + SUP_COLOR[p[0]] + '" title="' + esc(SUPPLIERS[p[0]].name) + ' ' + p[1].toFixed(1) + '%"></span>';
                }).join('') + '</div>';
            }
            var opened = {};
            var table = $('#distTable').DataTable({
                data: SURVEYS,
                pageLength: 10,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[3, 'desc']],
                rowId: 'sid',
                columns: [
                    { data: 'sid', orderable: false, searchable: false, className: 'exp-col', render: function() { return '<button type="button" class="btn btn-sm btn-expand js-expand" title="Supplier detail"><i class="fas fa-chevron-down"></i></button>'; } },
                    { data: 'survey', render: function(d, t, s) {
                        if (t !== 'display') { return s.sid + ' ' + d + ' ' + s.client + ' ' + s.allocs.map(function(a) { return SUPPLIERS[a.sup].name; }).join(' '); }
                        return '<a class="rule-name" href="../survey/survey-performance.php?id=' + s.sid + '">' + esc(d) + '</a><span class="sub-value">' + s.sid + ' · ' + esc(s.client) + ' · ' + s.country + ' · ' + s.status + '</span>'; } },
                    { data: 'sid', orderable: false, render: function(d, t) {
                        if (t !== 'display') { return ''; }
                        var g = AGG[d];
                        var target = g.rows.map(function(r) { return [r.a.sup, r.target]; });
                        var actual = g.rows.map(function(r) { return [r.a.sup, r.actual || 0]; });
                        return '<div class="split-pair"><div class="sp-label">Target</div>' + splitBar(target) + '<div class="sp-label">Actual</div>' + (g.drift == null ? '<div class="sub-value">No traffic in this range</div>' : splitBar(actual)) +
                            '<div class="split-legend">' + g.rows.map(function(r) { return '<span class="lg"><span class="sw" style="background:' + SUP_COLOR[r.a.sup] + '"></span>' + esc(SUPPLIERS[r.a.sup].name) + ' ' + Math.round(r.target) + '%' + (r.actual != null ? ' / ' + Math.round(r.actual) + '%' : '') + '</span>'; }).join('') + '</div></div>'; } },
                    { data: 'sid', render: function(d, t) {
                        var g = AGG[d];
                        if (t !== 'display') { return g.drift == null ? -1 : g.drift; }
                        return '<span class="drift ' + driftClass(g.drift) + '">' + driftText(g.drift) + '</span>'; } },
                    { data: 'sid', className: 'num', render: function(d, t) { var g = AGG[d].tot; return t === 'display' ? num(g.entries) + '<div class="sub-value">' + num(g.rejects) + ' rejected</div>' : g.entries; } },
                    { data: 'sid', className: 'num', render: function(d, t) { var g = AGG[d].tot; return t === 'display' ? num(g.starts) : g.starts; } },
                    { data: 'sid', className: 'num', render: function(d, t) { var g = AGG[d].tot; return t === 'display' ? num(g.completes) + '<div class="sub-value">' + pct(g.completes, g.starts).toFixed(1) + '% conversion</div>' : g.completes; } },
                    { data: 'sid', orderable: false, render: function(d, t) {
                        var g = AGG[d].tot;
                        return t === 'display' ? '<div class="outcome-text"><b>' + num(g.terms) + '</b> terms · <b>' + num(g.qf) + '</b> quota full<br><b>' + num(g.drop) + '</b> dropouts</div>' : ''; } },
                    { data: 'sid', orderable: false, searchable: false, render: function(d, t, s) {
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                            '<button type="button" class="dropdown-item js-rebal"' + (s.status === 'Live' || s.status === 'Paused' ? '' : ' disabled') + '><i class="fas fa-balance-scale"></i> Rebalance Split</button>' +
                            '<button type="button" class="dropdown-item js-expand"><i class="fas fa-stream"></i> Supplier Funnel</button>' +
                            '<a class="dropdown-item" href="../survey/supplier-eligibility.php?id=' + s.sid + '"><i class="fas fa-user-check"></i> Supplier Eligibility</a>' +
                            '<a class="dropdown-item" href="../survey/survey-performance.php?id=' + s.sid + '"><img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> Survey Performance</a></div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No survey traffic yet.',
                    zeroRecords: 'No surveys match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ surveys',
                    infoEmpty: 'Showing 0 surveys',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                },
                drawCallback: function() {
                    /* Keep opened supplier rows open after a redraw */
                    this.api().rows({ page: 'current' }).every(function() {
                        if (opened[this.id()]) { this.child(childHtml(this.data())).show(); $(this.node()).addClass('shown'); }
                    });
                }
            });

            /* Child row: one line per supplier */
            function childHtml(s) {
                var g = AGG[s.sid], sup = $('#supplierFilter').val();
                var rows = g.rows.map(function(r) {
                    var a = r.a, t = r.t, hl = sup && sup === a.sup ? ' style="background:rgba(245,197,24,.12)"' : '';
                    var cap = a.daily ? num(t.today) + ' / ' + num(a.daily) : num(t.today);
                    var canToggle = s.status === 'Live' || s.status === 'Paused';
                    return '<tr' + hl + '><td>' + swatch(a.sup) + '<strong>' + esc(SUPPLIERS[a.sup].name) + '</strong><div class="sub-value">' + a.id + '</div></td>' +
                        '<td><span class="status-badge ' + (a.status === 'Active' ? 'r-active' : 'r-inactive') + '">' + a.status + '</span></td>' +
                        '<td class="num">' + Math.round(r.target) + '%</td><td class="num">' + (r.actual == null ? '-' : r.actual.toFixed(1) + '%') + '</td>' +
                        '<td><span class="drift ' + driftClass(r.drift == null ? null : Math.abs(r.drift)) + '">' + (r.drift == null ? '-' : (Math.abs(r.drift) < 0.05 ? '0.0' : (r.drift > 0 ? '+' : '') + r.drift.toFixed(1))) + '</span></td>' +
                        '<td class="num">' + num(t.entries) + '</td><td class="num">' + num(t.rejects) + '</td><td class="num">' + num(t.starts) + '</td><td class="num">' + num(t.completes) + '</td>' +
                        '<td class="num">' + pct(t.completes, t.starts).toFixed(1) + '%</td><td class="num">' + num(t.terms) + '</td><td class="num">' + num(t.qf) + '</td><td class="num">' + num(t.drop) + '</td>' +
                        '<td class="num">' + cap + '</td>' +
                        '<td>' + (canToggle ? '<button type="button" class="btn btn-light-custom btn-sm js-toggle" data-id="' + a.id + '">' + (a.status === 'Active' ? '<i class="fas fa-pause"></i> Pause' : '<i class="fas fa-play"></i> Resume') + '</button>' : '') + '</td></tr>';
                }).join('');
                return '<div class="child-wrap"><div class="table-responsive"><table class="table child-table"><thead><tr><th>Supplier</th><th>Status</th><th class="num">Target</th><th class="num">Actual</th><th>Drift</th><th class="num">Entries</th><th class="num">Rejected</th><th class="num">Starts</th><th class="num">Completes</th><th class="num">Conv.</th><th class="num">Terms</th><th class="num">Quota Full</th><th class="num">Dropouts</th><th class="num">Today / Daily Cap</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div></div>';
            }
            $('#distTable').on('click', '.js-expand', function() {
                var row = table.row($(this).closest('tr')), s = row.data();
                if (row.child.isShown()) { row.child.hide(); $(row.node()).removeClass('shown'); delete opened[s.sid]; }
                else { row.child(childHtml(s)).show(); $(row.node()).addClass('shown'); opened[s.sid] = 1; }
            });

            /* Filters */
            function passes(s) {
                var sup = $('#supplierFilter').val(), cl = $('#clientFilter').val(), dr = $('#driftFilter').val(), g = AGG[s.sid];
                if (sup && !s.allocs.some(function(a) { return a.sup === sup; })) { return false; }
                if (cl && s.client !== cl) { return false; }
                if (dr === 'live') { return s.status === 'Live'; }
                if (dr) { return g.drift != null && driftClass(g.drift) === 'd-' + dr; }
                /* Without a drift filter, hide closed surveys that had no traffic in this range */
                return s.status === 'Live' || s.status === 'Paused' || g.tot.entries > 0;
            }
            $.fn.dataTable.ext.search.push(function(settings, data, index, s) { return settings.nTable.id !== 'distTable' || passes(s); });
            function redraw() { table.rows().invalidate().draw(false); renderSide(); }
            $('#supplierFilter, #clientFilter, #driftFilter').on('change', redraw);
            var searchTimer;
            $('#distSearch').on('keyup', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { table.search(v).draw(); renderSide(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#distSearch').val()).draw(); renderSide(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#distSearch').val(''); $('#supplierFilter, #clientFilter, #driftFilter').val(''); table.search(''); redraw(); });
            $('.range-switch .btn').on('click', function() {
                $('.range-switch .btn').removeClass('active'); $(this).addClass('active');
                range = String($(this).data('range'));
                recompute(); redraw();
            });

            /* =====================================================
            SUMMARY, CHART AND SHARE LIST (follow the filters)
            ===================================================== */
            function visibleSurveys() { return table.rows({ search: 'applied' }).data().toArray(); }
            function visibleAllocs() {
                var sup = $('#supplierFilter').val(), out = [];
                $.each(visibleSurveys(), function(i, s) { $.each(s.allocs, function(j, a) { if (!sup || a.sup === sup) { out.push(a); } }); });
                return out;
            }
            function rangeText() {
                return { today: 'today until ' + ('0' + NOW_HOUR).slice(-2) + ':59', '7': 'the last 7 days', '30': 'the last 30 days', all: 'fieldwork to date' }[range];
            }
            function renderSummary(surveys, allocs) {
                var t = { entries: 0, starts: 0, completes: 0, rejects: 0 };
                $.each(allocs, function(i, a) { var x = aggAlloc(a); $.each(t, function(k) { t[k] += x[k]; }); });
                $('#sumEntries').text(num(t.entries)); $('#sumEntriesSub').text(num(t.starts) + ' starts, ' + rangeText());
                $('#sumCompletes').text(num(t.completes)); $('#sumCompletesSub').text(pct(t.completes, t.starts).toFixed(1) + '% of starts completed');
                var off = surveys.filter(function(s) { return AGG[s.sid].drift != null && AGG[s.sid].drift > 10; }).length;
                var measured = surveys.filter(function(s) { return AGG[s.sid].drift != null; }).length;
                $('#sumDrift').text(off); $('#sumDriftSub').text('of ' + measured + ' surveys with traffic are over 10 pts from target');
                $('#sumReject').text(num(t.rejects)); $('#sumRejectSub').text(pct(t.rejects, t.entries).toFixed(1) + '% of entries failed security or routing checks');
            }
            var chart = null;
            function renderChart(allocs) {
                var labels, keys, sups = {};
                if (range === 'today') {
                    keys = []; for (var h = 0; h <= NOW_HOUR; h++) { keys.push(h); }
                    labels = keys.map(function(h) { return ('0' + h).slice(-2) + ':00'; });
                } else {
                    keys = rangeDays();
                    if (!keys) {
                        var first = TODAY;
                        $.each(allocs, function(i, a) { $.each(a.byDay, function(d) { if (d < first) { first = d; } }); });
                        keys = []; for (var d = first; d <= TODAY; d = addDays(d, 1)) { keys.push(d); }
                    }
                    labels = keys.map(dayLabel);
                }
                $.each(allocs, function(i, a) {
                    var arr = sups[a.sup] = sups[a.sup] || keys.map(function() { return 0; });
                    $.each(keys, function(j, k) {
                        if (range === 'today') { if (a.hours && a.hours.starts[k] != null) { arr[j] += a.hours.starts[k] + a.hours.rejects[k]; } }
                        else if (a.byDay[k]) { arr[j] += a.byDay[k].starts + a.byDay[k].rejects; }
                    });
                });
                var ids = Object.keys(SUPPLIERS).filter(function(k) { return sups[k] && sups[k].some(function(v) { return v > 0; }); });
                var datasets = ids.map(function(k) { return { label: SUPPLIERS[k].name, data: sups[k], backgroundColor: SUP_COLOR[k], borderColor: '#fff', borderWidth: { top: 1 }, borderSkipped: false, borderRadius: 4, maxBarThickness: 10 }; });
                $('#chartSub').text((range === 'today' ? 'Hourly entries, ' : 'Daily entries, ') + rangeText());
                $('#chartLegend').html(ids.length ? ids.map(function(k) { return '<span class="lg"><span class="sw" style="background:' + SUP_COLOR[k] + '"></span>' + esc(SUPPLIERS[k].name) + '</span>'; }).join('') : '<span class="text-muted">No traffic in this range.</span>');
                if (chart) { chart.destroy(); }
                chart = new Chart(document.getElementById('distChart'), {
                    type: 'bar',
                    data: { labels: labels, datasets: datasets },
                    options: {
                        responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
                        plugins: { legend: { display: false }, tooltip: { backgroundColor: '#202654', padding: 10, boxPadding: 4, filter: function(i) { return i.raw > 0; } } },
                        scales: {
                            x: { stacked: true, grid: { display: false }, border: { display: false }, ticks: { color: '#8a8b8b', font: { size: 11 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 12 } },
                            y: { stacked: true, beginAtZero: true, border: { display: false }, grid: { color: '#eef0f2' }, ticks: { color: '#8a8b8b', font: { size: 11 }, maxTicksLimit: 5, precision: 0 } }
                        }
                    }
                });
            }
            function renderShare(allocs) {
                var by = {}, total = 0;
                $.each(allocs, function(i, a) {
                    var t = aggAlloc(a), x = by[a.sup] = by[a.sup] || { entries: 0, starts: 0, completes: 0, surveys: 0 };
                    x.entries += t.entries; x.starts += t.starts; x.completes += t.completes; if (t.entries) { x.surveys++; } total += t.entries;
                });
                var ids = Object.keys(by).filter(function(k) { return by[k].entries > 0; }).sort(function(x, y) { return by[y].entries - by[x].entries; });
                $('#shareList').html(ids.length ? ids.map(function(k) {
                    var x = by[k], p = pct(x.entries, total);
                    return '<li><div class="sl-top"><span class="sl-name">' + swatch(k) + esc(SUPPLIERS[k].name) + '</span><span class="sl-pct">' + p.toFixed(1) + '%</span></div>' +
                        '<div class="sl-meta">' + num(x.entries) + ' entries · ' + num(x.completes) + ' completes · ' + pct(x.completes, x.starts).toFixed(1) + '% conv. · ' + x.surveys + ' survey' + (x.surveys === 1 ? '' : 's') + '</div>' +
                        '<div class="sl-bar"><span style="width:' + p.toFixed(2) + '%;background:' + SUP_COLOR[k] + '"></span></div></li>';
                }).join('') : '<li class="text-muted">No traffic in this range.</li>');
            }
            function renderSide() {
                var surveys = visibleSurveys(), allocs = visibleAllocs();
                renderSummary(surveys, allocs); renderChart(allocs); renderShare(allocs);
                $('#dataStamp').text('Data as of ' + dayLabel(TODAY) + ', ' + ('0' + NOW_HOUR).slice(-2) + ':59.');
            }

            /* =====================================================
            REBALANCE
            ===================================================== */
            var rebal = null;
            function rebalRows() { return rebal.allocs.filter(function(a) { return a.status === 'Active'; }); }
            function rebalPreview() {
                var parts = [], sum = 0;
                $('#rebalBody .js-new').each(function() { var v = +this.value || 0; sum += v; parts.push([$(this).data('sup'), v]); });
                $('#rebalSum').text('Total ' + sum + '%' + (sum !== 100 ? ' (must be 100%)' : '')).toggleClass('text-danger', sum !== 100).toggleClass('text-success', sum === 100);
                $('#rebalBar').html($(splitBar(parts.map(function(p) { return [p[0], sum ? p[1] / sum * 100 : 0]; }))).html());
                $('#rebalLegend').html(parts.map(function(p) { return '<span class="lg"><span class="sw" style="background:' + SUP_COLOR[p[0]] + '"></span>' + esc(SUPPLIERS[p[0]].name) + ' ' + p[1] + '%</span>'; }).join(''));
                return sum;
            }
            function fillRebal(vals) { $('#rebalBody .js-new').each(function(i) { this.value = vals[i]; }); rebalPreview(); }
            /* Whole-number shares that add up to 100 */
            function toHundred(raw) {
                var tot = raw.reduce(function(t, v) { return t + v; }, 0) || 1, base = raw.map(function(v) { return Math.floor(v / tot * 100); });
                var left = 100 - base.reduce(function(t, v) { return t + v; }, 0);
                raw.map(function(v, i) { return [v / tot * 100 - base[i], i]; }).sort(function(x, y) { return y[0] - x[0]; }).slice(0, left).forEach(function(x) { base[x[1]]++; });
                return base;
            }
            $('#distTable').on('click', '.js-rebal', function() {
                var s = table.row($(this).closest('tr')).data(), g = AGG[s.sid];
                rebal = s;
                var act = rebalRows();
                $('#rebalSub').text(s.sid + ' · ' + s.survey + ' · actual split from ' + rangeText());
                $('#rebalLink').attr('href', '../survey/supplier-eligibility.php?id=' + s.sid);
                $('#rebalBody').html(act.length ? act.map(function(a) {
                    var r = g.rows.filter(function(x) { return x.a === a; })[0];
                    return '<tr><td>' + swatch(a.sup) + '<strong>' + esc(SUPPLIERS[a.sup].name) + '</strong></td><td class="text-right">' + a.pct + '%</td><td class="text-right">' + (r.actual == null ? '-' : r.actual.toFixed(1) + '%') + '</td>' +
                        '<td><div class="input-group input-group-sm" style="width:110px"><input type="number" class="form-control n-input js-new" min="0" max="100" data-sup="' + a.sup + '" value="' + a.pct + '"><div class="input-group-append"><span class="input-group-text">%</span></div></div></td></tr>';
                }).join('') : '<tr><td colspan="4" class="text-muted">No active suppliers on this survey. Resume one first.</td></tr>');
                $('#rebalActual').prop('disabled', g.drift == null || act.length < 2);
                $('#rebalEven').prop('disabled', act.length < 2);
                $('#rebalReason').val('').removeClass('is-invalid');
                rebalPreview();
                $('#rebalModal').modal('show');
            });
            $('#rebalBody').on('input', '.js-new', rebalPreview);
            $('#rebalEven').on('click', function() { fillRebal(toHundred(rebalRows().map(function() { return 1; }))); });
            $('#rebalActual').on('click', function() {
                var g = AGG[rebal.sid];
                fillRebal(toHundred(rebalRows().map(function(a) { return g.rows.filter(function(x) { return x.a === a; })[0].t.starts; })));
            });
            $('#rebalOk').on('click', function() {
                if (!rebal || !rebalRows().length) { return; }
                var sum = rebalPreview(), reason = $.trim($('#rebalReason').val());
                $('#rebalReason').toggleClass('is-invalid', !reason);
                if (sum !== 100 || !reason) { return; }
                /* In production: PUT /api/surveys/{id}/supplier-split with { shares, reason } */
                $('#rebalBody .js-new').each(function(i) { rebalRows()[i].pct = +this.value || 0; });
                rebal = null;
                $('#rebalModal').modal('hide');
                recompute(); redraw();
            });

            /* =====================================================
            PAUSE / RESUME ONE SUPPLIER ON A SURVEY
            ===================================================== */
            var toggling = null;
            $('#distTable').on('click', '.js-toggle', function() {
                var id = $(this).data('id'), a = ALLOCS.filter(function(x) { return x.id === id; })[0];
                var s = SURVEYS.filter(function(x) { return x.sid === a.sid; })[0];
                toggling = a;
                var pausing = a.status === 'Active';
                $('#toggleTitle').text(pausing ? 'Pause Traffic' : 'Resume Traffic');
                $('#toggleSub').text(SUPPLIERS[a.sup].name + ' on ' + s.sid + ' · ' + s.survey);
                var others = s.allocs.filter(function(x) { return x !== a && x.status === 'Active'; });
                var w = [];
                if (pausing && !others.length && s.status === 'Live') { w.push('This is the only active supplier, so the survey will get no traffic.'); }
                if (pausing && others.length) { w.push('Its ' + a.pct + '% share is shared out across ' + others.map(function(x) { return SUPPLIERS[x.sup].name; }).join(' and ') + ' in proportion to their targets.'); }
                if (!pausing) { w.push('It returns at its saved target of ' + a.pct + '%. Check the split adds up to 100% afterwards.'); }
                $('#toggleWarn').html('<div class="alert ' + (pausing && !others.length ? 'alert-warning' : 'alert-light border') + ' small">' + w.map(esc).join('<br>') + '</div>');
                $('#toggleReason').val('').removeClass('is-invalid');
                $('#toggleModal').modal('show');
            });
            $('#toggleOk').on('click', function() {
                var reason = $.trim($('#toggleReason').val());
                $('#toggleReason').toggleClass('is-invalid', !reason);
                if (!reason || !toggling) { return; }
                /* In production: PATCH /api/supplier-allocations/{id} with { status, reason } */
                toggling.status = toggling.status === 'Active' ? 'Paused' : 'Active';
                toggling = null;
                $('#toggleModal').modal('hide');
                recompute(); redraw();
            });

            /* =====================================================
            EXPORT (one line per supplier per survey shown)
            ===================================================== */
            $('#exportDist').on('click', function() {
                var sup = $('#supplierFilter').val();
                var rows = [['Range', rangeText()], [], ['Survey ID', 'Survey', 'Client', 'Market', 'Survey Status', 'Supplier ID', 'Supplier', 'Allocation Status', 'Target %', 'Actual %', 'Drift (pts)', 'Entries', 'Rejected', 'Starts', 'Completes', 'Conversion %', 'Terms', 'Quota Full', 'Dropouts']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(s) {
                    $.each(AGG[s.sid].rows, function(i, r) {
                        if (sup && r.a.sup !== sup) { return; }
                        var t = r.t;
                        rows.push([s.sid, s.survey, s.client, s.country, s.status, r.a.sup, SUPPLIERS[r.a.sup].name, r.a.status, r.target.toFixed(1), r.actual == null ? '' : r.actual.toFixed(1), r.drift == null ? '' : r.drift.toFixed(1), t.entries, t.rejects, t.starts, t.completes, pct(t.completes, t.starts).toFixed(1), t.terms, t.qf, t.drop]);
                    });
                });
                var csv = rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
                var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a');
                link.href = url; link.download = 'hbg-traffic-distribution-' + range + '.csv';
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            });

            table.draw();
            renderSide();
        });
    </script>

<?php include("../footer.php") ?>
