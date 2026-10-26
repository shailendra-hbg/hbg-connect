<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list routing-history">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-history"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Routing History</h6>
                            <div class="client-meta"> Every routing decision: which surveys a respondent was checked against, which rules applied, fallback attempts and the final outcome. </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <button id="exportHistory" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <a href="routing-rules.php" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-project-diagram"></i> Routing Rules
                        </a>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Routing Decisions </div>
                            <div class="summary-value" id="sumTotal"> 0 </div>
                            <div class="summary-change" id="sumTotalSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-route"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Routed First Try </div>
                            <div class="summary-value" id="sumFirst"> 0% </div>
                            <div class="summary-change" id="sumFirstSub"></div>
                            <div class="summary-icon green"><i class="fas fa-check-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Routed by Fallback </div>
                            <div class="summary-value" id="sumFallback"> 0 </div>
                            <div class="summary-change" id="sumFallbackSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-level-down-alt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Not Routed </div>
                            <div class="summary-value" id="sumNot"> 0 </div>
                            <div class="summary-change" id="sumNotSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-ban"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- INSIGHTS -->
            <div class="row">
                <div class="col-lg-6 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card rh-card mb-0">
                        <div class="chart-title">Why Attempts Failed</div>
                        <div class="chart-sub">Failed survey attempts, no-match results and security blocks for the decisions shown</div>
                        <ul class="reason-list" id="reasonList"></ul>
                    </div>
                </div>
                <div class="col-lg-6 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card rh-card mb-0">
                        <div class="chart-title">Outcome by Supplier</div>
                        <div class="chart-sub" id="supOutSub"></div>
                        <div class="sup-outcomes" id="supOutcomes"></div>
                        <div class="split-legend mt-2" id="outLegend"></div>
                    </div>
                </div>
            </div>

            <!-- DECISION LOG -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-list-alt"></i> </div>
                        <div>
                            <h3 class="card-title">Decision Log</h3>
                            <div class="section-subtitle" id="logSub"> One row per respondent session that reached the router </div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="histSearch" class="form-control" placeholder="Session, transaction, respondent...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="supplierFilter" class="custom-select"><option value=""> All Suppliers </option></select>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="surveyFilter" class="custom-select"><option value=""> All Surveys </option></select>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="outcomeFilter" class="custom-select">
                                <option value=""> All Outcomes </option>
                                <option>Routed</option>
                                <option>Fallback</option>
                                <option>No Match</option>
                                <option>Blocked</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="rangeFilter" class="custom-select">
                                <option value="today">Today</option>
                                <option value="yesterday">Yesterday</option>
                                <option value="7" selected>Last 7 days</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-6">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="historyTable" class="table custom-table history-table">
                        <thead>
                            <tr>
                                <th>Time</th>
                                <th>Session</th>
                                <th>Supplier</th>
                                <th>Market</th>
                                <th>Surveys Tried</th>
                                <th>Routing</th>
                                <th>Final Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        DECISION DETAIL MODAL
    ========================================================= -->
    <div class="modal fade" id="traceModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="traceTitle">Routing Decision</h5>
                        <small class="text-muted" id="traceSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="trace-info" id="traceInfo"></div>
                    <div class="modal-section">Decision Trace</div>
                    <ul class="sim-steps" id="traceSteps"></ul>
                    <div id="attemptWrap" class="mt-2">
                        <div class="modal-section">Survey Attempts</div>
                        <div class="table-responsive">
                            <table class="table sim-table mb-0">
                                <thead><tr><th>#</th><th>Survey</th><th>Client</th><th class="text-right">Score</th><th>Result</th></tr></thead>
                                <tbody id="attemptBody"></tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <a href="#" class="btn btn-light-custom mr-auto btn-sm" id="traceSurveyLink"><img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> Survey Performance</a>
                    <a href="routing-rules.php" class="btn btn-light-custom btn-sm"><i class="fas fa-project-diagram"></i> Routing Rules</a>
                    <button type="button" class="btn btn-primary btn-sm border-radius" data-dismiss="modal"> Close </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — decisions generated from the same surveys, suppliers, allocations and rules as the other routing pages
            In production: GET /api/routing/decisions?from=&to=&supplier=&survey=&outcome=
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
            var FRAUD_MAX = 5, QUALITY_FLOOR = 75, MOBILE_PULSE_CAP = 120;
            var FULL = { 'SUR-000001': ['SUP-000001', 'SUP-000002', 'SUP-000007'] };
            /* Same demo rule as Supplier Eligibility: the two best-quality suppliers that cover the market and device */
            function derive(b) {
                var blocked = CLIENT_BLOCKS[b[1]] || [];
                return Object.keys(SUPPLIERS).filter(function(k) {
                    var s = SUPPLIERS[k];
                    return s.status === 'Active' && s.markets.indexOf(b[5]) > -1 && blocked.indexOf(k) < 0 && s.fraud <= FRAUD_MAX && b[12].split('').some(function(d) { return s.devices.indexOf(d) > -1; });
                }).sort(function(x, y) { return SUPPLIERS[y].quality - SUPPLIERS[x].quality; }).slice(0, 2);
            }
            var LIVE = [];
            $.each(BASICS, function(sid, b) {
                if (b[13] === 'Live') { LIVE.push({ sid: sid, name: b[0], client: b[1], extId: b[4], country: b[5], language: b[6], loi: b[8], ir: b[9], devices: b[12], sups: FULL[sid] || derive(b) }); }
            });
            var DEVICE = { D: 'Desktop', M: 'Mobile', T: 'Tablet' };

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
            function pad(n, w) { return ('000000000' + n).slice(-(w || 2)); }
            var rnd = seeded('hbg-routing-history');
            function pick(arr) { return arr[Math.floor(rnd() * arr.length)]; }
            function pickWeighted(map) {
                var tot = 0, k; for (k in map) { tot += map[k]; }
                var r = rnd() * tot; for (k in map) { r -= map[k]; if (r < 0) { return k; } }
                return k;
            }
            var SUP_WEIGHT = { 'SUP-000001': 30, 'SUP-000002': 14, 'SUP-000003': 8, 'SUP-000004': 8, 'SUP-000005': 6, 'SUP-000006': 6, 'SUP-000007': 24, 'SUP-000008': 3 };
            var HOUR_CURVE = [0.3, 0.2, 0.15, 0.15, 0.2, 0.35, 0.6, 0.85, 1, 1.1, 1.15, 1.2, 1.25, 1.2, 1.15, 1.1, 1.1, 1.2, 1.35, 1.45, 1.4, 1.2, 0.9, 0.55];
            var SECURITY_FAILS = ['Duplicate respondent (digital fingerprint)', 'VPN or proxy detected', 'Fraud score above threshold', 'Geo-IP does not match country'];
            var QUOTA_CELLS = ['Age 18-34', 'Age 35-54', 'Female', 'Male', 'Region: South', 'Region: West', 'Household income $100k+'];

            /* One routing decision, with the trace of every rule it passed through */
            function decide(n, date, hour) {
                var min = Math.floor(rnd() * 60), sec = Math.floor(rnd() * 60);
                var sup = pickWeighted(SUP_WEIGHT), S = SUPPLIERS[sup];
                /* Most traffic arrives in markets where the supplier has work; the rest is off-target */
                var mine = LIVE.filter(function(v) { return v.sups.indexOf(sup) > -1; }), country, langs, dev;
                if (mine.length && rnd() < 0.9) {
                    var tv = pick(mine), devs = S.devices.split('').filter(function(x) { return tv.devices.indexOf(x) > -1; });
                    country = tv.country; dev = pick(devs.length ? devs : S.devices.split(''));
                    langs = country === 'US' && rnd() < 0.6 ? ['English', 'Spanish'] : [tv.language];
                } else {
                    country = pick(S.markets); dev = pick(S.devices.split(''));
                    langs = [{ MX: 'Spanish', DE: 'German', FR: 'French', JP: 'Japanese' }[country] || 'English'];
                }
                var language = langs.join(', ');
                var d = {
                    id: 'RS-' + date.replace(/-/g, '').slice(2) + '-' + pad(n, 4), txn: 'TXN-' + pad(Math.floor(rnd() * 1e9), 9), ref: 'pid_' + Math.floor(rnd() * 0xffffff).toString(16),
                    ts: date + ' ' + pad(hour) + ':' + pad(min) + ':' + pad(sec), date: date, sup: sup, country: country, language: language, device: DEVICE[dev],
                    steps: [], attempts: [], reasons: [], outcome: '', final: '', survey: null, ms: 80 + Math.floor(rnd() * 260)
                };
                function step(stage, text, rule, res) { d.steps.push({ stage: stage, text: text, rule: rule || '', res: res }); }
                function stop(outcome, final, reason) { d.outcome = outcome; d.final = final; if (reason) { d.reasons.push(reason); } step('Outcome', outcome === 'Blocked' ? 'Respondent ended with a security term and returned to the supplier.' : 'No survey available. Respondent returned to the supplier with a no-match status.', outcome === 'Blocked' ? '' : 'RR-0015 No-match fallback', 'out'); return d; }

                step('Entry', 'Entry link from ' + S.name + ' · ' + country + ' · ' + language + ' · ' + DEVICE[dev], '', 'ok');
                /* Security */
                if (S.status !== 'Active') { step('Security', 'Supplier is ' + S.status.toLowerCase() + ', so its traffic is not accepted.', '', 'out'); return stop('Blocked', 'Security term', 'Supplier suspended'); }
                if (rnd() < 0.02 + S.fraud * 0.008) { var why = pick(SECURITY_FAILS); step('Security', why + '.', '', 'out'); return stop('Blocked', 'Security term', why); }
                step('Security', 'Fingerprint, duplicate and geo-IP checks passed.', '', 'ok');

                /* Eligibility */
                var c = LIVE.filter(function(v) { return v.country === country && langs.indexOf(v.language) > -1; });
                step('Eligibility', c.length + ' of ' + LIVE.length + ' live surveys with open quota match ' + country + ' · ' + language + '.', 'RR-0001, RR-0003', c.length ? 'ok' : 'out');
                if (!c.length) { return stop('No Match', 'Returned', 'No live survey in market and language'); }
                var before = c.length;
                c = c.filter(function(v) { return v.devices.indexOf(dev) > -1; });
                step('Device', c.length === before ? 'All ' + before + ' support ' + DEVICE[dev] + '.' : (before - c.length) + ' removed: ' + DEVICE[dev] + ' not supported.', 'RR-0002 Device must be supported', c.length ? 'ok' : 'out');
                if (!c.length) { return stop('No Match', 'Returned', 'Device not supported'); }
                before = c.length;
                c = c.filter(function(v) { return (CLIENT_BLOCKS[v.client] || []).indexOf(sup) < 0; });
                if (c.length < before) { step('Exclusion', (before - c.length) + ' removed: ' + S.name + ' is excluded by the client.', sup === 'SUP-000003' ? 'RR-0004 Block Audience Hub on Cint' : 'RR-0005 No mobile-only panels on Dynata B2B', c.length ? 'ok' : 'out'); }
                if (!c.length) { return stop('No Match', 'Returned', 'Supplier excluded by client'); }
                before = c.length;
                c = c.filter(function(v) { return v.sups.indexOf(sup) > -1; });
                step('Allocation', c.length ? S.name + ' is allocated on ' + c.map(function(v) { return v.sid; }).join(', ') + '.' : S.name + ' has no allocation on the ' + before + ' matching survey' + (before > 1 ? 's' : '') + '.', 'RR-0011 Supplier split by allocation %', c.length ? 'ok' : 'out');
                if (!c.length) { return stop('No Match', 'Returned', 'Supplier not allocated'); }
                if (S.quality < QUALITY_FLOOR) { step('Quality', 'Supplier quality ' + S.quality + ' is under the floor of ' + QUALITY_FLOOR + '.', 'RR-0007 Supplier quality floor', 'out'); return stop('No Match', 'Returned', 'Supplier quality under floor'); }
                step('Quality', 'Supplier quality ' + S.quality + ' meets the floor of ' + QUALITY_FLOOR + '. Margin is at least 30% on every candidate.', 'RR-0006, RR-0007', 'ok');
                if (sup === 'SUP-000005' && rnd() < 0.15) { step('Traffic Cap', 'Hourly cap of ' + MOBILE_PULSE_CAP + ' reached.', 'RR-0008 Hourly cap for Mobile Pulse', 'out'); return stop('No Match', 'Returned', 'Hourly traffic cap reached'); }

                /* Priority */
                var scored = c.map(function(v) {
                    var score = 50 + Math.round(rnd() * 20) + (v.ir >= 20 ? 20 : 0) + (v.client === 'Kantar' ? 15 : 0);
                    return { v: v, score: score };
                }).sort(function(x, y) { return y.score - x.score; });
                step('Priority', 'Ordered ' + scored.map(function(x) { return x.v.sid + ' (' + x.score + ')'; }).join(', ') + '.', 'RR-0009 Prefer high-converting surveys', 'ok');

                /* Attempts with fallback */
                var tries = Math.min(3, scored.length), routedAt = -1;
                for (var i = 0; i < tries; i++) {
                    var x = scored[i], r = rnd(), res;
                    if (r < 0.78) { res = { ok: true, text: 'Qualified, redirected to client' }; }
                    else if (r < 0.91) { res = { ok: false, text: 'Quota full: ' + pick(QUOTA_CELLS) }; }
                    else { res = { ok: false, text: 'Did not qualify at prescreener' }; }
                    d.attempts.push({ sid: x.v.sid, name: x.v.name, client: x.v.client, score: x.score, ok: res.ok, text: res.text });
                    if (!res.ok) { d.reasons.push(res.text.indexOf('Quota full') === 0 ? 'Quota full at HBG' : res.text); }
                    step('Attempt ' + (i + 1), x.v.sid + ' ' + x.v.name + ' · ' + res.text + '.', i ? 'RR-0015 No-match fallback' : '', res.ok ? 'ok' : 'out');
                    if (res.ok) { routedAt = i; break; }
                }
                if (routedAt < 0) {
                    if (tries < scored.length) { step('Fallback', 'Stopped after ' + tries + ' attempts.', 'RR-0015 No-match fallback', 'out'); }
                    return stop('No Match', 'Returned', 'All survey attempts failed');
                }
                var v = scored[routedAt].v;
                d.survey = v.sid; d.outcome = routedAt ? 'Fallback' : 'Routed';
                step('Redirect', 'Sent to ' + v.client + ' survey ' + v.extId + '.', '', 'ok');
                /* What happened in the client survey */
                var recent = date === TODAY && hour === NOW_HOUR && min >= 35, p = rnd();
                if (recent) { d.final = 'In Survey'; }
                else if (p < v.ir / 100 * 0.82 + 0.12) { d.final = 'Complete'; d.loi = Math.max(3, v.loi + Math.round((rnd() - 0.4) * 8)); }
                else if (p < 0.78) { d.final = 'Terminate'; }
                else if (p < 0.88) { d.final = 'Quota Full'; }
                else { d.final = 'Dropout'; }
                step('Outcome', d.final === 'In Survey' ? 'Respondent is still in the client survey.' : 'Client returned ' + d.final.toLowerCase() + (d.loi ? ' after ' + d.loi + ' min' : '') + '.', '', d.final === 'Complete' || d.final === 'In Survey' ? 'ok' : 'skip');
                return d;
            }
            var ROWS = [];
            for (var day = 6; day >= 0; day--) {
                var date = addDays(TODAY, -day), seq = 0;
                for (var h = 0; h < 24; h++) {
                    if (date === TODAY && h > NOW_HOUR) { break; }
                    var n = Math.round(HOUR_CURVE[h] * (3 + rnd() * 2.5));
                    for (var k = 0; k < n; k++) { ROWS.push(decide(++seq, date, h)); }
                }
            }
            /* Sessions within an hour are generated out of minute order; sort them */
            ROWS.sort(function(a, b) { return a.ts < b.ts ? 1 : -1; });

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function pct(a, b) { return b ? a / b * 100 : 0; }
            function swatch(sup) { return '<span class="sw" style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px;background:' + SUP_COLOR[sup] + '"></span>'; }
            function timeLabel(ts) { var x = new Date(ts.replace(' ', 'T')); return x.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' + ts.slice(11, 19); }
            var OUT_CLASS = { 'Routed': 'o-routed', 'Fallback': 'o-fallback', 'No Match': 'o-nomatch', 'Blocked': 'o-blocked' };
            var OUT_COLOR = { 'Routed': '#2a9d88', 'Fallback': '#d9a800', 'No Match': '#b5b6b6', 'Blocked': '#a33b3b' };
            var FINAL_CLASS = { 'Complete': 'f-complete', 'Terminate': 'f-terminate', 'Quota Full': 'f-quota', 'Dropout': 'f-dropout', 'Returned': 'f-returned', 'In Survey': 'f-insurvey', 'Security term': 'f-blocked' };

            /* Filter options */
            $.each(SUPPLIERS, function(k, s) { $('#supplierFilter').append(new Option(s.name, k)); });
            $.each(LIVE, function(i, v) { $('#surveyFilter').append(new Option(v.sid + ' · ' + v.name, v.sid)); });

            /* =====================================================
            DATATABLE
            ===================================================== */
            var table = $('#historyTable').DataTable({
                data: ROWS,
                pageLength: 10,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[0, 'desc']],
                rowId: 'id',
                columns: [
                    { data: 'ts', render: function(d, t) { return t === 'display' ? '<span class="time-text">' + timeLabel(d) + '</span>' : d; } },
                    { data: 'id', render: function(d, t, r) {
                        if (t !== 'display') { return d + ' ' + r.txn + ' ' + r.ref; }
                        return '<span class="session-id">' + d + '</span><div class="sub-value">' + r.txn + '<br>ref ' + esc(r.ref) + '</div>'; } },
                    { data: 'sup', render: function(d, t) { return t === 'display' ? swatch(d) + esc(SUPPLIERS[d].name) : SUPPLIERS[d].name + ' ' + d; } },
                    { data: 'country', render: function(d, t, r) { return t === 'display' ? d + '<div class="sub-value">' + r.language + ' · ' + r.device + '</div>' : d + ' ' + r.language + ' ' + r.device; } },
                    { data: 'attempts', orderable: false, render: function(d, t, r) {
                        if (t !== 'display') { return d.map(function(a) { return a.sid + ' ' + a.name; }).join(' '); }
                        if (!d.length) { return '<span class="sub-value">' + esc(r.reasons[0] || '') + '</span>'; }
                        return '<div class="try-chain">' + d.map(function(a, i) {
                            return (i ? '<span class="arrow"><i class="fas fa-angle-right"></i></span>' : '') + '<span class="tr ' + (a.ok ? 'ok' : 'no') + '" title="' + esc(a.name + ': ' + a.text) + '">' + a.sid.slice(-6) + (a.ok ? ' <i class="fas fa-check"></i>' : ' <i class="fas fa-times"></i>') + '</span>';
                        }).join('') + '</div>'; } },
                    { data: 'outcome', render: function(d, t) { return t === 'display' ? '<span class="status-badge ' + OUT_CLASS[d] + '">' + d + '</span>' : d; } },
                    { data: 'final', render: function(d, t, r) { return t === 'display' ? '<span class="final-text ' + FINAL_CLASS[d] + '">' + d + '</span>' + (r.survey ? '<div class="sub-value">' + r.survey + '</div>' : '') : d; } },
                    { data: 'id', orderable: false, searchable: false, render: function() { return '<button type="button" class="btn btn-sm action-btn js-view" title="View decision"><img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"></button>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No routing decisions yet.',
                    zeroRecords: 'No routing decisions match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ decisions',
                    infoEmpty: 'Showing 0 decisions',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });

            /* Filters */
            function passes(r) {
                var sup = $('#supplierFilter').val(), sv = $('#surveyFilter').val(), out = $('#outcomeFilter').val(), rg = $('#rangeFilter').val();
                if (rg === 'today' && r.date !== TODAY) { return false; }
                if (rg === 'yesterday' && r.date !== addDays(TODAY, -1)) { return false; }
                if (sup && r.sup !== sup) { return false; }
                if (sv && !r.attempts.some(function(a) { return a.sid === sv; })) { return false; }
                if (out && r.outcome !== out) { return false; }
                return true;
            }
            $.fn.dataTable.ext.search.push(function(settings, data, index, r) { return settings.nTable.id !== 'historyTable' || passes(r); });
            function redraw() { table.draw(); renderSide(); }
            $('#supplierFilter, #surveyFilter, #outcomeFilter, #rangeFilter').on('change', redraw);
            var searchTimer;
            $('#histSearch').on('keyup', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { table.search(v); redraw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#histSearch').val()); redraw(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#histSearch').val(''); $('#supplierFilter, #surveyFilter, #outcomeFilter').val(''); $('#rangeFilter').val('7'); table.search(''); redraw(); });

            /* =====================================================
            SUMMARY AND INSIGHTS (follow the filters)
            ===================================================== */
            function renderSide() {
                var rows = table.rows({ search: 'applied' }).data().toArray(), n = rows.length, c = { 'Routed': 0, 'Fallback': 0, 'No Match': 0, 'Blocked': 0 };
                $.each(rows, function(i, r) { c[r.outcome]++; });
                var rg = $('#rangeFilter').val(), hours = rg === '7' ? 6 * 24 + NOW_HOUR + 1 : (rg === 'today' ? NOW_HOUR + 1 : 24);
                $('#sumTotal').text(num(n)); $('#sumTotalSub').text((n / hours < 10 ? (n / hours).toFixed(1) : num(Math.round(n / hours))) + ' an hour on average, ' + $('#rangeFilter option:selected').text().toLowerCase());
                $('#sumFirst').text(pct(c.Routed, n).toFixed(1) + '%'); $('#sumFirstSub').text(num(c.Routed) + ' sessions routed to their first survey');
                $('#sumFallback').text(num(c.Fallback)); $('#sumFallbackSub').text(pct(c.Fallback, n).toFixed(1) + '% routed on a second or third attempt');
                $('#sumNot').text(num(c['No Match'] + c.Blocked)); $('#sumNotSub').text(num(c['No Match']) + ' no match, ' + num(c.Blocked) + ' blocked at security');
                $('#logSub').text('One row per respondent session that reached the router. Data as of ' + timeLabel(TODAY + ' ' + pad(NOW_HOUR) + ':59:59').slice(0, -3) + '.');

                /* Reasons */
                var reasons = {};
                $.each(rows, function(i, r) { $.each(r.reasons, function(j, x) { reasons[x] = (reasons[x] || 0) + 1; }); });
                var keys = Object.keys(reasons).sort(function(a, b) { return reasons[b] - reasons[a]; }), max = keys.length ? reasons[keys[0]] : 1;
                $('#reasonList').html(keys.length ? keys.slice(0, 7).map(function(k) {
                    return '<li><div class="rl-top"><span class="rl-name">' + esc(k) + '</span><span class="rl-n">' + num(reasons[k]) + '</span></div><div class="rl-bar"><span style="width:' + (reasons[k] / max * 100).toFixed(1) + '%"></span></div></li>';
                }).join('') : '<li class="text-muted">Nothing failed for the decisions shown.</li>');

                /* Outcome by supplier */
                var by = {};
                $.each(rows, function(i, r) { var x = by[r.sup] = by[r.sup] || { n: 0, 'Routed': 0, 'Fallback': 0, 'No Match': 0, 'Blocked': 0 }; x.n++; x[r.outcome]++; });
                var sups = Object.keys(SUPPLIERS).filter(function(k) { return by[k]; }).sort(function(a, b) { return by[b].n - by[a].n; });
                $('#supOutSub').text('Share of each supplier\'s sessions by routing result');
                $('#supOutcomes').html(sups.length ? sups.map(function(k) {
                    var x = by[k];
                    return '<div class="so-row"><span class="so-name">' + swatch(k) + esc(SUPPLIERS[k].name) + '</span><div class="split-bar">' + ['Routed', 'Fallback', 'No Match', 'Blocked'].filter(function(o) { return x[o]; }).map(function(o) {
                        return '<span style="width:' + pct(x[o], x.n).toFixed(2) + '%;background:' + OUT_COLOR[o] + '" title="' + o + ': ' + x[o] + ' (' + pct(x[o], x.n).toFixed(1) + '%)"></span>';
                    }).join('') + '</div><span class="so-n">' + num(x.n) + '</span></div>';
                }).join('') : '<div class="text-muted small">No decisions match the selected filters.</div>');
                $('#outLegend').html(['Routed', 'Fallback', 'No Match', 'Blocked'].map(function(o) { return '<span class="lg"><span class="sw" style="background:' + OUT_COLOR[o] + '"></span>' + o + '</span>'; }).join(''));
            }

            /* =====================================================
            DECISION DETAIL
            ===================================================== */
            function openTrace(r) {
                $('#traceTitle').text('Routing Decision ' + r.id);
                $('#traceSub').html('<span class="status-badge ' + OUT_CLASS[r.outcome] + '">' + r.outcome + '</span> ' + esc(timeLabel(r.ts)));
                var info = [['Supplier', SUPPLIERS[r.sup].name], ['Respondent Ref', r.ref], ['Transaction', r.txn], ['Decision Time', r.ms + ' ms'], ['Market', r.country], ['Language', r.language], ['Device', r.device], ['Final Status', r.final + (r.survey ? ' · ' + r.survey : '')]];
                $('#traceInfo').html(info.map(function(x) { return '<div><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b></div>'; }).join(''));
                $('#traceSteps').html(r.steps.map(function(s) {
                    var label = { ok: 'Passed', out: 'Stopped', skip: 'Ended' }[s.res];
                    if (s.stage.indexOf('Attempt') === 0) { label = s.res === 'ok' ? 'Routed' : 'Failed'; }
                    if (s.stage === 'Outcome' && s.res === 'ok') { label = 'Done'; }
                    return '<li><span class="s-stage">' + esc(s.stage) + '</span><span>' + esc(s.text) + (s.rule ? '<span class="s-rule">' + esc(s.rule) + '</span>' : '') + '</span><span class="s-res ' + s.res + '">' + label + '</span></li>';
                }).join(''));
                $('#attemptWrap').toggle(r.attempts.length > 0);
                $('#attemptBody').html(r.attempts.map(function(a, i) {
                    return '<tr' + (a.ok ? ' class="picked"' : '') + '><td>' + (i + 1) + '</td><td><a href="../survey/survey-performance.php?id=' + a.sid + '">' + a.sid + '</a><div class="sub-value">' + esc(a.name) + '</div></td><td>' + esc(a.client) + '</td><td class="text-right">' + a.score + '</td><td class="' + (a.ok ? 'flag-ok' : 'flag-bad') + '">' + esc(a.text) + '</td></tr>';
                }).join(''));
                var sv = r.survey || (r.attempts[0] && r.attempts[0].sid);
                $('#traceSurveyLink').toggle(!!sv).attr('href', '../survey/survey-performance.php?id=' + sv);
                $('#traceModal').modal('show');
            }
            $('#historyTable').on('click', '.js-view', function() { openTrace(table.row($(this).closest('tr')).data()); });

            /* =====================================================
            EXPORT
            ===================================================== */
            $('#exportHistory').on('click', function() {
                var rows = [['Time', 'Session ID', 'Transaction ID', 'Respondent Ref', 'Supplier ID', 'Supplier', 'Market', 'Language', 'Device', 'Surveys Tried', 'Routing Outcome', 'Routed Survey', 'Final Status', 'Reasons', 'Decision ms']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(r) {
                    rows.push([r.ts, r.id, r.txn, r.ref, r.sup, SUPPLIERS[r.sup].name, r.country, r.language, r.device, r.attempts.map(function(a) { return a.sid + (a.ok ? ' (routed)' : ' (' + a.text + ')'); }).join(' > '), r.outcome, r.survey || '', r.final, r.reasons.join('; '), r.ms]);
                });
                var csv = rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
                var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a');
                link.href = url; link.download = 'hbg-routing-history.csv';
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            });

            /* Deep links: ?id=SUR-000001 filters to one survey, ?session=RS-... opens a decision */
            var params = new URLSearchParams(window.location.search);
            if (params.get('id') && $('#surveyFilter option[value="' + params.get('id') + '"]').length) { $('#surveyFilter').val(params.get('id')); }
            table.draw();
            renderSide();
            var ses = params.get('session');
            if (ses) { var hit = ROWS.filter(function(r) { return r.id === ses; })[0]; if (hit) { openTrace(hit); } }
        });
    </script>

<?php include("../footer.php") ?>
