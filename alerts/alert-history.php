<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list alert-history">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-history"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Alert History</h6>
                            <div class="client-meta" id="dataStamp"></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <div class="btn-group range-switch mr-2" role="group" id="periodSwitch">
                            <button type="button" class="btn btn-light-custom btn-sm" data-period="7">7 Days</button>
                            <button type="button" class="btn btn-light-custom btn-sm" data-period="30">30 Days</button>
                            <button type="button" class="btn btn-light-custom btn-sm active" data-period="90">90 Days</button>
                        </div>
                        <button id="exportCsv" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-file-csv"></i> CSV
                        </button>
                        <a class="btn btn-primary border-radius btn-sm" href="critical-alerts.php"><i class="fas fa-bell"></i> Critical Alerts</a>
                    </div>
                </div>
            </div>

            <!-- FILTERS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="filter-row">
                    <div class="row align-items-center">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="histSearch" class="form-control" placeholder="Alert ID, entity, message...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="typeFilter" class="custom-select"><option value=""> All Alert Types </option></select>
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
                            <select id="ownerFilter" class="custom-select"><option value=""> All Owners </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="closeFilter" class="custom-select">
                                <option value=""> Any Outcome </option>
                                <option value="person">Resolved by a person</option>
                                <option value="system">Cleared by the system</option>
                                <option value="active">Still open</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-6">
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
                            <div class="summary-label"> Alerts Raised </div>
                            <div class="summary-value" id="sumRaised"> 0 </div>
                            <div class="summary-change" id="sumRaisedSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-bell"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Time to Acknowledge </div>
                            <div class="summary-value" id="sumAck"> 0 </div>
                            <div class="summary-change" id="sumAckSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-user-check"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Time to Resolve </div>
                            <div class="summary-value" id="sumRes"> 0 </div>
                            <div class="summary-change" id="sumResSub"></div>
                            <div class="summary-icon green"><i class="fas fa-check-double"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Cleared by the System </div>
                            <div class="summary-value" id="sumAuto"> 0 </div>
                            <div class="summary-change" id="sumAutoSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-robot"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- CHARTS -->
            <div class="row">
                <div class="col-xl-8 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card fin-chart mb-0">
                        <div class="chart-title">Alerts Raised by Week</div>
                        <div class="chart-sub" id="weekSub"></div>
                        <div class="chart-wrap"><canvas id="weekChart"></canvas></div>
                    </div>
                </div>
                <div class="col-xl-4 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card fin-chart mb-0">
                        <div class="chart-title">Median Time to Resolve by Type</div>
                        <div class="chart-sub" id="typeSub"></div>
                        <div class="chart-wrap"><canvas id="typeChart"></canvas></div>
                    </div>
                </div>
            </div>

            <!-- BY RULE -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"> <i class="fas fa-sliders-h"></i> </div>
                        <div>
                            <h3 class="card-title">Alerts by Rule</h3>
                            <div class="section-subtitle">How often each rule fires and how it gets closed. A rule the system clears on its own most of the time may need a higher threshold.</div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="ruleTable" class="table custom-table fin-table mb-0">
                        <thead>
                            <tr>
                                <th>Rule</th>
                                <th class="num">Alerts</th>
                                <th class="num">Critical or High</th>
                                <th class="num">Median to Acknowledge</th>
                                <th class="num">Median to Resolve</th>
                                <th class="num">Cleared by System</th>
                                <th>Most Often On</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>

            <!-- HISTORY -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon warning"> <i class="fas fa-history"></i> </div>
                        <div>
                            <h3 class="card-title">All Alerts</h3>
                            <div class="section-subtitle" id="histSub"></div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="histTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th>Raised</th>
                                <th>Severity</th>
                                <th>Alert</th>
                                <th>Entity</th>
                                <th>Owner</th>
                                <th class="num">To Acknowledge</th>
                                <th class="num">To Resolve</th>
                                <th>Outcome</th>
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
                        <h5 class="modal-title" id="aTitle">Alert</h5>
                        <small class="text-muted" id="aSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <p class="small mb-3" id="aMessage"></p>
                    <div class="detail-grid mb-3" id="aGrid"></div>
                    <div class="section-subtitle font-weight-bold mb-2">Activity</div>
                    <ul class="fin-history" id="aHistory"></ul>
                </div>
                <div class="modal-footer">
                    <a class="btn btn-light-custom btn-sm mr-auto" id="aLink" href="#"><i class="fas fa-external-link-alt"></i> Open</a>
                    <button type="button" class="btn btn-sm btn-light-custom" data-dismiss="modal"> Close </button>
                    <a class="btn btn-primary btn-sm border-radius" id="aActive" href="critical-alerts.php"><i class="fas fa-bell"></i> Open in Critical Alerts</a>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            var TODAY = '2026-10-19', NOW = '14:00';
            /* =====================================================
            DATA: the same alerts as Critical Alerts, plus 90 days of older ones
            ===================================================== */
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
            /* Older alerts, all closed. In production this is GET /api/alerts?raised_from=...&state=all */
            var seed = 20261019;
            function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
            function pick(list) { return list[Math.floor(rnd() * list.length)]; }
            function pad(n) { return (n < 10 ? '0' : '') + n; }
            function fmtTs(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
            function addMin(ts, m) { return fmtTs(new Date(new Date(ts.replace(' ', 'T') + ':00').getTime() + m * 60000)); }
            var INTS = [['Cint Marketplace API', 'INT-001'], ['Dynata Demand API', 'INT-002'], ['Toluna Sample Exchange', 'INT-003'], ['PureSpectrum Buyer API', 'INT-004'], ['Panel Network Global', 'INT-011'], ['Audience Hub', 'INT-013'], ['Mobile Pulse', 'INT-015']];
            var SURVEYS = [['New Car Purchase Intent 2026', 'SUR-000001'], ['Cloud Security Buyers (B2B)', 'SUR-000003'], ['Cloud Security Buyers (B2B) DE', 'SUR-000004'], ['Smart Speaker Ownership (MX)', 'SUR-000014'], ['Streaming Habits US', 'SUR-000008'], ['Grocery Shopper Panel UK', 'SUR-000011']];
            var SUPS = [['Panel Network Global', 'SUP-000001'], ['Insight Supply Ltd.', 'SUP-000002'], ['Audience Hub', 'SUP-000003'], ['Research Panel Co.', 'SUP-000004'], ['Mobile Pulse', 'SUP-000005'], ['B2B Voices', 'SUP-000006']];
            var CLIENTS = [['Toluna', 'Toluna'], ['Dynata', 'Dynata'], ['Cint', 'Cint'], ['PureSpectrum', 'PureSpectrum']];
            var apiLink = function(e) { return 'integration-failures.php?integration=' + e[1]; }, excLink = function(e) { return 'api-exceptions.php?integration=' + e[1]; };
            var survLink = function(e) { return '../survey/survey-details.php?id=' + e[1]; }, quotaLink = function(e) { return '../survey/quota-management.php?id=' + e[1]; };
            var supLink = function(e) { return '../quality/quality-dashboard.php?supplier=' + e[1]; }, finLink = function(e) { return '../reports/finance-reports.php?client=' + e[0]; };
            /* [type, rule, severities, entities, link, title, message, owners, how people resolved it, weight] */
            var RULES = [
                ['API', 'Failure rate over 5% on an endpoint', ['Critical', 'High'], INTS, apiLink, '%s calls failing', 'Failure rate on one endpoint went over 5% for 15 minutes.', ['Neha R.', 'Arjun T.'], ['Partner fixed a bad deploy; failed calls replayed', 'Token refreshed; calls recovered', 'Mapping added for a new partner value'], 6],
                ['API', 'Latency over 2 s at p95', ['High', 'Medium'], INTS, apiLink, '%s responding slowly', 'p95 latency stayed over 2 seconds for 30 minutes.', ['Neha R.', 'Arjun T.'], ['Partner scaled up; latency back to normal', 'Moved calls off the slow region'], 5],
                ['API', 'Rate limited (429) over 2%', ['Medium', 'Low'], INTS.slice(0, 4), excLink, '%s rate limiting our calls', 'More than 2% of calls returned 429 in an hour.', ['Arjun T.'], ['Lowered the quota sync frequency', 'Partner raised our limit'], 4],
                ['API', 'Webhook failures over 5%', ['High', 'Medium'], INTS.slice(4), apiLink, '%s postbacks failing', 'More than 5% of outcome postbacks failed in an hour.', ['Neha R.'], ['Supplier fixed their endpoint; retries delivered the backlog'], 3],
                ['API', 'Authentication failures', ['Critical', 'High'], INTS, apiLink, '%s rejecting our credentials', 'Calls started failing with 401.', ['Neha R.', 'Arjun T.'], ['Rotated the key with the partner', 'Re-authorised the OAuth client'], 2],
                ['Project', 'Delivery at risk', ['Critical', 'High'], SURVEYS, survLink, '%s behind pace', 'At the current pace the survey will not reach its target by the end date.', ['Priya K.', 'Daniel O.', 'Meera J.'], ['Added a supplier and raised CPI', 'Client extended the end date', 'Client lowered the target'], 6],
                ['Project', 'Conversion under 10%', ['Medium', 'Low'], SURVEYS, survLink, '%s converting poorly', 'Conversion dropped under 10% over the last 200 starts.', ['Priya K.', 'Meera J.'], ['Fixed a screener question that disqualified everyone', 'Tightened targeting at the supplier'], 4],
                ['Project', 'End date within 3 days', ['Low'], SURVEYS, survLink, '%s ends soon', 'The survey ends in 3 days and is not complete.', ['Daniel O.', 'Meera J.'], ['Survey completed', 'Client agreed to close at current count'], 3],
                ['Quota', 'Quota over 90% full', ['Medium', 'Low'], SURVEYS, quotaLink, '%s quota nearly full', 'A quota cell passed 90% of its target.', ['Priya K.', 'Daniel O.'], ['Cell closed at target', 'Client raised the cell target'], 5],
                ['Quota', 'Quota full but traffic still sent', ['High', 'Medium'], SURVEYS, quotaLink, '%s overquota traffic', 'A full quota cell is still receiving respondents.', ['Priya K.', 'Daniel O.'], ['Closed the cell at the suppliers', 'Quota sync fixed'], 3],
                ['Quota', 'Quota sync failed', ['High'], SURVEYS, quotaLink, '%s quota sync failed', 'Quota counts have not synced with the client for 30 minutes.', ['Neha R.'], ['Re-ran the sync after the client API recovered'], 2],
                ['Supplier', 'Client rejection over 5%', ['High', 'Medium'], SUPS, supLink, '%s rejection rate high', 'Clients rejected more than 5% of completes from this supplier this week.', ['Kiran P.', 'Leo M.'], ['Supplier removed flagged panelists', 'Tightened the supplier quality settings'], 4],
                ['Supplier', 'Fraud signals spike', ['Critical', 'High'], SUPS, supLink, '%s fraud signals up', 'Fraud flags (duplicate devices, VPN) more than tripled in an hour.', ['Kiran P.', 'Leo M.'], ['Paused the supplier on the affected surveys', 'Supplier blocked a bad traffic source'], 2],
                ['Supplier', 'Traffic spike over 3x', ['Medium'], SUPS, supLink, '%s traffic spike', 'Starts from this supplier tripled against the hourly average.', ['Kiran P.', 'Leo M.'], ['Supplier ran a newsletter send; traffic was genuine'], 3],
                ['Supplier', 'Quality score drop', ['Medium', 'Low'], SUPS, supLink, '%s quality score dropped', 'The supplier quality score fell more than 10 points in a week.', ['Leo M.'], ['Reviewed with the supplier; score recovering'], 3],
                ['Financial', 'Reconciliation mismatch', ['High', 'Medium'], CLIENTS, finLink, '%s reconciliation mismatch', 'Client-reported completes differ from HBG counts by more than 2%.', ['Anita S.', 'Rahul M.'], ['Agreed counts with the client', 'Client corrected their export'], 4],
                ['Financial', 'Margin under 25%', ['Medium'], CLIENTS, finLink, '%s margin under minimum', 'Margin on this client fell under the 25% minimum this month.', ['Rahul M.'], ['Moved traffic to cheaper suppliers', 'Rate card updated with the client'], 3],
                ['Financial', 'Invoice missing after month close', ['Low'], CLIENTS, function() { return '../finance/invoices.php?state=Missing'; }, '%s invoice missing', 'No invoice was raised within 3 days of month close.', ['Anita S.'], ['Invoice raised'], 2]
            ];
            var POOL = []; RULES.forEach(function(r, i) { for (var k = 0; k < r[9]; k++) { POOL.push(i); } });
            var ACK_RANGE = { 'Critical': [4, 40], 'High': [10, 120], 'Medium': [30, 360], 'Low': [60, 1200] };
            var RES_RANGE = { 'Critical': [60, 600], 'High': [120, 1800], 'Medium': [240, 2880], 'Low': [600, 4320] };
            function between(r) { return Math.round(r[0] + rnd() * (r[1] - r[0])); }
            var LAST = '2026-10-12 12:00', OLD = [];
            for (var n = 0; n < 108; n++) {
                var r = RULES[pick(POOL)], sev = pick(r[2]), e = pick(r[3]), owner = pick(r[7]);
                var day = new Date(new Date('2026-07-21T00:00:00').getTime() + Math.floor(rnd() * 83) * 86400000);
                var raised = addMin(fmtTs(day), 360 + Math.floor(rnd() * 840));
                var sys = rnd() < 0.4, ack = null, res;
                if (!sys || rnd() < 0.5) { ack = [owner, addMin(raised, between(ACK_RANGE[sev]))]; }
                res = sys ? ['System', addMin(raised, 20 + Math.floor(rnd() * 400)), 'Condition cleared'] : ['', addMin(ack[1], between(RES_RANGE[sev])), pick(r[8])];
                if (!sys) { res[0] = rnd() < 0.85 ? owner : pick(Object.keys(PEOPLE).filter(function(p) { return PEOPLE[p] === PEOPLE[owner]; })); }
                if (ack && ack[1] > res[1]) { ack = null; }
                if (res[1] > LAST) { res[1] = LAST; }
                OLD.push([null, sev, r[0], r[1], r[5].replace('%s', e[0]), e[0], e[1], r[4](e), r[6], raised, owner, ack, res, []]);
            }
            /* Named incidents other pages refer to */
            OLD.push([null, 'Critical', 'Supplier', 'Fraud signals spike', 'Rewards Republic fraud signals up', 'Rewards Republic', 'SUP-000008', '../quality/quality-dashboard.php?supplier=SUP-000008',
                'Duplicate devices and VPN traffic from Rewards Republic rose from 2% to 31% of starts in an hour, across 4 live surveys.', '2026-10-09 16:40', 'Kiran P.', ['Kiran P.', '2026-10-09 16:52'], ['Kiran P.', '2026-10-10 09:12', 'Supplier suspended; integration disabled'],
                [['Kiran P.', '2026-10-09 17:05', 'Paused Rewards Republic on all live surveys while we review.'], ['Leo M.', '2026-10-10 08:40', 'Review found a bot farm behind one of their sources. Recommending suspension.']]]);
            OLD.push([null, 'High', 'Supplier', 'Client rejection over 5%', 'Rewards Republic rejection rate high', 'Rewards Republic', 'SUP-000008', '../quality/quality-dashboard.php?supplier=SUP-000008',
                'Clients rejected 11.4% of Rewards Republic completes this week against a 5% threshold, mostly for speeding and straight-lining.', '2026-10-03 10:20', 'Leo M.', ['Leo M.', '2026-10-03 11:05'], ['Leo M.', '2026-10-06 15:30', 'Supplier removed flagged panelists; put on watch'], []]);
            OLD.sort(function(a, b) { return b[9].localeCompare(a[9]); });
            OLD.forEach(function(o, i) { o[0] = 'ALT-000' + (321 - i); ROWS.push(o); });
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
            ALERTS.forEach(function(a) {
                a.toAck = a.ack ? diff(a.raised, a.ack[1]) : null;
                a.toRes = a.resolved ? diff(a.raised, a.resolved[1]) : null;
                a.outcome = !a.resolved ? 'active' : (a.resolved[0] === 'System' ? 'system' : 'person');
            });

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function noYear(s) { return fmtDay(s).replace(/, \d{4}$/, ''); }
            function stamp(ts) { var d = ts.slice(0, 10); return (d === TODAY ? 'Today' : noYear(d)) + ', ' + ts.slice(11); }
            function minutes(ts) { return Math.round((new Date(TODAY + 'T' + NOW + ':00') - new Date(ts.replace(' ', 'T') + ':00')) / 60000); }
            function diff(a, b) { return minutes(a) - minutes(b); }
            function span(m) { return m == null ? '-' : (m < 60 ? m + ' min' : (m < 2880 ? (m / 60).toFixed(1).replace('.0', '') + ' h' : (m / 1440).toFixed(1).replace('.0', '') + ' days')); }
            function median(list) { var s = list.filter(function(v) { return v != null; }).sort(function(x, y) { return x - y; }); return s.length ? s[Math.floor(s.length / 2)] : null; }
            function badge(cls, text) { return '<span class="status-badge ' + cls + '">' + text + '</span>'; }
            function byId(id) { return ALERTS.filter(function(a) { return a.id === id; })[0]; }
            function pct(a, b) { return b ? Math.round(a * 100 / b) + '%' : '-'; }
            var period = 90;
            function inPeriod(a, days, offset) { var m = minutes(a.raised) / 1440 - (offset || 0); return m >= 0 && m < days; }
            function periodLabel() { return 'Last ' + period + ' days'; }
            $('#dataStamp').text('Every alert raised by the alert rules, open and closed. Data to ' + fmtDay(TODAY) + ', ' + NOW + '.');
            TYPES.forEach(function(t) { $('#typeFilter').append(new Option(t + ' alerts', t)); });
            Object.keys(PEOPLE).forEach(function(p) { $('#ownerFilter').append(new Option(p + ' (' + PEOPLE[p] + ')', p)); });
            function filtered(skipPeriod) {
                var type = $('#typeFilter').val(), sev = $('#sevFilter').val(), own = $('#ownerFilter').val(), out = $('#closeFilter').val();
                return ALERTS.filter(function(a) { return (skipPeriod || inPeriod(a, period)) && (!type || a.type === type) && (!sev || a.sev === sev) && (!own || a.owner === own) && (!out || a.outcome === out); });
            }

            /* =====================================================
            SUMMARY
            ===================================================== */
            function renderSummary() {
                var list = filtered(), all = filtered(true);
                var prev = all.filter(function(a) { return inPeriod(a, period, period); });
                var crit = list.filter(function(a) { return a.sev === 'Critical'; }).length;
                $('#sumRaised').text(list.length);
                var vs = period < 90 ? ' · ' + prev.length + ' in the ' + period + ' days before' : '';
                $('#sumRaisedSub').text(crit + ' critical' + vs);
                var waiting = list.filter(function(a) { return a.status === 'Open'; }).length;
                $('#sumAck').text(span(median(list.map(function(a) { return a.toAck; }))));
                $('#sumAckSub').text(waiting ? waiting + ' not acknowledged yet' : 'all acknowledged or cleared');
                var open = list.filter(function(a) { return !a.resolved; }).length;
                $('#sumRes').text(span(median(list.map(function(a) { return a.toRes; }))));
                $('#sumResSub').text(open ? open + ' still open' : 'all resolved');
                var res = list.filter(function(a) { return a.resolved; }), sys = res.filter(function(a) { return a.outcome === 'system'; }).length;
                $('#sumAuto').text(pct(sys, res.length));
                $('#sumAutoSub').text(sys + ' of ' + res.length + ' resolved alerts');
            }

            /* =====================================================
            CHARTS
            ===================================================== */
            var weekChart = null, typeChart = null, tick = { font: { size: 11 }, color: '#8a8b8b' };
            var SEV_COLOR = { 'Critical': '#a33b3b', 'High': '#e07b39', 'Medium': '#e9b949', 'Low': '#9aa5b1' };
            function renderCharts() {
                var list = filtered(), step = period === 7 ? 1 : 7, buckets = Math.ceil(period / step), labels = [];
                for (var b = buckets - 1; b >= 0; b--) {
                    var start = addMin(TODAY + ' 00:00', -(b * step + step - 1) * 1440).slice(0, 10);
                    labels.push(step === 1 ? noYear(start) : 'Wk of ' + noYear(start));
                }
                function bucket(a) { var d = Math.floor(minutes(a.raised) / 1440); return buckets - 1 - Math.floor(d / step); }
                $('#weekSub').text(periodLabel() + ', ' + (step === 1 ? 'by day' : 'by week') + ' and severity.');
                if (weekChart) { weekChart.destroy(); }
                weekChart = new Chart(document.getElementById('weekChart'), {
                    type: 'bar',
                    data: { labels: labels, datasets: SEVERITIES.map(function(s) {
                        var data = labels.map(function() { return 0; });
                        list.forEach(function(a) { if (a.sev === s) { data[bucket(a)]++; } });
                        return { label: s, data: data, backgroundColor: SEV_COLOR[s], maxBarThickness: 16, borderRadius: 5};
                    }) },
                    options: { responsive: true, maintainAspectRatio: false, animation: false, interaction: { mode: 'index', intersect: false },
                        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } },
                        scales: { x: { stacked: true, grid: { display: false }, ticks: $.extend({ maxRotation: 0, autoSkip: true }, tick) }, y: { stacked: true, beginAtZero: true, grid: { color: '#eef0f2' }, ticks: $.extend({ precision: 0 }, tick) } } }
                });
                var rows = TYPES.map(function(t) { var l = list.filter(function(a) { return a.type === t; }); return { t: t, n: l.length, m: median(l.map(function(a) { return a.outcome === 'person' ? a.toRes : null; })) }; }).filter(function(x) { return x.m != null; });
                $('#typeSub').text(periodLabel() + '. Median time from raised to resolved, for alerts a person resolved.');
                if (typeChart) { typeChart.destroy(); }
                typeChart = new Chart(document.getElementById('typeChart'), {
                    type: 'bar',
                    data: { labels: rows.map(function(x) { return x.t; }), datasets: [{ label: 'Median to resolve', data: rows.map(function(x) { return +(x.m / 60).toFixed(1); }), backgroundColor: '#3f4bb0', borderRadius: 5, maxBarThickness: 16 }] },
                    options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: false,
                        plugins: { legend: { display: false }, tooltip: { callbacks: { label: function(x) { return ' ' + span(rows[x.dataIndex].m) + ' · ' + rows[x.dataIndex].n + ' alerts'; } } } },
                        scales: { x: { beginAtZero: true, grid: { color: '#eef0f2' }, ticks: $.extend({ callback: function(v) { return v + ' h'; } }, tick) }, y: { grid: { display: false }, ticks: tick } } }
                });
            }

            /* =====================================================
            BY RULE
            ===================================================== */
            function renderRules() {
                var list = filtered(), map = {};
                list.forEach(function(a) { (map[a.rule] = map[a.rule] || { type: a.type, items: [] }).items.push(a); });
                var rules = Object.keys(map).sort(function(x, y) { return map[y].items.length - map[x].items.length || x.localeCompare(y); });
                $('#ruleTable tbody').html(rules.length ? rules.map(function(k) {
                    var l = map[k].items, ent = {}, top = null;
                    l.forEach(function(a) { ent[a.entity] = (ent[a.entity] || 0) + 1; if (!top || ent[a.entity] > ent[top]) { top = a.entity; } });
                    var res = l.filter(function(a) { return a.resolved; }), sys = res.filter(function(a) { return a.outcome === 'system'; }).length;
                    return '<tr class="clickable" data-rule="' + esc(k) + '"><td><div class="fin-name">' + esc(k) + '</div><div class="sub-value">' + map[k].type + '</div></td>' +
                        '<td class="num">' + l.length + '</td><td class="num">' + l.filter(function(a) { return a.sev === 'Critical' || a.sev === 'High'; }).length + '</td>' +
                        '<td class="num">' + span(median(l.map(function(a) { return a.toAck; }))) + '</td><td class="num">' + span(median(l.map(function(a) { return a.toRes; }))) + '</td>' +
                        '<td class="num">' + pct(sys, res.length) + '</td><td><div class="small">' + esc(top) + '</div><div class="sub-value">' + ent[top] + ' of ' + l.length + '</div></td></tr>';
                }).join('') : '<tr><td colspan="7" class="text-center text-muted small">No alerts match these filters</td></tr>');
            }
            $('#ruleTable').on('click', 'tr[data-rule]', function() {
                $('#histSearch').val($(this).data('rule')); table.search($(this).data('rule')).draw();
                $('html, body').animate({ scrollTop: $('#histTable').offset().top - 120 }, 200);
            });

            /* =====================================================
            HISTORY TABLE
            ===================================================== */
            var OUTCOME = { person: ['survey-live', 'Resolved'], system: ['survey-archived', 'Cleared'], active: ['survey-ready', 'Active'] };
            var table = $('#histTable').DataTable({
                data: ALERTS,
                pageLength: 15,
                lengthChange: false,
                autoWidth: false,
                order: [[0, 'desc']],
                columns: [
                    { data: 'raised', render: function(d, t) { return t === 'display' ? '<span class="small">' + stamp(d) + '</span>' : d; } },
                    { data: 'sev', render: function(d, t) { return t === 'display' ? badge(SEV_CLASS[d], d) : (t === 'sort' || t === 'type' ? SEVERITIES.indexOf(d) : d); } },
                    { data: 'title', render: function(d, t, a) {
                        if (t !== 'display') { return [a.id, d, a.rule, a.type, a.msg].join(' '); }
                        return '<span class="fin-name">' + esc(d) + '</span><span class="sub-value">' + a.id + ' · ' + a.type + ' · ' + esc(a.rule) + '</span>'; } },
                    { data: 'entity', render: function(d, t, a) { return t === 'display' ? '<div class="small">' + esc(d) + '</div><div class="sub-value">' + esc(a.ref) + '</div>' : d + ' ' + a.ref; } },
                    { data: 'owner', render: function(d, t) { return t === 'display' ? '<div class="small">' + esc(d) + '</div><div class="sub-value">' + esc(PEOPLE[d]) + '</div>' : d; } },
                    { data: 'toAck', className: 'num', render: function(d, t) { return t === 'display' ? span(d) : (d == null ? 1e9 : d); } },
                    { data: 'toRes', className: 'num', render: function(d, t) { return t === 'display' ? span(d) : (d == null ? 1e9 : d); } },
                    { data: 'outcome', render: function(d, t, a) {
                        if (t !== 'display') { return d; }
                        var sub = d === 'active' ? a.status.toLowerCase() : (d === 'system' ? 'condition cleared' : 'by ' + a.resolved[0]);
                        return badge(OUTCOME[d][0], OUTCOME[d][1]) + '<div class="sub-value">' + esc(sub) + '</div>'; } }
                ],
                dom: 'rt<"datatable-footer row align-items-center"<"col-md-6"i><"col-md-6"p>>',
                language: { info: 'Showing _START_ to _END_ of _TOTAL_ alerts', infoEmpty: 'No alerts', infoFiltered: '', zeroRecords: 'No alerts match these filters', paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' } },
                createdRow: function(row) { $(row).addClass('clickable'); }
            });
            $.fn.dataTable.ext.search.push(function(settings, data, index, a) {
                if (settings.nTable.id !== 'histTable') { return true; }
                return filtered().indexOf(a) > -1;
            });
            function redraw() {
                table.draw(); renderSummary(); renderCharts(); renderRules();
                $('#histSub').text(periodLabel() + '. Select an alert to see its full history.');
            }
            var timer;
            $('#histSearch').on('input', function() { clearTimeout(timer); var v = this.value; timer = setTimeout(function() { table.search(v).draw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#histSearch').val()).draw(); });
            $('#typeFilter, #sevFilter, #ownerFilter, #closeFilter').on('change', redraw);
            $('#resetFilters').on('click', function() { $('#typeFilter, #sevFilter, #ownerFilter, #closeFilter, #histSearch').val(''); table.search(''); redraw(); });
            $('#periodSwitch').on('click', 'button', function() { $('#periodSwitch button').removeClass('active'); $(this).addClass('active'); period = +$(this).data('period'); redraw(); });

            /* =====================================================
            DETAIL (read only; actions live on Critical Alerts)
            ===================================================== */
            function openAlert(a) {
                $('#aTitle').text(a.title);
                $('#aSub').text(a.id + ' · ' + a.type + ' · ' + a.rule);
                $('#aMessage').text(a.msg);
                var info = [['Severity', a.sev], ['Status', a.outcome === 'system' ? 'Cleared by the system' : a.status], ['Entity', a.entity + ' (' + a.ref + ')'], ['Owner', a.owner + ' (' + PEOPLE[a.owner] + ')'],
                    ['Raised', stamp(a.raised)], ['Acknowledged', a.ack ? a.ack[0] + ' · ' + stamp(a.ack[1]) + ' (' + span(a.toAck) + ')' : 'Not acknowledged'],
                    ['Resolved', a.resolved ? a.resolved[0] + ' · ' + stamp(a.resolved[1]) + ' (' + span(a.toRes) + ')' : 'Not yet'], ['Notified', a.channels.join(', ')]];
                $('#aGrid').html(info.map(function(x) { return '<div><div class="label">' + x[0] + '</div><div class="value">' + esc(x[1]) + '</div></div>'; }).join(''));
                $('#aHistory').html(a.log.slice().reverse().map(function(l) { return '<li>' + esc(l[2]) + '<span class="fh-meta">' + esc(l[1]) + ' · ' + stamp(l[0]) + '</span></li>'; }).join(''));
                $('#aLink').attr('href', a.link).html('<i class="fas fa-external-link-alt"></i> Open ' + esc(a.ref));
                $('#aActive').toggle(!a.resolved || minutes(a.resolved[1]) <= 7 * 1440).attr('href', 'critical-alerts.php?id=' + a.id);
                $('#alertModal').modal('show');
            }
            $('#histTable tbody').on('click', 'tr', function() { var a = table.row(this).data(); if (a) { openAlert(a); } });

            $('#exportCsv').on('click', function() {
                var rows = [['Alert ID', 'Severity', 'Type', 'Rule', 'Alert', 'Entity', 'Reference', 'Message', 'Raised', 'Owner', 'Owner Role', 'Acknowledged By', 'Acknowledged At', 'Minutes to Acknowledge', 'Resolved By', 'Resolved At', 'Minutes to Resolve', 'Outcome', 'Resolution']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(a) {
                    rows.push([a.id, a.sev, a.type, a.rule, a.title, a.entity, a.ref, a.msg, a.raised, a.owner, PEOPLE[a.owner], a.ack ? a.ack[0] : '', a.ack ? a.ack[1] : '', a.toAck == null ? '' : a.toAck,
                        a.resolved ? a.resolved[0] : '', a.resolved ? a.resolved[1] : '', a.toRes == null ? '' : a.toRes, OUTCOME[a.outcome][1], a.resolved ? a.resolved[2] : '']);
                });
                var url = URL.createObjectURL(new Blob([rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n')], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a'); link.href = url; link.download = 'hbg-alert-history-' + period + 'd-' + TODAY + '.csv';
                document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
            });

            /* Deep links: ?period=30, ?type=API, ?severity=Critical, ?owner=Neha%20R., ?outcome=system, ?rule=..., ?id=ALT-000310 opens it */
            var params = new URLSearchParams(window.location.search);
            if ([7, 30, 90].indexOf(+params.get('period')) > -1) { period = +params.get('period'); $('#periodSwitch button').removeClass('active').filter('[data-period="' + period + '"]').addClass('active'); }
            if (TYPES.indexOf(params.get('type')) > -1) { $('#typeFilter').val(params.get('type')); }
            if (SEV_CLASS[params.get('severity')]) { $('#sevFilter').val(params.get('severity')); }
            if (PEOPLE[params.get('owner')]) { $('#ownerFilter').val(params.get('owner')); }
            if (OUTCOME[params.get('outcome')]) { $('#closeFilter').val(params.get('outcome')); }
            if (params.get('rule')) { $('#histSearch').val(params.get('rule')); table.search(params.get('rule')); }
            redraw();
            if (params.get('id') && byId(params.get('id'))) { openAlert(byId(params.get('id'))); }
        });
    </script>

<?php include("../footer.php") ?>
