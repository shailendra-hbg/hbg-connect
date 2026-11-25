<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">
        <div class="content clients-list critical-alerts">
            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-bell"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Critical Alerts</h6>
                            <div class="client-meta" id="dataStamp"></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <button id="exportCsv" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-file-csv"></i> CSV
                        </button>
                        <a class="btn btn-primary border-radius btn-sm" href="alert-history.php"><i class="fas fa-history"></i> Alert History</a>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Critical </div>
                            <div class="summary-value" id="sumCrit"> 0 </div>
                            <div class="summary-change" id="sumCritSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-exclamation-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> High </div>
                            <div class="summary-value" id="sumHigh"> 0 </div>
                            <div class="summary-change" id="sumHighSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-exclamation-triangle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Not Acknowledged </div>
                            <div class="summary-value" id="sumUnack"> 0 </div>
                            <div class="summary-change" id="sumUnackSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-bell"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Resolved, Last 7 Days </div>
                            <div class="summary-value" id="sumResolved"> 0 </div>
                            <div class="summary-change" id="sumResolvedSub"></div>
                            <div class="summary-icon green"><i class="fas fa-check-circle"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- ALERTS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon danger"> <i class="fas fa-bell"></i> </div>
                        <div>
                            <h3 class="card-title">Alert Center</h3>
                            <div class="section-subtitle" id="alertSub">Open alerts across APIs, projects, quotas, suppliers and finance, most severe first</div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="alertSearch" class="form-control" placeholder="Alert ID, entity, message...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="sevFilter" class="custom-select">
                                <option value=""> All Severities </option>
                                <option>Critical</option>
                                <option>High</option>
                                <option>Medium</option>
                                <option>Low</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="typeFilter" class="custom-select"><option value=""> All Alert Types </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="stateFilter" class="custom-select">
                                <option value="active">Open and Acknowledged</option>
                                <option value="Open">Open</option>
                                <option value="Acknowledged">Acknowledged</option>
                                <option value="Resolved">Resolved, last 7 days</option>
                                <option value="">All</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="ownerFilter" class="custom-select"><option value=""> All Owners </option></select>
                        </div>
                        <div class="col-lg-1 col-md-6">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="alertTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th>Severity</th>
                                <th>Alert</th>
                                <th>Entity</th>
                                <th>Raised</th>
                                <th>Owner</th>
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
        ALERT MODAL
    ========================================================= -->
    <div class="modal fade" id="alertModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title mb-2" id="aTitle">Alert</h5>
                        <small class="text-muted" id="aSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <p class="small mb-3" id="aMessage"></p>
                    <div class="detail-grid mb-3" id="aGrid"></div>
                    <div class="form-row" id="aForm">
                        <div class="form-group col-md-4">
                            <label for="aOwner">Owner</label>
                            <select id="aOwner" class="custom-select"></select>
                        </div>
                        <div class="form-group col-md-8">
                            <label for="aNote" id="aNoteLabel">Note</label>
                            <textarea id="aNote" class="form-control" rows="2" placeholder="What you checked or did. A resolution needs a note."></textarea>
                            <div class="invalid-feedback">Say how it was resolved.</div>
                        </div>
                    </div>
                    <div class="section-subtitle font-weight-bold mb-2">Activity</div>
                    <ul class="fin-history" id="aHistory"></ul>
                </div>
                <div class="modal-footer">
                    <a class="btn btn-light-custom btn-sm mr-auto" id="aLink" href="#"><i class="fas fa-external-link-alt"></i> Open</a>
                    <button type="button" class="btn btn-sm btn-light-custom" id="aSave"><i class="fas fa-save"></i> Save</button>
                    <button type="button" class="btn btn-sm btn-light-custom" id="aEscalate"><i class="fas fa-level-up-alt"></i> Escalate</button>
                    <button type="button" class="btn btn-sm btn-light-custom" id="aAck"><i class="fas fa-check"></i> Acknowledge</button>
                    <button type="button" class="btn btn-sm btn-primary border-radius" id="aResolve"><i class="fas fa-check-double"></i> Resolve</button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — alerts raised by the alert rules from what the other pages show: the API incidents on
            API Reports, quotas on Quota Management, delivery on Project Reports, supplier quality and the finance exceptions
            In production: GET /api/alerts?status=&severity=&type=&owner= · POST /api/alerts/{id}/acknowledge|assign|escalate|resolve|notes
            ===================================================== */
            var TODAY = '2026-10-19', NOW = '14:00', USER = 'You';
            var PEOPLE = {
                'Neha R.': 'Integration Team', 'Arjun T.': 'Integration Team', 'Priya K.': 'Project Managers', 'Daniel O.': 'Project Managers', 'Meera J.': 'Project Managers',
                'Kiran P.': 'Supply Owners', 'Leo M.': 'Supply Owners', 'Anita S.': 'Finance', 'Rahul M.': 'Finance', 'Rohan D.': 'Account Owners', 'Sara L.': 'Account Owners'
            };
            var SEVERITIES = ['Critical', 'High', 'Medium', 'Low'];
            var SEV_CLASS = { 'Critical': 'survey-closed', 'High': 'survey-paused', 'Medium': 'survey-testing', 'Low': 'survey-archived' };
            var STATE_CLASS = { 'Open': 'survey-ready', 'Acknowledged': 'survey-draft', 'Resolved': 'survey-live' };
            var TYPES = ['API', 'Project', 'Quota', 'Supplier', 'Financial'];
            /* [id, severity, type, rule, title, entity name, entity ref, link, message, raised, owner, ack [who, when], resolved [who, when, note], notes [[who, when, text]]] */
            var ROWS = [
                ['ALT-000342', 'Critical', 'API', 'Failure rate over 5% on an endpoint', 'Toluna Survey Detail calls failing', 'Toluna Sample Exchange', 'INT-003', 'integration-failures.php?integration=INT-003',
                    'Since 06:00, 57% of Survey Detail calls return 422. Toluna sends a new status value for SUR-000005 that has no HBG status mapping, so status sync has stopped for that survey.', '2026-10-19 06:20', 'Neha R.', ['Neha R.', '2026-10-19 06:41'], null,
                    [['Neha R.', '2026-10-19 07:05', 'Toluna added "Reconciling" as a status. Asked Toluna to confirm what it means before we map it.']]],
                ['ALT-000345', 'Critical', 'Project', 'Delivery at risk', 'Cloud Security Buyers DE paused at 37 of 100', 'Cloud Security Buyers (B2B) DE', 'SUR-000004', '../survey/survey-details.php?id=SUR-000004',
                    'The survey is paused with 63 completes still needed and ends on Oct 25, in 6 days. At its last pace of 4 a day it would finish at 61.', '2026-10-19 08:00', 'Daniel O.', null, null, []],
                ['ALT-000337', 'High', 'API', 'Webhook failures over 5%', 'Mobile Pulse postbacks failing', 'Mobile Pulse', 'INT-015', 'integration-failures.php?integration=INT-015',
                    'Since Oct 5 a growing share of outcome postbacks to Mobile Pulse return 500; today it is about 9%. Retries recover most of them.', '2026-10-15 11:30', 'Neha R.', ['Neha R.', '2026-10-15 12:10'], null,
                    [['Neha R.', '2026-10-15 12:25', 'Mobile Pulse has a ticket open on their side (MP-2231). Retries stay on.'], ['Neha R.', '2026-10-18 10:00', 'Still rising. Chased Mobile Pulse for a fix date.']]],
                ['ALT-000339', 'High', 'Supplier', 'Client rejection over 5%', 'Mobile Pulse rejection rate high', 'Mobile Pulse', 'SUP-000005', '../quality/quality-dashboard.php?supplier=SUP-000005',
                    'Clients rejected 8.8% of Mobile Pulse completes this year against a 5% threshold, mostly for speeding. Dynata already blocks Mobile Pulse.', '2026-10-17 09:00', 'Kiran P.', ['Kiran P.', '2026-10-17 09:40'], null,
                    [['Kiran P.', '2026-10-17 09:45', 'Quality review booked with Mobile Pulse for Oct 21.']]],
                ['ALT-000336', 'High', 'Financial', 'Reconciliation mismatch', 'Toluna September does not reconcile', 'Snack Brand Health Wave 7', 'REC-000214', '../finance/reconciliation.php?id=REC-000214',
                    'Toluna rejected 38 completes for speeding, and Insight Supply Ltd. reports 8 more completes than HBG recorded. The $19.89 invoice variance is held and a credit note has been requested.', '2026-10-05 10:15', 'Anita S.', ['Anita S.', '2026-10-05 10:30'], null,
                    [['Anita S.', '2026-10-06 15:00', 'Credit note requested from Toluna.']]],
                ['ALT-000346', 'High', 'Quota', 'Quota nearing full (90%)', '35–44 quota at 94%', 'New Car Purchase Intent 2026', 'SUR-000001', '../survey/quota-management.php?id=SUR-000001',
                    'The 35–44 age quota is at 160 of 170. It is a soft quota, so the survey keeps running, but at today\'s pace it passes target tomorrow.', '2026-10-19 10:15', 'Priya K.', null, null, []],
                ['ALT-000347', 'Medium', 'Quota', 'Quota nearing full (90%)', 'Female × 25–34 cell at 96%', 'New Car Purchase Intent 2026', 'SUR-000001', '../survey/quota-management.php?id=SUR-000001',
                    'The Female × 25–34 interlock cell is at 82 of 85.', '2026-10-19 11:40', 'Priya K.', null, null, []],
                ['ALT-000338', 'Medium', 'Financial', 'Margin under 30%', 'Toluna margin under the minimum', 'Toluna', 'Oct 2026 to date', '../reports/finance-reports.php?client=Toluna',
                    'Toluna\'s gross margin this month is 28.0%, under the 30% minimum. Its low CPIs leave little room over supplier cost.', '2026-10-12 08:00', 'Anita S.', null, null, []],
                ['ALT-000333', 'Medium', 'Financial', 'Supplier invoice missing', 'September supplier invoices missing', 'Audience Hub, Mobile Pulse', 'Sep 2026', '../finance/invoices.php?state=Missing',
                    'Audience Hub and Mobile Pulse have not sent their September invoices. HBG\'s payable is ready for both.', '2026-10-10 09:00', 'Rahul M.', ['Rahul M.', '2026-10-10 09:20'], null,
                    [['Rahul M.', '2026-10-14 16:10', 'Reminder sent to both suppliers.']]],
                ['ALT-000348', 'Medium', 'Project', 'Low conversion', 'Smart Speaker Ownership MX converting slowly', 'Smart Speaker Ownership (MX)', 'SUR-000014', '../survey/survey-performance.php?id=SUR-000014',
                    'Incidence is 12%, so the survey has 46 of 300 completes with 22 days left. It needs about 12 a day and is getting 5.', '2026-10-19 08:00', 'Daniel O.', null, null, []],
                ['ALT-000335', 'Low', 'Project', 'Project end date in 7 days', 'Cloud Security Buyers UK ends Oct 25', 'Cloud Security Buyers (B2B)', 'SUR-000003', '../survey/survey-details.php?id=SUR-000003',
                    'The survey ends on Oct 25 with 143 of 150 completes. It is on pace to finish.', '2026-10-18 08:00', 'Daniel O.', ['Daniel O.', '2026-10-18 09:15'], null, []],
                /* Resolved in the last 7 days; older ones are on Alert History */
                ['ALT-000322', 'Critical', 'API', 'Authentication failure', 'Toluna rejecting HBG\'s token', 'Toluna Sample Exchange', 'INT-003', 'integration-failures.php?integration=INT-003',
                    'Every Toluna call failed with 401 from 02:10.', '2026-10-12 02:12', 'Neha R.', ['Neha R.', '2026-10-12 02:30'], ['Neha R.', '2026-10-12 05:10', 'Toluna rotated the client secret. Updated the stored credential; calls recovered at 05:10.'], []],
                ['ALT-000326', 'High', 'API', 'Latency over 1.5 seconds at the 95th percentile', 'Dynata responses slow', 'Dynata Demand API', 'INT-002', 'api-exceptions.php?integration=INT-002',
                    'Dynata response times were up to four times normal, with timeouts on Survey Inventory.', '2026-10-14 09:30', 'Arjun T.', ['Arjun T.', '2026-10-14 09:50'], ['Arjun T.', '2026-10-16 10:00', 'Dynata finished its platform migration. Latency back to normal.'], []],
                ['ALT-000331', 'High', 'Quota', 'Quota full', 'Female quota full, survey paused', 'New Car Purchase Intent 2026', 'SUR-000001', '../survey/quota-management.php?id=SUR-000001',
                    'The hard Female quota reached 230 of 230 and the survey paused itself.', '2026-10-17 09:05', 'Priya K.', ['Priya K.', '2026-10-17 09:20'], ['Priya K.', '2026-10-17 14:32', 'Cint approved 20 extra female completes. Target raised to 250 and the survey resumed.'], []],
                ['ALT-000330', 'Medium', 'API', 'Rate limit responses (429)', 'PureSpectrum rate limiting quota polls', 'PureSpectrum Buyer API', 'INT-004', 'api-exceptions.php?integration=INT-004',
                    'Quota polling went over PureSpectrum\'s 60 a minute limit after 2 new surveys synced.', '2026-10-17 10:05', 'Arjun T.', ['Arjun T.', '2026-10-17 10:20'], ['Arjun T.', '2026-10-17 13:40', 'Polling slowed to every 90 seconds.'], []],
                ['ALT-000334', 'Low', 'Quota', 'Quota sync failure', 'Cint quota sync failed', 'New Car Purchase Intent 2026', 'SUR-000001', '../survey/quota-management.php?id=SUR-000001',
                    'Cint\'s quota endpoint returned 503.', '2026-10-18 22:40', 'Priya K.', null, ['System', '2026-10-18 22:45', 'Retried at 22:45 and succeeded.'], []]
            ];
            var ALERTS = ROWS.map(function(r) {
                var a = { id: r[0], sev: r[1], type: r[2], rule: r[3], title: r[4], entity: r[5], ref: r[6], link: r[7], msg: r[8], raised: r[9], owner: r[10], ack: r[11], resolved: r[12], channels: ['In-app', 'Email'] };
                a.status = a.resolved ? 'Resolved' : (a.ack ? 'Acknowledged' : 'Open');
                a.log = [[a.raised, 'System', 'Raised by the rule "' + a.rule + '". ' + PEOPLE[a.owner] + ' notified in-app and by email.']];
                if (a.ack) { a.log.push([a.ack[1], a.ack[0], 'Acknowledged']); }
                r[13].forEach(function(n) { a.log.push([n[1], n[0], n[2]]); });
                if (a.resolved) { a.log.push([a.resolved[1], a.resolved[0], 'Resolved: ' + a.resolved[2]]); }
                a.log.sort(function(x, y) { return x[0].localeCompare(y[0]); });
                return a;
            });

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function noYear(s) { return fmtDay(s).replace(/, \d{4}$/, ''); }
            function stamp(ts) { var d = ts.slice(0, 10); return (d === TODAY ? 'Today' : noYear(d)) + ', ' + ts.slice(11); }
            function minutes(ts) { return Math.round((new Date(TODAY + 'T' + NOW + ':00') - new Date(ts.replace(' ', 'T') + ':00')) / 60000); }
            function ago(ts) { var m = minutes(ts); return m < 60 ? m + ' min ago' : (m < 2880 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago'); }
            function span(m) { return m < 60 ? m + ' min' : (m < 2880 ? (m / 60).toFixed(1).replace('.0', '') + ' h' : Math.round(m / 1440) + ' days'); }
            function nowStamp() { return TODAY + ' ' + NOW; }
            function badge(cls, text) { return '<span class="status-badge ' + cls + '">' + text + '</span>'; }
            function byId(id) { return ALERTS.filter(function(a) { return a.id === id; })[0]; }
            function active(a) { return a.status !== 'Resolved'; }
            function recent(a) { return active(a) || minutes(a.resolved[1]) <= 7 * 1440; }
            $('#dataStamp').text('Alerts that need someone to act, from the alert rules. Data to ' + fmtDay(TODAY) + ', ' + NOW + '.');
            TYPES.forEach(function(t) { $('#typeFilter').append(new Option(t + ' alerts', t)); });
            Object.keys(PEOPLE).forEach(function(p) { $('#ownerFilter, #aOwner').append(new Option(p + ' (' + PEOPLE[p] + ')', p)); });

            /* =====================================================
            SUMMARY
            ===================================================== */
            function renderSummary() {
                var act = ALERTS.filter(active);
                ['Critical', 'High'].forEach(function(s) {
                    var list = act.filter(function(a) { return a.sev === s; }), open = list.filter(function(a) { return a.status === 'Open'; }).length;
                    var oldest = list.map(function(a) { return minutes(a.raised); }).sort(function(x, y) { return y - x; })[0];
                    $(s === 'Critical' ? '#sumCrit' : '#sumHigh').text(list.length);
                    $(s === 'Critical' ? '#sumCritSub' : '#sumHighSub').text(list.length ? open + ' not acknowledged · oldest ' + span(oldest) : 'none open');
                });
                var un = act.filter(function(a) { return a.status === 'Open'; });
                $('#sumUnack').text(un.length); $('#sumUnackSub').text(un.length ? un.filter(function(a) { return minutes(a.raised) > 60; }).length + ' waiting over an hour' : 'all picked up');
                var res = ALERTS.filter(function(a) { return a.resolved && minutes(a.resolved[1]) <= 7 * 1440; });
                var times = res.map(function(a) { return minutes(a.raised) - minutes(a.resolved[1]); }).sort(function(x, y) { return x - y; });
                $('#sumResolved').text(res.length); $('#sumResolvedSub').text(res.length ? 'median time to resolve ' + span(times[Math.floor(times.length / 2)]) : 'none');
            }

            /* =====================================================
            ALERT TABLE
            ===================================================== */
            var table = $('#alertTable').DataTable({
                data: ALERTS,
                pageLength: 10,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[0, 'asc']],
                rowId: function(a) { return 'alert-' + a.id; },
                columns: [
                    { data: 'sev', render: function(d, t, a) { return t === 'display' ? badge(SEV_CLASS[d], d) : (t === 'sort' || t === 'type' ? (a.status === 'Resolved' ? 4 : 0) + SEVERITIES.indexOf(d) + minutes(a.raised) / 1e6 : d); } },
                    { data: 'title', render: function(d, t, a) {
                        if (t !== 'display') { return [a.id, d, a.rule, a.type, a.msg].join(' '); }
                        return '<span class="fin-name">' + esc(d) + '</span><span class="sub-value">' + a.id + ' · ' + a.type + ' · ' + esc(a.rule) + '</span>'; } },
                    { data: 'entity', render: function(d, t, a) { return t === 'display' ? '<div class="small">' + esc(d) + '</div><div class="sub-value">' + esc(a.ref) + '</div>' : d + ' ' + a.ref; } },
                    { data: 'raised', render: function(d, t) { return t === 'display' ? '<div class="small">' + ago(d) + '</div><div class="sub-value">' + stamp(d) + '</div>' : d; } },
                    { data: 'owner', render: function(d, t) { return t === 'display' ? '<div class="small">' + esc(d) + '</div><div class="sub-value">' + esc(PEOPLE[d]) + '</div>' : d; } },
                    { data: 'status', render: function(d, t, a) {
                        if (t !== 'display') { return d; }
                        var sub = d === 'Resolved' ? 'by ' + a.resolved[0] + ' · ' + stamp(a.resolved[1]) : (d === 'Acknowledged' ? 'by ' + a.ack[0] + ' · ' + stamp(a.ack[1]) : 'not acknowledged yet');
                        return badge(STATE_CLASS[d], d) + '<span class="sub-value"> ' + esc(sub) + '</span>'; } },
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, a) {
                        if (t !== 'display') { return ''; }
                        var items = '<button type="button" class="dropdown-item js-act" data-act="view"> <i class="fas fa-eye"></i> View</button>';
                        if (a.status === 'Open') { items += '<button type="button" class="dropdown-item js-act" data-act="ack"><i class="fas fa-check"></i> Acknowledge</button>'; }
                        if (active(a)) { items += '<button type="button" class="dropdown-item js-act" data-act="resolve"><i class="fas fa-check-double"></i> Resolve</button>'; }
                        items += '<a class="dropdown-item" href="' + a.link + '"><i class="fas fa-external-link-alt"></i> Open ' + esc(a.ref) + '</a>';
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' + items + '</div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No alerts.',
                    zeroRecords: 'No alerts match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ alerts',
                    infoEmpty: 'Showing 0 alerts',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            $.fn.dataTable.ext.search.push(function(settings, data, index, a) {
                if (settings.nTable.id !== 'alertTable') { return true; }
                var sev = $('#sevFilter').val(), type = $('#typeFilter').val(), st = $('#stateFilter').val(), own = $('#ownerFilter').val();
                if (!recent(a)) { return false; }
                if (st === 'active' && !active(a)) { return false; }
                if (st && st !== 'active' && a.status !== st) { return false; }
                return (!sev || a.sev === sev) && (!type || a.type === type) && (!own || a.owner === own);
            });
            function redraw() { table.rows().invalidate(); table.draw(false); renderSummary(); }
            $('#sevFilter, #typeFilter, #stateFilter, #ownerFilter').on('change', function() { table.draw(); });
            var searchTimer;
            $('#alertSearch').on('input', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { table.search(v).draw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#alertSearch').val()).draw(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#alertSearch').val(''); $('#sevFilter, #typeFilter, #ownerFilter').val(''); $('#stateFilter').val('active'); table.search('').draw(); });
            $('#alertTable').on('click', '.js-act', function() {
                var a = table.row($(this).closest('tr')).data(), k = $(this).data('act');
                if (k === 'ack') { acknowledge(a); redraw(); return; }
                openAlert(a.id, k === 'resolve');
            });
            $('#alertTable').on('click', 'tbody tr', function(e) { if ($(e.target).closest('.dropdown, a').length) { return; } var a = table.row(this).data(); if (a) { openAlert(a.id); } });

            /* =====================================================
            ALERT DETAIL: acknowledge, assign, note, escalate, resolve
            ===================================================== */
            var viewing = null;
            function acknowledge(a) { a.status = 'Acknowledged'; a.ack = [USER, nowStamp()]; a.log.push([nowStamp(), USER, 'Acknowledged']); }
            function openAlert(id, resolving) {
                var a = viewing = byId(id), done = a.status === 'Resolved';
                $('#aTitle').text(a.title);
                $('#aSub').html(badge(SEV_CLASS[a.sev], a.sev) + ' ' + badge(STATE_CLASS[a.status], a.status) + ' <span class="ml-1">' + a.id + ' · ' + a.type + ' alert</span>');
                $('#aMessage').text(a.msg);
                var info = [['Entity', a.entity + ' · ' + a.ref], ['Rule', a.rule], ['Raised', stamp(a.raised) + ' (' + ago(a.raised) + ')'], ['Owner', a.owner + ', ' + PEOPLE[a.owner]],
                    ['Notified', a.channels.join(' and ') + ' to ' + PEOPLE[a.owner]], ['Acknowledged', a.ack ? a.ack[0] + ', ' + stamp(a.ack[1]) : 'Not yet'],
                    ['Resolved', a.resolved ? a.resolved[0] + ', ' + stamp(a.resolved[1]) : 'Not yet'], ['Time Open', span(minutes(a.raised) - (a.resolved ? minutes(a.resolved[1]) : 0))]];
                $('#aGrid').html(info.map(function(x) { return '<div><div class="label">' + x[0] + '</div><div class="value">' + esc(x[1]) + '</div></div>'; }).join(''));
                $('#aForm').toggle(!done); $('#aOwner').val(a.owner); $('#aNote').val('').removeClass('is-invalid');
                $('#aNoteLabel').text(resolving ? 'How it was resolved' : 'Note');
                renderLog(a);
                $('#aLink').attr('href', a.link).html('<i class="fas fa-external-link-alt"></i> Open ' + esc(a.ref));
                $('#aAck').toggle(a.status === 'Open'); $('#aResolve, #aSave, #aEscalate').toggle(!done);
                $('#alertModal').modal('show');
                if (resolving) { setTimeout(function() { $('#aNote').trigger('focus'); }, 400); }
            }
            function renderLog(a) {
                $('#aHistory').html(a.log.slice().reverse().map(function(l) { return '<li>' + esc(l[2]) + '<span class="fh-meta">' + esc(l[1]) + ' · ' + stamp(l[0]) + '</span></li>'; }).join(''));
            }
            /* In production each of these is a POST to /api/alerts/{id}/..., and each is written to the Audit Log */
            function applyForm(a) {
                var owner = $('#aOwner').val(), note = $.trim($('#aNote').val());
                if (owner !== a.owner) { a.log.push([nowStamp(), USER, 'Assigned to ' + owner + ' (' + PEOPLE[owner] + ') from ' + a.owner + '. ' + owner + ' notified in-app and by email.']); a.owner = owner; }
                return note;
            }
            $('#aOwner, #aNote').on('input change', function() { $('#aNote').removeClass('is-invalid'); });
            $('#aSave').on('click', function() {
                var a = viewing, note = applyForm(a);
                if (note) { a.log.push([nowStamp(), USER, note]); }
                redraw(); openAlert(a.id);
            });
            $('#aAck').on('click', function() { var a = viewing, note = applyForm(a); acknowledge(a); if (note) { a.log.push([nowStamp(), USER, note]); } redraw(); openAlert(a.id); });
            $('#aEscalate').on('click', function() {
                var a = viewing, note = applyForm(a), i = SEVERITIES.indexOf(a.sev);
                if (i > 0) { a.sev = SEVERITIES[i - 1]; a.log.push([nowStamp(), USER, 'Escalated to ' + a.sev + (note ? ': ' + note : '') + '. ' + PEOPLE[a.owner] + ' notified again.']); }
                else { a.log.push([nowStamp(), USER, 'Escalated to Leadership' + (note ? ': ' + note : '') + '. Leadership notified in-app and by email.']); }
                redraw(); openAlert(a.id);
            });
            $('#aResolve').on('click', function() {
                var a = viewing, note = $.trim($('#aNote').val());
                if (!note) { $('#aNoteLabel').text('How it was resolved'); $('#aNote').addClass('is-invalid').trigger('focus'); return; }
                applyForm(a);
                if (!a.ack) { a.ack = [USER, nowStamp()]; }
                a.status = 'Resolved'; a.resolved = [USER, nowStamp(), note]; a.log.push([nowStamp(), USER, 'Resolved: ' + note]);
                $('#alertModal').modal('hide'); redraw();
            });

            /* =====================================================
            EXPORT: the rows the filters show
            ===================================================== */
            $('#exportCsv').on('click', function() {
                var rows = [['Alert ID', 'Severity', 'Type', 'Rule', 'Alert', 'Entity', 'Reference', 'Message', 'Raised', 'Owner', 'Owner Role', 'Status', 'Acknowledged By', 'Acknowledged At', 'Resolved By', 'Resolved At', 'Resolution']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(a) {
                    rows.push([a.id, a.sev, a.type, a.rule, a.title, a.entity, a.ref, a.msg, a.raised, a.owner, PEOPLE[a.owner], a.status, a.ack ? a.ack[0] : '', a.ack ? a.ack[1] : '', a.resolved ? a.resolved[0] : '', a.resolved ? a.resolved[1] : '', a.resolved ? a.resolved[2] : '']);
                });
                var url = URL.createObjectURL(new Blob([rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n')], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a'); link.href = url; link.download = 'hbg-alerts-' + TODAY + '.csv';
                document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
            });

            /* Deep links: ?severity=Critical, ?type=API, ?owner=Neha%20R., ?id=ALT-000342 opens it */
            var params = new URLSearchParams(window.location.search);
            if (SEV_CLASS[params.get('severity')]) { $('#sevFilter').val(params.get('severity')); }
            if (TYPES.indexOf(params.get('type')) > -1) { $('#typeFilter').val(params.get('type')); }
            if (PEOPLE[params.get('owner')]) { $('#ownerFilter').val(params.get('owner')); }
            table.draw(); renderSummary();
            if (params.get('id') && byId(params.get('id'))) { openAlert(params.get('id')); }
        });
    </script>

<?php include("../footer.php") ?>
