<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <!-- Duplicate Detection styles: shared classes from quality-dashboard.css + page-specific classes -->
    <link rel="stylesheet" href="<?php echo $base_url; ?>quality/css/quality-dashboard.css?v=<?php echo time(); ?>" type="text/css">
    <link rel="stylesheet" href="<?php echo $base_url; ?>quality/css/duplicate-detection.css?v=<?php echo time(); ?>" type="text/css">

    <div class="content-wrapper">

        <div class="content clients-list duplicate-detection">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-clone"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Duplicate Detection</h6>
                            <div class="client-meta" id="ruleSummary"></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <div class="btn-group range-switch mr-2" role="group">
                            <button type="button" class="btn btn-light-custom btn-sm" data-range="1">Today</button>
                            <button type="button" class="btn btn-light-custom btn-sm active" data-range="7">7 Days</button>
                            <button type="button" class="btn btn-light-custom btn-sm" data-range="30">30 Days</button>
                        </div>
                        <button id="exportDup" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <button id="openSettings" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-cog"></i> Duplicate Rules
                        </button>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Duplicates Caught </div>
                            <div class="summary-value" id="sumCaught"> 0 </div>
                            <div class="summary-change" id="sumCaughtSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-clone"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Duplicate Rate </div>
                            <div class="summary-value" id="sumRate"> 0% </div>
                            <div class="summary-change" id="sumRateSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-percentage"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Cross-Supplier </div>
                            <div class="summary-value" id="sumCross"> 0 </div>
                            <div class="summary-change" id="sumCrossSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-random"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Open Clusters </div>
                            <div class="summary-value" id="sumOpen"> 0 </div>
                            <div class="summary-change" id="sumOpenSub"></div>
                            <div class="summary-icon green"><i class="fas fa-tasks"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- INSIGHTS -->
            <div class="row">
                <div class="col-lg-6 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card qd-chart mb-0">
                        <div class="chart-title">By Match Type</div>
                        <div class="chart-sub">Duplicate attempts by what linked them to an earlier entry</div>
                        <ul class="reason-list" id="typeList"></ul>
                    </div>
                </div>
                <div class="col-lg-6 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card qd-chart mb-0">
                        <div class="chart-title">By Supplier</div>
                        <div class="chart-sub">Duplicate attempts per supplier, and per 1,000 of its entries</div>
                        <ul class="reason-list rejections" id="supList"></ul>
                    </div>
                </div>
            </div>

            <!-- CLUSTERS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-project-diagram"></i> </div>
                        <div>
                            <h3 class="card-title">Duplicate Clusters</h3>
                            <div class="section-subtitle"> Entries linked by the same respondent, PID, device, IP or session. The first entry is allowed, later ones are caught. </div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="dupSearch" class="form-control" placeholder="Cluster, device, IP, PID...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="typeFilter" class="custom-select"><option value=""> All Match Types </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="supplierFilter" class="custom-select"><option value=""> All Suppliers </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="statusFilter" class="custom-select">
                                <option value=""> All Status </option>
                                <option>Open</option>
                                <option>Reviewed</option>
                                <option>Blocklisted</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="crossFilter" class="custom-select">
                                <option value=""> Any Supplier Mix </option>
                                <option value="cross">Cross-supplier only</option>
                                <option value="single">Single supplier only</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-12">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="clusterTable" class="table custom-table cluster-table">
                        <thead>
                            <tr>
                                <th>Cluster</th>
                                <th>Matched On</th>
                                <th>Suppliers</th>
                                <th>Surveys</th>
                                <th class="text-right">Attempts</th>
                                <th>Last Seen</th>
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
        CLUSTER DETAIL MODAL
    ========================================================= -->
    <div class="modal fade" id="clusterModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="clusterTitle">Duplicate Cluster</h5>
                        <small class="text-muted" id="clusterSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="small mb-3" id="clusterText"></div>
                    <div class="table-responsive">
                        <table class="table attempt-table mb-0">
                            <thead><tr><th>Time</th><th>Supplier</th><th>Supplier PID</th><th>Survey</th><th>IP</th><th>Device</th><th>Result</th></tr></thead>
                            <tbody id="attemptBody"></tbody>
                        </table>
                    </div>
                </div>
                <div class="modal-footer" id="clusterFoot">
                    <button type="button" class="btn btn-light-custom mr-auto js-cluster-act" data-act="Reviewed"><i class="fas fa-check"></i> Mark Reviewed</button>
                    <button type="button" class="btn btn-light-custom js-cluster-act" data-act="Blocklisted"><i class="fas fa-ban"></i> Add to Blocklist</button>
                    <button type="button" class="btn btn-primary border-radius" data-dismiss="modal"> Close </button>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        STATUS MODAL (reviewed, blocklist)
    ========================================================= -->
    <div class="modal fade" id="statusModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="statusTitle">Update Cluster</h5>
                        <small class="text-muted" id="statusSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="small mb-3" id="statusText"></div>
                    <div class="form-group mb-0">
                        <label for="statusReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="statusReason" class="form-control" rows="2" style="height:auto"></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary border-radius" id="statusOk"> Confirm </button>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        DUPLICATE RULES MODAL
    ========================================================= -->
    <div class="modal fade" id="settingsModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <form id="settingsForm" novalidate>
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Duplicate Rules</h5>
                        <small class="text-muted">Applies to every survey. The same rules show as FR-0001 and FR-0002 in Fraud Rules.</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="setting-row">
                        <label for="sDevice" class="mb-0">Device fingerprint window<span class="s-help">Same device on the same survey within this many days</span></label>
                        <div><input type="number" id="sDevice" class="form-control form-control-sm" min="1" max="365" required><div class="invalid-feedback">1 to 365 days.</div></div>
                    </div>
                    <div class="setting-row">
                        <label for="sIp" class="mb-0">IP address window<span class="s-help">Same IP and browser on the same survey within this many hours</span></label>
                        <div><input type="number" id="sIp" class="form-control form-control-sm" min="1" max="720" required><div class="invalid-feedback">1 to 720 hours.</div></div>
                    </div>
                    <div class="setting-row">
                        <label for="sCross" class="mb-0">Match across suppliers<span class="s-help">Catch the same person arriving through a different supplier</span></label>
                        <select id="sCross" class="custom-select custom-select-sm"><option value="1">On</option><option value="0">Off</option></select>
                    </div>
                    <div class="setting-row">
                        <label for="sIpAction" class="mb-0">IP match action<span class="s-help">Shared networks such as offices can look like duplicates</span></label>
                        <select id="sIpAction" class="custom-select custom-select-sm"><option>Flag</option><option>Block</option></select>
                    </div>
                    <div class="form-group mt-3 mb-0">
                        <label for="sReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="sReason" class="form-control" rows="2" style="height:auto" required></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom" data-dismiss="modal"> Cancel </button>
                    <button type="submit" class="btn btn-primary border-radius"> Save Rules </button>
                </div>
                </form>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — same suppliers and surveys as the other pages
            In production: GET /api/quality/duplicates?from=&to=&type=&supplier=&status=
            ===================================================== */
            var TODAY = '2026-10-19', NOW_HOUR = 14, ENTRIES_PER_DAY = 1750, USER = 'You';
            var RULES = { device: 30, ip: 24, cross: true, ipAction: 'Flag' };
            var SUPPLIERS = {
                'SUP-000001': { name: 'Panel Network Global', markets: ['US', 'CA', 'UK', 'AU', 'DE', 'MX'], vol: 520, fraud: 1.2 },
                'SUP-000002': { name: 'Insight Supply Ltd.', markets: ['US', 'CA', 'UK', 'DE', 'IN'], vol: 260, fraud: 1.8 },
                'SUP-000003': { name: 'Audience Hub', markets: ['US', 'UK', 'AU'], vol: 150, fraud: 2.6 },
                'SUP-000004': { name: 'Research Panel Co.', markets: ['US', 'CA', 'DE', 'MX'], vol: 150, fraud: 2.0 },
                'SUP-000005': { name: 'Mobile Pulse', markets: ['US', 'IN'], vol: 120, fraud: 6.8 },
                'SUP-000006': { name: 'B2B Voices', markets: ['US', 'UK', 'DE'], vol: 60, fraud: 1.0 },
                'SUP-000007': { name: 'HBG Owned Panel', markets: ['US', 'UK', 'IN', 'AU'], vol: 400, fraud: 0.6 },
                'SUP-000008': { name: 'Rewards Republic', markets: ['US', 'AU'], vol: 90, fraud: 9.4, suspendedOn: '2026-10-10' }
            };
            var SUP_COLOR = { 'SUP-000001': '#3f4bb0', 'SUP-000002': '#2a9d88', 'SUP-000003': '#d9a800', 'SUP-000004': '#b0478a', 'SUP-000005': '#e07b39', 'SUP-000006': '#5b8fd6', 'SUP-000007': '#6c6d6d', 'SUP-000008': '#a33b3b' };
            var SURVEYS = [['SUR-000001', 'US', 'Cint'], ['SUR-000002', 'CA', 'Cint'], ['SUR-000003', 'UK', 'Dynata'], ['SUR-000005', 'IN', 'Toluna'], ['SUR-000006', 'IN', 'Toluna'], ['SUR-000008', 'AU', 'PureSpectrum'], ['SUR-000013', 'US', 'Dynata'], ['SUR-000014', 'MX', 'Dynata'], ['SUR-000015', 'UK', 'Toluna'], ['SUR-000016', 'DE', 'Ipsos']];
            var CLIENT_BLOCKS = { 'Cint': ['SUP-000003'], 'Dynata': ['SUP-000005'] };
            function allowed(sv, sup) { return (CLIENT_BLOCKS[sv[2]] || []).indexOf(sup) < 0; }
            var TYPES = {
                respondent: { name: 'Respondent ID', noun: 'respondent ID', icon: 'fa-user', w: 16, cross: 0.3, max: 3 },
                pid: { name: 'Supplier PID', noun: 'supplier PID', icon: 'fa-hashtag', w: 18, cross: 0, max: 3 },
                device: { name: 'Device', noun: 'device', icon: 'fa-mobile-alt', w: 34, cross: 0.35, max: 8 },
                ip: { name: 'IP address', noun: 'IP address', icon: 'fa-network-wired', w: 22, cross: 0.25, max: 6 },
                session: { name: 'Session', noun: 'session', icon: 'fa-link', w: 10, cross: 0.1, max: 3 }
            };
            var DEVICES = ['Chrome · Android', 'Safari · iPhone', 'Chrome · Windows', 'Edge · Windows', 'Safari · Mac', 'Firefox · Windows', 'Samsung Internet · Android'];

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
            var NOW = new Date(TODAY + 'T' + ('0' + NOW_HOUR).slice(-2) + ':59:00');
            var rnd = seeded('duplicate-detection');
            function pick(a) { return a[Math.floor(rnd() * a.length)]; }
            function pickW(map, key) { var t = 0, k; for (k in map) { t += key ? map[k][key] : map[k]; } var x = rnd() * t; for (k in map) { x -= key ? map[k][key] : map[k]; if (x < 0) { return k; } } return k; }
            function hex(n) { var s = ''; while (s.length < n) { s += Math.floor(rnd() * 16).toString(16); } return s; }
            function ip() { return [Math.floor(rnd() * 200) + 20, Math.floor(rnd() * 250), Math.floor(rnd() * 250), Math.floor(rnd() * 250)]; }
            var SUP_W = {}; $.each(SUPPLIERS, function(k, s) { SUP_W[k] = s.vol * s.fraud; });

            /* Clusters: a shared key and the entries that used it */
            var CLUSTERS = [];
            for (var n = 0; n < 150; n++) {
                var type = pickW(TYPES, 'w'), T = TYPES[type], sup = pickW(SUP_W), S = SUPPLIERS[sup];
                var country = pick(S.markets), pool = SURVEYS.filter(function(s) { return s[1] === country && allowed(s, sup); });
                if (!pool.length) { pool = SURVEYS.filter(function(s) { return allowed(s, sup); }); }
                var sv = pick(pool);
                var other = null;
                if (rnd() < T.cross) {
                    var alts = Object.keys(SUPPLIERS).filter(function(k) { return k !== sup && !SUPPLIERS[k].suspendedOn && SUPPLIERS[k].markets.indexOf(country) > -1 && allowed(sv, k); });
                    if (alts.length) { other = pick(alts); }
                }
                var count = 2 + Math.floor(Math.pow(rnd(), 2) * (T.max - 1));
                var start = new Date(NOW.getTime() - Math.floor(rnd() * 30 * 24 * 60) * 60000);
                if (S.suspendedOn && ymd(start) >= S.suspendedOn) { start = new Date(S.suspendedOn + 'T09:00:00'); start.setDate(start.getDate() - 1 - Math.floor(rnd() * 15)); }
                var baseIp = ip(), dev = pick(DEVICES), fp = 'fp_' + hex(4) + '…' + hex(4), rid = 'RSP-0' + (204118 + Math.floor(rnd() * 12000)), pid = hex(6) + '…' + hex(3), sess = 'sess_' + hex(5) + '…' + hex(3);
                var key = { respondent: rid, pid: pid, device: fp, ip: baseIp[0] + '.' + baseIp[1] + '.' + baseIp[2] + '.x', session: sess }[type];
                var attempts = [], t = start;
                for (var j = 0; j < count; j++) {
                    if (j) { t = new Date(t.getTime() + (5 + Math.floor(rnd() * (type === 'ip' ? 600 : 2400))) * 60000); }
                    if (t > NOW) { break; }
                    var aSup = other && j % 2 ? other : sup;
                    /* Device and IP clusters can hop surveys; respondent, PID and session repeats are on one survey */
                    var hop = pool.filter(function(s) { return allowed(s, aSup); });
                    var aSurvey = (type === 'device' || type === 'ip') && rnd() < 0.3 && hop.length ? pick(hop)[0] : sv[0];
                    attempts.push({
                        ts: t, sup: aSup, survey: aSurvey,
                        pid: type === 'pid' ? pid : hex(6) + '…' + hex(3),
                        ip: type === 'ip' ? baseIp[0] + '.' + baseIp[1] + '.' + baseIp[2] + '.' + (10 + Math.floor(rnd() * 200)) : (type === 'device' && rnd() < 0.5 ? ip().join('.') : baseIp.join('.')),
                        device: type === 'device' || type === 'session' || type === 'respondent' ? dev : pick(DEVICES),
                        result: j === 0 ? 'Allowed' : (type === 'ip' ? 'Flagged' : 'Blocked')
                    });
                }
                if (attempts.length < 2) { continue; }
                var last = attempts[attempts.length - 1].ts, ageH = (NOW - last) / 3600000;
                var status = ageH < 48 && rnd() < 0.75 ? 'Open' : (attempts.length >= 4 && rnd() < 0.5 ? 'Blocklisted' : 'Reviewed');
                var sups = []; $.each(attempts, function(i, a) { if (sups.indexOf(a.sup) < 0) { sups.push(a.sup); } });
                var surveys = []; $.each(attempts, function(i, a) { if (surveys.indexOf(a.survey) < 0) { surveys.push(a.survey); } });
                CLUSTERS.push({ id: 'DUP-' + ('0000' + (8120 + n)).slice(-5), type: type, key: key, attempts: attempts, sups: sups, surveys: surveys, last: last, first: attempts[0].ts, status: status, cross: sups.length > 1, note: status === 'Reviewed' ? 'Reviewed by Priya K.' : (status === 'Blocklisted' ? 'Blocklisted by Daniel R.' : '') });
            }

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function pct(a, b) { return b ? a / b * 100 : 0; }
            function swatch(sup) { return '<span style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px;background:' + SUP_COLOR[sup] + '"></span>'; }
            function when(d) { return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
            function maskIp(s) { var p = s.split('.'); return p[0] + '.' + p[1] + '.x.' + p[3]; }
            function typeBadge(t) { return '<span class="match-type"><i class="fas ' + TYPES[t].icon + '"></i>' + TYPES[t].name + '</span>'; }
            /* Status colours come from the shared a- classes in quality-dashboard.css */
            var STATUS_CLASS = { Open: 'a-warning', Reviewed: 'a-normal', Blocklisted: 'a-blocked' };

            /* Filter options */
            $.each(TYPES, function(k, t) { $('#typeFilter').append(new Option(t.name, k)); });
            $.each(SUPPLIERS, function(k, s) { $('#supplierFilter').append(new Option(s.name, k)); });

            /* Range: today until now, or the last 7 or 30 days */
            var range = 7;
            function rangeStart() { return range === 1 ? new Date(TODAY + 'T00:00:00') : new Date(NOW.getTime() - range * 86400000); }
            function inRange(a) { return a.ts >= rangeStart() && a.ts <= NOW; }
            function caughtInRange(c) { return c.attempts.filter(function(a, i) { return i > 0 && inRange(a); }); }

            /* =====================================================
            DATATABLE
            ===================================================== */
            var table = $('#clusterTable').DataTable({
                data: CLUSTERS,
                pageLength: 10,
                lengthChange: false,
                scrollX: true,
                autoWidth: false,
                order: [[5, 'desc']],
                rowId: 'id',
                columns: [
                    { data: 'id', render: function(d, t, c) { return t === 'display' ? '<span class="resp-id">' + d + '</span><div class="sub-value">first ' + when(c.first) + '</div>' : d; } },
                    { data: 'type', render: function(d, t, c) { return t === 'display' ? typeBadge(d) + '<div class="dup-key mt-1">' + esc(c.key) + '</div>' : TYPES[d].name + ' ' + c.key; } },
                    { data: 'sups', orderable: false, render: function(d, t, c) {
                        if (t !== 'display') { return d.map(function(k) { return SUPPLIERS[k].name; }).join(' '); }
                        return '<div class="sup-stack">' + d.map(function(k) { return '<div>' + swatch(k) + esc(SUPPLIERS[k].name) + '</div>'; }).join('') + (c.cross ? '<span class="cross-tag" style="margin-left:0">Cross-supplier</span>' : '') + '</div>'; } },
                    { data: 'surveys', orderable: false, render: function(d, t) {
                        if (t !== 'display') { return d.join(' '); }
                        return '<div class="survey-list">' + d.map(function(s) { return '<a href="../survey/survey-performance.php?id=' + s + '">' + s + '</a>'; }).join('<br>') + '</div>'; } },
                    { data: 'attempts', className: 'num', render: function(d, t) {
                        if (t !== 'display') { return d.length; }
                        var caught = d.length - 1, flagged = d.filter(function(a) { return a.result === 'Flagged'; }).length;
                        return d.length + '<div class="sub-value">' + (flagged ? flagged + ' flagged' : caught + ' blocked') + '</div>'; } },
                    { data: 'last', render: function(d, t) { return t === 'display' ? '<span style="white-space:nowrap;font-size:12px">' + when(d) + '</span>' : d.getTime(); } },
                    { data: 'status', render: function(d, t, c) { return t === 'display' ? '<span class="status-badge ' + STATUS_CLASS[d] + '">' + d + '</span>' + (c.note ? '<div class="sub-value" style="white-space:normal;min-width:110px">' + esc(c.note) + '</div>' : '') : d; } },
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, c) {
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                            '<button type="button" class="dropdown-item js-view"><i class="fas fa-eye"></i> View Attempts</button>' +
                            (c.status === 'Open' ? '<button type="button" class="dropdown-item js-act" data-act="Reviewed"><i class="fas fa-check"></i> Mark Reviewed</button>' : '') +
                            (c.status !== 'Blocklisted' ? '<button type="button" class="dropdown-item text-danger js-act" data-act="Blocklisted"><i class="fas fa-ban"></i> Add Key to Blocklist</button>' : '<a class="dropdown-item" href="blocklist.php"><i class="fas fa-ban"></i> Open Blocklist</a>') +
                            '</div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No duplicate clusters.',
                    zeroRecords: 'No clusters match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ clusters',
                    infoEmpty: 'Showing 0 clusters',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });

            /* Filters: a cluster shows when any of its caught attempts falls in the range */
            function passes(c) {
                var ty = $('#typeFilter').val(), sup = $('#supplierFilter').val(), st = $('#statusFilter').val(), cr = $('#crossFilter').val();
                if (!caughtInRange(c).length) { return false; }
                if (ty && c.type !== ty) { return false; }
                if (sup && c.sups.indexOf(sup) < 0) { return false; }
                if (st && c.status !== st) { return false; }
                if (cr === 'cross' && !c.cross) { return false; }
                if (cr === 'single' && c.cross) { return false; }
                return true;
            }
            $.fn.dataTable.ext.search.push(function(settings, data, index, c) { return settings.nTable.id !== 'clusterTable' || passes(c); });
            function redraw() { table.draw(); renderSide(); }
            $('#typeFilter, #supplierFilter, #statusFilter, #crossFilter').on('change', redraw);
            var searchTimer;
            $('#dupSearch').on('keyup', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { table.search(v); redraw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#dupSearch').val()); redraw(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#dupSearch').val(''); $('#typeFilter, #supplierFilter, #statusFilter, #crossFilter').val(''); table.search(''); redraw(); });
            $('.range-switch .btn').on('click', function() {
                $('.range-switch .btn').removeClass('active'); $(this).addClass('active');
                range = +$(this).data('range'); redraw();
            });

            /* =====================================================
            SUMMARY AND INSIGHTS (follow the filters)
            ===================================================== */
            function entriesInRange(sup) {
                var days = range === 1 ? (NOW_HOUR + 1) / 24 : range, list = sup ? [sup] : Object.keys(SUPPLIERS), t = 0;
                $.each(list, function(i, k) {
                    var s = SUPPLIERS[k], d = days;
                    /* Suspended suppliers sent nothing after their suspension date */
                    if (s.suspendedOn) { d = Math.max(0, Math.min(days, (new Date(s.suspendedOn + 'T00:00:00') - rangeStart()) / 86400000)); }
                    t += s.vol * d;
                });
                return Math.round(t);
            }
            function listHtml(items) {
                var max = Math.max.apply(null, items.map(function(x) { return x[1]; }).concat([1]));
                return items.some(function(x) { return x[1] > 0; }) ? items.map(function(x) {
                    return '<li><div class="rl-top"><span class="rl-name">' + x[0] + '</span><span class="rl-n">' + num(x[1]) + ' <small>' + x[2] + '</small></span></div><div class="rl-bar"><span style="width:' + (x[1] / max * 100).toFixed(1) + '%"></span></div></li>';
                }).join('') : '<li class="text-muted">No duplicates for the selected filters.</li>';
            }
            function renderSide() {
                var rows = table.rows({ search: 'applied' }).data().toArray(), sup = $('#supplierFilter').val();
                var caught = 0, byType = {}, bySup = {}, cross = 0, open = 0;
                $.each(rows, function(i, c) {
                    var list = caughtInRange(c).filter(function(a) { return !sup || a.sup === sup; });
                    caught += list.length; byType[c.type] = (byType[c.type] || 0) + list.length;
                    $.each(list, function(j, a) { bySup[a.sup] = (bySup[a.sup] || 0) + 1; });
                    if (c.cross) { cross++; }
                    if (c.status === 'Open') { open++; }
                });
                var entries = entriesInRange(sup), label = range === 1 ? 'today until ' + ('0' + NOW_HOUR).slice(-2) + ':59' : 'last ' + range + ' days';
                $('#sumCaught').text(num(caught)); $('#sumCaughtSub').text('in ' + rows.length + ' clusters, ' + label);
                $('#sumRate').text(pct(caught, entries).toFixed(2) + '%'); $('#sumRateSub').text('of about ' + num(entries) + ' entries');
                $('#sumCross').text(num(cross)); $('#sumCrossSub').text(pct(cross, rows.length).toFixed(0) + '% of clusters came through more than one supplier');
                $('#sumOpen').text(num(open)); $('#sumOpenSub').text(open ? 'waiting for review' : 'nothing waiting for review');
                $('#typeList').html(listHtml(Object.keys(TYPES).map(function(k) { return ['<i class="fas ' + TYPES[k].icon + ' mr-1 text-muted"></i>' + TYPES[k].name, byType[k] || 0, pct(byType[k] || 0, caught).toFixed(0) + '%']; }).sort(function(a, b) { return b[1] - a[1]; })));
                $('#supList').html(listHtml(Object.keys(SUPPLIERS).filter(function(k) { return bySup[k]; }).map(function(k) {
                    var e = entriesInRange(k);
                    return [swatch(k) + esc(SUPPLIERS[k].name), bySup[k], e ? (bySup[k] / e * 1000).toFixed(1) + ' per 1k' : ''];
                }).sort(function(a, b) { return b[1] - a[1]; })));
            }

            /* =====================================================
            CLUSTER DETAIL
            ===================================================== */
            var current = null;
            function openCluster(c) {
                current = c;
                $('#clusterTitle').text(c.id);
                $('#clusterSub').html(typeBadge(c.type) + ' <span class="status-badge ' + STATUS_CLASS[c.status] + '">' + c.status + '</span>');
                $('#clusterText').html('Matched on <b>' + TYPES[c.type].noun + '</b> <span class="dup-key">' + esc(c.key) + '</span>. ' + c.attempts.length + ' entries between ' + when(c.first) + ' and ' + when(c.last) + (c.cross ? ', through ' + c.sups.length + ' suppliers.' : '.'));
                $('#attemptBody').html(c.attempts.map(function(a, i) {
                    var cls = a.result === 'Allowed' ? 'ok' : (a.result === 'Flagged' ? 'flag' : 'no');
                    return '<tr' + (i ? '' : ' class="first"') + '><td style="white-space:nowrap">' + when(a.ts) + '</td><td>' + swatch(a.sup) + esc(SUPPLIERS[a.sup].name) + '</td><td class="dup-key">' + esc(a.pid) + '</td>' +
                        '<td><a href="../survey/survey-performance.php?id=' + a.survey + '">' + a.survey + '</a></td><td class="dup-key">' + maskIp(a.ip) + '</td><td>' + esc(a.device) + '</td>' +
                        '<td><span class="result-text ' + cls + '">' + a.result + '</span>' + (i ? '' : '<div class="sub-value">first entry</div>') + '</td></tr>';
                }).join(''));
                $('#clusterFoot .js-cluster-act[data-act="Reviewed"]').toggle(c.status === 'Open');
                $('#clusterFoot .js-cluster-act[data-act="Blocklisted"]').toggle(c.status !== 'Blocklisted');
                $('#clusterModal').modal('show');
            }
            $('#clusterTable').on('click', '.js-view', function() { openCluster(table.row($(this).closest('tr')).data()); });

            /* Reviewed / Blocklisted with a reason */
            var changing = null;
            function askStatus(c, act) {
                changing = { c: c, act: act };
                $('#statusTitle').text(act === 'Reviewed' ? 'Mark Cluster Reviewed' : 'Add to Blocklist');
                $('#statusSub').text(c.id + ' · ' + TYPES[c.type].name + ' ' + c.key);
                $('#statusText').text(act === 'Reviewed' ? 'The cluster leaves the open list. Its entries keep their current results.' : 'Any future entry with this ' + TYPES[c.type].noun + ' is blocked at security, for every supplier and survey.');
                $('#statusReason').val('').removeClass('is-invalid');
                $('#statusModal').modal('show');
            }
            $('#clusterTable').on('click', '.js-act', function() { askStatus(table.row($(this).closest('tr')).data(), $(this).data('act')); });
            $('#clusterFoot').on('click', '.js-cluster-act', function() {
                var c = current, act = $(this).data('act');
                $('#clusterModal').one('hidden.bs.modal', function() { askStatus(c, act); }).modal('hide');
            });
            $('#statusOk').on('click', function() {
                var reason = $.trim($('#statusReason').val());
                $('#statusReason').toggleClass('is-invalid', !reason);
                if (!reason || !changing) { return; }
                /* In production: PATCH /api/quality/duplicates/{id} with { status, reason } (Blocklisted also posts the key to /api/blocklist) */
                changing.c.status = changing.act;
                changing.c.note = (changing.act === 'Reviewed' ? 'Reviewed' : 'Blocklisted') + ' by ' + USER;
                changing = null;
                $('#statusModal').modal('hide');
                table.rows().invalidate().draw(false); renderSide();
            });

            /* =====================================================
            DUPLICATE RULES
            ===================================================== */
            function renderRules() {
                $('#ruleSummary').text('Same device within ' + RULES.device + ' days, same IP within ' + RULES.ip + ' hours, repeat PIDs, respondents and sessions on a survey' + (RULES.cross ? ', matched across suppliers.' : '. Cross-supplier matching is off.'));
            }
            $('#openSettings').on('click', function() {
                $('#settingsForm').removeClass('was-validated');
                $('#sDevice').val(RULES.device); $('#sIp').val(RULES.ip); $('#sCross').val(RULES.cross ? '1' : '0'); $('#sIpAction').val(RULES.ipAction); $('#sReason').val('');
                $('#settingsModal').modal('show');
            });
            $('#settingsForm').on('submit', function(e) {
                e.preventDefault();
                if (!this.checkValidity()) { $(this).addClass('was-validated'); return; }
                /* In production: PUT /api/quality/duplicate-rules with { rules, reason } */
                RULES = { device: +$('#sDevice').val(), ip: +$('#sIp').val(), cross: $('#sCross').val() === '1', ipAction: $('#sIpAction').val() };
                $('#settingsModal').modal('hide');
                renderRules();
            });

            /* =====================================================
            EXPORT
            ===================================================== */
            $('#exportDup').on('click', function() {
                var rows = [['Cluster', 'Match Type', 'Key', 'Status', 'Attempt Time', 'Supplier ID', 'Supplier', 'Supplier PID', 'Survey', 'IP (masked)', 'Device', 'Result']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(c) {
                    $.each(c.attempts, function(i, a) { rows.push([c.id, TYPES[c.type].name, c.key, c.status, when(a.ts), a.sup, SUPPLIERS[a.sup].name, a.pid, a.survey, maskIp(a.ip), a.device, a.result]); });
                });
                var csv = rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
                var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a');
                link.href = url; link.download = 'hbg-duplicate-clusters.csv';
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            });

            renderRules();
            redraw();
        });
    </script>

<?php include("../footer.php") ?>
