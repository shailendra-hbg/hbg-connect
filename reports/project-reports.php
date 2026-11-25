<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list project-reports">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-project-diagram"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Project Reports</h6>
                            <div class="client-meta" id="dataStamp"></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <button id="exportCsv" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-file-csv"></i> CSV
                        </button>
                        <button id="exportXls" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-file-excel"></i> Excel
                        </button>
                        <button id="scheduleBtn" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-clock"></i> Schedule Report
                        </button>
                    </div>
                </div>
            </div>

            <!-- FILTERS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="projSearch" class="form-control" placeholder="Project, survey or client ID...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="periodFilter" class="custom-select">
                                <option value=""> Any Field Dates </option>
                                <option value="2026-10">In field Oct 2026</option>
                                <option value="2026-09">In field Sep 2026</option>
                                <option value="q3">In field Q3 2026</option>
                                <option value="upcoming">Not started yet</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="clientFilter" class="custom-select"><option value=""> All Clients </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="pmFilter" class="custom-select"><option value=""> All Project Managers </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="statusFilter" class="custom-select"><option value=""> All Statuses </option></select>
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
                            <div class="summary-label"> Projects </div>
                            <div class="summary-value" id="sumProj"> 0 </div>
                            <div class="summary-change" id="sumProjSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-project-diagram"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Delivery </div>
                            <div class="summary-value" id="sumDel"> 0% </div>
                            <div class="summary-change" id="sumDelSub"></div>
                            <div class="summary-icon green"><i class="fas fa-truck-loading"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Revenue </div>
                            <div class="summary-value" id="sumRev"> $0 </div>
                            <div class="summary-change" id="sumRevSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-dollar-sign"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Gross Margin </div>
                            <div class="summary-value" id="sumMar"> 0% </div>
                            <div class="summary-change" id="sumMarSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-percentage"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- CHARTS -->
            <div class="row">
                <div class="col-xl-7 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card fin-chart mb-0">
                        <div class="chart-title">Delivery by Project</div>
                        <div class="chart-sub">Completes against required sample. Projects not yet in field are left out.</div>
                        <div class="chart-wrap"><canvas id="delChart"></canvas></div>
                    </div>
                </div>
                <div class="col-xl-5 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card fin-chart mb-0">
                        <div class="chart-title">Revenue and Cost by Project</div>
                        <div class="chart-sub">Booked on completes, before client reconciliation</div>
                        <div class="chart-wrap"><canvas id="finChart"></canvas></div>
                    </div>
                </div>
            </div>

            <!-- PROJECT TABLE -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"> <i class="fas fa-table"></i> </div>
                        <div>
                            <h3 class="card-title">Project Performance</h3>
                            <div class="section-subtitle">Totals across each project's surveys. Click a project for its survey breakdown.</div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="projTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th>Project</th>
                                <th>Surveys</th>
                                <th>Delivery</th>
                                <th class="num">Traffic</th>
                                <th class="num">IR and LOI</th>
                                <th class="num">Revenue</th>
                                <th class="num">Margin</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                        <tfoot><tr><td>Total</td><td></td><td></td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num"></td><td></td><td></td></tr></tfoot>
                    </table>
                </div>
            </div>

            <!-- SCHEDULED -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-paper-plane"></i> </div>
                        <div>
                            <h3 class="card-title">Scheduled Deliveries</h3>
                            <div class="section-subtitle">This report sent by email with the filters saved at the time</div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="schedTable" class="table custom-table fin-table mb-0">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Frequency</th>
                                <th>Recipients</th>
                                <th>Filters</th>
                                <th>Format</th>
                                <th>Next Run</th>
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
        PROJECT MODAL
    ========================================================= -->
    <div class="modal fade" id="projModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-xl">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="projTitle">Project</h5>
                        <small class="text-muted" id="projSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="detail-grid mb-3" id="projGrid"></div>
                    <div class="section-subtitle font-weight-bold mb-2">Surveys</div>
                    <div class="table-responsive mb-3">
                        <table class="table mini-table" id="projSurveys">
                            <thead>
                                <tr>
                                    <th>Survey</th>
                                    <th>Status</th>
                                    <th class="num">Completes</th>
                                    <th class="num">Starts</th>
                                    <th class="num">Incidence</th>
                                    <th class="num">LOI</th>
                                    <th class="num">Quality Terms</th>
                                    <th class="num">Revenue</th>
                                    <th class="num">Cost</th>
                                    <th class="num">Margin</th>
                                </tr>
                            </thead>
                            <tbody></tbody>
                            <tfoot></tfoot>
                        </table>
                    </div>
                    <div class="section-subtitle font-weight-bold mb-2">Supplier Contribution</div>
                    <div class="table-responsive">
                        <table class="table mini-table" id="projSuppliers">
                            <thead>
                                <tr>
                                    <th>Supplier</th>
                                    <th class="num">Starts</th>
                                    <th class="num">Completes</th>
                                    <th class="num">Share of Completes</th>
                                    <th class="num">Conversion</th>
                                    <th class="num">Quality Terms</th>
                                    <th class="num">Cost</th>
                                    <th class="num">Average CPI</th>
                                </tr>
                            </thead>
                            <tbody></tbody>
                        </table>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm mr-auto" id="projDownload"><i class="fas fa-file-download"></i> Download</button>
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Close </button>
                    <a class="btn btn-primary btn-sm border-radius" id="projSurveysLink" href="../survey/survey-list.php"><i class="fas fa-list"></i> Open Survey List</a>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        SCHEDULE MODAL
    ========================================================= -->
    <div class="modal fade" id="schedModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="schedTitle">Schedule Report</h5>
                        <small class="text-muted">Project Reports</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label for="sName">Name <span class="text-danger">*</span></label>
                        <input id="sName" class="form-control">
                        <div class="invalid-feedback">Give the schedule a name.</div>
                    </div>
                    <div class="form-row">
                        <div class="form-group col-md-4">
                            <label for="sFreq">Frequency</label>
                            <select id="sFreq" class="custom-select">
                                <option value="daily">Daily</option>
                                <option value="weekly">Weekly</option>
                                <option value="monthly">Monthly</option>
                            </select>
                        </div>
                        <div class="form-group col-md-4" id="sDayWrap">
                            <label for="sDay" id="sDayLabel">Day</label>
                            <select id="sDay" class="custom-select"></select>
                        </div>
                        <div class="form-group col-md-4">
                            <label for="sTime">Time (IST)</label>
                            <input type="time" id="sTime" class="form-control" value="08:00">
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Send to <span class="text-danger">*</span></label>
                        <div id="sGroups"></div>
                        <input id="sEmails" class="form-control mt-2" placeholder="Other email addresses, separated by commas">
                        <div class="invalid-feedback" id="sEmailsError"></div>
                    </div>
                    <div class="form-row">
                        <div class="form-group col-md-6">
                            <label for="sFormat">Format</label>
                            <select id="sFormat" class="custom-select">
                                <option>Excel</option>
                                <option>CSV</option>
                            </select>
                        </div>
                        <div class="form-group col-md-6">
                            <label>Filters</label>
                            <div class="small" id="sFilters"></div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="sSave"> Save Schedule </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — the surveys on the Survey List, with the funnel used on Survey Performance
            In production: GET /api/reports/projects?client=&pm=&status=&from=&to= · GET/POST /api/reports/schedules
            ===================================================== */
            var TODAY = '2026-10-19', NOW = '14:00', USER = 'You';
            /* [name, client, project ID, project, external ID, country, language, CPI, LOI, IR, required, completes, devices, status, source, start, end] */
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
            /* Project ownership (Entity 4) */
            var PROJECTS = {
                'PRJ-000001': { pm: 'Priya K.', type: 'Tracker', ext: 'CNT-Q4-AUTO' },
                'PRJ-000002': { pm: 'Daniel O.', type: 'B2B', ext: 'DYN-ITDM-26' },
                'PRJ-000003': { pm: 'Priya K.', type: 'Tracker', ext: 'TOL-SNACK-W7' },
                'PRJ-000004': { pm: 'Meera J.', type: 'Healthcare', ext: 'IPS-HCP-11' },
                'PRJ-000005': { pm: 'Daniel O.', type: 'Ad hoc', ext: 'PS-STREAM-26' },
                'PRJ-000006': { pm: 'Meera J.', type: 'Ad hoc', ext: 'KAN-FINTECH' },
                'PRJ-000007': { pm: 'Priya K.', type: 'Ad hoc', ext: 'CNT-GENZ-07' },
                'PRJ-000008': { pm: 'Daniel O.', type: 'Ad hoc', ext: 'DYN-SMARTHOME' },
                'PRJ-000009': { pm: 'Priya K.', type: 'Tracker', ext: 'TOL-TRAVEL-26' },
                'PRJ-000010': { pm: 'Meera J.', type: 'Healthcare', ext: 'IPS-PJ-T2D' },
                'PRJ-000011': { pm: 'Daniel O.', type: 'Ad hoc', ext: 'PS-RETAILMEDIA' },
                'PRJ-000012': { pm: 'Meera J.', type: 'B2B', ext: 'KAN-SMB-PAY' }
            };
            /* SUR-000001 has the full sample used on Survey Details and Survey Performance */
            var FULL = {
                'SUR-000001': {
                    medianLoi: 13.4,
                    outcomes: { 'Complete': 412, 'Terminate': 980, 'Quota Full': 96, 'Quality Term': 41, 'Dropout': 210 },
                    suppliers: [['SUP-000001', 'Panel Network Global', 2.10, 870, 214, 13.1, 18], ['SUP-000002', 'Insight Supply Ltd.', 2.25, 520, 121, 14.0, 14], ['SUP-000007', 'HBG Owned Panel', 1.50, 349, 77, 13.2, 9]]
                }
            };
            var GROUPS = ['Project Managers', 'Account Owners', 'Finance', 'Leadership'];
            var SCHEDULES = [
                { id: 'SCH-0007', name: 'Weekly project delivery', freq: 'weekly', day: 1, time: '08:00', groups: ['Project Managers', 'Account Owners'], emails: [], format: 'Excel', filters: { status: 'Live' }, active: true, by: 'Priya K.', lastRun: '2026-10-19' },
                { id: 'SCH-0011', name: 'Month-end project commercials', freq: 'monthly', day: 1, time: '09:00', groups: ['Finance', 'Leadership'], emails: [], format: 'CSV', filters: {}, active: true, by: 'Anita S.', lastRun: '2026-10-01' }
            ];
            var schedSeq = 11;

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function money(v, dp) { dp = dp == null ? 0 : dp; return (v < 0 ? '-$' : '$') + Math.abs(Number(v || 0)).toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
            function pct(a, b, dp) { return b ? (a / b * 100).toFixed(dp == null ? 1 : dp) + '%' : '—'; }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function noYear(s) { return fmtDay(s).replace(/, \d{4}$/, ''); }
            function ymd(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
            function addDays(d, n) { var x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); return ymd(x); }
            function badge(s) { return '<span class="status-badge survey-' + s.toLowerCase() + '">' + s + '</span>'; }
            $('#dataStamp').text('Delivery, survey performance, revenue and cost for every project, rolled up from its surveys. Data to ' + fmtDay(TODAY) + ', ' + NOW + '. Amounts in USD.');

            /* =====================================================
            SURVEYS: the funnel and supplier split from Survey Performance
            ===================================================== */
            function funnel(sid) {
                var b = BASICS[sid];
                if (FULL[sid]) { return FULL[sid]; }
                var comp = b[11], ir = b[9], cpi = b[7], loi = b[8];
                var starts = comp ? Math.round(comp / (ir / 100 * 0.82)) : 0;
                var term = Math.round((starts - comp) * 0.72), qf = Math.round((starts - comp) * 0.08), ql = Math.round((starts - comp) * 0.04);
                var drop = Math.max(0, starts - comp - term - qf - ql);
                var supCpi = +(cpi * 0.64).toFixed(2), c1 = Math.round(comp * 0.6), s1 = Math.round(starts * 0.6), q1 = Math.round(ql * 0.6), mloi = comp ? +(loi * 1.08).toFixed(1) : null;
                return {
                    medianLoi: mloi,
                    outcomes: { 'Complete': comp, 'Terminate': term, 'Quota Full': qf, 'Quality Term': ql, 'Dropout': drop },
                    suppliers: comp || starts ? [['SUP-000001', 'Panel Network Global', supCpi, s1, c1, mloi, q1], ['SUP-000002', 'Insight Supply Ltd.', +(supCpi * 1.08).toFixed(2), starts - s1, comp - c1, mloi ? +(mloi + 0.6).toFixed(1) : null, ql - q1]] : []
                };
            }
            var SURVEYS = Object.keys(BASICS).map(function(sid) {
                var b = BASICS[sid], f = funnel(sid), starts = 0;
                $.each(f.outcomes, function(k, v) { starts += v; });
                var cost = f.suppliers.reduce(function(t, x) { return t + x[2] * x[4]; }, 0);
                return { id: sid, name: b[0], client: b[1], prj: b[2], project: b[3], ext: b[4], country: b[5], language: b[6], cpi: b[7], loi: b[8], ir: b[9], required: b[10], completes: b[11], status: b[13], source: b[14], start: b[15], end: b[16],
                    starts: starts, terms: f.outcomes['Terminate'], qterms: f.outcomes['Quality Term'], medianLoi: f.medianLoi, suppliers: f.suppliers, revenue: b[11] * b[7], cost: cost };
            });

            /* =====================================================
            PROJECTS: rolled up from their surveys
            Lifecycle (PRD 11.7): Draft, Setup, Live, Paused, Closed, Reconciliation, Archived
            ===================================================== */
            var LIFE = ['Live', 'Paused', 'Setup', 'Draft', 'Reconciliation', 'Closed', 'Archived'];
            function projectStatus(list) {
                var st = list.map(function(s) { return s.status === 'Testing' || s.status === 'Ready' ? 'Setup' : s.status; });
                for (var i = 0; i < LIFE.length; i++) { if (st.indexOf(LIFE[i]) > -1) { return LIFE[i]; } }
                return 'Draft';
            }
            var ROWS = Object.keys(PROJECTS).map(function(pid) {
                var list = SURVEYS.filter(function(s) { return s.prj === pid; }), P = PROJECTS[pid];
                var sum = function(f) { return list.reduce(function(t, s) { return t + s[f]; }, 0); };
                var loiW = list.reduce(function(t, s) { return t + (s.medianLoi ? s.medianLoi * s.completes : 0); }, 0);
                var starts = sum('starts'), completes = sum('completes');
                return {
                    id: pid, name: list[0].project, client: list[0].client, pm: P.pm, type: P.type, ext: P.ext, surveys: list,
                    countries: list.map(function(s) { return s.country; }).filter(function(c, i, a) { return a.indexOf(c) === i; }),
                    start: list.map(function(s) { return s.start; }).sort()[0], end: list.map(function(s) { return s.end; }).sort().pop(),
                    required: sum('required'), completes: completes, starts: starts, terms: sum('terms'), qterms: sum('qterms'),
                    loi: completes ? loiW / completes : null, revenue: sum('revenue'), cost: sum('cost'), estimated: list.reduce(function(t, s) { return t + s.required * s.cpi; }, 0),
                    status: projectStatus(list), live: list.filter(function(s) { return s.status === 'Live'; }).length
                };
            });
            function incidence(r) { return r.completes + r.terms ? r.completes / (r.completes + r.terms) * 100 : null; }
            function margin(r) { return r.revenue ? (r.revenue - r.cost) / r.revenue * 100 : null; }
            /* Delivery pace for live projects: share of the field period used against share of sample delivered */
            function pace(r) {
                if (r.status !== 'Live' && r.status !== 'Paused') { return ''; }
                var span = (new Date(r.end) - new Date(r.start)) / 864e5 + 1, used = (new Date(TODAY) - new Date(r.start)) / 864e5 + 1;
                var timeShare = Math.min(1, Math.max(0, used / span)), del = r.completes / r.required;
                return del + 0.1 < timeShare ? 'behind' : 'on track';
            }

            /* Filter options */
            ['Cint', 'Dynata', 'Toluna', 'PureSpectrum', 'Kantar', 'Ipsos'].forEach(function(c) { $('#clientFilter').append(new Option(c, c)); });
            ['Priya K.', 'Daniel O.', 'Meera J.'].forEach(function(p) { $('#pmFilter').append(new Option(p, p)); });
            LIFE.forEach(function(s) { $('#statusFilter').append(new Option(s, s)); });

            function overlaps(r, from, to) { return r.start <= to && r.end >= from; }
            function passes(r) {
                var c = $('#clientFilter').val(), pm = $('#pmFilter').val(), st = $('#statusFilter').val(), per = $('#periodFilter').val();
                if (c && r.client !== c) { return false; }
                if (pm && r.pm !== pm) { return false; }
                if (st && r.status !== st) { return false; }
                if (per === 'upcoming') { return r.start > TODAY; }
                if (per === 'q3' && !overlaps(r, '2026-07-01', '2026-09-30')) { return false; }
                if (/^\d{4}-\d{2}$/.test(per) && !overlaps(r, per + '-01', per + '-31')) { return false; }
                return true;
            }

            /* =====================================================
            TABLE
            ===================================================== */
            var table = $('#projTable').DataTable({
                data: ROWS,
                pageLength: 10,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[5, 'desc']],
                rowId: 'id',
                columns: [
                    { data: 'name', className: 'clickable', render: function(d, t, r) {
                        if (t !== 'display') { return t === 'filter' ? d + ' ' + r.client + ' ' + r.id + ' ' + r.ext + ' ' + r.surveys.map(function(s) { return s.id + ' ' + s.ext + ' ' + s.name; }).join(' ') : d; }
                        return '<div class="fin-name">' + esc(d) + '</div><div class="sub-value">' + esc(r.client) + ' · ' + r.id + '</div><div class="sub-value">' + esc(r.pm) + ' · ' + esc(r.type) + '</div>'; } },
                    { data: 'surveys', render: function(d, t, r) {
                        if (t !== 'display') { return d.length; }
                        return d.length + ' survey' + (d.length === 1 ? '' : 's') + '<div class="sub-value">' + r.countries.join(', ') + (r.live ? ' · ' + r.live + ' live' : '') + '</div>'; } },
                    { data: 'completes', render: function(d, t, r) {
                        var p = r.required ? d / r.required * 100 : 0;
                        if (t !== 'display') { return p; }
                        var pc = pace(r);
                        return '<strong>' + num(d) + '</strong> / ' + num(r.required) + ' <div class="sub-value d-inline">(' + p.toFixed(0) + '%)</div>' +
                            '<div class="progress progress-completes"><div class="progress-bar' + (p >= 90 ? ' near' : '') + '" style="width:' + Math.min(100, p) + '%"></div></div>' +
                            (pc ? '<div class="sub-value' + (pc === 'behind' ? ' margin-low' : '') + '">' + pc + ' · ends ' + noYear(r.end) + '</div>' : '<div class="sub-value">' + noYear(r.start) + ' to ' + noYear(r.end) + '</div>'); } },
                    { data: 'starts', className: 'num', render: function(d, t, r) {
                        if (t !== 'display') { return d; }
                        return d ? num(d) + ' starts<div class="sub-value">' + pct(r.completes, d) + ' convert</div><div class="sub-value">' + pct(r.qterms, d) + ' quality terms</div>' : '<div class="text-muted">no traffic</div>'; } },
                    { data: 'id', className: 'num', render: function(d, t, r) {
                        var ir = incidence(r), planIr = r.surveys.reduce(function(x, s) { return x + s.ir * s.required; }, 0) / r.required, planLoi = r.surveys.reduce(function(x, s) { return x + s.loi * s.required; }, 0) / r.required;
                        if (t !== 'display') { return ir == null ? -1 : ir; }
                        return (ir == null ? '<div class="text-muted">—</div>' : ir.toFixed(1) + '% · ' + r.loi.toFixed(1) + ' min') + '<div class="sub-value">planned ' + planIr.toFixed(0) + '% · ' + planLoi.toFixed(0) + ' min</div>'; } },
                    { data: 'revenue', className: 'num', render: function(d, t, r) { return t === 'display' ? '<b>' + money(d) + '</b><div class="sub-value">of ' + money(r.estimated) + ' estimated</div>' : d; } },
                    { data: 'id', className: 'num', render: function(d, t, r) {
                        var m = margin(r);
                        if (t !== 'display') { return m == null ? -999 : m; }
                        return m == null ? '<div class="text-muted">—</div>' : '<div class="' + (m < 30 ? 'margin-low' : '') + '">' + m.toFixed(1) + '%</div><div class="sub-value">cost ' + money(r.cost) + '</div>'; } },
                    { data: 'status', render: function(d, t) { return t === 'display' ? badge(d) : d; } },
                    { data: 'id', orderable: false, searchable: false, render: function() {
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                            '<button type="button" class="dropdown-item js-view"> <i class="fas fa-eye"></i> View Report</button>' +
                            '<button type="button" class="dropdown-item js-dl"><i class="fas fa-file-download"></i> Download</button></div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No projects.',
                    zeroRecords: 'No projects match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ projects',
                    infoEmpty: 'Showing 0 projects',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            $.fn.dataTable.ext.search.push(function(settings, data, index, r) { return settings.nTable.id !== 'projTable' || passes(r); });
            function visible() { return table.rows({ search: 'applied', order: 'applied' }).data().toArray(); }
            function rowOf(el) { return table.row($(el).closest('tr')).data(); }

            function redraw() { table.draw(false); var list = visible(); renderSummary(list); renderFooter(list); renderCharts(list); }
            $('#clientFilter, #pmFilter, #statusFilter, #periodFilter').on('change', redraw);
            var searchTimer;
            $('#projSearch').on('input', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { table.search(v); redraw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#projSearch').val()); redraw(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#projSearch').val(''); $('#clientFilter, #pmFilter, #statusFilter, #periodFilter').val(''); table.search(''); redraw(); });

            function totalsOf(list) {
                var t = { required: 0, completes: 0, starts: 0, terms: 0, qterms: 0, revenue: 0, cost: 0, estimated: 0, loiW: 0 };
                list.forEach(function(r) { $.each(t, function(k) { if (k !== 'loiW') { t[k] += r[k]; } }); t.loiW += (r.loi || 0) * r.completes; });
                t.loi = t.completes ? t.loiW / t.completes : null;
                return t;
            }
            function renderSummary(list) {
                var t = totalsOf(list), live = list.filter(function(r) { return r.status === 'Live'; }), behind = list.filter(function(r) { return pace(r) === 'behind'; });
                $('#sumProj').text(list.length); $('#sumProjSub').html(live.length + ' live · ' + (behind.length ? '<span class="margin-low">' + behind.length + ' behind pace</span>' : 'none behind pace'));
                $('#sumDel').text(pct(t.completes, t.required)); $('#sumDelSub').text(num(t.completes) + ' of ' + num(t.required) + ' completes · ' + num(t.required - t.completes) + ' to go');
                $('#sumRev').text(money(t.revenue)); $('#sumRevSub').text(pct(t.revenue, t.estimated, 0) + ' of ' + money(t.estimated) + ' estimated');
                var m = t.revenue ? (t.revenue - t.cost) / t.revenue * 100 : 0, low = list.filter(function(r) { var x = margin(r); return x != null && x < 30; });
                $('#sumMar').text(t.revenue ? m.toFixed(1) + '%' : '—'); $('#sumMarSub').html(money(t.revenue - t.cost) + ' gross profit' + (low.length ? ' · <span class="margin-low">' + low.length + ' under 30%</span>' : ''));
            }
            function renderFooter(list) {
                var t = totalsOf(list), f = $('#projTable tfoot td');
                f.eq(1).text(list.reduce(function(x, r) { return x + r.surveys.length; }, 0) + ' surveys');
                f.eq(2).text(num(t.completes) + ' / ' + num(t.required) + ' (' + pct(t.completes, t.required, 0) + ')');
                f.eq(3).text(num(t.starts) + ' starts'); f.eq(4).text((t.completes + t.terms ? pct(t.completes, t.completes + t.terms) : '—') + (t.loi ? ' · ' + t.loi.toFixed(1) + ' min' : ''));
                f.eq(5).text(money(t.revenue)); f.eq(6).text(t.revenue ? ((t.revenue - t.cost) / t.revenue * 100).toFixed(1) + '%' : '—');
            }

            /* =====================================================
            CHARTS
            ===================================================== */
            var delChart = null, finChart = null;
            function renderCharts(list) {
                var inField = list.filter(function(r) { return r.completes > 0; }).sort(function(a, b) { return b.required - a.required; });
                var labels = inField.map(function(r) { return r.name; });
                var delData = {
                    labels: labels,
                    datasets: [
                        { label: 'Completes', data: inField.map(function(r) { return r.completes; }), backgroundColor: '#2a9d88', borderRadius: 3, barPercentage: 0.7, categoryPercentage: 0.8, grouped: false, order: 1 },
                        { label: 'Required', data: inField.map(function(r) { return r.required; }), backgroundColor: 'rgba(32, 38, 84, .12)', borderRadius: 3, barPercentage: 0.7, categoryPercentage: 0.8, grouped: false, order: 2 }
                    ]
                };
                var byRev = inField.slice().sort(function(a, b) { return b.revenue - a.revenue; });
                var finData = {
                    labels: byRev.map(function(r) { return r.name; }),
                    datasets: [
                        { label: 'Revenue', data: byRev.map(function(r) { return Math.round(r.revenue); }), backgroundColor: '#202654', borderRadius: 3 },
                        { label: 'Cost', data: byRev.map(function(r) { return Math.round(r.cost); }), backgroundColor: '#d9a800', borderRadius: 3 }
                    ]
                };
                var tick = { font: { size: 11 }, color: '#545454' };
                var base = function(fmt) {
                    return { indexAxis: 'y', responsive: true, maintainAspectRatio: false, animation: false,
                        plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } }, tooltip: { callbacks: { label: function(c) { return c.dataset.label + ': ' + fmt(c.raw); } } } },
                        scales: { x: { beginAtZero: true, grid: { color: '#eef0f2' }, ticks: $.extend({ callback: function(v) { return fmt(v); } }, tick) }, y: { grid: { display: false }, ticks: $.extend({ autoSkip: false }, tick) } } };
                };
                if (delChart) { delChart.destroy(); } if (finChart) { finChart.destroy(); }
                delChart = new Chart(document.getElementById('delChart'), { type: 'bar', data: delData, options: base(num) });
                finChart = new Chart(document.getElementById('finChart'), { type: 'bar', data: finData, options: base(function(v) { return money(v); }) });
            }

            /* =====================================================
            PROJECT REPORT
            ===================================================== */
            var viewing = null;
            function supplierRoll(r) {
                var by = {};
                r.surveys.forEach(function(s) { s.suppliers.forEach(function(x) { var o = by[x[0]] = by[x[0]] || { id: x[0], name: x[1], starts: 0, completes: 0, q: 0, cost: 0 }; o.starts += x[3]; o.completes += x[4]; o.q += x[6]; o.cost += x[2] * x[4]; }); });
                return Object.keys(by).map(function(k) { return by[k]; }).sort(function(a, b) { return b.completes - a.completes; });
            }
            function openProject(r) {
                viewing = r;
                var m = margin(r), pc = pace(r);
                $('#projTitle').text(r.name + ' · ' + r.client);
                $('#projSub').html(r.id + ' · ' + esc(r.ext) + ' · ' + badge(r.status) + (pc ? ' <span class="' + (pc === 'behind' ? 'margin-low' : '') + '">' + pc + '</span>' : ''));
                var info = [['Project Manager', r.pm], ['Type', r.type], ['Field Dates', noYear(r.start) + ' to ' + fmtDay(r.end)], ['Countries', r.countries.join(', ')],
                    ['Delivery', num(r.completes) + ' of ' + num(r.required) + ' (' + pct(r.completes, r.required, 0) + ')'], ['Revenue', money(r.revenue) + ' of ' + money(r.estimated) + ' estimated'], ['Cost', money(r.cost)], ['Gross Margin', m == null ? 'None yet' : m.toFixed(1) + '%']];
                $('#projGrid').html(info.map(function(x) { return '<div><span>' + x[0] + ' : </span><b> ' + esc(x[1]) + '</b></div>'; }).join(''));
                $('#projSurveys tbody').html(r.surveys.map(function(s) {
                    var sm = s.revenue ? (s.revenue - s.cost) / s.revenue * 100 : null;
                    return '<tr><td><a href="../survey/survey-performance.php?id=' + s.id + '">' + esc(s.name) + '</a><span class="sub-value">' + s.id + ' · ' + s.country + ' ' + esc(s.language) + '</span></td><td>' + badge(s.status) + '</td>' +
                        '<td class="num">' + num(s.completes) + ' / ' + num(s.required) + '</td><td class="num">' + num(s.starts) + '</td><td class="num">' + (s.completes + s.terms ? pct(s.completes, s.completes + s.terms) : '—') + '</td>' +
                        '<td class="num">' + (s.medianLoi ? s.medianLoi.toFixed(1) + ' min' : '—') + '</td><td class="num">' + (s.starts ? pct(s.qterms, s.starts) : '—') + '</td>' +
                        '<td class="num">' + money(s.revenue) + '</td><td class="num">' + money(s.cost) + '</td><td class="num' + (sm != null && sm < 30 ? ' margin-low' : '') + '">' + (sm == null ? '—' : sm.toFixed(1) + '%') + '</td></tr>';
                }).join(''));
                $('#projSurveys tfoot').html('<tr><td colspan="2">Project total</td><td class="num">' + num(r.completes) + ' / ' + num(r.required) + '</td><td class="num">' + num(r.starts) + '</td><td class="num">' + (incidence(r) == null ? '—' : incidence(r).toFixed(1) + '%') + '</td><td class="num">' + (r.loi ? r.loi.toFixed(1) + ' min' : '—') + '</td><td class="num">' + (r.starts ? pct(r.qterms, r.starts) : '—') + '</td><td class="num">' + money(r.revenue) + '</td><td class="num">' + money(r.cost) + '</td><td class="num">' + (m == null ? '—' : m.toFixed(1) + '%') + '</td></tr>');
                var sups = supplierRoll(r);
                $('#projSuppliers tbody').html(sups.length ? sups.map(function(x) {
                    return '<tr><td>' + esc(x.name) + '<span class="sub-value">' + x.id + '</span></td><td class="num">' + num(x.starts) + '</td><td class="num">' + num(x.completes) + '</td><td class="num">' + pct(x.completes, r.completes, 0) + '</td><td class="num">' + pct(x.completes, x.starts) + '</td><td class="num">' + num(x.q) + '</td><td class="num">' + money(x.cost) + '</td><td class="num">' + money(x.completes ? x.cost / x.completes : 0, 2) + '</td></tr>';
                }).join('') : '<tr><td colspan="8" class="text-muted">No traffic yet. The project has not started fieldwork.</td></tr>');
                $('#projSurveysLink').attr('href', '../survey/survey-list.php?project=' + r.id);
                $('#projModal').modal('show');
            }
            $('#projTable').on('click', '.js-view', function() { openProject(rowOf(this)); });
            $('#projTable').on('click', 'tbody td.clickable', function() { var r = rowOf(this); if (r) { openProject(r); } });
            $('#projTable').on('click', '.js-dl', function() { downloadProject(rowOf(this)); });
            $('#projDownload').on('click', function() { if (viewing) { downloadProject(viewing); } });

            /* =====================================================
            EXPORTS: CSV and Excel (an HTML table Excel opens as a sheet)
            ===================================================== */
            var HEAD = ['Project ID', 'Project', 'Client', 'External ID', 'Project Manager', 'Type', 'Status', 'Surveys', 'Countries', 'Start', 'End', 'Required', 'Completes', 'Delivery %', 'Starts', 'Conversion %', 'Incidence %', 'Median LOI (min)', 'Quality Terms', 'Revenue (USD)', 'Cost (USD)', 'Margin %', 'Estimated Revenue (USD)'];
            function rowFor(r) {
                var ir = incidence(r), m = margin(r);
                return [r.id, r.name, r.client, r.ext, r.pm, r.type, r.status, r.surveys.length, r.countries.join(' '), r.start, r.end, r.required, r.completes, (r.completes / r.required * 100).toFixed(1), r.starts, r.starts ? (r.completes / r.starts * 100).toFixed(1) : '', ir == null ? '' : ir.toFixed(1), r.loi ? r.loi.toFixed(1) : '', r.qterms, r.revenue.toFixed(2), r.cost.toFixed(2), m == null ? '' : m.toFixed(1), r.estimated.toFixed(2)];
            }
            function save(blob, name) {
                var url = URL.createObjectURL(blob), link = document.createElement('a');
                link.href = url; link.download = name;
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            }
            function csv(rows, name) { save(new Blob([rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n')], { type: 'text/csv;charset=utf-8;' }), name); }
            function xls(rows, name) {
                var html = '<html><head><meta charset="utf-8"></head><body><table>' + rows.map(function(row, i) { return '<tr>' + row.map(function(v) { return (i ? '<td>' : '<th>') + esc(v) + (i ? '</td>' : '</th>'); }).join('') + '</tr>'; }).join('') + '</table></body></html>';
                save(new Blob(['﻿' + html], { type: 'application/vnd.ms-excel' }), name);
            }
            $('#exportCsv').on('click', function() { csv([HEAD].concat(visible().map(rowFor)), 'hbg-project-report-' + TODAY + '.csv'); });
            $('#exportXls').on('click', function() { xls([HEAD].concat(visible().map(rowFor)), 'hbg-project-report-' + TODAY + '.xls'); });
            function downloadProject(r) {
                var rows = [HEAD, rowFor(r), [], ['Survey ID', 'Survey', 'Country', 'Status', 'Required', 'Completes', 'Starts', 'Incidence %', 'Median LOI (min)', 'Quality Terms', 'CPI (USD)', 'Revenue (USD)', 'Cost (USD)']];
                r.surveys.forEach(function(s) { rows.push([s.id, s.name, s.country, s.status, s.required, s.completes, s.starts, s.completes + s.terms ? (s.completes / (s.completes + s.terms) * 100).toFixed(1) : '', s.medianLoi || '', s.qterms, s.cpi.toFixed(2), s.revenue.toFixed(2), s.cost.toFixed(2)]); });
                csv(rows, 'hbg-project-' + r.id + '.csv');
            }

            /* =====================================================
            SCHEDULED DELIVERIES
            ===================================================== */
            var WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            function nextRun(s) {
                var d = TODAY, after = s.time <= NOW ? 1 : 0;
                for (var i = after; i < 40; i++) {
                    var x = addDays(TODAY, i), dt = new Date(x + 'T00:00:00');
                    if (s.freq === 'daily' || (s.freq === 'weekly' && dt.getDay() === s.day) || (s.freq === 'monthly' && dt.getDate() === s.day)) { return x; }
                }
                return d;
            }
            function freqText(s) { return s.freq === 'daily' ? 'Daily' : (s.freq === 'weekly' ? 'Every ' + WEEKDAYS[s.day] : 'Monthly on day ' + s.day) + ', ' + s.time; }
            function filterText(f) {
                var parts = [];
                if (f.period) { parts.push($('#periodFilter option[value="' + f.period + '"]').text()); }
                if (f.client) { parts.push(f.client); } if (f.pm) { parts.push(f.pm); } if (f.status) { parts.push(f.status + ' projects'); } if (f.search) { parts.push('"' + f.search + '"'); }
                return parts.length ? parts.join(' · ') : 'All projects';
            }
            function renderSchedules() {
                $('#schedTable tbody').html(SCHEDULES.length ? SCHEDULES.map(function(s) {
                    return '<tr data-id="' + s.id + '"><td><div class="fin-name">' + esc(s.name) + '</div><div class="sub-value">' + s.id + ' · ' + esc(s.by) + '</div></td><td class="small">' + freqText(s) + '</td>' +
                        '<td class="small">' + esc(s.groups.concat(s.emails).join(', ')) + '</td><td class="small">' + esc(filterText(s.filters)) + '</td><td class="small">' + s.format + '</td>' +
                        '<td class="small">' + (s.active ? fmtDay(nextRun(s)) : '<div class="text-muted">paused</div>') + (s.lastRun ? '<div class="sub-value">last sent ' + noYear(s.lastRun) + '</div>' : '') + '</td>' +
                        '<td><div class="status-badge ' + (s.active ? 'survey-live">Active' : 'survey-paused">Paused') + '</div></td>' +
                        '<td><div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                        '<button type="button" class="dropdown-item js-sch" data-act="apply"><i class="fas fa-filter"></i> Apply Its Filters</button>' +
                        '<button type="button" class="dropdown-item js-sch" data-act="edit"><i class="fas fa-pen"></i> Edit</button>' +
                        '<button type="button" class="dropdown-item js-sch" data-act="toggle"><i class="fas fa-' + (s.active ? 'pause' : 'play') + '"></i> ' + (s.active ? 'Pause' : 'Resume') + '</button>' +
                        '<button type="button" class="dropdown-item js-sch" data-act="run"><i class="fas fa-paper-plane"></i> Send Now</button>' +
                        '<button type="button" class="dropdown-item text-danger js-sch" data-act="delete"><i class="fas fa-trash"></i> Delete</button></div></div></td></tr>';
                }).join('') : '<tr><td colspan="8" class="text-center text-muted small">No scheduled deliveries. Use Schedule Report to add one.</td></tr>');
            }
            function currentFilters() {
                var f = {};
                [['period', '#periodFilter'], ['client', '#clientFilter'], ['pm', '#pmFilter'], ['status', '#statusFilter'], ['search', '#projSearch']].forEach(function(x) { var v = $.trim($(x[1]).val()); if (v) { f[x[0]] = v; } });
                return f;
            }
            $('#sGroups').html(GROUPS.map(function(g, i) { return '<div class="custom-control custom-checkbox custom-control-inline"><input type="checkbox" class="custom-control-input js-grp" id="grp' + i + '" value="' + g + '"><label class="custom-control-label" for="grp' + i + '">' + g + '</label></div>'; }).join(''));
            function fillDays() {
                var f = $('#sFreq').val();
                $('#sDayWrap').toggle(f !== 'daily');
                $('#sDayLabel').text(f === 'weekly' ? 'Day of week' : 'Day of month');
                $('#sDay').html(f === 'weekly' ? WEEKDAYS.map(function(d, i) { return '<option value="' + i + '">' + d + '</option>'; }).join('') : Array.apply(null, { length: 28 }).map(function(x, i) { return '<option value="' + (i + 1) + '">' + (i + 1) + '</option>'; }).join(''));
            }
            $('#sFreq').on('change', fillDays);
            var editing = null, draftFilters = {};
            function openSchedule(s) {
                editing = s || null;
                draftFilters = s ? s.filters : currentFilters();
                $('#schedTitle').text(s ? 'Edit Schedule' : 'Schedule Report');
                $('#schedModal .is-invalid').removeClass('is-invalid');
                $('#sName').val(s ? s.name : 'Project report'); $('#sFreq').val(s ? s.freq : 'weekly'); fillDays(); $('#sDay').val(s ? s.day : 1); $('#sTime').val(s ? s.time : '08:00');
                $('.js-grp').each(function() { this.checked = s ? s.groups.indexOf(this.value) > -1 : this.value === 'Project Managers'; });
                $('#sEmails').val(s ? s.emails.join(', ') : ''); $('#sFormat').val(s ? s.format : 'Excel');
                $('#sFilters').text(filterText(draftFilters) + (s ? '' : ' (the filters on screen now)'));
                $('#schedModal').modal('show');
            }
            $('#scheduleBtn').on('click', function() { openSchedule(null); });
            $('#sName, #sEmails').on('input', function() { $(this).removeClass('is-invalid'); });
            $('#sSave').on('click', function() {
                var name = $.trim($('#sName').val()), groups = $('.js-grp:checked').map(function() { return this.value; }).get();
                var emails = $.trim($('#sEmails').val()) ? $('#sEmails').val().split(',').map(function(e) { return $.trim(e); }).filter(Boolean) : [];
                var bad = emails.filter(function(e) { return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); });
                $('#sName').toggleClass('is-invalid', !name);
                $('#sEmailsError').text(bad.length ? 'Check ' + bad.join(', ') + '.' : 'Pick a group or enter at least one email address.');
                $('#sEmails').toggleClass('is-invalid', bad.length > 0 || (!groups.length && !emails.length));
                if (!name || bad.length || (!groups.length && !emails.length)) { return; }
                var data = { name: name, freq: $('#sFreq').val(), day: +$('#sDay').val(), time: $('#sTime').val() || '08:00', groups: groups, emails: emails, format: $('#sFormat').val(), filters: draftFilters };
                /* In production: POST or PUT /api/reports/schedules */
                if (editing) { $.extend(editing, data); } else { schedSeq += 1; SCHEDULES.push($.extend({ id: 'SCH-' + ('0000' + schedSeq).slice(-4), active: true, by: USER, lastRun: '' }, data)); }
                $('#schedModal').modal('hide');
                renderSchedules();
            });
            $('#schedTable').on('click', '.js-sch', function() {
                var id = $(this).closest('tr').data('id'), s = SCHEDULES.filter(function(x) { return x.id === id; })[0], k = $(this).data('act');
                if (k === 'edit') { openSchedule(s); return; }
                if (k === 'toggle') { s.active = !s.active; }
                if (k === 'run') { s.lastRun = TODAY; }
                if (k === 'delete') { if (!window.confirm('Delete the schedule "' + s.name + '"? Its recipients stop getting this report.')) { return; } SCHEDULES.splice(SCHEDULES.indexOf(s), 1); }
                if (k === 'apply') {
                    var f = s.filters;
                    $('#periodFilter').val(f.period || ''); $('#clientFilter').val(f.client || ''); $('#pmFilter').val(f.pm || ''); $('#statusFilter').val(f.status || ''); $('#projSearch').val(f.search || ''); table.search(f.search || '');
                    redraw(); $('html, body').animate({ scrollTop: 0 }, 200);
                }
                renderSchedules();
            });

            /* Deep links: ?client=Toluna, ?pm=Priya%20K., ?status=Live, ?id=PRJ-000003 */
            var params = new URLSearchParams(window.location.search);
            if (params.get('client')) { $('#clientFilter').val(params.get('client')); }
            if (params.get('pm')) { $('#pmFilter').val(params.get('pm')); }
            if (params.get('status')) { $('#statusFilter').val(params.get('status')); }
            redraw(); renderSchedules();
            var hit = params.get('id') && ROWS.filter(function(r) { return r.id === params.get('id'); })[0];
            if (hit) { openProject(hit); }
        });
    </script>

<?php include("../footer.php") ?>
