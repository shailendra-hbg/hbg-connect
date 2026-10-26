<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list quality-dashboard">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-shield-alt"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Quality Dashboard</h6>
                            <div class="client-meta"> Fraud rate, security terminations, client rejections and supplier quality across all traffic. <span id="dataStamp"></span></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <div class="btn-group range-switch mr-2" role="group">
                            <button type="button" class="btn btn-light-custom btn-sm" data-range="7">7 Days</button>
                            <button type="button" class="btn btn-light-custom btn-sm active" data-range="30">30 Days</button>
                            <button type="button" class="btn btn-light-custom btn-sm" data-range="90">90 Days</button>
                        </div>
                        <button id="exportQuality" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <a href="suspicious-activity.html" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-user-secret"></i> Review Queue
                        </a>
                    </div>
                </div>
            </div>

            <!-- FILTERS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 col-md-4 mb-2 mb-lg-0">
                            <select id="clientFilter" class="custom-select"><option value=""> All Clients </option></select>
                        </div>
                        <div class="col-lg-3 col-md-4 mb-2 mb-lg-0">
                            <select id="supplierFilter" class="custom-select"><option value=""> All Suppliers </option></select>
                        </div>
                        <div class="col-lg-3 col-md-4 mb-2 mb-lg-0">
                            <select id="classFilter" class="custom-select">
                                <option value=""> All Quality Classes </option>
                                <option value="Excellent">Excellent (90+)</option>
                                <option value="Good">Good (80 to 89)</option>
                                <option value="Watch">Watch (70 to 79)</option>
                                <option value="Poor">Poor (under 70)</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-8 mb-2 mb-lg-0 d-flex align-items-center">
                            <small class="text-muted" id="filterNote"></small>
                        </div>
                        <div class="col-lg-1 col-md-4">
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
                            <div class="summary-label"> Fraud Rate </div>
                            <div class="summary-value" id="sumFraud"> 0% </div>
                            <div class="summary-change" id="sumFraudSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-user-secret"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Security Terminations </div>
                            <div class="summary-value" id="sumSec"> 0 </div>
                            <div class="summary-change" id="sumSecSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-shield-alt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Client Rejections </div>
                            <div class="summary-value" id="sumRej"> 0 </div>
                            <div class="summary-change" id="sumRejSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-times-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Supplier Quality </div>
                            <div class="summary-value" id="sumQuality"> 0 </div>
                            <div class="summary-change" id="sumQualitySub"></div>
                            <div class="summary-icon green"><i class="fas fa-star"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- TREND + SECURITY REASONS -->
            <div class="row">
                <div class="col-lg-8 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card qd-chart mb-0">
                        <div class="chart-title">Quality Trend</div>
                        <div class="chart-sub" id="trendSub"></div>
                        <div class="chart-wrap"><canvas id="trendChart"></canvas></div>
                        <div class="qd-legend">
                            <span class="lg"><span class="sw" style="background:#3f4bb0"></span>Security terminations, % of entries</span>
                            <span class="lg"><span class="sw" style="background:#2a9d88"></span>Client rejections, % of completes</span>
                        </div>
                    </div>
                </div>
                <div class="col-lg-4 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card qd-chart mb-0">
                        <div class="chart-title">Security Termination Reasons</div>
                        <div class="chart-sub">Why respondents were stopped before routing</div>
                        <ul class="reason-list" id="secReasons"></ul>
                    </div>
                </div>
            </div>

            <!-- SUPPLIER QUALITY -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-truck"></i> </div>
                        <div>
                            <h3 class="card-title">Supplier Quality</h3>
                            <div class="section-subtitle"> Score, trend and quality class per supplier, with the action currently applied </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="qualityTable" class="table custom-table quality-table">
                        <thead>
                            <tr>
                                <th>Supplier</th>
                                <th>Quality Score</th>
                                <th class="text-right">Entries</th>
                                <th class="text-right">Fraud Rate</th>
                                <th class="text-right">Security Terms</th>
                                <th class="text-right">Client Rejections</th>
                                <th>Action State</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>

            <!-- REJECTIONS + EVENTS -->
            <div class="row">
                <div class="col-lg-5 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card qd-chart mb-0">
                        <div class="chart-title">Client Rejection Reasons</div>
                        <div class="chart-sub">Completes the client rejected after fieldwork</div>
                        <ul class="reason-list rejections" id="rejReasons"></ul>
                    </div>
                </div>
                <div class="col-lg-7 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card qd-chart mb-0">
                        <div class="d-flex justify-content-between align-items-start">
                            <div>
                                <div class="chart-title">Recent High-Risk Events</div>
                                <div class="chart-sub" id="eventSub"></div>
                            </div>
                            <a href="suspicious-activity.html" class="btn btn-light-custom btn-sm">View all</a>
                        </div>
                        <ul class="event-list" id="eventList"></ul>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        QUALITY ACTION MODAL
    ========================================================= -->
    <div class="modal fade" id="actionModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Quality Action</h5>
                        <small class="text-muted" id="actionSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="action-options mb-2" id="actionOptions">
                        <div class="custom-control custom-radio">
                            <input type="radio" id="actWarning" name="qAction" value="Warning" class="custom-control-input">
                            <label class="custom-control-label" for="actWarning">Send warning<span class="opt-help">Notifies the supplier. Traffic is not changed.</span></label>
                        </div>
                        <div class="custom-control custom-radio">
                            <input type="radio" id="actCapped" name="qAction" value="Capped" class="custom-control-input">
                            <label class="custom-control-label" for="actCapped">Cap traffic<span class="opt-help">Limits entries per hour across all surveys.</span></label>
                        </div>
                        <div class="form-group ml-4 mb-2" id="capWrap" style="display:none">
                            <div class="input-group input-group-sm" style="max-width:200px">
                                <input type="number" id="capValue" class="form-control" min="1" value="100">
                                <div class="input-group-append"><span class="input-group-text">per hour</span></div>
                            </div>
                            <div class="invalid-feedback d-block" id="capError" style="display:none !important">Enter a cap of at least 1.</div>
                        </div>
                        <div class="custom-control custom-radio">
                            <input type="radio" id="actSuspended" name="qAction" value="Suspended" class="custom-control-input">
                            <label class="custom-control-label" for="actSuspended">Suspend supplier<span class="opt-help">Stops all traffic. Active allocations are paused.</span></label>
                        </div>
                        <div class="custom-control custom-radio">
                            <input type="radio" id="actEscalate" name="qAction" value="Escalated" class="custom-control-input">
                            <label class="custom-control-label" for="actEscalate">Escalate for manual review<span class="opt-help">Sends the supplier's recent events to the review queue.</span></label>
                        </div>
                        <div class="custom-control custom-radio">
                            <input type="radio" id="actNormal" name="qAction" value="Normal" class="custom-control-input">
                            <label class="custom-control-label" for="actNormal">Clear action<span class="opt-help">Returns the supplier to normal traffic.</span></label>
                        </div>
                    </div>
                    <div id="actionWarn"></div>
                    <div class="form-group mb-0">
                        <label for="actionReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="actionReason" class="form-control" rows="2" style="height:auto"></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary border-radius" id="actionOk"> Apply </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — same suppliers and clients as the Surveys and Routing pages
            In production: GET /api/quality/summary?from=&to=&client=&supplier=
            ===================================================== */
            var TODAY = '2026-10-19', DAYS = 90, USER = 'You';
            var SUPPLIERS = {
                'SUP-000001': { name: 'Panel Network Global', quality: 92, q0: 91, fraud: 1.2, f0: 1.3, vol: 520 },
                'SUP-000002': { name: 'Insight Supply Ltd.', quality: 88, q0: 89, fraud: 1.8, f0: 1.6, vol: 260 },
                'SUP-000003': { name: 'Audience Hub', quality: 81, q0: 85, fraud: 2.6, f0: 2.0, vol: 150 },
                'SUP-000004': { name: 'Research Panel Co.', quality: 85, q0: 84, fraud: 2.0, f0: 2.1, vol: 150 },
                'SUP-000005': { name: 'Mobile Pulse', quality: 64, q0: 72, fraud: 6.8, f0: 4.2, vol: 120 },
                'SUP-000006': { name: 'B2B Voices', quality: 90, q0: 89, fraud: 1.0, f0: 1.0, vol: 60 },
                'SUP-000007': { name: 'HBG Owned Panel', quality: 94, q0: 93, fraud: 0.6, f0: 0.7, vol: 400 },
                'SUP-000008': { name: 'Rewards Republic', quality: 58, q0: 69, fraud: 9.4, f0: 6.1, vol: 90, suspendedOn: '2026-10-10' }
            };
            var SUP_COLOR = { 'SUP-000001': '#3f4bb0', 'SUP-000002': '#2a9d88', 'SUP-000003': '#d9a800', 'SUP-000004': '#b0478a', 'SUP-000005': '#e07b39', 'SUP-000006': '#5b8fd6', 'SUP-000007': '#6c6d6d', 'SUP-000008': '#a33b3b' };
            var CLIENTS = { 'Cint': 26, 'Dynata': 22, 'Toluna': 16, 'Ipsos': 10, 'PureSpectrum': 14, 'Kantar': 12 };
            var CLIENT_BLOCKS = { 'Cint': ['SUP-000003'], 'Dynata': ['SUP-000005'] };
            /* Current action on each supplier (Mobile Pulse matches the routing rule RR-0008 hourly cap) */
            var STATE = {
                'SUP-000003': { action: 'Warning', note: 'Warning sent Oct 12 by Priya K.' },
                'SUP-000005': { action: 'Capped', cap: 120, note: 'Capped at 120 per hour since Sep 15 by Daniel R.' },
                'SUP-000008': { action: 'Suspended', note: 'Suspended Oct 10 by Mark T.' }
            };
            var SEC_REASONS = ['Duplicate respondent', 'VPN or proxy', 'Geo-IP mismatch', 'Bot or automation', 'High velocity', 'Device risk', 'Blocklisted'];
            /* How each supplier's security terminations split across the reasons */
            var SEC_MIX = {
                'default': [30, 18, 16, 8, 10, 10, 8],
                'SUP-000005': [14, 34, 12, 8, 10, 18, 4],
                'SUP-000008': [36, 10, 8, 24, 12, 4, 6],
                'SUP-000003': [26, 24, 14, 10, 12, 8, 6]
            };
            var REJ_REASONS = ['Speeding', 'Straightlining', 'Poor open-ends', 'Failed attention check', 'Duplicate in client data', 'Inconsistent answers'];
            var REJ_MIX = { 'default': [30, 22, 18, 14, 6, 10], 'SUP-000005': [38, 26, 14, 12, 4, 6], 'SUP-000008': [26, 18, 22, 10, 16, 8] };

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

            /* Daily traffic per supplier per client: entries, security terms, fraud flags, completes, client rejections */
            var DATA = {}, QDAY = {};
            $.each(SUPPLIERS, function(k, s) {
                var rq = seeded('q' + k);
                QDAY[k] = DATES.map(function(d, i) { return Math.round((s.q0 + (s.quality - s.q0) * i / (DAYS - 1) + (i === DAYS - 1 ? 0 : (rq() - 0.5) * 2)) * 10) / 10; });
                DATA[k] = {};
                $.each(CLIENTS, function(c, w) {
                    if ((CLIENT_BLOCKS[c] || []).indexOf(k) > -1) { return; }
                    var r = seeded(k + c);
                    var rows = DATES.map(function(d, i) {
                        if (s.suspendedOn && d >= s.suspendedOn) { return [0, 0, 0, 0, 0]; }
                        var f = s.f0 + (s.fraud - s.f0) * i / (DAYS - 1), q = QDAY[k][i];
                        /* Random rounding keeps small suppliers' rates right instead of rounding them to zero */
                        var rr = function(x) { return Math.floor(x + r()); };
                        var entries = rr(s.vol * w / 100 * (0.7 + r() * 0.6));
                        var fraud = rr(entries * f / 100 * (0.7 + r() * 0.6));
                        var sec = fraud + rr(entries * 0.011 * (0.6 + r() * 0.8));
                        var comp = rr((entries - sec) * (0.18 + r() * 0.06));
                        var rej = rr(comp * (0.012 + (100 - q) * 0.0034) * (0.6 + r() * 0.8));
                        return [entries, sec, fraud, comp, rej];
                    });
                    DATA[k][c] = rows;
                });
            });

            /* Recent quality events (last 3 days) */
            var EVENT_TYPES = [['Duplicate detected', 'Blocked'], ['VPN detected', 'Blocked'], ['Suspicious device', 'Flagged'], ['High velocity', 'Flagged'], ['Bot behaviour', 'Blocked'], ['Client rejection pattern', 'Flagged'], ['Fraud-tool failure', 'Flagged']];
            var EVENTS = [], re = seeded('events');
            var evWeights = { 'SUP-000001': 6, 'SUP-000002': 5, 'SUP-000003': 6, 'SUP-000004': 4, 'SUP-000005': 12, 'SUP-000006': 1, 'SUP-000007': 2, 'SUP-000008': 0 };
            function pickW(map) { var t = 0, k; for (k in map) { t += map[k]; } var x = re() * t; for (k in map) { x -= map[k]; if (x < 0) { return k; } } return k; }
            for (var n = 0; n < 46; n++) {
                var sup = pickW(evWeights), cl = Object.keys(CLIENTS).filter(function(c) { return (CLIENT_BLOCKS[c] || []).indexOf(sup) < 0; });
                var t = EVENT_TYPES[Math.floor(re() * EVENT_TYPES.length)], score = Math.round(55 + re() * 45);
                var hrs = Math.floor(re() * 62), ts = new Date(TODAY + 'T14:59:00'); ts.setHours(ts.getHours() - hrs); ts.setMinutes(Math.floor(re() * 60));
                EVENTS.push({
                    id: 'QE-' + ('0000' + (48210 + n)).slice(-6), ts: ts, sup: sup, client: cl[Math.floor(re() * cl.length)], type: t[0], action: t[1], score: score,
                    level: score >= 90 ? 'Critical' : (score >= 75 ? 'High' : (score >= 60 ? 'Medium' : 'Low')),
                    review: hrs < 20 ? 'Pending' : (re() < 0.6 ? 'Confirmed' : 'Cleared'), session: 'RS-2610' + ('0' + (19 - Math.floor(hrs / 24))).slice(-2) + '-' + ('000' + Math.floor(re() * 900 + 10)).slice(-4)
                });
            }
            EVENTS.sort(function(a, b) { return b.ts - a.ts; });

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function pct(a, b) { return b ? a / b * 100 : 0; }
            function swatch(sup) { return '<span style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px;background:' + SUP_COLOR[sup] + '"></span>'; }
            function qClass(q) { return q >= 90 ? 'Excellent' : (q >= 80 ? 'Good' : (q >= 70 ? 'Watch' : 'Poor')); }
            var Q_COLOR = { Excellent: '#2a9d88', Good: '#3f4bb0', Watch: '#d9a800', Poor: '#a33b3b' };
            /* lowerIsBetter: a fall in fraud rate is good, a fall in quality score is bad */
            function delta(now, before, unit, lowerIsBetter) {
                var d = now - before;
                if (Math.abs(d) < 0.05) { return '<span class="delta flat">no change</span>'; }
                var good = lowerIsBetter ? d < 0 : d > 0;
                return '<span class="delta ' + (good ? 'good' : 'bad') + '"><i class="fas fa-caret-' + (d > 0 ? 'up' : 'down') + '"></i> ' + Math.abs(d).toFixed(1) + unit + '</span>';
            }

            /* Filter options */
            $.each(CLIENTS, function(c) { $('#clientFilter').append(new Option(c, c)); });
            $.each(SUPPLIERS, function(k, s) { $('#supplierFilter').append(new Option(s.name, k)); });

            /* =====================================================
            AGGREGATION FOR RANGE AND FILTERS
            ===================================================== */
            var range = 30;
            function idx(offset) { return DAYS - range * (offset + 1); }   /* first day index of the range, offset 1 = previous period */
            function sumRows(sup, from, to) {
                var cl = $('#clientFilter').val(), t = [0, 0, 0, 0, 0];
                $.each(DATA[sup], function(c, rows) {
                    if (cl && c !== cl) { return; }
                    for (var i = Math.max(0, from); i < to; i++) { for (var j = 0; j < 5; j++) { t[j] += rows[i][j]; } }
                });
                return { entries: t[0], sec: t[1], fraud: t[2], comp: t[3], rej: t[4] };
            }
            function visibleSups() {
                var sf = $('#supplierFilter').val(), cf = $('#classFilter').val();
                return Object.keys(SUPPLIERS).filter(function(k) { return (!sf || k === sf) && (!cf || qClass(SUPPLIERS[k].quality) === cf); });
            }
            function supStats(k) {
                var now = sumRows(k, idx(0), DAYS), prev = sumRows(k, idx(1), idx(0));
                var qStart = QDAY[k][idx(0)], qNow = QDAY[k][DAYS - 1];
                return { k: k, now: now, prev: prev, q: qNow, qStart: qStart };
            }

            /* =====================================================
            SUPPLIER TABLE
            ===================================================== */
            function spark(k) {
                var vals = QDAY[k].slice(idx(0)), min = Math.min.apply(null, vals) - 1, max = Math.max.apply(null, vals) + 1, w = 90, h = 22;
                var pts = vals.map(function(v, i) { return (i / (vals.length - 1) * w).toFixed(1) + ',' + (h - (v - min) / (max - min) * h).toFixed(1); }).join(' ');
                return '<svg class="spark" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true"><polyline fill="none" stroke="' + Q_COLOR[qClass(QDAY[k][DAYS - 1])] + '" stroke-width="1.5" points="' + pts + '"/></svg>';
            }
            var table = $('#qualityTable').DataTable({
                data: [],
                pageLength: 10,
                lengthChange: false,
                info: false,
                scrollX: true,
                autoWidth: false,
                order: [[1, 'asc']],
                rowId: 'k',
                columns: [
                    { data: 'k', render: function(d, t) {
                        if (t !== 'display') { return SUPPLIERS[d].name; }
                        return '<a class="sup-name" href="../supplier/supplier-details.php?id=' + d + '">' + swatch(d) + esc(SUPPLIERS[d].name) + '</a><div class="sub-value">' + d + '</div>' + spark(d); } },
                    { data: 'q', render: function(d, t, r) {
                        if (t !== 'display') { return d; }
                        var c = qClass(d);
                        return '<div class="score-cell"><span class="score-num">' + d.toFixed(0) + '</span> <span class="status-badge q-' + c.toLowerCase() + '">' + c + '</span>' +
                            '<div class="score-bar"><span style="width:' + d + '%;background:' + Q_COLOR[c] + '"></span></div><div class="sub-value mt-1">' + delta(d, r.qStart, ' pts', false) + ' in ' + range + ' days</div></div>'; } },
                    { data: 'now.entries', className: 'num', render: function(d, t) { return t === 'display' ? num(d) : d; } },
                    { data: 'k', className: 'num', render: function(d, t, r) {
                        var v = pct(r.now.fraud, r.now.entries);
                        if (t !== 'display') { return v; }
                        return r.now.entries ? '<span class="' + (v > 5 ? 'rate-warn' : '') + '">' + v.toFixed(1) + '%</span><div class="sub-value">' + delta(v, pct(r.prev.fraud, r.prev.entries), ' pts', true) + '</div>' : '<div class="sub-value">No traffic</div>'; } },
                    { data: 'k', className: 'num', render: function(d, t, r) {
                        var v = pct(r.now.sec, r.now.entries);
                        if (t !== 'display') { return r.now.sec; }
                        return num(r.now.sec) + '<div class="sub-value">' + (r.now.entries ? v.toFixed(1) + '% of entries' : '') + '</div>'; } },
                    { data: 'k', className: 'num', render: function(d, t, r) {
                        var v = pct(r.now.rej, r.now.comp);
                        if (t !== 'display') { return v; }
                        return num(r.now.rej) + '<div class="sub-value ' + (v > 10 ? 'rate-warn' : '') + '">' + (r.now.comp ? v.toFixed(1) + '% of completes' : '') + '</div>'; } },
                    { data: 'k', render: function(d, t) {
                        var s = STATE[d] || { action: 'Normal' };
                        if (t !== 'display') { return s.action; }
                        return '<span class="status-badge a-' + s.action.toLowerCase() + '">' + s.action + '</span>' + (s.note ? '<div class="sub-value" style="max-width:170px;white-space:normal">' + esc(s.note) + '</div>' : ''); } },
                    { data: 'k', orderable: false, render: function(d) {
                        var s = STATE[d] || { action: 'Normal' };
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                            '<button type="button" class="dropdown-item js-action" data-act="Warning"><i class="fas fa-exclamation-triangle"></i> Send Warning</button>' +
                            '<button type="button" class="dropdown-item js-action" data-act="Capped"><i class="fas fa-tachometer-alt"></i> Cap Traffic</button>' +
                            (s.action === 'Suspended' ? '<button type="button" class="dropdown-item js-action" data-act="Normal"><i class="fas fa-play"></i> Reinstate Supplier</button>' : '<button type="button" class="dropdown-item text-danger js-action" data-act="Suspended"><i class="fas fa-ban"></i> Suspend Supplier</button>') +
                            '<button type="button" class="dropdown-item js-action" data-act="Escalated"><i class="fas fa-flag"></i> Escalate for Review</button>' +
                            '<div class="dropdown-divider"></div>' +
                            '<a class="dropdown-item" href="suspicious-activity.html?supplier=' + d + '"><i class="fas fa-user-secret"></i> Quality Events</a>' +
                            '<a class="dropdown-item" href="../supplier/supplier-details.php?id=' + d + '"><img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" class="mr-2" width="12"> Supplier Details</a></div></div>'; } }
                ],
                dom: 'rt',
                language: { emptyTable: 'No suppliers match the selected filters.', zeroRecords: 'No suppliers match the selected filters.' }
            });

            /* =====================================================
            RENDER
            ===================================================== */
            var chart = null;
            function render() {
                var sups = visibleSups(), stats = sups.map(supStats);
                table.clear().rows.add(stats).draw();

                /* Summary */
                var now = { entries: 0, sec: 0, fraud: 0, comp: 0, rej: 0 }, prev = { entries: 0, sec: 0, fraud: 0, comp: 0, rej: 0 }, qw = 0, qwStart = 0, qn = 0;
                $.each(stats, function(i, s) {
                    $.each(now, function(k) { now[k] += s.now[k]; prev[k] += s.prev[k]; });
                    qw += s.q * s.now.entries; qwStart += s.qStart * s.now.entries; qn += s.now.entries;
                });
                var fr = pct(now.fraud, now.entries), sr = pct(now.sec, now.entries), rr = pct(now.rej, now.comp);
                var vs = ' vs previous ' + range + ' days';
                $('#sumFraud').text(fr.toFixed(1) + '%'); $('#sumFraudSub').html(delta(fr, pct(prev.fraud, prev.entries), ' pts', true) + vs);
                $('#sumSec').text(num(now.sec)); $('#sumSecSub').html(sr.toFixed(1) + '% of ' + num(now.entries) + ' entries, ' + delta(sr, pct(prev.sec, prev.entries), ' pts', true));
                $('#sumRej').text(num(now.rej)); $('#sumRejSub').html(rr.toFixed(1) + '% of ' + num(now.comp) + ' completes, ' + delta(rr, pct(prev.rej, prev.comp), ' pts', true));
                var q = qn ? qw / qn : 0, qs = qn ? qwStart / qn : 0;
                var low = stats.filter(function(s) { return s.q < 70; }).length;
                $('#sumQuality').text(qn ? q.toFixed(1) : '-'); $('#sumQualitySub').html(qn ? 'traffic-weighted score, ' + delta(q, qs, ' pts', false) + (low ? ' · ' + low + ' poor' : '') : 'no traffic in this range');

                /* Trend: daily rates across the visible suppliers */
                var from = idx(0), labels = [], secS = [], rejS = [];
                for (var i = from; i < DAYS; i++) {
                    var e = 0, s = 0, c = 0, r = 0, cl = $('#clientFilter').val();
                    $.each(sups, function(j, k) { $.each(DATA[k], function(cn, rows) { if (cl && cn !== cl) { return; } e += rows[i][0]; s += rows[i][1]; c += rows[i][3]; r += rows[i][4]; }); });
                    labels.push(dayLabel(DATES[i])); secS.push(e ? +pct(s, e).toFixed(2) : null); rejS.push(c ? +pct(r, c).toFixed(2) : null);
                }
                $('#trendSub').text(labels[0] + ' to ' + labels[labels.length - 1] + ' · daily rates');
                var line = function(label, data, color) { return { label: label, data: data, borderColor: color, backgroundColor: color, borderWidth: 2, tension: 0.3, pointRadius: 0, pointHoverRadius: 5, pointHitRadius: 12, spanGaps: true }; };
                if (chart) { chart.destroy(); }
                chart = new Chart(document.getElementById('trendChart'), {
                    type: 'line',
                    data: { labels: labels, datasets: [line('Security terminations', secS, '#3f4bb0'), line('Client rejections', rejS, '#2a9d88')] },
                    options: {
                        responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
                        plugins: { legend: { display: false }, tooltip: { backgroundColor: '#202654', padding: 10, boxPadding: 4, callbacks: { label: function(x) { return ' ' + x.dataset.label + ': ' + (x.raw == null ? '-' : x.raw.toFixed(1) + '%'); } } } },
                        scales: {
                            x: { grid: { display: false }, border: { display: false }, ticks: { color: '#8a8b8b', font: { size: 11 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 8 } },
                            y: { beginAtZero: true, border: { display: false }, grid: { color: '#eef0f2' }, ticks: { color: '#8a8b8b', font: { size: 11 }, maxTicksLimit: 5, callback: function(v) { return v + '%'; } } }
                        }
                    }
                });

                /* Reasons */
                function reasons(names, mixes, field) {
                    var t = names.map(function() { return 0; });
                    $.each(stats, function(i, s) {
                        var m = mixes[s.k] || mixes['default'], tot = m.reduce(function(a, b) { return a + b; }, 0);
                        $.each(m, function(j, w) { t[j] += s.now[field] * w / tot; });
                    });
                    var all = t.reduce(function(a, b) { return a + b; }, 0), max = Math.max.apply(null, t) || 1;
                    return names.map(function(n, j) { return [n, Math.round(t[j]), all ? t[j] / all * 100 : 0, t[j] / max * 100]; }).sort(function(a, b) { return b[1] - a[1]; });
                }
                function reasonHtml(list) {
                    return list.some(function(x) { return x[1] > 0; }) ? list.map(function(x) {
                        return '<li><div class="rl-top"><span class="rl-name">' + esc(x[0]) + '</span><span class="rl-n">' + num(x[1]) + ' <small>' + x[2].toFixed(0) + '%</small></span></div><div class="rl-bar"><span style="width:' + x[3].toFixed(1) + '%"></span></div></li>';
                    }).join('') : '<li class="text-muted">None in this range.</li>';
                }
                $('#secReasons').html(reasonHtml(reasons(SEC_REASONS, SEC_MIX, 'sec')));
                $('#rejReasons').html(reasonHtml(reasons(REJ_REASONS, REJ_MIX, 'rej')));

                /* Events */
                var cl2 = $('#clientFilter').val();
                var ev = EVENTS.filter(function(e) { return sups.indexOf(e.sup) > -1 && (!cl2 || e.client === cl2); });
                var hi = ev.filter(function(e) { return e.level === 'High' || e.level === 'Critical'; }), pending = ev.filter(function(e) { return e.review === 'Pending'; }).length;
                $('#eventSub').text(pending + ' event' + (pending === 1 ? '' : 's') + ' waiting for review in the last 3 days');
                $('#eventList').html(hi.length ? hi.slice(0, 6).map(function(e) {
                    var when = e.ts.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' + ('0' + e.ts.getHours()).slice(-2) + ':' + ('0' + e.ts.getMinutes()).slice(-2);
                    return '<li><span class="status-badge r-' + e.level.toLowerCase() + '">' + e.level + '</span><div class="ev-main"><div class="ev-title">' + esc(e.type) + ' · ' + esc(SUPPLIERS[e.sup].name) + '</div>' +
                        '<div class="ev-meta">' + e.id + ' · session ' + e.session + ' · ' + esc(e.client) + ' · risk ' + e.score + '</div></div>' +
                        '<div class="ev-side"><div class="small font-weight-bold">' + e.action + '</div><div class="ev-meta">' + e.review + ' · ' + when + '</div></div></li>';
                }).join('') : '<li class="text-muted">No high-risk events for the selected filters.</li>');

                var parts = [];
                if ($('#clientFilter').val()) { parts.push($('#clientFilter').val()); }
                if ($('#supplierFilter').val()) { parts.push(SUPPLIERS[$('#supplierFilter').val()].name); }
                if ($('#classFilter').val()) { parts.push($('#classFilter').val() + ' suppliers'); }
                $('#filterNote').text(parts.length ? 'Showing ' + parts.join(' · ') : '');
                $('#dataStamp').text('Data as of ' + dayLabel(TODAY) + '.');
            }
            $('#clientFilter, #supplierFilter, #classFilter').on('change', render);
            $('#resetFilters').on('click', function() { $('#clientFilter, #supplierFilter, #classFilter').val(''); render(); });
            $('.range-switch .btn').on('click', function() {
                $('.range-switch .btn').removeClass('active'); $(this).addClass('active');
                range = +$(this).data('range'); render();
            });

            /* =====================================================
            QUALITY ACTIONS
            ===================================================== */
            var acting = null;
            function actionWarn() {
                var a = $('input[name="qAction"]:checked').val(), s = SUPPLIERS[acting], w = '';
                $('#capWrap').toggle(a === 'Capped');
                if (a === 'Suspended') { w = s.name + ' stops receiving traffic on every survey straight away.'; }
                if (a === 'Normal' && (STATE[acting] || {}).action === 'Suspended') { w = 'Reinstating does not resume allocations. Resume them in Supplier Allocation.'; }
                if (a === 'Capped' && s.quality >= 80) { w = 'This supplier is in a good quality class. Check the reason before capping.'; }
                $('#actionWarn').html(w ? '<div class="alert alert-warning small"><i class="fas fa-exclamation-triangle mr-1"></i> ' + esc(w) + '</div>' : '');
            }
            $('#qualityTable').on('click', '.js-action', function() {
                acting = table.row($(this).closest('tr')).data().k;
                var cur = STATE[acting] || { action: 'Normal' };
                $('#actionSub').text(SUPPLIERS[acting].name + ' · ' + acting + ' · now ' + cur.action);
                $('input[name="qAction"][value="' + $(this).data('act') + '"]').prop('checked', true);
                $('#capValue').val(cur.cap || 100).removeClass('is-invalid'); $('#capError').attr('style', 'display:none !important');
                $('#actionReason').val('').removeClass('is-invalid');
                actionWarn();
                $('#actionModal').modal('show');
            });
            $('input[name="qAction"]').on('change', actionWarn);
            $('#actionOk').on('click', function() {
                var a = $('input[name="qAction"]:checked').val(), reason = $.trim($('#actionReason').val()), cap = +$('#capValue').val();
                var capBad = a === 'Capped' && !(cap >= 1);
                $('#capValue').toggleClass('is-invalid', capBad); $('#capError').attr('style', capBad ? '' : 'display:none !important');
                $('#actionReason').toggleClass('is-invalid', !reason);
                if (!reason || capBad || !acting) { return; }
                /* In production: POST /api/suppliers/{id}/quality-actions with { action, cap, reason } */
                var on = dayLabel(TODAY);
                var notes = { Warning: 'Warning sent ' + on + ' by ' + USER, Capped: 'Capped at ' + cap + ' per hour since ' + on + ' by ' + USER, Suspended: 'Suspended ' + on + ' by ' + USER, Escalated: 'Escalated ' + on + ' by ' + USER, Normal: 'Cleared ' + on + ' by ' + USER };
                STATE[acting] = { action: a, cap: a === 'Capped' ? cap : null, note: notes[a] };
                acting = null;
                $('#actionModal').modal('hide');
                table.rows().invalidate().draw(false);
            });

            /* =====================================================
            EXPORT
            ===================================================== */
            $('#exportQuality').on('click', function() {
                var rows = [['Range', 'Last ' + range + ' days to ' + TODAY], ['Client', $('#clientFilter').val() || 'All'], [], ['Supplier ID', 'Supplier', 'Quality Score', 'Quality Class', 'Score Change', 'Entries', 'Fraud Flags', 'Fraud Rate %', 'Security Terms', 'Security Term Rate %', 'Completes', 'Client Rejections', 'Rejection Rate %', 'Action State', 'Action Note']];
                table.rows({ order: 'applied' }).data().each(function(r) {
                    var s = STATE[r.k] || { action: 'Normal', note: '' };
                    rows.push([r.k, SUPPLIERS[r.k].name, r.q.toFixed(1), qClass(r.q), (r.q - r.qStart).toFixed(1), r.now.entries, r.now.fraud, pct(r.now.fraud, r.now.entries).toFixed(2), r.now.sec, pct(r.now.sec, r.now.entries).toFixed(2), r.now.comp, r.now.rej, pct(r.now.rej, r.now.comp).toFixed(2), s.action, s.note || '']);
                });
                var csv = rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
                var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a');
                link.href = url; link.download = 'hbg-quality-dashboard-' + range + 'd.csv';
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            });

            render();
        });
    </script>

<?php include("../footer.php") ?>
