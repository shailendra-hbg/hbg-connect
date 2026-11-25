<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>
    
    <div class="content-wrapper">

        <div class="content clients-list respondent-quality">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-user-check"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Respondent Quality</h6>
                            <div class="client-meta"> Quality score for each respondent from their survey history: speeding, straightlining, attention checks, open-ends, client rejections and security events. </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <button id="exportResp" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <a href="blocklist.php" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-ban"></i> Blocklist
                        </a>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Respondents </div>
                            <div class="summary-value" id="sumTotal"> 0 </div>
                            <div class="summary-change" id="sumTotalSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-users"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Average Score </div>
                            <div class="summary-value" id="sumAvg"> 0 </div>
                            <div class="summary-change" id="sumAvgSub"></div>
                            <div class="summary-icon green"><i class="fas fa-star"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Low Quality </div>
                            <div class="summary-value" id="sumLow"> 0 </div>
                            <div class="summary-change" id="sumLowSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-exclamation-triangle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Excluded </div>
                            <div class="summary-value" id="sumExcl"> 0 </div>
                            <div class="summary-change" id="sumExclSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-user-slash"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-id-card"></i> </div>
                        <div>
                            <h3 class="card-title">Respondents</h3>
                            <div class="section-subtitle"> Score starts at 100 and loses points for each quality signal in the last 60 days </div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="respSearch" class="form-control" placeholder="Respondent ID, supplier PID...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="supplierFilter" class="custom-select"><option value=""> All Suppliers </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="countryFilter" class="custom-select"><option value=""> All Markets </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="bandFilter" class="custom-select">
                                <option value=""> All Scores </option>
                                <option value="High">High (80+)</option>
                                <option value="Medium">Medium (50 to 79)</option>
                                <option value="Low">Low (under 50)</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="statusFilter" class="custom-select">
                                <option value=""> All Status </option>
                                <option>Active</option>
                                <option>Watch</option>
                                <option>Excluded</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-12">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="signal-bar" id="signalBar"><span class="sig-label">Has signal</span></div>
                <div class="table-responsive">
                    <table id="respTable" class="table custom-table resp-table">
                        <thead>
                            <tr>
                                <th>Respondent</th>
                                <th>Supplier</th>
                                <th>Market</th>
                                <th class="text-right">Activity</th>
                                <th>Score</th>
                                <th>Signals</th>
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
        PROFILE MODAL
    ========================================================= -->
    <div class="modal fade" id="profileModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="profileTitle">Respondent</h5>
                        <small class="text-muted" id="profileSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="profile-grid mb-3" id="profileGrid"></div>
                    <div class="row">
                        <div class="col-md-5 mb-3 mb-md-0">
                            <div class="section-subtitle font-weight-bold mb-2">Score breakdown</div>
                            <ul class="breakdown" id="profileBreakdown"></ul>
                        </div>
                        <div class="col-md-7">
                            <div class="section-subtitle font-weight-bold mb-2">Recent sessions</div>
                            <div class="table-responsive">
                                <table class="table history-table mb-0">
                                    <thead><tr><th>Date</th><th>Survey</th><th>Outcome</th><th class="text-right">LOI</th><th>Signals</th></tr></thead>
                                    <tbody id="profileHistory"></tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <a href="#" class="btn btn-light-custom btn-sm mr-auto" id="profileSupplier"><img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> Supplier Details</a>
                    <button type="button" class="btn btn-primary btn-sm border-radius" data-dismiss="modal"> Close </button>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        STATUS MODAL (watch, exclude, clear)
    ========================================================= -->
    <div class="modal fade" id="statusModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="statusTitle">Exclude Respondent</h5>
                        <small class="text-muted" id="statusSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div id="statusText" class="small mb-3"></div>
                    <div class="form-row" id="excludeFields">
                        <div class="col-6 form-group">
                            <label for="exScope">Scope</label>
                            <select id="exScope" class="custom-select"></select>
                        </div>
                        <div class="col-6 form-group">
                            <label for="exDuration">Duration</label>
                            <select id="exDuration" class="custom-select">
                                <option value="30">30 days</option>
                                <option value="90" selected>90 days</option>
                                <option value="0">Permanent</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-group mb-0">
                        <label for="statusReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="statusReason" class="form-control" rows="2" style="height:auto"></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="statusOk"> Confirm </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — same suppliers and surveys as the other pages
            In production: GET /api/respondents/quality?supplier=&country=&band=&status=
            ===================================================== */
            var TODAY = '2026-10-19', WINDOW = 60, USER = 'You';
            var SUPPLIERS = {
                'SUP-000001': { name: 'Panel Network Global', markets: ['US', 'CA', 'UK', 'AU', 'DE', 'MX'], devices: 'DMT', quality: 92 },
                'SUP-000002': { name: 'Insight Supply Ltd.', markets: ['US', 'CA', 'UK', 'DE', 'IN'], devices: 'DMT', quality: 88 },
                'SUP-000003': { name: 'Audience Hub', markets: ['US', 'UK', 'AU'], devices: 'DMT', quality: 81 },
                'SUP-000004': { name: 'Research Panel Co.', markets: ['US', 'CA', 'DE', 'MX'], devices: 'DM', quality: 85 },
                'SUP-000005': { name: 'Mobile Pulse', markets: ['US', 'IN'], devices: 'M', quality: 64 },
                'SUP-000006': { name: 'B2B Voices', markets: ['US', 'UK', 'DE'], devices: 'D', quality: 90 },
                'SUP-000007': { name: 'HBG Owned Panel', markets: ['US', 'UK', 'IN', 'AU'], devices: 'DMT', quality: 94 },
                'SUP-000008': { name: 'Rewards Republic', markets: ['US', 'AU'], devices: 'MT', quality: 58 }
            };
            var SUP_COLOR = { 'SUP-000001': '#3f4bb0', 'SUP-000002': '#2a9d88', 'SUP-000003': '#d9a800', 'SUP-000004': '#b0478a', 'SUP-000005': '#e07b39', 'SUP-000006': '#5b8fd6', 'SUP-000007': '#6c6d6d', 'SUP-000008': '#a33b3b' };
            var SURVEYS = [
                ['SUR-000001', 'New Car Purchase Intent 2026', 'Cint', 'US', 12], ['SUR-000002', 'New Car Purchase Intent 2026 (CA)', 'Cint', 'CA', 12],
                ['SUR-000003', 'Cloud Security Buyers (B2B)', 'Dynata', 'UK', 20], ['SUR-000005', 'Snack Brand Health Wave 7', 'Toluna', 'IN', 15],
                ['SUR-000006', 'Snack Brand Health Wave 7 (EN)', 'Toluna', 'IN', 15], ['SUR-000008', 'Video Streaming Subscriptions', 'PureSpectrum', 'AU', 10],
                ['SUR-000013', 'Smart Speaker Ownership', 'Dynata', 'US', 11], ['SUR-000014', 'Smart Speaker Ownership (MX)', 'Dynata', 'MX', 11],
                ['SUR-000015', 'Holiday Travel Plans 2026', 'Toluna', 'UK', 14], ['SUR-000016', 'Type 2 Diabetes Patient Journey', 'Ipsos', 'DE', 22]
            ];
            /* Points lost per signal */
            var SIGNALS = {
                speeding: { name: 'Speeding', pts: 8 },
                straight: { name: 'Straightlining', pts: 6 },
                attention: { name: 'Failed attention check', pts: 10 },
                openend: { name: 'Poor open-ends', pts: 5 },
                rejection: { name: 'Client rejection', pts: 12 },
                security: { name: 'Security event', pts: 15 }
            };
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
            function dayLabel(d) { return new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: d.slice(0, 4) !== TODAY.slice(0, 4) ? 'numeric' : undefined }); }
            var rnd = seeded('respondent-quality');
            function pick(a) { return a[Math.floor(rnd() * a.length)]; }
            var SUP_WEIGHT = { 'SUP-000001': 28, 'SUP-000002': 14, 'SUP-000003': 9, 'SUP-000004': 9, 'SUP-000005': 9, 'SUP-000006': 4, 'SUP-000007': 22, 'SUP-000008': 5 };
            function pickSup() { var t = 0, k; for (k in SUP_WEIGHT) { t += SUP_WEIGHT[k]; } var x = rnd() * t; for (k in SUP_WEIGHT) { x -= SUP_WEIGHT[k]; if (x < 0) { return k; } } return k; }

            /* Respondents with their session history */
            var ROWS = [];
            for (var n = 0; n < 320; n++) {
                var sup = pickSup(), S = SUPPLIERS[sup];
                var country = pick(S.markets), dev = pick(S.devices.split(''));
                var pool = SURVEYS.filter(function(s) { return s[3] === country; });
                if (!pool.length) { pool = SURVEYS; }
                /* Most respondents are clean; risk rises as supplier quality falls */
                var risk = rnd() < 0.72 ? rnd() * 0.04 : (100 - S.quality) / 100 * (0.6 + rnd() * 2.2);
                var count = 2 + Math.floor(rnd() * 12), hist = [], sig = { speeding: 0, straight: 0, attention: 0, openend: 0, rejection: 0, security: 0 };
                for (var j = 0; j < count; j++) {
                    var sv = pick(pool), date = addDays(TODAY, -Math.floor(rnd() * WINDOW) - (sup === 'SUP-000008' ? 10 : 0)), flags = [], outcome, loi = null;
                    if (rnd() < risk * 0.25) { outcome = 'Security term'; flags.push('security'); }
                    else {
                        var p = rnd();
                        outcome = p < 0.42 ? 'Complete' : (p < 0.78 ? 'Terminate' : (p < 0.88 ? 'Quota Full' : 'Dropout'));
                        if (outcome === 'Complete') {
                            loi = Math.max(2, Math.round(sv[4] * (0.75 + rnd() * 0.6)));
                            if (rnd() < risk * 0.8) { loi = Math.max(1, Math.round(sv[4] * (0.2 + rnd() * 0.2))); flags.push('speeding'); }
                            if (rnd() < risk * 0.6) { flags.push('straight'); }
                            if (rnd() < risk * 0.5) { flags.push('attention'); }
                            if (rnd() < risk * 0.5) { flags.push('openend'); }
                            if (flags.length && rnd() < 0.5) { outcome = 'Rejected'; flags.push('rejection'); }
                        }
                    }
                    $.each(flags, function(i, f) { sig[f]++; });
                    hist.push({ date: date, sid: sv[0], survey: sv[1], client: sv[2], outcome: outcome, loi: loi, median: sv[4], flags: flags });
                }
                hist.sort(function(a, b) { return a.date < b.date ? 1 : -1; });
                var lost = 0; $.each(sig, function(k, c) { lost += c * SIGNALS[k].pts; });
                var score = Math.max(0, 100 - lost);
                var r = {
                    id: 'RSP-' + ('000000' + (204118 + n * 37)).slice(-7), pid: Math.floor(rnd() * 0xffffff).toString(16) + '…' + Math.floor(rnd() * 0xfff).toString(16),
                    sup: sup, country: country, device: DEVICE[dev], hist: hist, sig: sig, score: score, first: addDays(hist[hist.length - 1].date, -Math.floor(rnd() * 200)),
                    last: hist[0].date, sessions: count, completes: hist.filter(function(h) { return h.outcome === 'Complete' || h.outcome === 'Rejected'; }).length,
                    status: 'Active', note: ''
                };
                if (score < 35 && rnd() < 0.7) { r.status = 'Excluded'; r.note = 'All clients · until ' + dayLabel(addDays(r.last, 90)) + ' · by Priya K.'; }
                else if (score < 65 && rnd() < 0.45) { r.status = 'Watch'; r.note = 'Added ' + dayLabel(addDays(r.last, 1)) + ' by Daniel R.'; }
                ROWS.push(r);
            }

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function swatch(sup) { return '<span style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px;background:' + SUP_COLOR[sup] + '"></span>'; }
            function band(s) { return s >= 80 ? 'High' : (s >= 50 ? 'Medium' : 'Low'); }
            /* Badge colours come from the shared q- and a- classes in quality-dashboard.css */
            var BAND_CLASS = { High: 'q-excellent', Medium: 'q-watch', Low: 'q-poor' };
            var BAND_COLOR = { High: '#2a9d88', Medium: '#d9a800', Low: '#a33b3b' };
            var STATUS_CLASS = { Active: 'a-normal', Watch: 'a-warning', Excluded: 'a-blocked' };

            /* Filter options */
            $.each(SUPPLIERS, function(k, s) { $('#supplierFilter').append(new Option(s.name, k)); });
            var markets = []; $.each(ROWS, function(i, r) { if (markets.indexOf(r.country) < 0) { markets.push(r.country); } });
            $.each(markets.sort(), function(i, m) { $('#countryFilter').append(new Option(m, m)); });
            $.each(SIGNALS, function(k, s) { $('#signalBar').append('<button type="button" class="sig-filter" data-sig="' + k + '">' + s.name + '<b id="sigCount-' + k + '">0</b></button>'); });

            /* =====================================================
            DATATABLE
            ===================================================== */
            function sigChips(r) {
                var out = Object.keys(SIGNALS).filter(function(k) { return r.sig[k]; }).map(function(k) { return '<span class="sig-chip">' + SIGNALS[k].name + ' <b>×' + r.sig[k] + '</b></span>'; });
                return out.length ? out.join('') : '<span class="sig-none">None</span>';
            }
            var table = $('#respTable').DataTable({
                data: ROWS,
                pageLength: 10,
                lengthChange: false,
                scrollX: true,
                autoWidth: false,
                order: [[4, 'asc']],
                rowId: 'id',
                columns: [
                    { data: 'id', render: function(d, t, r) { return t === 'display' ? '<span class="resp-id">' + d + '</span><div class="sub-value">PID ' + esc(r.pid) + '</div>' : d + ' ' + r.pid; } },
                    { data: 'sup', render: function(d, t) { return t === 'display' ? swatch(d) + esc(SUPPLIERS[d].name) : SUPPLIERS[d].name; } },
                    { data: 'country', render: function(d, t, r) { return t === 'display' ? d + '<div class="sub-value">' + r.device + '</div>' : d; } },
                    { data: 'sessions', className: 'num', render: function(d, t, r) { return t === 'display' ? num(d) + ' sessions <div class="sub-value">' + r.completes + ' completes</div>' : d; } },
                    { data: 'score', render: function(d, t) {
                        if (t !== 'display') { return d; }
                        var b = band(d);
                        return '<div class="score-cell"><div class="score-num">' + d + '</div> <span class="status-badge ' + BAND_CLASS[b] + '">' + b + '</span><div class="score-bar"><span style="width:' + d + '%;background:' + BAND_COLOR[b] + '"></span></div></div>'; } },
                    { data: 'sig', orderable: false, render: function(d, t, r) { return t === 'display' ? sigChips(r) : Object.keys(d).filter(function(k) { return d[k]; }).map(function(k) { return SIGNALS[k].name; }).join(' '); } },
                    { data: 'last', render: function(d, t) { return t === 'display' ? '<span class="date-text" style="white-space:nowrap">' + dayLabel(d) + '</span>' : d; } },
                    { data: 'status', render: function(d, t, r) { return t === 'display' ? '<div class="status-badge ' + STATUS_CLASS[d] + '">' + d + '</div>' + (r.note ? '<div class="sub-value" style="min-width:120px;white-space:normal">' + esc(r.note) + '</div>' : '') : d; } },
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, r) {
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                            '<button type="button" class="dropdown-item js-profile"><i class="fas fa-eye"></i> View Profile</button>' +
                            (r.status === 'Active' ? '<button type="button" class="dropdown-item js-status" data-act="Watch"><i class="fas fa-eye"></i> Add to Watch List</button>' : '') +
                            (r.status !== 'Excluded' ? '<button type="button" class="dropdown-item text-danger js-status" data-act="Excluded"><i class="fas fa-user-slash"></i> Exclude Respondent</button>' : '') +
                            (r.status === 'Watch' ? '<button type="button" class="dropdown-item js-status" data-act="Active"><i class="fas fa-check"></i> Remove from Watch List</button>' : '') +
                            (r.status === 'Excluded' ? '<button type="button" class="dropdown-item js-status" data-act="Active"><i class="fas fa-undo"></i> Lift Exclusion</button>' : '') +
                            '</div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No respondents yet.',
                    zeroRecords: 'No respondents match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ respondents',
                    infoEmpty: 'Showing 0 respondents',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            function rowOf(el) { return table.row($(el).closest('tr')).data(); }

            /* Filters */
            var sigOn = {};
            function passesBase(r) {
                var sup = $('#supplierFilter').val(), c = $('#countryFilter').val(), b = $('#bandFilter').val(), s = $('#statusFilter').val();
                return (!sup || r.sup === sup) && (!c || r.country === c) && (!b || band(r.score) === b) && (!s || r.status === s);
            }
            function passes(r) { return passesBase(r) && Object.keys(sigOn).every(function(k) { return r.sig[k] > 0; }); }
            $.fn.dataTable.ext.search.push(function(settings, data, index, r) { return settings.nTable.id !== 'respTable' || passes(r); });
            function redraw() { table.draw(); renderSummary(); }
            $('#supplierFilter, #countryFilter, #bandFilter, #statusFilter').on('change', redraw);
            $('#signalBar').on('click', '.sig-filter', function() { var k = $(this).data('sig'); if (sigOn[k]) { delete sigOn[k]; } else { sigOn[k] = 1; } $(this).toggleClass('on', !!sigOn[k]); redraw(); });
            var searchTimer;
            $('#respSearch').on('keyup', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { table.search(v); redraw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#respSearch').val()); redraw(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#respSearch').val(''); $('#supplierFilter, #countryFilter, #bandFilter, #statusFilter').val(''); sigOn = {}; $('.sig-filter').removeClass('on'); table.search(''); redraw(); });

            /* Summary follows the filters; signal counts ignore the signal chips themselves */
            function renderSummary() {
                var rows = table.rows({ search: 'applied' }).data().toArray(), n = rows.length;
                var avg = n ? rows.reduce(function(t, r) { return t + r.score; }, 0) / n : 0;
                var low = rows.filter(function(r) { return r.score < 50; }).length, ex = rows.filter(function(r) { return r.status === 'Excluded'; }).length, w = rows.filter(function(r) { return r.status === 'Watch'; }).length;
                var sess = rows.reduce(function(t, r) { return t + r.sessions; }, 0);
                $('#sumTotal').text(num(n)); $('#sumTotalSub').text(num(sess) + ' sessions in the last ' + WINDOW + ' days');
                $('#sumAvg').text(n ? avg.toFixed(1) : '-'); $('#sumAvgSub').text((function(h) { return h + (h === 1 ? ' respondent scores' : ' respondents score') + ' 80 or more'; })(rows.filter(function(r) { return r.score >= 80; }).length));
                $('#sumLow').text(num(low)); $('#sumLowSub').text((n ? (low / n * 100).toFixed(1) : '0') + '% score under 50 · ' + w + ' on the watch list');
                $('#sumExcl').text(num(ex)); $('#sumExclSub').text('blocked from new surveys');
                var base = ROWS.filter(passesBase);
                $.each(SIGNALS, function(k) { $('#sigCount-' + k).text(base.filter(function(r) { return r.sig[k] > 0; }).length); });
            }

            /* =====================================================
            PROFILE
            ===================================================== */
            var OUT_COLOR = { 'Complete': '#2f8a7a', 'Rejected': '#a33b3b', 'Security term': '#a33b3b', 'Terminate': '#8a6a00', 'Quota Full': '#8a6a00', 'Dropout': '#6c6d6d' };
            function openProfile(r) {
                var b = band(r.score);
                $('#profileTitle').text(r.id);
                $('#profileSub').html('<span class="status-badge ' + BAND_CLASS[b] + '">' + b + ' · ' + r.score + '</span> <span class="status-badge ' + STATUS_CLASS[r.status] + '">' + r.status + '</span>');
                var info = [['Supplier', SUPPLIERS[r.sup].name], ['Supplier PID', r.pid], ['Market', r.country], ['Device', r.device], ['First Seen', dayLabel(r.first)], ['Last Seen', dayLabel(r.last)], ['Sessions', r.sessions], ['Completes', r.completes]];
                $('#profileGrid').html(info.map(function(x) { return '<div><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b></div>'; }).join(''));
                var rows = Object.keys(SIGNALS).filter(function(k) { return r.sig[k]; }).map(function(k) { return '<li><span>' + SIGNALS[k].name + ' ×' + r.sig[k] + '</span><span class="pts">−' + r.sig[k] * SIGNALS[k].pts + '</span></li>'; });
                $('#profileBreakdown').html('<li><span>Starting score</span><span class="pts" style="color:var(--black)">100</span></li>' + rows.join('') + '<li><span>Quality score' + (r.score === 0 ? ' (floor 0)' : '') + '</span><span class="pts">' + r.score + '</span></li>');
                $('#profileHistory').html(r.hist.slice(0, 8).map(function(h) {
                    var fast = h.loi != null && h.flags.indexOf('speeding') > -1;
                    return '<tr><td style="white-space:nowrap">' + dayLabel(h.date) + '</td><td><a href="../survey/survey-performance.php?id=' + h.sid + '">' + h.sid + '</a><div class="sub-value">' + esc(h.client) + '</div></td>' +
                        '<td style="color:' + OUT_COLOR[h.outcome] + ';font-weight:600;white-space:nowrap">' + h.outcome + '</td>' +
                        '<td class="text-right' + (fast ? ' rate-warn' : '') + '">' + (h.loi != null ? h.loi + ' min<div class="sub-value">median ' + h.median + '</div>' : '-') + '</td>' +
                        '<td>' + (h.flags.length ? h.flags.map(function(f) { return '<span class="sig-chip">' + SIGNALS[f].name + '</span>'; }).join('') : '<span class="sig-none">None</span>') + '</td></tr>';
                }).join('') + (r.hist.length > 8 ? '<tr><td colspan="5" class="text-muted small">' + (r.hist.length - 8) + ' older sessions not shown</td></tr>' : ''));
                $('#profileSupplier').attr('href', '../supplier/supplier-details.php?id=' + r.sup);
                $('#profileModal').modal('show');
            }
            $('#respTable').on('click', '.js-profile', function() { openProfile(rowOf(this)); });

            /* =====================================================
            WATCH / EXCLUDE / CLEAR
            ===================================================== */
            var changing = null;
            $('#respTable').on('click', '.js-status', function() {
                var r = rowOf(this), act = $(this).data('act');
                changing = { r: r, act: act };
                var titles = { Watch: 'Add to Watch List', Excluded: 'Exclude Respondent', Active: r.status === 'Excluded' ? 'Lift Exclusion' : 'Remove from Watch List' };
                var texts = {
                    Watch: 'The respondent keeps taking surveys. New sessions are flagged in the review queue.',
                    Excluded: 'The respondent is blocked at security for the scope and time you choose, and is added to the Blocklist.',
                    Active: r.status === 'Excluded' ? 'The respondent can enter surveys again straight away.' : 'New sessions are no longer flagged.'
                };
                $('#statusTitle').text(titles[act]); $('#statusSub').text(r.id + ' · ' + SUPPLIERS[r.sup].name + ' · score ' + r.score);
                $('#statusText').text(texts[act]);
                $('#excludeFields').toggle(act === 'Excluded');
                var clients = []; $.each(r.hist, function(i, h) { if (clients.indexOf(h.client) < 0) { clients.push(h.client); } });
                $('#exScope').html('<option value="">All clients</option>' + clients.map(function(c) { return '<option>' + esc(c) + '</option>'; }).join(''));
                $('#statusReason').val('').removeClass('is-invalid');
                $('#statusModal').modal('show');
            });
            $('#statusOk').on('click', function() {
                var reason = $.trim($('#statusReason').val());
                $('#statusReason').toggleClass('is-invalid', !reason);
                if (!reason || !changing) { return; }
                /* In production: POST /api/respondents/{id}/status with { status, scope, days, reason } */
                var r = changing.r, on = dayLabel(TODAY);
                r.status = changing.act;
                if (r.status === 'Excluded') {
                    var days = +$('#exDuration').val(), scope = $('#exScope').val() || 'All clients';
                    r.note = scope + ' · ' + (days ? 'until ' + dayLabel(addDays(TODAY, days)) : 'permanent') + ' · by ' + USER;
                } else if (r.status === 'Watch') { r.note = 'Added ' + on + ' by ' + USER; }
                else { r.note = ''; }
                changing = null;
                $('#statusModal').modal('hide');
                table.rows().invalidate().draw(false); renderSummary();
            });

            /* =====================================================
            EXPORT
            ===================================================== */
            $('#exportResp').on('click', function() {
                var rows = [['Respondent ID', 'Supplier PID', 'Supplier ID', 'Supplier', 'Market', 'Device', 'Sessions', 'Completes', 'Quality Score', 'Band'].concat(Object.keys(SIGNALS).map(function(k) { return SIGNALS[k].name; })).concat(['Last Seen', 'Status', 'Status Note'])];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(r) {
                    rows.push([r.id, r.pid, r.sup, SUPPLIERS[r.sup].name, r.country, r.device, r.sessions, r.completes, r.score, band(r.score)].concat(Object.keys(SIGNALS).map(function(k) { return r.sig[k]; })).concat([r.last, r.status, r.note]));
                });
                var csv = rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
                var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a');
                link.href = url; link.download = 'hbg-respondent-quality.csv';
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            });

            /* Deep links: ?supplier=SUP-000005 filters, ?id=RSP-... opens a profile */
            var params = new URLSearchParams(window.location.search);
            if (params.get('supplier') && SUPPLIERS[params.get('supplier')]) { $('#supplierFilter').val(params.get('supplier')); }
            redraw();
            var hit = params.get('id') && ROWS.filter(function(r) { return r.id === params.get('id'); })[0];
            if (hit) { openProfile(hit); }
        });
    </script>

<?php include("../footer.php") ?>