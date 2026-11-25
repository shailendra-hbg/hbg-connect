<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    
    <div class="content-wrapper">

        <div class="content clients-list suspicious-activity">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-user-secret"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Suspicious Activity</h6>
                            <div class="client-meta"> Quality and fraud events from every rule and partner check, with the manual review queue for flagged cases. </div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <div class="btn-group range-switch mr-2" role="group">
                            <button type="button" class="btn btn-light-custom btn-sm" data-range="1">Today</button>
                            <button type="button" class="btn btn-light-custom btn-sm active" data-range="7">7 Days</button>
                            <button type="button" class="btn btn-light-custom btn-sm" data-range="30">30 Days</button>
                        </div>
                        <button id="exportEvents" class="btn btn-light-custom btn-sm mr-2">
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
                            <div class="summary-label"> Waiting for Review </div>
                            <div class="summary-value" id="sumPending"> 0 </div>
                            <div class="summary-change" id="sumPendingSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-inbox"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Assigned to Me </div>
                            <div class="summary-value" id="sumMine"> 0 </div>
                            <div class="summary-change" id="sumMineSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-user-check"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> High-Risk Open </div>
                            <div class="summary-value" id="sumHigh"> 0 </div>
                            <div class="summary-change" id="sumHighSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-exclamation-triangle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Reviewed </div>
                            <div class="summary-value" id="sumDone"> 0 </div>
                            <div class="summary-change" id="sumDoneSub"></div>
                            <div class="summary-icon green"><i class="fas fa-clipboard-check"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-list-alt"></i> </div>
                        <div>
                            <h3 class="card-title">Quality Events</h3>
                            <div class="section-subtitle" id="eventSub"> One row per event. A session can have several. </div>
                        </div>
                    </div>
                    <div class="btn-group range-switch" role="group" id="queueSwitch">
                        <button type="button" class="btn btn-light-custom btn-sm active" data-queue="open">Review Queue</button>
                        <button type="button" class="btn btn-light-custom btn-sm" data-queue="all">All Events</button>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="eventSearch" class="form-control" placeholder="Event, session, respondent, IP...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="typeFilter" class="custom-select"><option value=""> All Event Types </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="supplierFilter" class="custom-select"><option value=""> All Suppliers </option></select>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="riskFilter" class="custom-select">
                                <option value=""> All Risk Levels </option>
                                <option>Critical</option>
                                <option>High</option>
                                <option>Medium</option>
                                <option>Low</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="assigneeFilter" class="custom-select">
                                <option value=""> Anyone </option>
                                <option value="You">Assigned to me</option>
                                <option value="none">Unassigned</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-4">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="bulk-bar" id="bulkBar">
                    <strong id="bulkCount">0 selected</strong>
                    <button type="button" class="btn btn-light-custom btn-sm js-bulk" data-act="assign"><i class="fas fa-user-check"></i> Assign to Me</button>
                    <button type="button" class="btn btn-light-custom btn-sm js-bulk" data-act="Confirmed"><i class="fas fa-times-circle"></i> Confirm Fraud</button>
                    <button type="button" class="btn btn-light-custom btn-sm js-bulk" data-act="Cleared"><i class="fas fa-check"></i> Clear</button>
                    <button type="button" class="btn btn-link btn-sm" id="clearSel">Clear selection</button>
                </div>
                <div class="table-responsive">
                    <table id="eventTable" class="table custom-table event-table">
                        <thead>
                            <tr>
                                <th class="sel-col"><input type="checkbox" id="selAll" title="Select all open events on this page"></th>
                                <th>Event</th>
                                <th>Type</th>
                                <th>Session</th>
                                <th>Supplier</th>
                                <th>Risk</th>
                                <th>Status</th>
                                <th>Assignee</th>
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
        REVIEW MODAL
    ========================================================= -->
    <div class="modal fade" id="reviewModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="reviewTitle">Review Event</h5>
                        <small class="text-muted" id="reviewSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="review-grid mb-3" id="reviewGrid"></div>
                    <div class="row">
                        <div class="col-md-6 mb-3">
                            <div class="section-subtitle font-weight-bold mb-2">Evidence</div>
                            <ul class="evidence" id="evidence"></ul>
                        </div>
                        <div class="col-md-6 mb-3">
                            <div class="section-subtitle font-weight-bold mb-2" id="relatedTitle">Related events</div>
                            <div class="related" id="related"></div>
                        </div>
                    </div>
                    <div id="decisionWrap">
                        <div class="section-subtitle font-weight-bold mb-2">Decision</div>
                        <div class="disposition">
                            <div class="custom-control custom-radio">
                                <input type="radio" id="dConfirm" name="disposition" value="Confirmed" class="custom-control-input">
                                <label class="custom-control-label" for="dConfirm">Confirm fraud<span class="opt-help">The event stands. Choose any follow-up actions.</span></label>
                            </div>
                            <div class="follow-ups" id="followUps">
                                <div class="custom-control custom-checkbox"><input type="checkbox" class="custom-control-input" id="fReject" checked><label class="custom-control-label" for="fReject">Reject the complete, if there is one, and do not pay the supplier</label></div>
                                <div class="custom-control custom-checkbox"><input type="checkbox" class="custom-control-input" id="fExclude"><label class="custom-control-label" for="fExclude">Exclude the respondent for 90 days</label></div>
                                <div class="custom-control custom-checkbox"><input type="checkbox" class="custom-control-input" id="fBlock"><label class="custom-control-label" for="fBlock" id="fBlockLabel">Add the device to the Blocklist</label></div>
                            </div>
                            <div class="custom-control custom-radio">
                                <input type="radio" id="dClear" name="disposition" value="Cleared" class="custom-control-input">
                                <label class="custom-control-label" for="dClear">Clear as false positive<span class="opt-help">Counts toward the rule's false positive rate on the Fraud Dashboard.</span></label>
                            </div>
                            <div class="custom-control custom-radio">
                                <input type="radio" id="dEscalate" name="disposition" value="In Review" class="custom-control-input">
                                <label class="custom-control-label" for="dEscalate">Keep in review<span class="opt-help">Assigns it to you and keeps it in the queue.</span></label>
                            </div>
                        </div>
                        <div class="invalid-feedback d-block" id="dispError" style="display:none !important">Choose a decision.</div>
                        <div class="form-group mt-3 mb-0">
                            <label for="reviewReason">Reason <span class="text-danger">*</span></label>
                            <textarea id="reviewReason" class="form-control" rows="2" style="height:auto"></textarea>
                            <div class="invalid-feedback">Add a reason.</div>
                        </div>
                    </div>
                    <div id="decisionDone" class="small"></div>
                </div>
                <div class="modal-footer">
                    <a href="#" class="btn btn-light-custom btn-sm mr-auto" id="respLink"><img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12" class="mr-1"> Respondent Profile</a>
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Close </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="reviewOk"> Save Decision </button>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        BULK DECISION MODAL
    ========================================================= -->
    <div class="modal fade" id="bulkModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="bulkTitle">Update Events</h5>
                        <small class="text-muted" id="bulkSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="small mb-3" id="bulkText"></div>
                    <div class="form-group mb-0">
                        <label for="bulkReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="bulkReason" class="form-control" rows="2" style="height:auto"></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="bulkOk"> Apply </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — same suppliers, surveys and fraud rules as the other Quality & Fraud pages
            In production: GET /api/quality/events?from=&to=&type=&supplier=&risk=&status=&assignee=
            ===================================================== */
            var TODAY = '2026-10-19', NOW = new Date(TODAY + 'T14:59:00'), USER = 'You';
            var REVIEWERS = ['Priya K.', 'Daniel R.', 'Mark T.'];
            var SUPPLIERS = {
                'SUP-000001': { name: 'Panel Network Global', markets: ['US', 'CA', 'UK', 'AU', 'DE', 'MX'], w: 6 },
                'SUP-000002': { name: 'Insight Supply Ltd.', markets: ['US', 'CA', 'UK', 'DE', 'IN'], w: 5 },
                'SUP-000003': { name: 'Audience Hub', markets: ['US', 'UK', 'AU'], w: 6 },
                'SUP-000004': { name: 'Research Panel Co.', markets: ['US', 'CA', 'DE', 'MX'], w: 4 },
                'SUP-000005': { name: 'Mobile Pulse', markets: ['US', 'IN'], w: 12 },
                'SUP-000006': { name: 'B2B Voices', markets: ['US', 'UK', 'DE'], w: 1 },
                'SUP-000007': { name: 'HBG Owned Panel', markets: ['US', 'UK', 'IN', 'AU'], w: 2 },
                'SUP-000008': { name: 'Rewards Republic', markets: ['US', 'AU'], w: 5, suspendedOn: '2026-10-10' }
            };
            var SUP_COLOR = { 'SUP-000001': '#3f4bb0', 'SUP-000002': '#2a9d88', 'SUP-000003': '#d9a800', 'SUP-000004': '#b0478a', 'SUP-000005': '#e07b39', 'SUP-000006': '#5b8fd6', 'SUP-000007': '#6c6d6d', 'SUP-000008': '#a33b3b' };
            var SURVEYS = [['SUR-000001', 'US', 'Cint'], ['SUR-000002', 'CA', 'Cint'], ['SUR-000003', 'UK', 'Dynata'], ['SUR-000008', 'AU', 'PureSpectrum'], ['SUR-000013', 'US', 'Dynata'], ['SUR-000014', 'MX', 'Dynata'], ['SUR-000016', 'DE', 'Ipsos'], ['SUR-000005', 'IN', 'Toluna'], ['SUR-000015', 'UK', 'Toluna']];
            var CLIENT_BLOCKS = { 'Cint': ['SUP-000003'], 'Dynata': ['SUP-000005'] };
            /* Event types, the rule that raises them (Fraud Rules on the Fraud Dashboard) and what was done automatically */
            var TYPES = {
                duplicate: { name: 'Duplicate detected', rule: 'FR-0001 Duplicate fingerprint', action: 'Blocked', w: 18, key: 'device' },
                vpn: { name: 'VPN detected', rule: 'FR-0003 VPN or proxy', action: 'Blocked', w: 14, key: 'ip' },
                geo: { name: 'Geo-IP mismatch', rule: 'FR-0005 Geo-IP mismatch', action: 'Flagged', w: 14, key: 'ip' },
                reputation: { name: 'Poor IP reputation', rule: 'FR-0006 Poor IP reputation', action: 'Flagged', w: 9, key: 'ip' },
                device: { name: 'Suspicious device', rule: 'FR-0007 High-risk device', action: 'Blocked', w: 9, key: 'device' },
                velocity: { name: 'High velocity', rule: 'FR-0009 IP velocity', action: 'Flagged', w: 12, key: 'ip' },
                bot: { name: 'Bot behaviour', rule: 'FR-0011 Bot behaviour', action: 'Blocked', w: 7, key: 'device' },
                rejection: { name: 'Client rejection pattern', rule: 'Client rejections over 3 in 30 days', action: 'Flagged', w: 8, key: 'respondent' },
                partner: { name: 'Fraud-tool failure', rule: 'Bot Detection Partner timeout', action: 'Flagged', w: 6, key: 'device' },
                manual: { name: 'Manual quality flag', rule: 'Raised by a project manager', action: 'Flagged', w: 3, key: 'respondent' }
            };

            function seeded(str) {
                var h = 1779033703 ^ str.length;
                for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
                return function() {
                    h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16;
                    return (h >>> 0) / 4294967296;
                };
            }
            function ymd(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
            var rnd = seeded('suspicious-activity');
            function pick(a) { return a[Math.floor(rnd() * a.length)]; }
            function pickW(map) { var t = 0, k; for (k in map) { t += map[k].w; } var x = rnd() * t; for (k in map) { x -= map[k].w; if (x < 0) { return k; } } return k; }
            function hex(n) { var s = ''; while (s.length < n) { s += Math.floor(rnd() * 16).toString(16); } return s; }
            function levelOf(score) { return score >= 90 ? 'Critical' : (score >= 75 ? 'High' : (score >= 60 ? 'Medium' : 'Low')); }

            /* A pool of devices and IPs so some events share them and show as related */
            var DEVICES = [], IPS = [], RESPS = [];
            for (var i = 0; i < 70; i++) { DEVICES.push('fp_' + hex(4) + '…' + hex(4)); IPS.push((20 + Math.floor(rnd() * 200)) + '.' + Math.floor(rnd() * 250) + '.' + Math.floor(rnd() * 250) + '.' + Math.floor(rnd() * 250)); RESPS.push('RSP-0' + (204118 + Math.floor(rnd() * 12000))); }
            var EVENTS = [];
            for (var n = 0; n < 300; n++) {
                var sup = pickW(SUPPLIERS), S = SUPPLIERS[sup], type = pickW(TYPES), T = TYPES[type];
                var pool = SURVEYS.filter(function(s) { return S.markets.indexOf(s[1]) > -1 && (CLIENT_BLOCKS[s[2]] || []).indexOf(sup) < 0; });
                var sv = pick(pool.length ? pool : SURVEYS);
                var ts = new Date(NOW.getTime() - Math.floor(Math.pow(rnd(), 1.4) * 30 * 24 * 60) * 60000);
                if (S.suspendedOn && ymd(ts) >= S.suspendedOn) { ts = new Date(S.suspendedOn + 'T08:00:00'); ts.setHours(ts.getHours() - Math.floor(rnd() * 400)); }
                var score = T.action === 'Blocked' ? 78 + Math.floor(rnd() * 22) : 52 + Math.floor(rnd() * 40);
                var slot = Math.floor(Math.pow(rnd(), 2.2) * 70), ageH = (NOW - ts) / 3600000;
                /* Blocked events need no review; flagged ones wait, recent first */
                var status, assignee = '', reviewer = '';
                if (T.action === 'Blocked') { status = rnd() < 0.85 ? 'Confirmed' : 'Cleared'; reviewer = 'Auto'; }
                else if (ageH < 72) { status = rnd() < 0.7 ? 'Pending' : 'In Review'; if (status === 'In Review' || rnd() < 0.35) { assignee = rnd() < 0.4 ? USER : pick(REVIEWERS); } }
                else { status = rnd() < 0.62 ? 'Confirmed' : 'Cleared'; reviewer = pick(REVIEWERS); assignee = reviewer; }
                EVENTS.push({
                    id: 'QE-' + ('000000' + (48000 + n)).slice(-6), ts: ts, type: type, sup: sup, sid: sv[0], client: sv[2], country: sv[1],
                    session: 'RS-' + ymd(ts).replace(/-/g, '').slice(2) + '-' + ('000' + Math.floor(rnd() * 900 + 10)).slice(-4), txn: 'TXN-' + ('00000000' + Math.floor(rnd() * 1e9)).slice(-9),
                    resp: RESPS[slot], device: DEVICES[slot], ip: IPS[Math.floor(Math.pow(rnd(), 2) * 70)], score: score, level: levelOf(score), status: status, assignee: assignee, reviewer: reviewer,
                    note: status === 'Confirmed' || status === 'Cleared' ? (reviewer === 'Auto' ? 'Auto-' + (status === 'Confirmed' ? 'blocked by rule' : 'cleared by partner recheck') : status + ' by ' + reviewer) : ''
                });
            }
            EVENTS.sort(function(a, b) { return b.ts - a.ts; });

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function swatch(sup) { return '<span style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px;background:' + SUP_COLOR[sup] + '"></span>'; }
            function when(d) { return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
            function maskIp(s) { var p = s.split('.'); return p[0] + '.' + p[1] + '.x.' + p[3]; }
            /* Badge colours come from the shared s- and r- classes in quality-dashboard.css */
            var STATUS_CLASS = { 'Pending': 's-pending', 'In Review': 's-review', 'Confirmed': 's-confirmed', 'Cleared': 's-cleared' };
            function isOpen(e) { return e.status === 'Pending' || e.status === 'In Review'; }

            /* Filter options */
            $.each(TYPES, function(k, t) { $('#typeFilter').append(new Option(t.name, k)); });
            $.each(SUPPLIERS, function(k, s) { $('#supplierFilter').append(new Option(s.name, k)); });

            /* =====================================================
            DATATABLE
            ===================================================== */
            var selected = {};
            var table = $('#eventTable').DataTable({
                data: EVENTS,
                pageLength: 10,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[1, 'desc']],
                rowId: 'id',
                columns: [
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, e) { return isOpen(e) ? '<input type="checkbox" class="js-sel"' + (selected[d] ? ' checked' : '') + '>' : ''; } },
                    { data: 'ts', render: function(d, t, e) { return t === 'display' ? '<div class="resp-id">' + e.id + '</div><span class="sub-value event-time">' + when(d) + '</span>' : d.getTime(); } },
                    { data: 'type', render: function(d, t, e) { return t === 'display' ? '<div class="resp-id">' + TYPES[d].name + '</div><span class="sub-value">' + esc(TYPES[d].rule.indexOf('FR-') === 0 ? TYPES[d].rule.split(' ')[0] : TYPES[d].rule) + ' · ' + TYPES[d].action + ' at entry</span>' : TYPES[d].name; } },
                    { data: 'session', render: function(d, t, e) {
                        if (t !== 'display') { return d + ' ' + e.txn + ' ' + e.resp + ' ' + e.device + ' ' + e.ip; }
                        return '<span class="ref-text">' + d + '</span><br><a class="ref-text" href="respondent-quality.php?id=' + e.resp + '">' + e.resp + '</a><br><span class="ref-text">' + e.sid + ' · ' + esc(e.client) + '</span>'; } },
                    { data: 'sup', render: function(d, t) { return t === 'display' ? '<span class="event-sup">' + swatch(d) + esc(SUPPLIERS[d].name) + '</span>' : SUPPLIERS[d].name; } },
                    { data: 'score', render: function(d, t, e) { return t === 'display' ? '<span class="risk-cell"><span class="risk-num">' + d + '</span><span class="status-badge r-' + e.level.toLowerCase() + '"> ' + e.level + '</span></span>' : d; } },
                    { data: 'status', render: function(d, t, e) { return t === 'display' ? '<span class="status-badge ' + STATUS_CLASS[d] + '">' + d + '</span>' + (e.note ? '<div class="sub-value event-note">' + esc(e.note) + '</div>' : '') : d; } },
                    { data: 'assignee', render: function(d, t) { return t === 'display' ? (d ? '<span class="assignee">' + esc(d === USER ? 'You' : d) + '</span>' : '<span class="assignee none">Unassigned</span>') : d || 'zz'; } },
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, e) {
                        return isOpen(e) ? '<button type="button" class="btn btn-primary border-radius btn-sm js-review">Review</button>' : '<button type="button" class="btn btn-sm action-btn js-review" title="View event"><img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"></button>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No quality events.',
                    zeroRecords: 'No events match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ events',
                    infoEmpty: 'Showing 0 events',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            function rowOf(el) { return table.row($(el).closest('tr')).data(); }

            /* Filters */
            var range = 7, queue = 'open';
            function rangeStart() { return range === 1 ? new Date(TODAY + 'T00:00:00') : new Date(NOW.getTime() - range * 86400000); }
            function passesBase(e) {
                var ty = $('#typeFilter').val(), sup = $('#supplierFilter').val(), rk = $('#riskFilter').val(), as = $('#assigneeFilter').val();
                if (e.ts < rangeStart()) { return false; }
                if (ty && e.type !== ty) { return false; }
                if (sup && e.sup !== sup) { return false; }
                if (rk && e.level !== rk) { return false; }
                if (as === 'none' && e.assignee) { return false; }
                if (as && as !== 'none' && e.assignee !== as) { return false; }
                return true;
            }
            /* The review queue always shows every open event, whatever the range */
            function passes(e) { return queue === 'open' ? isOpen(e) && passesBase($.extend({}, e, { ts: NOW })) : passesBase(e); }
            $.fn.dataTable.ext.search.push(function(settings, data, index, e) { return settings.nTable.id !== 'eventTable' || passes(e); });
            function redraw() { table.draw(); renderSummary(); renderBulk(); }
            $('#typeFilter, #supplierFilter, #riskFilter, #assigneeFilter').on('change', redraw);
            var searchTimer;
            $('#eventSearch').on('keyup', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { table.search(v); redraw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#eventSearch').val()); redraw(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#eventSearch').val(''); $('#typeFilter, #supplierFilter, #riskFilter, #assigneeFilter').val(''); table.search(''); redraw(); });
            $('.context-actions .range-switch .btn').on('click', function() {
                $('.context-actions .range-switch .btn').removeClass('active'); $(this).addClass('active');
                range = +$(this).data('range'); redraw();
            });
            $('#queueSwitch .btn').on('click', function() {
                $('#queueSwitch .btn').removeClass('active'); $(this).addClass('active');
                queue = $(this).data('queue'); selected = {};
                table.order(queue === 'open' ? [[5, 'desc']] : [[1, 'desc']]); redraw();
            });

            /* Summary: queue numbers are live; reviewed counts follow the range */
            function renderSummary() {
                var sup = $('#supplierFilter').val(), open = EVENTS.filter(function(e) { return isOpen(e) && (!sup || e.sup === sup); });
                var unassigned = open.filter(function(e) { return !e.assignee; }).length, oldest = open.reduce(function(m, e) { return !m || e.ts < m ? e.ts : m; }, null);
                $('#sumPending').text(num(open.length)); $('#sumPendingSub').text(unassigned + ' unassigned' + (oldest ? ' · oldest ' + when(oldest) : ''));
                var mine = open.filter(function(e) { return e.assignee === USER; });
                $('#sumMine').text(num(mine.length)); $('#sumMineSub').text(mine.length ? mine.filter(function(e) { return e.level === 'Critical' || e.level === 'High'; }).length + ' of them high risk' : 'nothing assigned to you');
                var hi = open.filter(function(e) { return e.level === 'Critical' || e.level === 'High'; });
                $('#sumHigh').text(num(hi.length)); $('#sumHighSub').text(hi.filter(function(e) { return e.level === 'Critical'; }).length + ' critical, ' + hi.filter(function(e) { return e.level === 'High'; }).length + ' high');
                var done = EVENTS.filter(function(e) { return !isOpen(e) && e.reviewer !== 'Auto' && e.ts >= rangeStart() && (!sup || e.sup === sup); });
                var conf = done.filter(function(e) { return e.status === 'Confirmed'; }).length;
                $('#sumDone').text(num(done.length)); $('#sumDoneSub').text(num(conf) + ' confirmed, ' + num(done.length - conf) + ' cleared, ' + (range === 1 ? 'today' : 'last ' + range + ' days'));
                $('#eventSub').text(queue === 'open' ? 'Flagged events waiting for a decision, highest risk first. The date range does not hide open events.' : 'Every event in the date range, including ones blocked automatically.');
            }

            /* =====================================================
            SELECTION AND BULK DECISIONS
            ===================================================== */
            function renderBulk() {
                var n = Object.keys(selected).length;
                $('#bulkBar').toggleClass('show', n > 0); $('#bulkCount').text(n + ' selected');
                var vis = $('#eventTable tbody .js-sel');
                $('#selAll').prop('checked', vis.length > 0 && vis.filter(':checked').length === vis.length);
            }
            table.on('draw', renderBulk);
            $('#eventTable').on('change', '.js-sel', function() { var e = rowOf(this); if (this.checked) { selected[e.id] = 1; } else { delete selected[e.id]; } renderBulk(); });
            $('#selAll').on('change', function() {
                var on = this.checked;
                table.rows({ page: 'current', search: 'applied' }).data().each(function(e) { if (!isOpen(e)) { return; } if (on) { selected[e.id] = 1; } else { delete selected[e.id]; } });
                $('#eventTable tbody .js-sel').prop('checked', on); renderBulk();
            });
            $('#clearSel').on('click', function() { selected = {}; $('#eventTable .js-sel').prop('checked', false); renderBulk(); });
            var bulk = null;
            $('.js-bulk').on('click', function() {
                var act = $(this).data('act'), rows = EVENTS.filter(function(e) { return selected[e.id]; });
                if (!rows.length) { return; }
                bulk = { act: act, rows: rows };
                $('#bulkTitle').text({ assign: 'Assign to Me', Confirmed: 'Confirm Fraud', Cleared: 'Clear as False Positive' }[act]);
                $('#bulkSub').text(rows.length + ' event' + (rows.length === 1 ? '' : 's'));
                $('#bulkText').text({ assign: 'The events move to your queue as In Review.', Confirmed: 'The events stand and any linked completes are rejected. Respondents and devices are not excluded or blocklisted in bulk; review them one by one for that.', Cleared: 'The events are closed with no action and count toward each rule\'s false positive rate.' }[act]);
                $('#bulkReason').val('').removeClass('is-invalid');
                $('#bulkModal').modal('show');
            });
            $('#bulkOk').on('click', function() {
                var reason = $.trim($('#bulkReason').val());
                $('#bulkReason').toggleClass('is-invalid', !reason);
                if (!reason || !bulk) { return; }
                /* In production: PATCH /api/quality/events with { ids, status or assignee, reason } */
                $.each(bulk.rows, function(i, e) {
                    if (bulk.act === 'assign') { e.assignee = USER; e.status = 'In Review'; }
                    else { e.status = bulk.act; e.reviewer = USER; e.assignee = USER; e.note = bulk.act + ' by ' + USER; }
                });
                bulk = null; selected = {};
                $('#bulkModal').modal('hide');
                table.rows().invalidate(); redraw();
            });

            /* =====================================================
            REVIEW ONE EVENT
            ===================================================== */
            var EVIDENCE = {
                duplicate: function(e) { return [['Device fingerprint', e.device, true], ['First seen on this survey', '2 to 18 days earlier'], ['Same-survey entries from this device', 2 + (e.score % 4), true]]; },
                vpn: function(e) { return [['IP address', maskIp(e.ip)], ['VPN or proxy risk', e.score + ' of 100', true], ['Network type', e.score > 90 ? 'Commercial VPN' : 'Residential proxy', true]]; },
                geo: function(e) { return [['Panel country', e.country], ['IP location', e.country === 'US' ? 'Lagos, NG' : 'Dhaka, BD', true], ['Distance from country', (900 + e.score * 31) + ' km', true]]; },
                reputation: function(e) { return [['IP address', maskIp(e.ip)], ['Reputation risk', e.score + ' of 100', true], ['Seen on abuse lists', e.score > 70 ? '3 lists' : '1 list', true]]; },
                device: function(e) { return [['Device fingerprint', e.device], ['Device risk', e.score + ' of 100', true], ['Signals', 'Emulator, browser tampering', true]]; },
                velocity: function(e) { return [['IP address', maskIp(e.ip)], ['Attempts from this IP in 1 hour', 10 + (e.score % 14), true], ['Supplier PIDs seen', 3 + (e.score % 6), true]]; },
                bot: function(e) { return [['Bot score', e.score + ' of 100', true], ['Mouse and touch movement', 'None recorded', true], ['Page time', 'Under 1 second per page', true]]; },
                rejection: function(e) { return [['Respondent', e.resp], ['Client rejections in 30 days', 3 + (e.score % 3), true], ['Most common reason', 'Speeding']]; },
                partner: function(e) { return [['Partner', 'Bot Detection Partner'], ['Response', 'Timed out after 3,000 ms', true], ['Other checks', 'Passed']]; },
                manual: function(e) { return [['Raised by', 'Project manager'], ['Comment', 'Open-ends copied from another respondent', true], ['Survey', e.sid]]; }
            };
            var current = null;
            function openReview(e) {
                current = e;
                var T = TYPES[e.type];
                $('#reviewTitle').text(T.name + ' · ' + e.id);
                $('#reviewSub').html('<span class="status-badge r-' + e.level.toLowerCase() + '">' + e.level + ' · ' + e.score + '</span> <span class="status-badge ' + STATUS_CLASS[e.status] + '">' + e.status + '</span> ' + esc(T.rule));
                var info = [['Time', when(e.ts)], ['Supplier', SUPPLIERS[e.sup].name], ['Survey', e.sid + ' · ' + e.client], ['Action at Entry', T.action], ['Session', e.session], ['Transaction', e.txn], ['Respondent', e.resp], ['IP', maskIp(e.ip)]];
                $('#reviewGrid').html(info.map(function(x) { return '<div><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b></div>'; }).join(''));
                $('#evidence').html(EVIDENCE[e.type](e).map(function(x) { return '<li><span>' + x[0] + '</span><span class="ev-val' + (x[2] ? ' bad' : '') + '">' + esc(x[1]) + '</span></li>'; }).join(''));
                var rel = EVENTS.filter(function(x) { return x !== e && (x.device === e.device || x.resp === e.resp || x.ip === e.ip); });
                $('#relatedTitle').text('Related events (' + rel.length + ')');
                $('#related').html(rel.length ? rel.slice(0, 12).map(function(x) {
                    var via = x.device === e.device ? 'same device' : (x.resp === e.resp ? 'same respondent' : 'same IP');
                    return '<div><a href="#" class="js-related" data-id="' + x.id + '">' + x.id + '</a> ' + TYPES[x.type].name + ' · ' + via + '<span class="sub-value">' + when(x.ts) + ' · ' + esc(SUPPLIERS[x.sup].name) + ' · <span class="status-badge ' + STATUS_CLASS[x.status] + '">' + x.status + '</span></span></div>';
                }).join('') : '<div class="text-muted">No other events share this device, respondent or IP.</div>');
                var open = isOpen(e);
                $('#decisionWrap').toggle(open); $('#reviewOk').toggle(open);
                $('#decisionDone').html(open ? '' : '<div class="alert alert-light border mb-0">' + esc(e.note || e.status) + '.</div>');
                $('input[name="disposition"]').prop('checked', false); $('#followUps').hide();
                $('#fReject').prop('checked', true); $('#fExclude').prop('checked', e.level === 'Critical'); $('#fBlock').prop('checked', false);
                $('#fBlockLabel').text(T.key === 'ip' ? 'Add the IP ' + maskIp(e.ip) + ' to the Blocklist' : 'Add the device ' + e.device + ' to the Blocklist');
                $('#dispError').attr('style', 'display:none !important'); $('#reviewReason').val('').removeClass('is-invalid');
                $('#respLink').attr('href', 'respondent-quality.php?id=' + e.resp);
                $('#reviewModal').modal('show');
            }
            $('#eventTable').on('click', '.js-review', function() { openReview(rowOf(this)); });
            $('#related').on('click', '.js-related', function(ev) {
                ev.preventDefault();
                var x = EVENTS.filter(function(r) { return r.id === $(ev.currentTarget).data('id'); })[0];
                $('#reviewModal').one('hidden.bs.modal', function() { openReview(x); }).modal('hide');
            });
            $('input[name="disposition"]').on('change', function() { $('#followUps').toggle(this.value === 'Confirmed'); $('#dispError').attr('style', 'display:none !important'); });
            $('#reviewOk').on('click', function() {
                var d = $('input[name="disposition"]:checked').val(), reason = $.trim($('#reviewReason').val());
                $('#dispError').attr('style', d ? 'display:none !important' : '');
                $('#reviewReason').toggleClass('is-invalid', !reason);
                if (!d || !reason || !current) { return; }
                /* In production: POST /api/quality/events/{id}/review with { disposition, rejectComplete, excludeRespondent, blocklist, reason } */
                current.assignee = USER; current.status = d;
                if (d === 'In Review') { current.note = ''; }
                else {
                    current.reviewer = USER;
                    var extra = [];
                    if (d === 'Confirmed') {
                        if ($('#fReject').is(':checked')) { extra.push('complete rejected'); }
                        if ($('#fExclude').is(':checked')) { extra.push('respondent excluded'); }
                        if ($('#fBlock').is(':checked')) { extra.push((TYPES[current.type].key === 'ip' ? 'IP' : 'device') + ' blocklisted'); }
                    }
                    current.note = d + ' by ' + USER + (extra.length ? ' · ' + extra.join(', ') : '');
                }
                delete selected[current.id]; current = null;
                $('#reviewModal').modal('hide');
                table.rows().invalidate(); redraw();
            });

            /* =====================================================
            EXPORT
            ===================================================== */
            $('#exportEvents').on('click', function() {
                var rows = [['Event ID', 'Time', 'Type', 'Rule', 'Action at Entry', 'Risk Score', 'Risk Level', 'Supplier ID', 'Supplier', 'Survey', 'Client', 'Session', 'Transaction', 'Respondent', 'IP (masked)', 'Device', 'Status', 'Assignee', 'Note']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(e) {
                    rows.push([e.id, when(e.ts), TYPES[e.type].name, TYPES[e.type].rule, TYPES[e.type].action, e.score, e.level, e.sup, SUPPLIERS[e.sup].name, e.sid, e.client, e.session, e.txn, e.resp, maskIp(e.ip), e.device, e.status, e.assignee, e.note]);
                });
                var csv = rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
                var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a');
                link.href = url; link.download = 'hbg-quality-events.csv';
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            });

            /* Deep links: ?supplier=SUP-000005 filters, ?id=QE-... opens an event */
            var params = new URLSearchParams(window.location.search);
            if (params.get('supplier') && SUPPLIERS[params.get('supplier')]) { $('#supplierFilter').val(params.get('supplier')); }
            table.order([[5, 'desc']]);
            redraw();
            var hit = params.get('id') && EVENTS.filter(function(e) { return e.id === params.get('id'); })[0];
            if (hit) { openReview(hit); }
        });
    </script>

<?php include("../footer.php") ?>
