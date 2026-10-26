<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list survey-activity">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-history"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Survey Activity</h6>
                            <div class="client-meta"> Audit trail of status, configuration, pricing, quota, supplier, targeting and API changes across all surveys. </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <a href="#" id="backLink" class="btn btn-light-custom btn-sm mr-2" style="display:none">
                            <i class="fas fa-arrow-left"></i> Back to Details
                        </a>
                        <button id="exportActivity" class="btn btn-light-custom btn-sm">
                            <i class="fas fa-download"></i> Export
                        </button>
                    </div>
                </div>
            </div>

            <!-- SUMMARY (last 7 days) -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Events (7 days) </div>
                            <div class="summary-value" id="sumEvents"> 0 </div>
                            <div class="summary-change" id="sumEventsSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-stream"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Status Changes </div>
                            <div class="summary-value" id="sumStatus"> 0 </div>
                            <div class="summary-change" id="sumStatusSub"></div>
                            <div class="summary-icon green"><i class="fas fa-exchange-alt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Pricing Changes </div>
                            <div class="summary-value" id="sumPricing"> 0 </div>
                            <div class="summary-change" id="sumPricingSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-dollar-sign"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> API Updates </div>
                            <div class="summary-value" id="sumApi"> 0 </div>
                            <div class="summary-change" id="sumApiSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-plug"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-list-alt"></i> </div>
                        <div>
                            <h3 class="card-title">Activity Log</h3>
                            <div class="section-subtitle"> Every change is recorded with who made it, when, and why </div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-2 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="activitySearch" class="form-control" placeholder="Search activity...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-3 col-md-4 mb-2 mb-lg-0">
                            <select id="surveyFilter" class="custom-select">
                                <option value=""> All Surveys </option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="typeFilter" class="custom-select">
                                <option value=""> All Events </option>
                                <option>Status</option>
                                <option>Configuration</option>
                                <option>Pricing</option>
                                <option>Quota</option>
                                <option>Supplier</option>
                                <option>Targeting</option>
                                <option>API</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="actorFilter" class="custom-select">
                                <option value=""> All Actors </option>
                                <option>User</option>
                                <option>API</option>
                                <option>System</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="rangeFilter" class="custom-select">
                                <option value=""> All Time </option>
                                <option value="1">Today</option>
                                <option value="7">7 Days</option>
                                <option value="30">30 Days</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-6">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i> Reset </button>
                        </div>
                    </div>
                </div>
                <div class="scope-note" id="scopeNote"></div>
                <!-- TABLE -->
                <div class="table-responsive">
                    <table id="activityTable" class="table custom-table activity-table">
                        <thead>
                            <tr>
                                <th>Date &amp; Time</th>
                                <th>Survey</th>
                                <th>Event</th>
                                <th>Change</th>
                                <th>By</th>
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
        EVENT DETAIL MODAL
    ========================================================= -->
    <div class="modal fade" id="eventModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="eventTitle">Event</h5>
                        <small class="text-muted" id="eventSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body ev-detail" id="eventBody"></div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Close </button>
                    <a href="#" class="btn btn-primary btn-sm border-radius" id="eventOpen"> <i class="fas fa-external-link-alt"></i> Open Page </a>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO)
            In production: GET /api/surveys/activity?survey=&type=&actor=&from=&to= (server-side DataTables)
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
            var TODAY = '2026-10-19';

            /* Event types: label, activity icon class, badge class, icon, page that owns the setting */
            var TYPES = {
                Status: ['status', 'ev-status', 'fa-exchange-alt', 'survey-details.php'],
                Configuration: ['config', 'ev-config', 'fa-cog', 'survey-configuration.php'],
                Pricing: ['pricing', 'ev-pricing', 'fa-dollar-sign', 'survey-configuration.php'],
                Quota: ['config', 'ev-quota', 'fa-chart-pie', 'quota-management.php'],
                Supplier: ['config', 'ev-supplier', 'fa-truck', 'supplier-eligibility.php'],
                Targeting: ['config', 'ev-targeting', 'fa-bullseye', 'targeting-qualifications.php'],
                API: ['api', 'ev-api', 'fa-plug', 'survey-details.php']
            };
            var ACTOR_ICON = { User: 'fa-user', API: 'fa-plug', System: 'fa-robot' };
            var USERS = ['Sarah L.', 'Mark T.', 'Priya K.', 'Daniel R.'];

            /* SUR-000001 matches the samples on Survey Details, Quota Management and Supplier Eligibility.
               Fields: time, type, title, actor type, by, change (HTML), note, version */
            var SAMPLE = [
                ['2026-10-17 14:40', 'Status', 'Status changed', 'User', 'Priya K.', '<del>Paused</del> → <ins>Live</ins>', 'Quota fix confirmed by client', 9],
                ['2026-10-17 14:32', 'Quota', 'Quota target changed', 'User', 'Priya K.', 'Female <del>230</del> → <ins>250</ins>', 'Client approved extra female completes', 9],
                ['2026-10-17 09:05', 'Status', 'Status changed', 'System', 'System', '<del>Live</del> → <ins>Paused</ins>', 'Female quota reached 100% (hard cap)', 8],
                ['2026-10-17 09:05', 'Quota', 'Quota closed', 'System', 'System', 'Female <ins>Full</ins> at 230 / 230', 'Hard quota reached; survey auto-paused', 8],
                ['2026-10-12 11:30', 'Pricing', 'Supplier CPI changed', 'User', 'Mark T.', 'Insight Supply Ltd. <del>$2.10</del> → <ins>$2.25</ins>', 'IR dropped to 28%, supplier asked for more', 7],
                ['2026-10-12 11:20', 'Pricing', 'Client CPI changed', 'User', 'Mark T.', '<del>$3.00</del> → <ins>$3.25</ins>', 'IR lower than bid (28% vs 35%)', 7],
                ['2026-10-12 11:02', 'API', 'API update received', 'API', 'Cint · Exchange API v2', 'Expected IR <del>35%</del> → <ins>28%</ins>', '', 6],
                ['2026-10-06 10:20', 'API', 'Quotas added by API', 'API', 'Cint · Exchange API v2', '<ins>Region</ins> quotas (4) synced from client', '', 5],
                ['2026-10-05 16:45', 'Supplier', 'Supplier allocation added', 'User', 'Sarah L.', '<ins>HBG Owned Panel</ins> at 20%, CPI $1.50', 'Own panel to protect margin', 4],
                ['2026-10-05 16:45', 'Supplier', 'Allocation changed', 'User', 'Sarah L.', 'Panel Network Global <del>60%</del> → <ins>50%</ins>, Insight Supply Ltd. <del>40%</del> → <ins>30%</ins>', '', 4],
                ['2026-10-05 11:00', 'Quota', 'Count corrected', 'User', 'Sarah L.', 'Male achieved <del>64</del> → <ins>62</ins>', '2 completes reversed after quality review', 3],
                ['2026-10-02 09:30', 'Supplier', 'Supplier excluded', 'User', 'Sarah L.', '<ins>Mobile Pulse</ins>', 'High fraud rate on auto surveys last quarter', 3],
                ['2026-10-02 09:00', 'Status', 'Status changed', 'User', 'Mark T.', '<del>Ready</del> → <ins>Live</ins>', 'Soft launch approved', 3],
                ['2026-10-01 17:10', 'Status', 'Status changed', 'User', 'Mark T.', '<del>Testing</del> → <ins>Ready</ins>', 'Test links checked', 2],
                ['2026-10-01 15:30', 'Quota', 'Quotas created', 'User', 'Mark T.', '<ins>Age</ins> quotas (3) added as Soft', '', 2],
                ['2026-10-01 15:30', 'Supplier', 'Suppliers allocated', 'User', 'Mark T.', 'Panel Network Global 60%, Insight Supply Ltd. 40%', '', 2],
                ['2026-10-01 14:50', 'Targeting', 'Qualification added', 'User', 'Mark T.', '<ins>Purchase Intent (Custom)</ins>: Next 3, 6 or 12 months', '', 2],
                ['2026-10-01 14:20', 'Status', 'Status changed', 'User', 'Mark T.', '<del>Draft</del> → <ins>Testing</ins>', '', 1],
                ['2026-10-01 14:05', 'API', 'Survey imported', 'API', 'Cint · Exchange API v2', 'Survey <ins>CNT-88412031</ins> created with Age, Gender targeting', '', 1]
            ];
            var FLOW = ['Draft', 'Testing', 'Ready', 'Live', 'Paused', 'Closed', 'Reconciliation', 'Archived'];

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function ymd(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
            function addDays(d, n) { var x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); return ymd(x); }
            function daysBetween(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000); }
            function fmtTime(t) {
                var x = new Date(t.replace(' ', 'T') + ':00');
                return x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + t.slice(11);
            }

            /* Build a demo trail for the other surveys from their basics: import or creation, targeting,
               suppliers, then each lifecycle step up to the current status */
            function derive(sid, b) {
                var n = +sid.slice(-2), api = b[14] === 'API', who = USERS[n % USERS.length], src = b[1] + (api ? ' · Exchange API v2' : '');
                var created = addDays(b[15], -3), ev = [], v = 1;
                var end = b[16] < TODAY ? b[16] : TODAY;
                function at(d, hh) { return (d > TODAY ? TODAY : d) + ' ' + hh; }
                ev.push([at(created, '10:05'), api ? 'API' : 'Configuration', api ? 'Survey imported' : 'Survey created', api ? 'API' : 'User', api ? src : who, 'Survey <ins>' + esc(b[4]) + '</ins> created, ' + b[10] + ' completes at $' + b[7].toFixed(2), '', v]);
                ev.push([at(created, '10:40'), 'Targeting', 'Qualifications added', 'User', who, '<ins>Age</ins>, <ins>Gender</ins> qualifications added', '', v]);
                ev.push([at(created, '11:15'), 'Quota', 'Quotas created', 'User', who, '<ins>Gender</ins> quotas (2) added as Hard', '', ++v]);
                ev.push([at(created, '11:30'), 'Supplier', 'Suppliers allocated', 'User', who, 'Panel Network Global 60%, Insight Supply Ltd. 40%', '', v]);
                var stop = FLOW.indexOf(b[13]), plan = [['Testing', addDays(created, 1), '09:20'], ['Ready', addDays(created, 2), '16:00'], ['Live', b[15], '09:00']];
                var fieldDays = Math.max(1, daysBetween(b[15], end));
                if (stop >= 4) { plan.push(['Paused', addDays(b[15], Math.floor(fieldDays / 2)), '13:10']); }
                if (stop >= 5) { plan.push(['Closed', b[16], '23:59']); }
                if (stop >= 6) { plan.push(['Reconciliation', addDays(b[16], 2), '10:00']); }
                if (stop >= 7) { plan.push(['Archived', addDays(b[16], 20), '09:30']); }
                var prev = 'Draft';
                $.each(plan, function(i, p) {
                    if (FLOW.indexOf(p[0]) > stop || (p[0] === 'Paused' && stop < 4)) { return; }
                    var sys = p[0] === 'Closed' || (p[0] === 'Paused' && n % 2 === 0);
                    ev.push([at(p[1], p[2]), 'Status', 'Status changed', sys ? 'System' : 'User', sys ? 'System' : who, '<del>' + prev + '</del> → <ins>' + p[0] + '</ins>',
                        p[0] === 'Paused' ? (sys ? 'Quota reached 100% (hard cap)' : 'Client asked to hold traffic') : (p[0] === 'Closed' ? 'Field end date reached' : ''), ++v]);
                    prev = p[0];
                });
                /* A paused survey that is Live again needs the resume step */
                if (b[13] === 'Live' && n % 3 === 0) {
                    var mid = addDays(b[15], Math.max(1, Math.floor(fieldDays / 2)));
                    ev.push([at(mid, '12:00'), 'Status', 'Status changed', 'System', 'System', '<del>Live</del> → <ins>Paused</ins>', 'Quota reached 100% (hard cap)', ++v]);
                    ev.push([at(mid, '15:45'), 'Status', 'Status changed', 'User', who, '<del>Paused</del> → <ins>Live</ins>', 'Quota target raised', ++v]);
                    ev.push([at(mid, '15:40'), 'Quota', 'Quota target changed', 'User', who, 'Female <del>' + Math.floor(b[10] / 2 - 10) + '</del> → <ins>' + Math.floor(b[10] / 2) + '</ins>', '', v]);
                }
                if (stop >= 3 && api) { ev.push([at(addDays(b[15], 1), '06:04'), 'API', 'API update received', 'API', src, 'Quota counts synced for <ins>2</ins> quotas', '', v]); }
                if (stop >= 3 && n % 2 === 1) { ev.push([at(addDays(b[15], Math.min(4, fieldDays)), '11:20'), 'Pricing', 'Client CPI changed', 'User', USERS[(n + 1) % USERS.length], '<del>$' + (b[7] - 0.25).toFixed(2) + '</del> → <ins>$' + b[7].toFixed(2) + '</ins>', 'IR below bid', ++v]); }
                return ev.filter(function(e) { return e[0].slice(0, 10) <= TODAY; });
            }

            var ROWS = [];
            $.each(BASICS, function(sid, b) {
                var list = sid === 'SUR-000001' ? SAMPLE : derive(sid, b);
                $.each(list, function(i, e) {
                    ROWS.push({ id: sid + '-' + i, sid: sid, survey: b[0], status: b[13], time: e[0], type: e[1], title: e[2], actor: e[3], by: e[4], change: e[5], note: e[6], version: e[7] });
                });
                $('#surveyFilter').append(new Option(sid + ' · ' + b[0], sid));
            });
            ROWS.sort(function(x, y) { return x.time < y.time ? 1 : (x.time > y.time ? -1 : 0); });
            var BY_ID = {};
            $.each(ROWS, function(i, r) { BY_ID[r.id] = r; });

            /* =====================================================
            SUMMARY (last 7 days, all surveys)
            ===================================================== */
            (function() {
                var from = addDays(TODAY, -6), recent = ROWS.filter(function(r) { return r.time.slice(0, 10) >= from; });
                function count(t) { return recent.filter(function(r) { return r.type === t; }); }
                var surveys = {}; $.each(recent, function(i, r) { surveys[r.sid] = 1; });
                $('#sumEvents').text(recent.length); $('#sumEventsSub').text('across ' + Object.keys(surveys).length + ' surveys');
                var st = count('Status'), sys = st.filter(function(r) { return r.actor === 'System'; }).length;
                $('#sumStatus').text(st.length); $('#sumStatusSub').text(sys + ' automatic (system)');
                var pr = count('Pricing'); $('#sumPricing').text(pr.length); $('#sumPricingSub').text('client and supplier CPI');
                var ap = count('API'); $('#sumApi').text(ap.length); $('#sumApiSub').text('changes received from clients');
            })();

            /* =====================================================
            DATATABLE
            ===================================================== */
            var table = $('#activityTable').DataTable({
                data: ROWS,
                pageLength: 15,
                lengthChange: false,
                autoWidth: false,
                order: [[0, 'desc']],
                columns: [
                    { data: 'time', render: function(d, t, r) { return t === 'display' ? '<div class="ev-time">' + fmtTime(d) + '</div><div class="client-code">version ' + r.version + '</div>' : d; } },
                    { data: 'survey', render: function(d, t, r) { return t === 'display' ? '<div class="ev-survey"><a class="client-name" href="survey-details.php?id=' + r.sid + '">' + esc(d) + '</a><div class="client-code">' + r.sid + '</div></div>' : d + ' ' + r.sid; } },
                    { data: 'type', render: function(d, t, r) {
                        var ty = TYPES[d];
                        return t === 'display' ? '<span class="ev-badge ' + ty[1] + '"><i class="fas ' + ty[2] + '"></i> ' + d + '</span><div class="ev-title">' + esc(r.title) + '</div>' : d + ' ' + r.title; } },
                    { data: 'change', render: function(d, t, r) { return t === 'display' ? '<div class="ev-change">' + d + '</div>' + (r.note ? '<div class="ev-note">"' + esc(r.note) + '"</div>' : '') : $('<div>').html(d).text() + ' ' + r.note; } },
                    { data: 'by', render: function(d, t, r) { return t === 'display' ? '<div class="ev-actor"><i class="fas ' + ACTOR_ICON[r.actor] + '"></i>' + esc(d) + '</div><div class="sub-value">' + r.actor + '</div>' : d + ' ' + r.actor; } },
                    { data: 'id', orderable: false, searchable: false, render: function(d) { return '<button type="button" class="action-btn btn btn-sm js-view" data-id="' + d + '" title="View event"><img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"></button>'; } }
                ],
                createdRow: function(row, r) { $(row).attr('data-id', r.id); },
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No activity recorded yet.',
                    zeroRecords: 'No activity matches the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ events',
                    infoEmpty: 'Showing 0 events',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });

            /* =====================================================
            FILTERS (custom search on the row object)
            ===================================================== */
            $.fn.dataTable.ext.search.push(function(settings, data, index, r) {
                if (settings.nTable.id !== 'activityTable') { return true; }
                var sid = $('#surveyFilter').val(), type = $('#typeFilter').val(), actor = $('#actorFilter').val(), range = $('#rangeFilter').val();
                if (sid && r.sid !== sid) { return false; }
                if (type && r.type !== type) { return false; }
                if (actor && r.actor !== actor) { return false; }
                if (range && r.time.slice(0, 10) < addDays(TODAY, 1 - (+range))) { return false; }
                return true;
            });
            function scope() {
                var sid = $('#surveyFilter').val();
                $('#scopeNote').toggleClass('show', !!sid).html(sid ? '<i class="fas fa-filter mr-1"></i> Showing activity for <strong>' + esc(BASICS[sid][0]) + '</strong> (' + sid + '), currently ' + BASICS[sid][13] + '.' : '');
                $('#backLink').toggle(!!sid).attr('href', sid ? 'survey-details.php?id=' + sid : '#');
            }
            $('#surveyFilter, #typeFilter, #actorFilter, #rangeFilter').on('change', function() { scope(); table.draw(); });
            var searchTimer;
            $('#activitySearch').on('keyup', function() {
                var value = this.value;
                clearTimeout(searchTimer);
                searchTimer = setTimeout(function() { table.search(value).draw(); }, 300);
            });
            $('#searchBtn').on('click', function() { table.search($('#activitySearch').val()).draw(); });
            $('#resetFilters').on('click', function() {
                clearTimeout(searchTimer);
                $('#activitySearch').val(''); $('#surveyFilter, #typeFilter, #actorFilter, #rangeFilter').val('');
                table.search(''); scope(); table.draw();
            });

            /* Opened from a survey page: ?id=SUR-000001 */
            var params = new URLSearchParams(window.location.search);
            if (BASICS[params.get('id')]) { $('#surveyFilter').val(params.get('id')); scope(); table.draw(); }

            /* =====================================================
            EVENT DETAIL
            ===================================================== */
            $('#activityTable').on('click', '.js-view', function() {
                var r = BY_ID[$(this).data('id')], ty = TYPES[r.type];
                $('#eventTitle').text(r.title);
                $('#eventSub').text(r.survey + ' · ' + r.sid);
                var rows = [
                    ['Event', '<span class="ev-badge ' + ty[1] + '"><i class="fas ' + ty[2] + '"></i> ' + r.type + '</span>'],
                    ['When', esc(fmtTime(r.time))],
                    ['By', '<i class="fas ' + ACTOR_ICON[r.actor] + ' mr-1"></i>' + esc(r.by) + ' <span class="sub-value">(' + r.actor + ')</span>'],
                    ['Change', r.change],
                    ['Note', r.note ? esc(r.note) : '<span class="text-muted">No note</span>'],
                    ['Survey version', 'v' + r.version],
                    ['Survey status now', '<span class="status-badge survey-' + r.status.toLowerCase() + '">' + r.status + '</span>']
                ];
                if (r.actor === 'API') { rows.push(['Request', '<span class="ev-code">req_' + r.id.replace(/\W/g, '').toLowerCase() + '</span> <span class="sub-value">full payload in API Integrations &gt; Logs</span>']); }
                if (r.actor === 'System') { rows.push(['Trigger', 'Automatic rule (quota cap or field end date)']); }
                $('#eventBody').html('<dl>' + rows.map(function(x) { return '<dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>'; }).join('') + '</dl>');
                $('#eventOpen').attr('href', ty[3] + '?id=' + r.sid).html('<i class="fas fa-external-link-alt"></i> Open ' + { 'survey-details.php': 'Survey Details', 'survey-configuration.php': 'Configuration', 'quota-management.php': 'Quota Management', 'supplier-eligibility.php': 'Supplier Eligibility', 'targeting-qualifications.php': 'Targeting' }[ty[3]]);
                $('#eventModal').modal('show');
            });

            /* =====================================================
            EXPORT FILTERED ACTIVITY
            ===================================================== */
            $('#exportActivity').on('click', function() {
                var rows = [['Date & Time', 'Survey ID', 'Survey', 'Event Type', 'Event', 'Change', 'Note', 'By', 'Actor', 'Version']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(r) {
                    rows.push([r.time, r.sid, r.survey, r.type, r.title, $('<div>').html(r.change).text(), r.note, r.by, r.actor, 'v' + r.version]);
                });
                var csv = rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
                var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a');
                link.href = url; link.download = 'hbg-survey-activity.csv';
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            });
        });
    </script>

<?php include("../footer.php") ?>
