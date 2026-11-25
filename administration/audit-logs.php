<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list admin-audit">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-clipboard-list"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Audit Logs</h6>
                            <div class="client-meta" id="dataStamp"></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <button id="exportCsv" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-file-csv"></i> CSV
                        </button>
                        <a class="btn btn-light-custom btn-sm mr-2" href="system-settings.php?tab=history"><i class="fas fa-cogs"></i> Settings History</a>
                        <button id="verify" class="btn btn-primary border-radius btn-sm"><i class="fas fa-shield-alt"></i> Verify Log</button>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-cat="">
                        <div class="card-body p-0">
                            <div class="summary-label"> Events Recorded </div>
                            <div class="summary-value" id="sumAll"> 0 </div>
                            <div class="summary-change" id="sumAllSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-clipboard-list"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-cat="sensitive">
                        <div class="card-body p-0">
                            <div class="summary-label"> Sensitive Changes </div>
                            <div class="summary-value" id="sumSens"> 0 </div>
                            <div class="summary-change" id="sumSensSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-user-shield"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-cat="signin">
                        <div class="card-body p-0">
                            <div class="summary-label"> Failed Sign-ins </div>
                            <div class="summary-value" id="sumFail"> 0 </div>
                            <div class="summary-change" id="sumFailSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-user-lock"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-cat="">
                        <div class="card-body p-0">
                            <div class="summary-label"> Log Integrity </div>
                            <div class="summary-value" id="sumChain"> 0 </div>
                            <div class="summary-change" id="sumChainSub"></div>
                            <div class="summary-icon green"><i class="fas fa-link"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"> <i class="fas fa-clipboard-list"></i> </div>
                        <div>
                            <h3 class="card-title">Audit Trail</h3>
                            <div class="section-subtitle" id="logSub">Who changed what, when, from what to what, and why. Entries cannot be edited or deleted.</div>
                        </div>
                    </div>
                    <div class="btn-group range-switch" role="group" id="periodSwitch">
                        <button type="button" class="btn btn-light-custom btn-sm" data-period="1">Today</button>
                        <button type="button" class="btn btn-light-custom btn-sm" data-period="7">7 Days</button>
                        <button type="button" class="btn btn-light-custom btn-sm active" data-period="30">30 Days</button>
                        <button type="button" class="btn btn-light-custom btn-sm" data-period="120">120 Days</button>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="logSearch" class="form-control" placeholder="Entity ID, value, reason, IP...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="catFilter" class="custom-select"><option value=""> All Categories </option><option value="sensitive">Sensitive changes only</option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="entityFilter" class="custom-select"><option value=""> All Entity Types </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="actorFilter" class="custom-select"><option value=""> Everyone </option><option value="System">System only</option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="signinFilter" class="custom-select">
                                <option value="hide">Hide routine sign-ins</option>
                                <option value="">Include sign-ins</option>
                                <option value="only">Sign-ins only</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-6">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="px-3 pt-2 small d-none" id="corrBar"></div>
                <div class="table-responsive">
                    <table id="logTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th>When</th>
                                <th>Who</th>
                                <th>Category</th>
                                <th>Entity</th>
                                <th>Change</th>
                                <th>Reason</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <!-- ENTRY MODAL -->
    <div class="modal fade" id="entryModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="eTitle">Audit Entry</h5>
                        <small class="text-muted" id="eSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="detail-grid mb-3" id="eGrid"></div>
                    <table class="table mini-table mb-3"><thead><tr><th>Previous value</th><th>New value</th></tr></thead><tbody><tr><td id="ePrev"></td><td id="eNext"></td></tr></tbody></table>
                    <div class="section-subtitle font-weight-bold mb-2" id="eRelTitle">Related entries</div>
                    <ul class="fin-history" id="eRelated"></ul>
                </div>
                <div class="modal-footer">
                    <a class="btn btn-light-custom btn-sm mr-auto" id="eLink" href="#"><i class="fas fa-external-link-alt"></i> Open</a>
                    <button type="button" class="btn btn-sm btn-light-custom" id="eEntity"><i class="fas fa-filter"></i> All Entries for This Entity</button>
                    <button type="button" class="btn btn-sm btn-primary border-radius" data-dismiss="modal">Close</button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            var TODAY = '2026-10-19', NOW = '14:00', ME = 'Vikram Nair';
            /* Alerts (acknowledged, noted, resolved) and users, shared with Critical Alerts and Users */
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
            var ROLES = {
                'System Administrator': 'Users, roles, API settings and system settings. Must sign in with SSO or MFA.',
                'API Integration Manager': 'Set up and monitor client and supplier integrations, mappings and replays.',
                'Project Manager': 'Run surveys, quotas, allocation and supplier traffic for their clients.',
                'Supply Manager': 'Supplier setup, allocation, CPI and supplier performance.',
                'Quality Analyst': 'Fraud and quality rules, respondent review and rejections.',
                'Finance User': 'Reconciliation, invoices, supplier payables and finance reports.',
                'Client Partnership': 'Client accounts, bids and client reporting for their clients.',
                'Executive Viewer': 'Read-only dashboards and reports across the business.',
                'QA / UAT': 'Test surveys and test links. No access to live respondent data.'
            };
            var PRIVILEGED = ['System Administrator', 'API Integration Manager', 'Finance User'];
            var DEPTS = ['Technology', 'Operations', 'Supply', 'Quality', 'Finance', 'Client Partnership', 'Management', 'QA'];
            var CLIENTS = ['Toluna', 'Dynata', 'Cint', 'PureSpectrum'];
            var SUPPLIERS = ['Panel Network Global', 'Insight Supply Ltd.', 'Audience Hub', 'Research Panel Co.', 'Mobile Pulse', 'B2B Voices', 'HBG Owned Panel'];
            var PROJECTS = { 'SUR-000001': 'New Car Purchase Intent 2026', 'SUR-000003': 'Cloud Security Buyers (B2B)', 'SUR-000004': 'Cloud Security Buyers (B2B) DE', 'SUR-000008': 'Streaming Habits US', 'SUR-000011': 'Grocery Shopper Panel UK', 'SUR-000014': 'Smart Speaker Ownership (MX)' };
            var STATUS_CLASS = { 'Active': 'survey-live', 'Invited': 'survey-testing', 'Locked': 'survey-closed', 'Inactive': 'survey-archived' };
            var FINANCE = { 'None': 'Hidden', 'View': 'View only', 'Full': 'Full' };
            var ALL = '*', LOCK_AFTER = 5, INVITE_DAYS = 7, REVIEW_DAYS = 90, REVIEW_WARN = 14;

            /* =====================================================
            USERS. In production: GET /api/users
            [id, name, email, dept, team, manager, roles [[role, from, until]], status, auth, mfa, last login, created,
             access {clients, suppliers, projects, finance}, failed sign-ins, sessions, password changed, review due, actions in 30 days, status note]
            ===================================================== */
            function R(role, from, until) { return [role, from || '2025-01-06', until || '']; }
            var RAW = [
                ['USR-0001', 'Vikram Nair', 'vikram.nair@hbgknowledge.com', 'Technology', 'Platform', '', [R('System Administrator', '2023-01-09')], 'Active', 'SSO', true, '2026-10-19 13:52', '2023-01-09', [ALL, ALL, ALL, 'Full'], 0, 2, '', '2026-12-04', 412],
                ['USR-0002', 'Neha Rao', 'neha.rao@hbgknowledge.com', 'Technology', 'Integration Team', 'USR-0001', [R('API Integration Manager', '2023-03-01')], 'Active', 'SSO', true, '2026-10-19 13:31', '2023-03-01', [ALL, ALL, ALL, 'None'], 0, 1, '', '2026-11-20', 688],
                ['USR-0003', 'Arjun Thomas', 'arjun.thomas@hbgknowledge.com', 'Technology', 'Integration Team', 'USR-0001', [R('API Integration Manager', '2023-02-13')], 'Active', 'SSO', true, '2026-10-19 11:05', '2023-02-13', [ALL, ALL, ALL, 'None'], 0, 1, '', '2026-11-20', 540],
                ['USR-0004', 'Priya Kapoor', 'priya.kapoor@hbgknowledge.com', 'Operations', 'Project Managers', 'USR-0013', [R('Project Manager', '2023-04-03')], 'Active', 'SSO', true, '2026-10-19 12:48', '2023-04-03', [['Toluna', 'Dynata'], ALL, ALL, 'View'], 0, 2, '', '2026-10-28', 903],
                ['USR-0005', 'Daniel Okafor', 'daniel.okafor@hbgknowledge.com', 'Operations', 'Project Managers', 'USR-0013', [R('Project Manager', '2024-01-15')], 'Active', 'SSO', true, '2026-10-19 09:14', '2024-01-15', [['Cint', 'PureSpectrum', 'Toluna'], ALL, ALL, 'View'], 0, 1, '', '2026-10-28', 611],
                ['USR-0006', 'Meera Joshi', 'meera.joshi@hbgknowledge.com', 'Operations', 'Project Managers', 'USR-0013', [R('Project Manager', '2024-06-03'), R('QA / UAT', '2026-09-01', '2026-11-30')], 'Active', 'SSO', true, '2026-10-18 17:40', '2024-06-03', [['Dynata', 'Cint'], ALL, ALL, 'View'], 0, 0, '', '2026-10-28', 455],
                ['USR-0007', 'Kiran Patel', 'kiran.patel@hbgknowledge.com', 'Supply', 'Supply Owners', 'USR-0014', [R('Supply Manager', '2023-02-01')], 'Active', 'SSO', true, '2026-10-19 10:22', '2023-02-01', [ALL, ALL, ALL, 'View'], 0, 1, '', '2026-11-12', 397],
                ['USR-0008', 'Leo Martin', 'leo.martin@hbgknowledge.com', 'Supply', 'Supply Owners', 'USR-0007', [R('Supply Manager', '2024-09-09'), R('Quality Analyst', '2025-03-03')], 'Active', 'SSO', true, '2026-10-19 08:57', '2024-09-09', [ALL, ['Panel Network Global', 'Insight Supply Ltd.', 'Mobile Pulse', 'B2B Voices'], ALL, 'View'], 0, 1, '', '2026-11-12', 288],
                ['USR-0009', 'Anita Sharma', 'anita.sharma@hbgknowledge.com', 'Finance', 'Finance', 'USR-0014', [R('Finance User', '2023-01-16')], 'Active', 'SSO', true, '2026-10-19 13:10', '2023-01-16', [ALL, ALL, ALL, 'Full'], 0, 1, '', '2026-10-24', 356],
                ['USR-0010', 'Rahul Menon', 'rahul.menon@hbgknowledge.com', 'Finance', 'Finance', 'USR-0009', [R('Finance User', '2024-02-05')], 'Active', 'SSO', true, '2026-10-17 16:25', '2024-02-05', [ALL, ALL, ALL, 'Full'], 0, 0, '', '2026-10-24', 214],
                ['USR-0011', 'Rohan Desai', 'rohan.desai@hbgknowledge.com', 'Client Partnership', 'Account Owners', 'USR-0014', [R('Client Partnership', '2023-05-08')], 'Active', 'SSO', true, '2026-10-19 10:46', '2023-05-08', [['Toluna', 'Cint'], [], ALL, 'View'], 0, 1, '', '2026-11-05', 172],
                ['USR-0012', 'Sara Lopez', 'sara.lopez@hbgknowledge.com', 'Client Partnership', 'Account Owners', 'USR-0014', [R('Client Partnership', '2024-03-11')], 'Active', 'SSO', true, '2026-10-16 15:02', '2024-03-11', [['Dynata', 'PureSpectrum'], [], ALL, 'View'], 0, 0, '', '2026-11-05', 131],
                ['USR-0013', 'Sanjay Mehta', 'sanjay.mehta@hbgknowledge.com', 'Operations', 'Operations Leads', 'USR-0014', [R('Project Manager', '2023-01-09'), R('Executive Viewer', '2024-07-01')], 'Active', 'SSO', true, '2026-10-19 09:40', '2023-01-09', [ALL, ALL, ALL, 'View'], 0, 1, '', '2026-12-04', 240],
                ['USR-0014', 'Kavita Iyer', 'kavita.iyer@hbgknowledge.com', 'Management', 'Leadership', '', [R('Executive Viewer', '2023-01-09')], 'Active', 'SSO', true, '2026-10-18 08:12', '2023-01-09', [ALL, ALL, ALL, 'View'], 0, 1, '', '2026-12-04', 64],
                ['USR-0015', 'Tom Becker', 'tom.becker@hbgknowledge.com', 'Management', 'Leadership', 'USR-0014', [R('Executive Viewer', '2025-02-03')], 'Active', 'Password', true, '2026-10-09 19:30', '2025-02-03', [ALL, ALL, ALL, 'View'], 0, 0, '2026-07-21', '2026-12-04', 18],
                ['USR-0016', 'Fatima Khan', 'fatima.khan@hbgknowledge.com', 'Quality', 'Quality Team', 'USR-0007', [R('Quality Analyst', '2024-05-20')], 'Active', 'SSO', true, '2026-10-19 12:01', '2024-05-20', [ALL, ALL, ALL, 'None'], 0, 1, '', '2026-11-12', 377],
                ['USR-0017', 'Ishaan Gupta', 'ishaan.gupta@hbgknowledge.com', 'QA', 'QA Team', 'USR-0001', [R('QA / UAT', '2025-04-14')], 'Active', 'Password', false, '2026-10-15 11:20', '2025-04-14', [ALL, [], ['SUR-000014'], 'None'], 0, 0, '2026-05-02', '2026-11-20', 96],
                ['USR-0018', 'Pooja Reddy', 'pooja.reddy@hbgknowledge.com', 'Technology', 'Platform', 'USR-0001', [R('System Administrator', '2024-08-19'), R('API Integration Manager', '2024-08-19')], 'Active', 'SSO', true, '2026-10-14 18:05', '2024-08-19', [ALL, ALL, ALL, 'Full'], 0, 0, '', '2026-10-12', 133],
                ['USR-0019', 'Marcus Lee', 'marcus.lee@hbgknowledge.com', 'Quality', 'Quality Team', 'USR-0007', [R('Quality Analyst', '2025-08-04')], 'Locked', 'Password', true, '2026-10-16 10:44', '2025-08-04', [ALL, ALL, ALL, 'None'], 5, 0, '2026-04-30', '2026-11-12', 41, 'Locked after 5 failed sign-ins on ' + 'Oct 19, 09:10'],
                ['USR-0020', 'Ananya Bose', 'ananya.bose@hbgknowledge.com', 'Operations', 'Project Managers', 'USR-0013', [R('Project Manager', '2026-10-16')], 'Invited', 'SSO', true, '', '2026-10-16 11:30', [['Toluna'], ALL, ALL, 'View'], 0, 0, '', '2027-01-14', 0],
                ['USR-0021', 'Chris Walker', 'chris.walker@hbgknowledge.com', 'QA', 'QA Team', 'USR-0017', [R('QA / UAT', '2026-10-08')], 'Invited', 'Password', true, '', '2026-10-08 15:00', [ALL, [], ALL, 'None'], 0, 0, '', '2027-01-06', 0],
                ['USR-0022', 'Jamie Ford', 'jamie.ford@nexadev.io', 'Technology', 'Integration Team', 'USR-0002', [R('API Integration Manager', '2026-08-03', '2026-10-31')], 'Active', 'Password', true, '2026-10-19 10:15', '2026-08-03', [ALL, ALL, ALL, 'None'], 1, 1, '2026-08-03', '2026-10-31', 120],
                ['USR-0023', 'Deepak Rao', 'deepak.rao@hbgknowledge.com', 'Supply', 'Supply Owners', 'USR-0007', [R('Supply Manager', '2023-06-12', '2026-09-30')], 'Inactive', 'SSO', true, '2026-09-30 17:48', '2023-06-12', [ALL, ALL, ALL, 'View'], 0, 0, '', '', 0, 'Left HBG · deactivated Sep 30 by Vikram Nair'],
                ['USR-0024', 'Elena Rossi', 'elena.rossi@hbgknowledge.com', 'Finance', 'Finance', 'USR-0009', [R('Finance User', '2024-02-05', '2026-08-14')], 'Inactive', 'SSO', true, '2026-08-14 16:30', '2024-02-05', [ALL, ALL, ALL, 'Full'], 0, 0, '', '', 0, 'Left HBG · deactivated Aug 14 by Vikram Nair']
            ];
            var FULL = {}, IPS = {};
            RAW.forEach(function(u, i) { FULL[u[1].split(' ')[0] + ' ' + u[1].split(' ')[1][0] + '.'] = u[1]; IPS[u[1]] = u[8] === 'SSO' ? '10.20.' + (4 + i % 3) + '.' + (20 + i * 7) : '82.14.' + (6 + i) + '.' + (100 + i * 3); });
            IPS['System'] = 'internal'; IPS['Marcus Lee'] = '82.14.6.201';

            /* =====================================================
            AUDIT ENTRIES (PRD 10.40). In production: GET /api/audit?from=...; the API has no update or delete
            [when, who, category, entity type, entity ID, entity name, action, previous value, new value, reason, correlation ID]
            ===================================================== */
            var CATS = ['User Audit', 'Admin Changes', 'Configuration Changes', 'API Credential Events', 'Mapping Changes', 'Pricing Changes', 'Routing Rule Changes', 'Supplier Status Changes', 'Survey Status Changes', 'Reconciliation Adjustments', 'Entity Change History'];
            var SENSITIVE = ['Admin Changes', 'Configuration Changes', 'API Credential Events', 'Pricing Changes', 'Routing Rule Changes', 'Supplier Status Changes', 'Reconciliation Adjustments'];
            var L = [
                ['2026-06-02 10:00', 'Vikram Nair', 'Configuration Changes', 'Setting', 'security.password', 'Security & Sign-in', 'Updated', 'Minimum length 12; breached passwords allowed', 'Minimum length 14; breached passwords blocked', 'Security review', 'COR-60211'],
                ['2026-06-02 10:05', 'Vikram Nair', 'Configuration Changes', 'Setting', 'api.rotation', 'API defaults', 'Updated', 'Rotate credentials every 365 days', 'Rotate credentials every 180 days', 'Security review', 'COR-60211'],
                ['2026-07-14 11:00', 'Sanjay Mehta', 'Configuration Changes', 'Setting', 'workflow.allocation', 'Modules & Workflows', 'Updated', 'Approval above 30%', 'Approval above 20%', 'Too many large allocation swings in Q2', 'COR-60488'],
                ['2026-07-14 11:00', 'Sanjay Mehta', 'Admin Changes', 'Role', 'Project Manager', 'Project Manager', 'Reviewed', '52 permissions', '52 permissions (no change)', 'Quarterly role review', 'COR-60489'],
                ['2026-08-11 15:20', 'Vikram Nair', 'Admin Changes', 'Role', 'API Integration Manager', 'API Integration Manager', 'Permission added', 'Alert.Configure: no', 'Alert.Configure: yes', 'Integration team now owns API alert rules', 'COR-60702'],
                ['2026-08-20 15:10', 'Anita Sharma', 'Configuration Changes', 'Setting', 'workflow.minMargin', 'Modules & Workflows', 'Updated', 'Minimum margin 25%', 'Minimum margin 30%', 'FY27 commercial targets', 'COR-60755'],
                ['2026-08-20 15:12', 'Anita Sharma', 'Configuration Changes', 'Alert Rule', 'AR-17', 'Margin alert', 'Updated', 'Margin under 25% (threshold 25)', 'Margin under 30% (threshold 30)', 'Follows the minimum margin change', 'COR-60755'],
                ['2026-08-29 17:00', 'Anita Sharma', 'Admin Changes', 'Role', 'Reconciliation Support (Temp)', 'Reconciliation Support (Temp)', 'Deactivated', 'Active', 'Inactive', 'Q3 close finished; no users left in the role', 'COR-60811'],
                ['2026-09-01 09:30', 'Vikram Nair', 'Configuration Changes', 'Master Data', 'country.RU', 'Country Master: Russia', 'Deactivated', 'Active', 'Inactive', 'Sanctions policy', 'COR-60830'],
                ['2026-09-01 10:00', 'Vikram Nair', 'Admin Changes', 'Role', 'QA / UAT', 'QA / UAT', 'Permission removed', 'Traffic.View: yes', 'Traffic.View: no', 'QA should not see live respondent data', 'COR-60831'],
                ['2026-09-01 10:20', 'Sanjay Mehta', 'Admin Changes', 'User', 'USR-0006', 'Meera Joshi', 'Role added', 'Project Manager', 'Project Manager; QA / UAT until Nov 30', 'Q4 test cycle', 'COR-60832'],
                ['2026-09-02 09:00', 'Kiran Patel', 'Admin Changes', 'Role', 'Supply Coordinator', 'Supply Coordinator', 'Created', '-', '14 permissions, custom role', 'Day-to-day supplier traffic without rate changes', 'COR-60840'],
                ['2026-09-02 10:00', 'Sara Lopez', 'Entity Change History', 'Organization', 'ORG-0006', 'Northwind Insights', 'Created', '-', 'Client, Research agency, onboarding', 'New client request from Berlin office', 'COR-60841'],
                ['2026-09-14 16:30', 'Pooja Reddy', 'Configuration Changes', 'Setting', 'general.alertRetention', 'General', 'Updated', 'Keep resolved alerts 3 days', 'Keep resolved alerts 7 days', 'Owners wanted a week to review', 'COR-60918'],
                ['2026-09-14 16:32', 'Pooja Reddy', 'Configuration Changes', 'Setting', 'api.logRetention', 'API defaults', 'Updated', 'Keep API logs 60 days', 'Keep API logs 90 days', 'Reconciliation disputes need 3 months of logs', 'COR-60918'],
                ['2026-09-15 10:00', 'Kiran Patel', 'Entity Change History', 'Organization', 'ORG-0014', 'Opinion Bridge', 'Created', '-', 'Supplier, Panel Provider, onboarding', 'New supply source for Mexico', 'COR-60925'],
                ['2026-09-22 09:40', 'Kiran Patel', 'Admin Changes', 'Role', 'Supply Manager', 'Supply Manager', 'Permission added', 'Routing.Approve: no', 'Routing.Approve: yes', 'Supply owners approve allocation changes over 20%', 'COR-60977'],
                ['2026-09-30 18:00', 'Vikram Nair', 'Admin Changes', 'User', 'USR-0023', 'Deepak Rao', 'Deactivated', 'Active; Supply Manager', 'Inactive; sessions ended, API tokens revoked', 'Left HBG', 'COR-61030'],
                ['2026-10-02 11:20', 'Sara Lopez', 'Entity Change History', 'Organization', 'ORG-0004', 'PureSpectrum', 'Note added', '-', 'MSA renewal sent to PureSpectrum legal', 'MSA expires Oct 15', 'COR-61044'],
                ['2026-10-02 12:00', 'Kiran Patel', 'Configuration Changes', 'Alert Rule', 'AR-13', 'Fraud signals spike', 'Updated', 'Severity High', 'Severity Critical', 'Rewards Republic review', 'COR-61045'],
                ['2026-10-02 12:15', 'Kiran Patel', 'Admin Changes', 'Role', 'Supply Coordinator', 'Supply Coordinator', 'Updated', 'Routing.Approve: yes', 'Routing.Approve: no', 'Approval stays with Supply Manager', 'COR-61046'],
                ['2026-10-03 11:05', 'Leo Martin', 'Supplier Status Changes', 'Supplier', 'SUP-000008', 'Rewards Republic', 'Put on watch', 'Active', 'Active (on watch)', '11.4% client rejections this week', 'COR-61060'],
                ['2026-10-05 14:20', 'Neha Rao', 'Mapping Changes', 'Mapping', 'MAP-DYN-0412', 'Dynata termination reasons', 'Mapping added', 'QF: not mapped', 'QF to OVERQUOTA (Quota cell full)', 'Dynata started sending QF on Oct 5', 'COR-61071'],
                ['2026-10-06 09:30', 'Daniel Okafor', 'Pricing Changes', 'Survey', 'SUR-000004', 'Cloud Security Buyers (B2B) DE', 'CPI changed', 'Client CPI $14.00; supplier CPI $8.50', 'Client CPI $16.50; supplier CPI $10.00', 'Low incidence; client approved by email', 'COR-61080'],
                ['2026-10-06 15:30', 'Leo Martin', 'Supplier Status Changes', 'Supplier', 'SUP-000008', 'Rewards Republic', 'Removed from watch', 'Active (on watch)', 'Active', 'Supplier removed flagged panelists', 'COR-61088'],
                ['2026-10-08 15:00', 'Ishaan Gupta', 'Admin Changes', 'User', 'USR-0021', 'Chris Walker', 'Invited', '-', 'QA / UAT; password sign-in with MFA', 'New QA contractor', 'COR-61101'],
                ['2026-10-09 16:52', 'Kiran Patel', 'Supplier Status Changes', 'Supplier', 'SUP-000008', 'Rewards Republic', 'Paused on surveys', 'Live on 4 surveys', 'Paused on all surveys', 'Fraud signals rose from 2% to 31% of starts', 'COR-61115'],
                ['2026-10-10 09:12', 'Kiran Patel', 'Supplier Status Changes', 'Organization', 'ORG-0013', 'Rewards Republic', 'Suspended', 'Active', 'Suspended', 'Fraud spike on Oct 9; bot farm behind one source', 'COR-61120'],
                ['2026-10-10 09:12', 'Kiran Patel', 'Entity Change History', 'Integration', 'INT-018', 'Rewards Republic', 'Disabled', 'Live', 'Disabled', 'Supplier suspended', 'COR-61120'],
                ['2026-10-10 09:12', 'System', 'API Credential Events', 'Credential', 'INT-018 Production Salt', 'Rewards Republic', 'Revoked', 'Active', 'Revoked', 'Integration disabled', 'COR-61120'],
                ['2026-10-10 09:12', 'System', 'API Credential Events', 'Credential', 'INT-018 Sandbox Salt', 'Rewards Republic', 'Revoked', 'Active', 'Revoked', 'Integration disabled', 'COR-61120'],
                ['2026-10-10 09:13', 'System', 'Configuration Changes', 'IP Range', 'IP-007', 'Rewards Republic Sydney', 'Disabled', '198.18.40.0/27 active', '198.18.40.0/27 disabled', 'Integration disabled', 'COR-61120'],
                ['2026-10-12 11:25', 'Neha Rao', 'API Credential Events', 'Credential', 'INT-003 Production OAuth client', 'Toluna Sample Exchange', 'Replaced', 'Secret ending 3Qf7', 'Secret ending 9kTz', 'Toluna rotated the secret without notice; 401s from 08:00 to 11:00', 'COR-61138'],
                ['2026-10-13 10:00', 'Rohan Desai', 'Entity Change History', 'Organization', 'ORG-0015', 'QuickPoll Network', 'Created', '-', 'Supplier, Publisher, onboarding', 'Publisher network for India', 'COR-61150'],
                ['2026-10-14 11:40', 'Arjun Thomas', 'Configuration Changes', 'IP Range', 'IP-012', 'Opinion Bridge test servers', 'Approval requested', '-', '198.51.100.176/28 (Sandbox), pending', 'Sandbox testing for onboarding', 'COR-61162'],
                ['2026-10-15 09:10', 'Arjun Thomas', 'Entity Change History', 'Integration', 'INT-002', 'Dynata Demand API', 'Timeout changed', 'Survey Inventory 3000 ms', 'Survey Inventory 5000 ms', 'Dynata latency incident', 'COR-61171'],
                ['2026-10-15 16:05', 'Daniel Okafor', 'Routing Rule Changes', 'Allocation', 'SUR-000004', 'Cloud Security Buyers (B2B) DE', 'Allocation changed', 'Panel Network 60%, B2B Voices 40%', 'Panel Network 35%, B2B Voices 65%', 'B2B Voices converts better on DE IT buyers', 'COR-61178'],
                ['2026-10-15 16:40', 'Kiran Patel', 'Routing Rule Changes', 'Allocation', 'SUR-000004', 'Cloud Security Buyers (B2B) DE', 'Change approved', 'Pending approval (25% shift)', 'Approved', 'Over the 20% approval threshold', 'COR-61178'],
                ['2026-10-16 11:30', 'Vikram Nair', 'Admin Changes', 'User', 'USR-0020', 'Ananya Bose', 'Invited', '-', 'Project Manager; clients: Toluna', 'New project manager', 'COR-61190'],
                ['2026-10-16 10:40', 'Neha Rao', 'Configuration Changes', 'Alert Rule', 'AR-19', 'Endpoint downtime', 'Created', '-', 'Off until thresholds are agreed', 'PRD 11.19 API downtime alert', 'COR-61188'],
                ['2026-10-17 10:15', 'Anita Sharma', 'Reconciliation Adjustments', 'Reconciliation', 'REC-000214', 'Snack Brand Health Wave 7', 'Adjusted', 'Client 1,182 completes; HBG 1,240', 'Accepted 41 client rejections; disputed 17', 'Rejections backed by speeder flags', 'COR-61201'],
                ['2026-10-17 15:40', 'Arjun Thomas', 'Entity Change History', 'Integration', 'INT-004', 'PureSpectrum Buyer API', 'Rate limit changed', 'Quotas 60/min; 429 back off', 'Quotas 30/min; 429 queue', 'PureSpectrum rate limited our calls on Oct 17', 'COR-61205'],
                ['2026-10-17 17:20', 'Neha Rao', 'Configuration Changes', 'IP Range', 'IP-011', 'Mobile Pulse new data centre', 'Approval requested', '-', '192.0.2.216/29 (Production), pending', 'Mobile Pulse moving postback senders', 'COR-61207'],
                ['2026-10-18 09:00', 'Kiran Patel', 'Pricing Changes', 'Supplier', 'SUP-000005', 'Mobile Pulse', 'Supplier CPI changed', 'Default CPI $2.10', 'Default CPI $1.90', 'Lower CPI while the postback issue lasts', 'COR-61212'],
                ['2026-10-18 16:10', 'Vikram Nair', 'Configuration Changes', 'IP Range', 'IP-013', 'Insight Supply backup', 'Approval requested', '-', '203.0.113.48/29 (Production), pending', 'Insight Supply backup data centre', 'COR-61220'],
                ['2026-10-19 08:00', 'Daniel Okafor', 'Survey Status Changes', 'Survey', 'SUR-000004', 'Cloud Security Buyers (B2B) DE', 'Paused', 'Live', 'Paused', 'Waiting for client to confirm higher CPI for DE', 'COR-61231'],
                ['2026-10-19 09:10', 'System', 'User Audit', 'User', 'USR-0019', 'Marcus Lee', 'Account locked', 'Active; 4 failed sign-ins', 'Locked after 5 failed sign-ins', 'Lockout policy', 'COR-61233'],
                ['2026-10-19 10:13', 'System', 'User Audit', 'User', 'USR-0022', 'Jamie Ford', 'Sign-in failed', '-', 'Wrong MFA code (1 of 5)', '-', 'COR-61236'],
                ['2026-10-19 11:02', 'Meera Joshi', 'Survey Status Changes', 'Survey', 'SUR-000014', 'Smart Speaker Ownership (MX)', 'Quota raised', 'Female 25-34: 120', 'Female 25-34: 140', 'Client asked for more female completes', 'COR-61240']
            ];
            for (var i = 1; i <= 4; i++) { L.push(['2026-10-19 09:0' + (i + 4), 'System', 'User Audit', 'User', 'USR-0019', 'Marcus Lee', 'Sign-in failed', '-', 'Wrong password (' + i + ' of 5) from 82.14.6.201', '-', 'COR-61233']); }

            /* Alerts: every acknowledgement, note and resolution from Critical Alerts */
            ROWS.forEach(function(r) {
                var corr = 'COR-' + (70000 + +r[0].slice(-3));
                if (r[11]) { L.push([r[11][1], FULL[r[11][0]] || r[11][0], 'Entity Change History', 'Alert', r[0], r[4], 'Acknowledged', 'Open', 'Acknowledged', '-', corr]); }
                r[13].forEach(function(n) { L.push([n[1], FULL[n[0]] || n[0], 'Entity Change History', 'Alert', r[0], r[4], 'Note added', '-', n[2], '-', corr]); });
                if (r[12]) { L.push([r[12][1], FULL[r[12][0]] || r[12][0], 'Entity Change History', 'Alert', r[0], r[4], 'Resolved', r[11] ? 'Acknowledged' : 'Open', 'Resolved', r[12][2], corr]); }
            });
            /* Routine sign-ins: one or two a working day for each active user, last 30 days (PRD 11.17 User Activity) */
            var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
            RAW.forEach(function(u) {
                if (u[7] === 'Invited' || !u[10]) { return; }
                var last = u[10].slice(0, 10);
                for (var d = 0; d < 30; d++) {
                    var day = addDays(TODAY, -d), wd = new Date(day + 'T00:00:00').getDay();
                    if (day > last || wd === 0 || wd === 6 || rnd() < 0.15) { continue; }
                    var ts = day === last ? u[10] : day + ' 0' + (8 + Math.floor(rnd() * 2)) + ':' + ('0' + Math.floor(rnd() * 60)).slice(-2);
                    L.push([ts, u[1], 'User Audit', 'User', u[0], u[1], 'Signed in', '-', u[8] === 'SSO' ? 'Single sign-on' : 'Password' + (u[9] ? ' + MFA' : ''), '-', 'SES-' + u[0].slice(-4) + day.replace(/-/g, '').slice(4)]);
                }
            });
            function addDays(s, n) { var x = new Date(s + 'T00:00:00'); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }

            /* Oldest first, numbered, then chained: each entry's hash covers the one before it, so a changed or removed entry breaks the chain */
            L.sort(function(a, b) { return a[0].localeCompare(b[0]); });
            function hash(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return ('0000000' + h.toString(16)).slice(-8); }
            var prev = '00000000';
            var LOG = L.map(function(r, i) {
                var e = { id: 'AUD-' + ('00000' + (184200 + i)).slice(-6), ts: r[0], who: r[1], cat: r[2], etype: r[3], eid: r[4], ename: r[5], action: r[6], prev: r[7], next: r[8], reason: r[9], corr: r[10], ip: IPS[r[1]] || '10.20.4.11' };
                e.sensitive = SENSITIVE.indexOf(e.cat) > -1; e.signin = e.action === 'Signed in';
                e.prevHash = prev; e.hash = hash(prev + JSON.stringify([e.id, e.ts, e.who, e.cat, e.eid, e.action, e.prev, e.next, e.reason])); prev = e.hash;
                return e;
            });

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function stamp(ts) { var d = ts.slice(0, 10); return (d === TODAY ? 'Today' : fmtDay(d).replace(', ' + TODAY.slice(0, 4), '')) + ', ' + ts.slice(11); }
            function daysAgo(ts) { return Math.round((new Date(TODAY + 'T00:00:00') - new Date(ts.slice(0, 10) + 'T00:00:00')) / 86400000); }
            function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
            function link(e) {
                var id = encodeURIComponent(e.eid);
                if (e.etype === 'Setting' && e.eid.indexOf('api.') === 0) { return 'api-settings.php?tab=defaults'; }
                return { 'User': 'users.php?id=' + id, 'Role': 'roles-permissions.php?role=' + id, 'Organization': 'organizations.php?id=' + id, 'Integration': 'api-settings.php?integration=' + id, 'Credential': 'api-settings.php?tab=credentials', 'IP Range': 'api-settings.php?tab=ips',
                    'Setting': 'system-settings.php?tab=' + ({ security: 'security', workflow: 'modules', general: 'general' }[e.eid.split('.')[0]] || 'general'), 'Master Data': 'system-settings.php?master=' + e.eid.split('.')[0], 'Alert Rule': 'system-settings.php?rule=' + id,
                    'Alert': '../alerts/critical-alerts.php?id=' + id, 'Survey': '../survey/survey-details.php?id=' + id, 'Allocation': '../routing/supplier-allocation.php?id=' + id, 'Supplier': 'organizations.php?supplier=' + id, 'Reconciliation': '../finance/reconciliation.php?id=' + id, 'Mapping': 'api-settings.php?integration=INT-002' }[e.etype] || '#';
            }
            $('#dataStamp').text('Every change to users, settings, partners, pricing and alerts. Kept for 7 years. Data to ' + fmtDay(TODAY) + ', ' + NOW + '.');
            CATS.forEach(function(c) { $('#catFilter').append(new Option(c, c)); });
            LOG.map(function(e) { return e.etype; }).filter(function(v, i, a) { return a.indexOf(v) === i; }).sort().forEach(function(t) { $('#entityFilter').append(new Option(t, t)); });
            LOG.map(function(e) { return e.who; }).filter(function(v, i, a) { return v !== 'System' && a.indexOf(v) === i; }).sort().forEach(function(w) { $('#actorFilter').append(new Option(w, w)); });

            /* =====================================================
            FILTERS AND SUMMARY
            ===================================================== */
            var period = 30, corr = '', entity = '';
            function keep(e, ignoreSignin) {
                var cat = $('#catFilter').val(), et = $('#entityFilter').val(), who = $('#actorFilter').val(), si = $('#signinFilter').val();
                if (daysAgo(e.ts) >= period) { return false; }
                if (corr && e.corr !== corr) { return false; }
                if (entity && e.eid !== entity) { return false; }
                if (cat === 'sensitive' ? !e.sensitive : (cat && e.cat !== cat)) { return false; }
                if (et && e.etype !== et) { return false; }
                if (who && e.who !== who) { return false; }
                if (!ignoreSignin && !corr && !entity && (si === 'hide' && e.signin || si === 'only' && !e.signin)) { return false; }
                return true;
            }
            function renderSummary() {
                var list = LOG.filter(function(e) { return daysAgo(e.ts) < period; }), days = Math.min(period, 30);
                $('#sumAll').text(list.length.toLocaleString()); $('#sumAllSub').text(plural(list.filter(function(e) { return !e.signin; }).length, 'change') + ' · ' + plural(list.filter(function(e) { return e.signin; }).length, 'sign-in'));
                var s = list.filter(function(e) { return e.sensitive; }), noReason = s.filter(function(e) { return !e.reason || e.reason === '-'; }).length;
                $('#sumSens').text(s.length); $('#sumSensSub').text(noReason ? noReason + ' without a reason' : 'every one has a reason');
                var f = list.filter(function(e) { return e.action === 'Sign-in failed'; }), locked = list.filter(function(e) { return e.action === 'Account locked'; }).length;
                $('#sumFail').text(f.length); $('#sumFailSub').text(plural(locked, 'account') + ' locked · ' + f.map(function(e) { return e.ename; }).filter(function(v, i, a) { return a.indexOf(v) === i; }).join(', '));
                $('#logSub').text((corr ? 'Entries in ' + corr : (entity ? 'Entries for ' + entity : (period === 1 ? 'Today' : 'Last ' + period + ' days'))) + '. Entries cannot be edited or deleted.');
            }
            function verify() {
                var p = '00000000', bad = null;
                LOG.forEach(function(e) { if (bad) { return; } var h = hash(p + JSON.stringify([e.id, e.ts, e.who, e.cat, e.eid, e.action, e.prev, e.next, e.reason])); if (e.prevHash !== p || h !== e.hash) { bad = e; } p = e.hash; });
                $('#sumChain').text(bad ? 'Broken' : 'Intact');
                $('#sumChainSub').text(bad ? 'first mismatch at ' + bad.id : LOG.length.toLocaleString() + ' entries checked ' + stamp(TODAY + ' ' + NOW).toLowerCase() + ' · last ' + LOG[LOG.length - 1].hash);
                return !bad;
            }

            /* =====================================================
            TABLE
            ===================================================== */
            var CAT_CLASS = { 'Admin Changes': 'survey-closed', 'Configuration Changes': 'survey-paused', 'API Credential Events': 'survey-closed', 'Pricing Changes': 'survey-paused', 'Routing Rule Changes': 'survey-paused', 'Supplier Status Changes': 'survey-paused', 'Reconciliation Adjustments': 'survey-paused', 'User Audit': 'survey-archived', 'Entity Change History': 'survey-testing', 'Mapping Changes': 'survey-testing', 'Survey Status Changes': 'survey-testing' };
            var table = $('#logTable').DataTable({
                data: LOG,
                pageLength: 10,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[0, 'desc']],
                columns: [
                    { data: 'ts', render: function(d, t, e) { return t === 'display' ? '<div class="small text-nowrap">' + stamp(d) + '</div><div class="sub-value">' + e.id + '</div>' : d + e.id; } },
                    { data: 'who', render: function(d, t, e) { return t === 'display' ? '<div class="small">' + esc(d) + '</div><div class="sub-value">' + esc(e.ip) + '</div>' : d + ' ' + e.ip; } },
                    { data: 'cat', render: function(d, t, e) { return t === 'display' ? '<div class="small">' + esc(d) + '</div><div class="sub-value">' + esc(e.action) + '</div>' : d + ' ' + e.action; } },
                    { data: 'eid', render: function(d, t, e) { return t === 'display' ? '<div class="small">' + esc(e.ename) + '</div><div class="sub-value">' + esc(e.etype) + ' · ' + esc(d) + '</div>' : [e.etype, d, e.ename].join(' '); } },
                    { data: 'next', orderable: false, render: function(d, t, e) {
                        if (t !== 'display') { return e.prev + ' ' + d; }
                        return (e.prev && e.prev !== '-' ? '<div class="sub-value"><s>' + esc(e.prev) + '</s></div>' : '') + '<div class="small">' + esc(d) + '</div>'; } },
                    { data: 'reason', render: function(d, t, e) { return t === 'display' ? (d && d !== '-' ? '<div class="small">' + esc(d) + '</div>' : '<div class="small text-muted">' + (e.sensitive ? '<div class="margin-low">none given</div>' : '-') + '</div>') + '<div class="sub-value"><a href="#" class="js-corr" data-corr="' + e.corr + '">' + e.corr + '</a></div>' : d + ' ' + e.corr; } },
                    { data: 'id', orderable: false, searchable: false, render: function(d, t) {
                        return t === 'display' ? '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                            '<button type="button" class="dropdown-item js-view" data-id="' + d + '"> <i class="fas fa-eye"></i> View</button>' +
                            '<button type="button" class="dropdown-item js-related" data-id="' + d + '"><i class="fas fa-link"></i> Related Entries</button>' +
                            '<button type="button" class="dropdown-item js-ent" data-id="' + d + '"><i class="fas fa-filter"></i> All for This Entity</button></div></div>' : ''; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    zeroRecords: 'No entries match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ entries',
                    infoEmpty: 'Showing 0 entries',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            $.fn.dataTable.ext.search.push(function(settings, data, index, e) { return settings.nTable.id !== 'logTable' || keep(e); });
            function redraw() {
                table.draw(); renderSummary();
                $('#corrBar').toggleClass('d-none', !corr && !entity).html(corr || entity ? 'Showing only ' + (corr ? 'entries in <b>' + corr + '</b>' : 'entries for <b>' + esc(entity) + '</b>') + ', all dates. <a href="#" id="clearScope">Show everything</a>' : '');
            }
            function scope(c, en) { corr = c || ''; entity = en || ''; if (corr || entity) { period = 99999; $('#periodSwitch button').removeClass('active'); } else { period = 30; $('#periodSwitch button').removeClass('active').filter('[data-period=30]').addClass('active'); } redraw(); }
            $('#corrBar').on('click', '#clearScope', function(e) { e.preventDefault(); scope(); });
            var timer;
            $('#logSearch').on('input', function() { clearTimeout(timer); var v = this.value; timer = setTimeout(function() { table.search(v).draw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#logSearch').val()).draw(); });
            $('#catFilter, #entityFilter, #actorFilter, #signinFilter').on('change', redraw);
            $('#resetFilters').on('click', function() { $('#catFilter, #entityFilter, #actorFilter, #logSearch').val(''); $('#signinFilter').val('hide'); table.search(''); scope(); });
            $('#periodSwitch').on('click', 'button', function() { corr = ''; entity = ''; $('#periodSwitch button').removeClass('active'); $(this).addClass('active'); period = +$(this).data('period'); redraw(); });
            $('.summary-card[data-cat]').on('click', function() {
                var c = $(this).data('cat');
                if (c === 'sensitive') { $('#catFilter').val('sensitive'); $('#signinFilter').val('hide'); }
                else if (c === 'signin') { $('#catFilter').val('User Audit'); $('#signinFilter').val('hide'); table.search('Sign-in failed'); $('#logSearch').val('Sign-in failed'); }
                else { $('#catFilter').val(''); }
                redraw();
            });
            $('#logTable').on('click', '.js-corr', function(e) { e.preventDefault(); scope($(this).data('corr')); });
            $('#logTable').on('click', '.js-view', function() { openEntry(byId($(this).data('id'))); });
            $('#logTable').on('click', '.js-related', function() { scope(byId($(this).data('id')).corr); });
            $('#logTable').on('click', '.js-ent', function() { scope('', byId($(this).data('id')).eid); });
            function byId(id) { return LOG.filter(function(e) { return e.id === id; })[0]; }

            /* =====================================================
            ENTRY DETAIL (read only)
            ===================================================== */
            var viewing = null;
            function openEntry(e) {
                viewing = e;
                $('#eTitle').text(e.action + ': ' + e.ename); $('#eSub').text(e.id + ' · ' + e.cat + (e.sensitive ? ' · sensitive' : ''));
                var info = [['When', stamp(e.ts)], ['Who', e.who], ['Source IP', e.ip], ['Category', e.cat], ['Entity type', e.etype], ['Entity ID', e.eid], ['Correlation ID', e.corr], ['Reason', e.reason || '-'], ['Entry hash', e.hash], ['Previous hash', e.prevHash]];
                $('#eGrid').html(info.map(function(x, i) { return '<div' + (i === 7 ? ' class="full"' : '') + '><span>' + x[0] + ' : </span><b> ' + esc(x[1]) + '</b></div>'; }).join(''));
                $('#ePrev').text(e.prev || '-'); $('#eNext').text(e.next || '-');
                var rel = LOG.filter(function(x) { return x !== e && (x.corr === e.corr || (x.eid === e.eid && !x.signin)); }).slice(-12).reverse();
                $('#eRelTitle').text(rel.length ? 'Related entries' : 'No related entries');
                $('#eRelated').html(rel.map(function(x) { return '<li><a href="#" class="js-rel" data-id="' + x.id + '">' + esc(x.action) + '</a> · ' + esc(x.ename) + ': ' + esc(x.next) + '<span class="fh-meta">' + esc(x.who) + ' · ' + stamp(x.ts) + ' · ' + x.id + (x.corr === e.corr ? ' · same change' : '') + '</span></li>'; }).join(''));
                $('#eLink').attr('href', link(e)).html('<i class="fas fa-external-link-alt"></i> Open ' + esc(e.etype));
                $('#entryModal').modal('show');
            }
            $('#eRelated').on('click', '.js-rel', function(ev) { ev.preventDefault(); openEntry(byId($(this).data('id'))); });
            $('#eEntity').on('click', function() { $('#entryModal').modal('hide'); scope('', viewing.eid); });
            $('#verify').on('click', function() { var ok = verify(); $(this).html('<i class="fas fa-' + (ok ? 'check' : 'exclamation-triangle') + '"></i> ' + (ok ? 'Verified' : 'Chain Broken')); });

            /* Export. The export itself is written to the log */
            $('#exportCsv').on('click', function() {
                var rows = [['Audit ID', 'Date/Time', 'User/System', 'Source IP', 'Category', 'Entity Type', 'Entity ID', 'Entity Name', 'Action', 'Previous Value', 'New Value', 'Reason', 'Correlation ID', 'Entry Hash']], n = 0;
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(e) { n++; rows.push([e.id, e.ts, e.who, e.ip, e.cat, e.etype, e.eid, e.ename, e.action, e.prev, e.next, e.reason, e.corr, e.hash]); });
                var url = URL.createObjectURL(new Blob([rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n')], { type: 'text/csv;charset=utf-8;' }));
                var a = document.createElement('a'); a.href = url; a.download = 'hbg-audit-log-' + TODAY + '.csv';
                document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
                var last = LOG[LOG.length - 1], e = { id: 'AUD-' + ('00000' + (184200 + LOG.length)).slice(-6), ts: TODAY + ' ' + NOW, who: ME, cat: 'User Audit', etype: 'Audit Log', eid: 'audit', ename: 'Audit Log', action: 'Exported', prev: '-', next: plural(n, 'entry').replace('entrys', 'entries') + ' to CSV', reason: '-', corr: 'COR-' + (61300 + LOG.length), ip: IPS[ME], sensitive: false, signin: false, prevHash: last.hash };
                e.hash = hash(e.prevHash + JSON.stringify([e.id, e.ts, e.who, e.cat, e.eid, e.action, e.prev, e.next, e.reason]));
                LOG.push(e); table.row.add(e); redraw(); verify();
            });

            /* Deep links: ?entity=USR-0019, ?corr=COR-61120, ?category=Pricing%20Changes, ?actor=Kiran%20Patel, ?area=Settings, ?id=AUD-... opens it */
            var params = new URLSearchParams(window.location.search);
            if (params.get('area') === 'Settings') { $('#catFilter').val('Configuration Changes'); period = 120; $('#periodSwitch button').removeClass('active').filter('[data-period=120]').addClass('active'); }
            if (CATS.indexOf(params.get('category')) > -1) { $('#catFilter').val(params.get('category')); }
            if ($('#actorFilter option').filter(function() { return this.value === params.get('actor'); }).length) { $('#actorFilter').val(params.get('actor')); }
            verify();
            if (params.get('corr')) { scope(params.get('corr')); } else if (params.get('entity')) { scope('', params.get('entity')); } else { redraw(); }
            if (params.get('id') && byId(params.get('id'))) { openEntry(byId(params.get('id'))); }
        });
    </script>

<?php include("../footer.php") ?>
