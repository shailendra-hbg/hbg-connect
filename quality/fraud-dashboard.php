<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list fraud-dashboard">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="row">
                    <div class="col-md-6">
                        <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                            <div class="section-icon purple"> <i class="fas fa-user-secret"></i> </div>
                            <div>
                                <h6 class="client-name mb-0">Fraud Dashboard</h6>
                                <div class="client-meta"> Fraud signals caught at entry: duplicates, IP and VPN checks, device risk, velocity, bots and partner scores. <span id="dataStamp"></span></div>
                            </div>
                        </div>
                    </div>
                    <div class="col-md-6 text-right">
                        <div class="btn-group range-switch mr-2" role="group">
                            <button type="button" class="btn btn-light-custom btn-sm" data-range="1">Today</button>
                            <button type="button" class="btn btn-light-custom btn-sm active" data-range="7">7 Days</button>
                            <button type="button" class="btn btn-light-custom btn-sm" data-range="30">30 Days</button>
                        </div>
                        <button id="exportFraud" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <a href="blocklist.html" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-ban"></i> Blocklist
                        </a>
                    </div>
                </div>
            </div>

            <!-- FILTERS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 col-md-4 mb-2 mb-lg-0">
                            <select id="supplierFilter" class="custom-select"><option value=""> All Suppliers </option></select>
                        </div>
                        <div class="col-lg-3 col-md-4 mb-2 mb-lg-0">
                            <select id="layerFilter" class="custom-select"><option value=""> All Detection Layers </option></select>
                        </div>
                        <div class="col-lg-5 col-md-4 mb-2 mb-lg-0 d-flex align-items-center">
                            <small class="text-muted" id="filterNote"></small>
                        </div>
                        <div class="col-lg-1 col-md-12">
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
                            <div class="summary-label"> Entries Screened </div>
                            <div class="summary-value" id="sumScreened"> 0 </div>
                            <div class="summary-change" id="sumScreenedSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-filter"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Blocked </div>
                            <div class="summary-value" id="sumBlocked"> 0 </div>
                            <div class="summary-change" id="sumBlockedSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-ban"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Flagged for Review </div>
                            <div class="summary-value" id="sumFlagged"> 0 </div>
                            <div class="summary-change" id="sumFlaggedSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-flag"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Security Partners </div>
                            <div class="summary-value" id="sumPartners"> 0 / 0 </div>
                            <div class="summary-change" id="sumPartnersSub"></div>
                            <div class="summary-icon green"><i class="fas fa-plug"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- CHARTS -->
            <div class="row">
                <div class="col-lg-8 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card qd-chart mb-0">
                        <div class="chart-title">Caught by Detection Layer</div>
                        <div class="chart-sub" id="layerSub"></div>
                        <div class="chart-wrap"><canvas id="layerChart"></canvas></div>
                        <div class="qd-legend" id="layerLegend"></div>
                    </div>
                </div>
                <div class="col-lg-4 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card qd-chart mb-0">
                        <div class="chart-title">Risk Score Distribution</div>
                        <div class="chart-sub">Entries by combined risk score. Flag at 60, block at 80.</div>
                        <div class="chart-wrap"><canvas id="riskChart"></canvas></div>
                        <div class="qd-legend">
                            <span class="lg"><span class="sw" style="background:#b5b6b6;height:8px;width:8px"></span>Pass</span>
                            <span class="lg"><span class="sw" style="background:#d9a800;height:8px;width:8px"></span>Flag</span>
                            <span class="lg"><span class="sw" style="background:#a33b3b;height:8px;width:8px"></span>Block</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- FRAUD RULES -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-sliders-h"></i> </div>
                        <div>
                            <h3 class="card-title">Fraud Rules</h3>
                            <div class="section-subtitle"> Detection rules with their severity, action and hits. False positives are flagged cases cleared on review. </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="rulesTable" class="table custom-table fraud-rules">
                        <thead>
                            <tr>
                                <th>Rule</th>
                                <th>Layer</th>
                                <th>Condition</th>
                                <th>Severity</th>
                                <th>Action</th>
                                <th class="text-right">Hits</th>
                                <th class="text-right">False Positives</th>
                                <th>Active</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>

            <!-- TOP SOURCES + PARTNERS -->
            <div class="row">
                <div class="col-xl-7 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card mb-0 h-100">
                        <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                            <div class="section-heading d-flex">
                                <div class="section-icon purple"> <i class="fas fa-crosshairs"></i> </div>
                                <div>
                                    <h3 class="card-title">Top Risk Sources</h3>
                                    <div class="section-subtitle"> IPs, networks and devices with the most blocked attempts </div>
                                </div>
                            </div>
                        </div>
                        <div class="table-responsive">
                            <table id="sourceTable" class="table custom-table source-table mb-0">
                                <thead>
                                    <tr>
                                        <th>Source</th>
                                        <th>Supplier</th>
                                        <th class="text-right">Attempts</th>
                                        <th class="text-right">Avg Risk</th>
                                        <th>Status</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody></tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div class="col-xl-5 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card qd-chart mb-0">
                        <div class="chart-title">Security Partner Integrations</div>
                        <div class="chart-sub">Third-party fraud tools called on every entry</div>
                        <div id="partnerCards"></div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        EDIT RULE MODAL
    ========================================================= -->
    <div class="modal fade" id="ruleModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <form id="ruleForm" novalidate>
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="ruleTitle">Edit Fraud Rule</h5>
                        <small class="text-muted" id="ruleSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="form-group" id="paramWrap">
                        <label for="rParam" id="rParamLabel">Threshold</label>
                        <input type="number" id="rParam" class="form-control" min="1" required>
                        <small class="form-text text-muted" id="rParamHelp"></small>
                        <div class="invalid-feedback" id="rParamError">Enter a value in range.</div>
                    </div>
                    <div class="form-row">
                        <div class="col-6 form-group">
                            <label for="rAction">Action</label>
                            <select id="rAction" class="custom-select"><option>Block</option><option>Flag</option><option>Score</option></select>
                        </div>
                        <div class="col-6 form-group">
                            <label for="rSeverity">Severity</label>
                            <select id="rSeverity" class="custom-select"><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select>
                        </div>
                    </div>
                    <small class="form-text text-muted mt-n2 mb-3" id="rActionHelp"></small>
                    <div class="form-group mb-0">
                        <label for="rReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="rReason" class="form-control" rows="2" style="height:auto" required></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom" data-dismiss="modal"> Cancel </button>
                    <button type="submit" class="btn btn-primary border-radius"> Save Rule </button>
                </div>
                </form>
            </div>
        </div>
    </div>

    <!-- =========================================================
        CONFIRM MODAL (rule on/off, add to blocklist)
    ========================================================= -->
    <div class="modal fade" id="confirmModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="confirmTitle">Confirm</h5>
                        <small class="text-muted" id="confirmSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div id="confirmText" class="small mb-3"></div>
                    <div class="form-group mb-0">
                        <label for="confirmReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="confirmReason" class="form-control" rows="2" style="height:auto"></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary border-radius" id="confirmOk"> Confirm </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — same suppliers as Quality Dashboard
            In production: GET /api/fraud/summary?from=&to=&supplier=&layer=
            ===================================================== */
            var TODAY = '2026-10-19', NOW_HOUR = 14, DAYS = 60;
            var SUPPLIERS = {
                'SUP-000001': { name: 'Panel Network Global', fraud: 1.2, vol: 520 },
                'SUP-000002': { name: 'Insight Supply Ltd.', fraud: 1.8, vol: 260 },
                'SUP-000003': { name: 'Audience Hub', fraud: 2.6, vol: 150 },
                'SUP-000004': { name: 'Research Panel Co.', fraud: 2.0, vol: 150 },
                'SUP-000005': { name: 'Mobile Pulse', fraud: 6.8, vol: 120 },
                'SUP-000006': { name: 'B2B Voices', fraud: 1.0, vol: 60 },
                'SUP-000007': { name: 'HBG Owned Panel', fraud: 0.6, vol: 400 },
                'SUP-000008': { name: 'Rewards Republic', fraud: 9.4, vol: 90, suspendedOn: '2026-10-10' }
            };
            var SUP_COLOR = { 'SUP-000001': '#3f4bb0', 'SUP-000002': '#2a9d88', 'SUP-000003': '#d9a800', 'SUP-000004': '#b0478a', 'SUP-000005': '#e07b39', 'SUP-000006': '#5b8fd6', 'SUP-000007': '#6c6d6d', 'SUP-000008': '#a33b3b' };
            var LAYERS = {
                duplicate: { name: 'Duplicate', color: '#3f4bb0' },
                ip: { name: 'IP & VPN', color: '#2a9d88' },
                device: { name: 'Device', color: '#d9a800' },
                velocity: { name: 'Velocity', color: '#b0478a' },
                bot: { name: 'Bot', color: '#e07b39' },
                partner: { name: 'Partner Score', color: '#8a8b8b' }
            };
            /* text uses {p} for the threshold; daily = hits per day across all suppliers; fp = % of flagged cases cleared on review */
            var RULES = [
                { id: 'FR-0001', name: 'Duplicate fingerprint', layer: 'duplicate', severity: 'High', action: 'Block', p: 30, unit: 'days', min: 1, max: 365, text: 'Same device fingerprint seen on the survey within {p} days', daily: 8, fp: 1.2, active: true },
                { id: 'FR-0002', name: 'Duplicate supplier PID', layer: 'duplicate', severity: 'High', action: 'Block', p: null, text: 'Same supplier PID enters the same survey twice', daily: 3, fp: 0.4, active: true },
                { id: 'FR-0003', name: 'VPN or proxy', layer: 'ip', severity: 'High', action: 'Block', p: 85, unit: 'risk score', min: 1, max: 100, text: 'VPN or proxy risk score of {p} or more', daily: 6, fp: 3.1, active: true },
                { id: 'FR-0004', name: 'Datacenter IP', layer: 'ip', severity: 'Critical', action: 'Block', p: null, text: 'IP belongs to a hosting or datacenter network', daily: 3, fp: 0.8, active: true },
                { id: 'FR-0005', name: 'Geo-IP mismatch', layer: 'ip', severity: 'Medium', action: 'Flag', p: 250, unit: 'km', min: 1, max: 5000, text: 'IP location is more than {p} km outside the panel country', daily: 6, fp: 17.5, active: true },
                { id: 'FR-0006', name: 'Poor IP reputation', layer: 'ip', severity: 'Medium', action: 'Flag', p: 75, unit: 'risk score', min: 1, max: 100, text: 'IP reputation risk of {p} or more', daily: 4, fp: 11.8, active: true },
                { id: 'FR-0007', name: 'High-risk device', layer: 'device', severity: 'High', action: 'Block', p: 80, unit: 'risk score', min: 1, max: 100, text: 'Device risk of {p} or more (emulator, tampered browser)', daily: 3, fp: 2.2, active: true },
                { id: 'FR-0008', name: 'Shared device', layer: 'device', severity: 'High', action: 'Block', p: 5, unit: 'PIDs', min: 2, max: 50, text: 'One device used by {p} or more supplier PIDs in 24 hours', daily: 2, fp: 4.0, active: true },
                { id: 'FR-0009', name: 'IP velocity', layer: 'velocity', severity: 'Medium', action: 'Flag', p: 10, unit: 'attempts', min: 2, max: 500, text: '{p} or more attempts from one IP in an hour', daily: 5, fp: 9.1, active: true },
                { id: 'FR-0010', name: 'Respondent velocity', layer: 'velocity', severity: 'Low', action: 'Score', p: 3, unit: 'entries', min: 2, max: 50, text: '{p} or more survey entries by one respondent in 10 minutes', daily: 4, fp: 6.3, active: true },
                { id: 'FR-0011', name: 'Bot behaviour', layer: 'bot', severity: 'Critical', action: 'Block', p: 90, unit: 'bot score', min: 1, max: 100, text: 'Bot behaviour score of {p} or more', daily: 3, fp: 0.6, active: true },
                { id: 'FR-0012', name: 'Honeypot field', layer: 'bot', severity: 'Medium', action: 'Flag', p: null, text: 'Hidden form field was filled in', daily: 2, fp: 5.0, active: false, offSince: '2026-10-01' },
                { id: 'FR-0013', name: 'Partner fraud score', layer: 'partner', severity: 'High', action: 'Block', p: 70, unit: 'partner score', min: 1, max: 100, text: 'Fraud partner score of {p} or more', daily: 2, fp: 2.7, active: true }
            ];
            var PARTNERS = [
                { name: 'IP Intelligence Partner', role: 'IP reputation, VPN, proxy and datacenter checks', status: 'Healthy', latency: 84, fail: 0.2, mode: 'Fail open', note: 'Feeds rules FR-0003 to FR-0006.' },
                { name: 'Device Fingerprint Partner', role: 'Fingerprint, device risk and shared devices', status: 'Healthy', latency: 112, fail: 0.4, mode: 'Fail open', note: 'Feeds rules FR-0001, FR-0007 and FR-0008.' },
                { name: 'Bot Detection Partner', role: 'Behaviour scoring and partner fraud score', status: 'Degraded', latency: 640, fail: 3.8, mode: 'Fail open', note: 'Timeouts since 11:20 today. Entries that time out pass on the other checks only.' }
            ];
            var SOURCES = [
                { type: 'IP range', value: '185.220.101.x', sup: 'SUP-000005', attempts: 214, risk: 94, layer: 'ip', status: 'Watching' },
                { type: 'Network', value: 'AS14061 (hosting)', sup: 'SUP-000005', attempts: 168, risk: 91, layer: 'ip', status: 'Watching' },
                { type: 'Device', value: 'fp_9c1e…a07b', sup: 'SUP-000003', attempts: 97, risk: 88, layer: 'device', status: 'Watching' },
                { type: 'IP range', value: '103.152.18.x', sup: 'SUP-000002', attempts: 76, risk: 82, layer: 'velocity', status: 'Watching' },
                { type: 'Device', value: 'fp_41d0…e93c', sup: 'SUP-000005', attempts: 64, risk: 86, layer: 'device', status: 'Blocklisted' },
                { type: 'Network', value: 'AS9009 (VPN provider)', sup: 'SUP-000004', attempts: 58, risk: 87, layer: 'ip', status: 'Watching' },
                { type: 'IP range', value: '45.133.1.x', sup: 'SUP-000001', attempts: 41, risk: 79, layer: 'bot', status: 'Watching' },
                { type: 'Device', value: 'fp_7a22…1bd4', sup: 'SUP-000003', attempts: 33, risk: 84, layer: 'duplicate', status: 'Watching' }
            ];
            var HOUR_CURVE = [0.3, 0.2, 0.15, 0.15, 0.2, 0.35, 0.6, 0.85, 1, 1.1, 1.15, 1.2, 1.25, 1.2, 1.15, 1.1, 1.1, 1.2, 1.35, 1.45, 1.4, 1.2, 0.9, 0.55];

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
            function dayLabel(d) { return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
            var DATES = []; for (var i = DAYS - 1; i >= 0; i--) { DATES.push(addDays(TODAY, -i)); }
            var TODAY_PART = (NOW_HOUR + 1) / 24;

            /* Each supplier's share of fraud hits follows its volume and fraud rate */
            var WEIGHT = {}, wTot = 0;
            $.each(SUPPLIERS, function(k, s) { WEIGHT[k] = s.vol * s.fraud; wTot += WEIGHT[k]; });
            /* Entries per supplier per day, and hits per rule per supplier per day */
            var ENTRIES = {}, HITS = {};
            $.each(SUPPLIERS, function(k, s) {
                var r = seeded('e' + k);
                ENTRIES[k] = DATES.map(function(d) { return s.suspendedOn && d >= s.suspendedOn ? 0 : Math.round(s.vol * (0.85 + r() * 0.3) * (d === TODAY ? TODAY_PART : 1)); });
            });
            $.each(RULES, function(i, rule) {
                HITS[rule.id] = {};
                $.each(SUPPLIERS, function(k, s) {
                    var r = seeded(rule.id + k), share = WEIGHT[k] / wTot * 1.7;
                    HITS[rule.id][k] = DATES.map(function(d) {
                        if (s.suspendedOn && d >= s.suspendedOn) { return 0; }
                        if (!rule.active && rule.offSince && d >= rule.offSince) { return 0; }
                        return Math.floor(rule.daily * share * (0.6 + r() * 0.8) * (d === TODAY ? TODAY_PART : 1) + r());
                    });
                });
            });

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function pct(a, b) { return b ? a / b * 100 : 0; }
            function swatch(sup) { return '<span style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px;background:' + SUP_COLOR[sup] + '"></span>'; }
            function delta(now, before, unit, lowerIsBetter) {
                var d = now - before;
                if (Math.abs(d) < 0.05) { return '<span class="delta flat">no change</span>'; }
                var good = lowerIsBetter ? d < 0 : d > 0;
                return '<span class="delta ' + (good ? 'good' : 'bad') + '"><i class="fas fa-caret-' + (d > 0 ? 'up' : 'down') + '"></i> ' + Math.abs(d).toFixed(1) + unit + '</span>';
            }
            /* Change in a count against the previous period; fewer hits is good */
            function countDelta(now, before) {
                var d = Math.round(now - before);
                if (!d) { return '<span class="delta flat">no change</span>'; }
                return '<span class="delta ' + (d < 0 ? 'good' : 'bad') + '"><i class="fas fa-caret-' + (d > 0 ? 'up' : 'down') + '"></i> ' + num(Math.abs(d)) + '</span>';
            }
            function ruleText(r) { return esc(r.text).replace('{p}', '<b>' + r.p + '</b>'); }

            /* Filter options */
            $.each(SUPPLIERS, function(k, s) { $('#supplierFilter').append(new Option(s.name, k)); });
            $.each(LAYERS, function(k, l) { $('#layerFilter').append(new Option(l.name, k)); });

            /* =====================================================
            AGGREGATION
            ===================================================== */
            var range = 7;
            function span(offset) { var to = DAYS - range * offset; return [to - range, to]; }
            function sups() { var s = $('#supplierFilter').val(); return s ? [s] : Object.keys(SUPPLIERS); }
            function ruleHits(rule, from, to) {
                var t = 0;
                $.each(sups(), function(i, k) { for (var d = Math.max(0, from); d < to; d++) { t += HITS[rule.id][k][d]; } });
                return t;
            }
            function entries(from, to) {
                var t = 0;
                $.each(sups(), function(i, k) { for (var d = Math.max(0, from); d < to; d++) { t += ENTRIES[k][d]; } });
                return t;
            }
            function visibleRules() { var l = $('#layerFilter').val(); return RULES.filter(function(r) { return !l || r.layer === l; }); }
            /* A respondent can trip several rules; count each blocked/flagged entry once by taking 80% of rule hits */
            var OVERLAP = 0.8;
            function outcome(from, to, rules) {
                var o = { Block: 0, Flag: 0, Score: 0 };
                $.each(rules || RULES, function(i, r) { o[r.action] += ruleHits(r, from, to); });
                return { blocked: Math.round(o.Block * OVERLAP), flagged: Math.round(o.Flag * OVERLAP), scored: o.Score };
            }

            /* =====================================================
            RULES TABLE
            ===================================================== */
            var table = $('#rulesTable').DataTable({
                data: [],
                pageLength: 10,
                lengthChange: false,
                info: false,
                scrollX: true,
                autoWidth: false,
                order: [[5, 'desc']],
                rowId: 'id',
                createdRow: function(row, r) { $(row).toggleClass('rule-off', !r.active); },
                columns: [
                    { data: 'name', render: function(d, t, r) { return t === 'display' ? '<div class="rule-name">' + esc(d) + '</div><div class="sub-value">' + r.id + '</div>' : d + ' ' + r.id; } },
                    { data: 'layer', render: function(d, t) { return t === 'display' ? '<span class="layer-badge l-' + d + '">' + LAYERS[d].name + '</span>' : LAYERS[d].name; } },
                    { data: 'text', orderable: false, render: function(d, t, r) { return t === 'display' ? '<div class="threshold-text">' + ruleText(r) + '</div>' : d; } },
                    { data: 'severity', render: function(d, t) { var o = ['Low', 'Medium', 'High', 'Critical'].indexOf(d); return t === 'display' ? '<span class="status-badge r-' + d.toLowerCase() + '">' + d + '</span>' : (t === 'sort' ? o : d); } },
                    { data: 'action', render: function(d, t) { return t === 'display' ? '<span class="action-text x-' + d.toLowerCase() + '">' + d + '</span>' : d; } },
                    { data: 'hits', className: 'num', render: function(d, t, r) {
                        if (t !== 'display') { return d; }
                        if (!r.active && !d) { return '<span class="sub-value">Off since ' + dayLabel(r.offSince) + '</span>'; }
                        return num(d) + '<span class="sub-value ml-2">' + countDelta(d, r.prevHits) + '</span>'; } },
                    { data: 'fp', className: 'num', render: function(d, t) { return t === 'display' ? '<span class="' + (d > 10 ? 'rate-warn' : '') + '"' + (d > 10 ? ' title="Over 10% of flags are cleared on review. Worth checking the threshold."' : '') + '>' + d.toFixed(1) + '%' + (d > 10 ? ' <i class="fas fa-exclamation-circle"></i>' : '') + '</span>' : d; } },
                    { data: 'active', render: function(d, t, r) {
                        if (t !== 'display') { return d ? 1 : 0; }
                        return '<div class="custom-control custom-switch"><input type="checkbox" class="custom-control-input js-toggle" id="sw' + r.id + '"' + (d ? ' checked' : '') + '><label class="custom-control-label" for="sw' + r.id + '"></label></div>'; } },
                    { data: 'id', orderable: false, render: function() { return '<button type="button" class="btn btn-sm action-btn js-edit" title="Edit rule"><i class="fas fa-pen"></i></button>'; } }
                ],
                dom: 'rt',
                language: { emptyTable: 'No rules in this layer.' }
            });

            /* =====================================================
            RENDER
            ===================================================== */
            var layerChart = null, riskChart = null;
            function render() {
                var now = span(0), prev = span(1), rules = visibleRules();
                /* Today is compared with the same hours yesterday */
                var ps = range === 1 ? TODAY_PART : 1;
                var rows = rules.map(function(r) { return $.extend(r, { hits: ruleHits(r, now[0], now[1]), prevHits: Math.round(ruleHits(r, prev[0], prev[1]) * ps) }); });
                table.clear().rows.add(rows).draw();

                /* Summary */
                var e = entries(now[0], now[1]), ep = entries(prev[0], prev[1]) * ps;
                var o = outcome(now[0], now[1], rules), op = outcome(prev[0], prev[1], rules); op.blocked *= ps;
                var label = range === 1 ? 'today until ' + ('0' + NOW_HOUR).slice(-2) + ':59' : 'last ' + range + ' days';
                var vs = range === 1 ? ' vs yesterday' : ' vs previous ' + range + ' days';
                $('#sumScreened').text(num(e)); $('#sumScreenedSub').text(label);
                $('#sumBlocked').text(num(o.blocked)); $('#sumBlockedSub').html(pct(o.blocked, e).toFixed(2) + '% of entries, ' + delta(pct(o.blocked, e), pct(op.blocked, ep), ' pts', true) + vs);
                var pending = Math.round(o.flagged * (range === 1 ? 0.7 : (range === 7 ? 0.18 : 0.06)));
                $('#sumFlagged').text(num(o.flagged)); $('#sumFlaggedSub').text(pct(o.flagged, e).toFixed(2) + '% of entries · ' + num(pending) + ' waiting for review');
                var ok = PARTNERS.filter(function(p) { return p.status === 'Healthy'; }).length, bad = PARTNERS.filter(function(p) { return p.status !== 'Healthy'; });
                $('#sumPartners').text(ok + ' / ' + PARTNERS.length + ' healthy'); $('#sumPartnersSub').text(bad.length ? bad.map(function(p) { return p.name + ' ' + p.status.toLowerCase(); }).join(', ') : 'All partners responding normally');

                /* Layer chart: daily, or hourly for today */
                var labels, series = {}, l = $('#layerFilter').val();
                $.each(LAYERS, function(k) { if (!l || k === l) { series[k] = []; } });
                if (range === 1) {
                    var hw = HOUR_CURVE.slice(0, NOW_HOUR + 1), hsum = hw.reduce(function(a, b) { return a + b; }, 0);
                    labels = hw.map(function(x, h) { return ('0' + h).slice(-2) + ':00'; });
                    $.each(series, function(k, arr) {
                        var tot = 0; $.each(RULES, function(i, r) { if (r.layer === k && r.action !== 'Score') { tot += ruleHits(r, DAYS - 1, DAYS); } });
                        var cum = 0, prevV = 0;
                        $.each(hw, function(h, w) { cum += w; var v = Math.round(tot * cum / hsum); arr.push(v - prevV); prevV = v; });
                    });
                } else {
                    labels = [];
                    for (var d = now[0]; d < now[1]; d++) {
                        labels.push(dayLabel(DATES[d]));
                        $.each(series, function(k, arr) {
                            var t = 0; $.each(RULES, function(i, r) { if (r.layer === k && r.action !== 'Score') { $.each(sups(), function(j, s) { t += HITS[r.id][s][d]; }); } });
                            arr.push(t);
                        });
                    }
                }
                var keys = Object.keys(series).filter(function(k) { return series[k].some(function(v) { return v > 0; }); });
                $('#layerSub').text((range === 1 ? 'Hourly' : 'Daily') + ' blocks and flags, ' + label + '. Score-only rules are not counted.');
                $('#layerLegend').html(keys.map(function(k) { return '<span class="lg"><span class="sw" style="height:8px;width:8px;vertical-align:0;background:' + LAYERS[k].color + '"></span>' + LAYERS[k].name + '</span>'; }).join('') || '<span class="text-muted">Nothing caught in this range.</span>');
                if (layerChart) { layerChart.destroy(); }
                layerChart = new Chart(document.getElementById('layerChart'), {
                    type: 'bar',
                    data: { labels: labels, datasets: keys.map(function(k) { return { label: LAYERS[k].name, data: series[k], backgroundColor: LAYERS[k].color, borderColor: '#fff', borderWidth: { top: 1 }, borderSkipped: false, borderRadius: 4, maxBarThickness: 10 }; }) },
                    options: {
                        responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
                        plugins: { legend: { display: false }, tooltip: { backgroundColor: '#202654', padding: 10, boxPadding: 4, filter: function(x) { return x.raw > 0; } } },
                        scales: {
                            x: { stacked: true, grid: { display: false }, border: { display: false }, ticks: { color: '#8a8b8b', font: { size: 11 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 10 } },
                            y: { stacked: true, beginAtZero: true, border: { display: false }, grid: { color: '#eef0f2' }, ticks: { color: '#8a8b8b', font: { size: 11 }, maxTicksLimit: 5, precision: 0 } }
                        }
                    }
                });

                /* Risk distribution: passes fall off from low scores, flags fill 60 to 79, blocks fill 80 to 100 */
                var all = outcome(now[0], now[1]), pass = Math.max(0, e - all.blocked - all.flagged);
                var bins = ['0-9', '10-19', '20-29', '30-39', '40-49', '50-59', '60-69', '70-79', '80-89', '90-100'];
                var pw = [34, 26, 17, 11, 7, 5], vals = pw.map(function(w) { return Math.round(pass * w / 100); });
                vals.push(Math.round(all.flagged * 0.62), all.flagged - Math.round(all.flagged * 0.62), Math.round(all.blocked * 0.45), all.blocked - Math.round(all.blocked * 0.45));
                var colors = bins.map(function(b, i) { return i < 6 ? '#b5b6b6' : (i < 8 ? '#d9a800' : '#a33b3b'); });
                if (riskChart) { riskChart.destroy(); }
                riskChart = new Chart(document.getElementById('riskChart'), {
                    type: 'bar',
                    data: { labels: bins, datasets: [{ label: 'Entries', data: vals, backgroundColor: colors, borderRadius: 4, maxBarThickness: 10 }] },
                    options: {
                        responsive: true, maintainAspectRatio: false,
                        plugins: { legend: { display: false }, tooltip: { backgroundColor: '#202654', padding: 10, callbacks: { title: function(x) { return 'Risk ' + x[0].label; }, label: function(x) { return ' ' + num(x.raw) + ' entries'; } } } },
                        scales: {
                            x: { grid: { display: false }, border: { display: false }, ticks: { color: '#8a8b8b', font: { size: 10 }, maxRotation: 0, autoSkip: false, callback: function(v, i) { return i % 2 ? '' : bins[i].split('-')[0]; } } },
                            y: { type: 'logarithmic', border: { display: false }, grid: { color: '#eef0f2' }, ticks: { color: '#8a8b8b', font: { size: 11 }, callback: function(v) { return [1, 10, 100, 1000, 10000, 100000].indexOf(v) > -1 ? num(v) : ''; } } }
                        }
                    }
                });

                /* Top sources */
                var sf = $('#supplierFilter').val();
                var src = SOURCES.filter(function(s) { return (!sf || s.sup === sf) && (!l || s.layer === l); });
                var scale = range === 1 ? 0.12 : (range === 7 ? 1 : 3.4);
                $('#sourceTable tbody').html(src.length ? src.map(function(s, i) {
                    var idx = SOURCES.indexOf(s);
                    return '<tr><td><div class="mono">' + esc(s.value) + '</div><span class="sub-value">' + s.type + ' · ' + LAYERS[s.layer].name + '</span></td><td>' + swatch(s.sup) + esc(SUPPLIERS[s.sup].name) + '</td>' +
                        '<td class="num">' + num(Math.max(1, Math.round(s.attempts * scale))) + '</td><td class="num"><span class="status-badge r-' + (s.risk >= 90 ? 'critical' : (s.risk >= 80 ? 'high' : 'medium')) + '">' + s.risk + '</span></td>' +
                        '<td><span class="status-badge ' + (s.status === 'Blocklisted' ? 'a-blocked' : 'a-warning') + '">' + s.status + '</span></td>' +
                        '<td class="text-right">' + (s.status === 'Blocklisted' ? '<a href="blocklist.html" class="btn btn-light-custom btn-sm">View</a>' : '<button type="button" class="btn btn-light-custom btn-sm js-block" data-i="' + idx + '"><i class="fas fa-ban"></i> Block</button>') + '</td></tr>';
                }).join('') : '<tr><td colspan="6" class="text-muted text-center">No risk sources for the selected filters.</td></tr>');

                /* Partners */
                $('#partnerCards').html(PARTNERS.map(function(p) {
                    return '<div class="partner-card mb-2"><div class="p-head"><div><div class="p-name">' + esc(p.name) + '</div><div class="p-role">' + esc(p.role) + '</div></div><span class="status-badge p-' + p.status.toLowerCase() + '">' + p.status + '</span></div>' +
                        '<div class="p-grid"><div><b>' + num(e) + '</b>calls</div><div><b>' + p.latency + ' ms</b>avg response</div><div><b class="' + (p.fail > 2 ? 'rate-warn' : '') + '">' + p.fail.toFixed(1) + '%</b>failed or timed out</div></div>' +
                        '<div class="p-foot">' + p.mode + ' · ' + esc(p.note) + '</div></div>';
                }).join(''));

                var parts = [];
                if (sf) { parts.push(SUPPLIERS[sf].name); }
                if (l) { parts.push(LAYERS[l].name + ' layer'); }
                $('#filterNote').text(parts.length ? 'Showing ' + parts.join(' · ') : '');
                $('#dataStamp').text('Data as of ' + dayLabel(TODAY) + ', ' + ('0' + NOW_HOUR).slice(-2) + ':59.');
            }
            $('#supplierFilter, #layerFilter').on('change', render);
            $('#resetFilters').on('click', function() { $('#supplierFilter, #layerFilter').val(''); render(); });
            $('.range-switch .btn').on('click', function() {
                $('.range-switch .btn').removeClass('active'); $(this).addClass('active');
                range = +$(this).data('range'); render();
            });

            /* =====================================================
            EDIT RULE
            ===================================================== */
            var editing = null;
            var ACTION_HELP = { Block: 'Ends the entry with a security term.', Flag: 'Lets the respondent continue and sends the case to the review queue.', Score: 'Adds to the combined risk score only.' };
            $('#rAction').on('change', function() { $('#rActionHelp').text(ACTION_HELP[this.value]); });
            $('#rulesTable').on('click', '.js-edit', function() {
                var r = editing = table.row($(this).closest('tr')).data();
                $('#ruleForm').removeClass('was-validated');
                $('#ruleTitle').text('Edit ' + r.name); $('#ruleSub').text(r.id + ' · ' + LAYERS[r.layer].name + ' layer');
                $('#paramWrap').toggle(r.p != null);
                if (r.p != null) {
                    $('#rParam').val(r.p).attr({ min: r.min, max: r.max }).prop('required', true);
                    $('#rParamLabel').text('Threshold (' + r.unit + ')'); $('#rParamHelp').html(ruleText(r).replace(/<b>\d+<\/b>/, '<b>X</b>'));
                    $('#rParamError').text('Enter a value from ' + r.min + ' to ' + r.max + '.');
                } else { $('#rParam').prop('required', false); }
                $('#rAction').val(r.action).trigger('change'); $('#rSeverity').val(r.severity); $('#rReason').val('');
                $('#ruleModal').modal('show');
            });
            $('#ruleForm').on('submit', function(e) {
                e.preventDefault();
                if (!this.checkValidity()) { $(this).addClass('was-validated'); return; }
                /* In production: PUT /api/fraud-rules/{id} with { threshold, action, severity, reason } */
                if (editing.p != null) { editing.p = +$('#rParam').val(); }
                editing.action = $('#rAction').val(); editing.severity = $('#rSeverity').val();
                editing = null;
                $('#ruleModal').modal('hide');
                render();
            });

            /* =====================================================
            CONFIRM: rule on/off, add source to blocklist
            ===================================================== */
            var pending = null;
            function askConfirm(opts) {
                pending = opts;
                $('#confirmTitle').text(opts.title); $('#confirmSub').text(opts.sub); $('#confirmText').html(opts.text);
                $('#confirmReason').val('').removeClass('is-invalid');
                $('#confirmModal').modal('show');
            }
            $('#confirmModal').on('hidden.bs.modal', function() { if (pending && pending.cancel) { pending.cancel(); } pending = null; });
            $('#confirmOk').on('click', function() {
                var reason = $.trim($('#confirmReason').val());
                $('#confirmReason').toggleClass('is-invalid', !reason);
                if (!reason || !pending) { return; }
                pending.ok(); pending = null;
                $('#confirmModal').modal('hide');
                render();
            });
            $('#rulesTable').on('change', '.js-toggle', function() {
                var r = table.row($(this).closest('tr')).data(), on = this.checked, box = this;
                askConfirm({
                    title: (on ? 'Turn on ' : 'Turn off ') + r.name, sub: r.id,
                    text: on ? 'The rule starts checking new entries straight away.' : '<div class="alert alert-warning mb-0"><i class="fas fa-exclamation-triangle mr-1"></i> Entries this rule would catch will reach surveys. It caught ' + num(r.hits) + ' in the selected range.</div>',
                    /* In production: PATCH /api/fraud-rules/{id} with { active, reason } */
                    ok: function() { r.active = on; r.offSince = on ? null : TODAY; },
                    cancel: function() { box.checked = !on; }
                });
            });
            $('#sourceTable').on('click', '.js-block', function() {
                var s = SOURCES[+$(this).data('i')];
                askConfirm({
                    title: 'Add to Blocklist', sub: s.type + ' ' + s.value,
                    text: 'Future entries from this ' + s.type.toLowerCase() + ' are blocked at security for every supplier and survey. You can remove it from the Blocklist page.',
                    /* In production: POST /api/blocklist with { type, value, reason } */
                    ok: function() { s.status = 'Blocklisted'; }
                });
            });

            /* =====================================================
            EXPORT
            ===================================================== */
            $('#exportFraud').on('click', function() {
                var rows = [['Range', range === 1 ? 'Today' : 'Last ' + range + ' days to ' + TODAY], [], ['Rule ID', 'Rule', 'Layer', 'Condition', 'Severity', 'Action', 'Active', 'Hits', 'Previous Period Hits', 'False Positive %']];
                table.rows({ order: 'applied' }).data().each(function(r) {
                    rows.push([r.id, r.name, LAYERS[r.layer].name, r.text.replace('{p}', r.p), r.severity, r.action, r.active ? 'Yes' : 'No', r.hits, r.prevHits, r.fp.toFixed(1)]);
                });
                var csv = rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
                var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a');
                link.href = url; link.download = 'hbg-fraud-rules.csv';
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            });

            render();
        });
    </script>

<?php include("../footer.php") ?>
