<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list survey-details">

            <!-- CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-poll-h"></i> </div>
                        <div>
                            <div class="survey-title-row">
                                <h6 class="client-name mb-0"><span id="hdrName"></span> <span id="hdrStatus"></span></h6>
                            </div>
                            <div class="client-meta survey-meta-line" id="hdrMeta"></div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <a href="survey-list.php" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-arrow-left"></i> Back to Surveys
                        </a>
                        <a href="#" id="cloneLink" class="btn btn-light-custom btn-sm mr-2">
                            <i class="far fa-copy"></i> Clone
                        </a>
                        <div class="btn-group mr-2">
                            <button type="button" class="btn btn-light-custom btn-sm dropdown-toggle" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false" id="statusMenuBtn">
                                <i class="fas fa-exchange-alt"></i> Change Status
                            </button>
                            <div class="dropdown-menu dropdown-menu-right" id="statusMenu"></div>
                        </div>
                        <a href="#" id="editLink" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-pen"></i> Edit Configuration
                        </a>
                    </div>
                </div>
            </div>

            <!-- SUMMARY CARDS -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Completes </div>
                            <div class="summary-value" id="sumCompletes"> 0 </div>
                            <div class="summary-change" id="sumCompletesSub"></div>
                            <div class="progress progress-completes"><div class="progress-bar" id="sumCompletesBar" style="width:0%"></div></div>
                            <div class="summary-icon primary"><i class="fas fa-check-double"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Conversion </div>
                            <div class="summary-value" id="sumConv"> 0% </div>
                            <div class="summary-change" id="sumConvSub"></div>
                            <div class="summary-icon green"><i class="fas fa-random"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Margin </div>
                            <div class="summary-value" id="sumMargin"> $0 </div>
                            <div class="summary-change" id="sumMarginSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-dollar-sign"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Field Window </div>
                            <div class="summary-value" id="sumDays"> — </div>
                            <div class="summary-change" id="sumDaysSub"></div>
                            <div class="summary-icon danger"><i class="far fa-calendar-alt"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- TABS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <ul class="nav detail-tabs" role="tablist">
                    <li class="nav-item"><a class="nav-link active" data-toggle="tab" href="#tabOverview" role="tab">Overview</a></li>
                    <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabTargeting" role="tab">Targeting &amp; Qualifications <span class="count" id="cntQuals">0</span></a></li>
                    <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabQuotas" role="tab">Quotas <span class="count" id="cntQuotas">0</span></a></li>
                    <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabSuppliers" role="tab">Suppliers <span class="count" id="cntSuppliers">0</span></a></li>
                    <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabPerformance" role="tab" id="perfTabLink">Performance</a></li>
                    <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabActivity" role="tab">Activity</a></li>
                </ul>

                <div class="tab-content">

                    <!-- OVERVIEW (PRD 10.7 Survey attributes) -->
                    <div class="tab-pane fade show active" id="tabOverview" role="tabpanel">
                        <div class="detail-block-title">Survey Details</div>
                        <div class="detail-grid" id="gridDetails"></div>

                        <div class="detail-block-title">Specifications</div>
                        <div class="detail-grid" id="gridSpecs"></div>

                        <div class="detail-block-title">Survey URLs</div>
                        <div id="urlList"></div>

                        <div class="detail-block-title">HBG Redirect Endpoints</div>
                        <div id="redirectList"></div>

                        <div class="detail-block-title">Record</div>
                        <div class="detail-grid" id="gridRecord"></div>
                    </div>

                    <!-- TARGETING -->
                    <div class="tab-pane fade" id="tabTargeting" role="tabpanel">
                        <div class="tab-toolbar">
                            <div><div class="tab-title">Survey Qualifications</div><div class="tab-sub">Screening conditions mapped to the HBG qualification master</div></div>
                            <a href="#" class="btn btn-light-custom btn-sm js-manage" data-page="targeting-qualifications.php"><i class="fas fa-bullseye"></i> Manage Targeting</a>
                        </div>
                        <div class="table-responsive">
                            <table class="table detail-table">
                                <thead><tr><th>Qualification</th><th>Code</th><th>Operator</th><th>Allowed Values</th><th>Required</th><th>Source</th></tr></thead>
                                <tbody id="qualBody"></tbody>
                            </table>
                        </div>
                    </div>

                    <!-- QUOTAS -->
                    <div class="tab-pane fade" id="tabQuotas" role="tabpanel">
                        <div class="tab-toolbar">
                            <div><div class="tab-title">Quotas</div><div class="tab-sub">Targets, current counts and remaining completes per segment</div></div>
                            <a href="#" class="btn btn-light-custom btn-sm js-manage" data-page="quota-management.php"><i class="fas fa-chart-pie"></i> Manage Quotas</a>
                        </div>
                        <div class="table-responsive">
                            <table class="table detail-table">
                                <thead><tr><th>Quota</th><th>Type</th><th>Target</th><th>Current</th><th>Remaining</th><th>Fill</th><th>Hard / Soft</th><th>Status</th></tr></thead>
                                <tbody id="quotaBody"></tbody>
                            </table>
                        </div>
                    </div>

                    <!-- SUPPLIERS (PRD 10.23 Supplier Allocation) -->
                    <div class="tab-pane fade" id="tabSuppliers" role="tabpanel">
                        <div class="tab-toolbar">
                            <div><div class="tab-title">Supplier Allocation</div><div class="tab-sub">Only these suppliers can see and send traffic to this survey</div></div>
                            <a href="#" class="btn btn-light-custom btn-sm js-manage" data-page="supplier-eligibility.php"><i class="fas fa-truck"></i> Manage Suppliers</a>
                        </div>
                        <div class="table-responsive">
                            <table class="table detail-table">
                                <thead><tr><th>Supplier</th><th>Status</th><th>Supplier CPI</th><th>Allocation</th><th>Traffic Cap</th><th>Daily Cap</th><th>Priority</th><th>Starts</th><th>Completes</th><th>Conversion</th><th>Cost</th><th>Margin</th></tr></thead>
                                <tbody id="supplierBody"></tbody>
                            </table>
                        </div>
                        <div class="small text-muted mt-2" id="excludedNote"></div>
                    </div>

                    <!-- PERFORMANCE -->
                    <div class="tab-pane fade" id="tabPerformance" role="tabpanel">
                        <div class="tab-toolbar">
                            <div><div class="tab-title">Survey Performance</div><div class="tab-sub">Traffic, outcomes and commercials to date</div></div>
                            <a href="#" class="btn btn-light-custom btn-sm js-manage" data-page="survey-performance.php"><i class="fas fa-chart-line"></i> Full Performance Report</a>
                        </div>
                        <div class="row" id="perfKpis"></div>
                        <div class="row">
                            <div class="col-lg-8 mb-3 mb-lg-0">
                                <div class="chart-card">
                                    <div class="chart-title">Daily Starts and Completes</div>
                                    <div class="chart-sub">Last 14 days in field</div>
                                    <div class="chart-wrap"><canvas id="trendChart" aria-label="Daily starts and completes" role="img"></canvas></div>
                                </div>
                            </div>
                            <div class="col-lg-4">
                                <div class="chart-card">
                                    <div class="chart-title">Outcomes</div>
                                    <div class="chart-sub">Share of all starts, by HBG status</div>
                                    <table class="table detail-table" id="outcomeTable">
                                        <thead><tr><th>Status</th><th class="text-right">Count</th><th style="width:45%">Share</th></tr></thead>
                                        <tbody></tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- ACTIVITY (PRD 11.8.1 Survey Version History) -->
                    <div class="tab-pane fade" id="tabActivity" role="tabpanel">
                        <div class="tab-toolbar">
                            <div><div class="tab-title">Activity &amp; Version History</div><div class="tab-sub">Configuration, API, pricing and status changes</div></div>
                            <div class="btn-group activity-filter" role="group">
                                <button type="button" class="btn btn-light-custom btn-sm active" data-filter="">All</button>
                                <button type="button" class="btn btn-light-custom btn-sm" data-filter="status">Status</button>
                                <button type="button" class="btn btn-light-custom btn-sm" data-filter="config">Configuration</button>
                                <button type="button" class="btn btn-light-custom btn-sm" data-filter="api">API</button>
                                <button type="button" class="btn btn-light-custom btn-sm" data-filter="pricing">Pricing</button>
                            </div>
                        </div>
                        <ul class="activity-list" id="activityList"></ul>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        STATUS CONFIRMATION MODAL
    ========================================================= -->
    <div class="modal fade" id="statusModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="statusModalTitle">Change Survey Status</h5>
                        <small class="text-muted">Survey lifecycle changes are audited.</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <p id="statusMessage" class="mb-3"> </p>
                    <div class="form-group">
                        <label style="font-size:12px;color:#59637a;"> Reason </label>
                        <textarea id="statusReason" class="form-control" rows="3" style="height:auto" placeholder="Enter reason for this status change..."></textarea>
                    </div>
                    <div class="alert alert-warning mb-0" style="border:1px solid #e5eaf0;font-size:11px;"> <i class="fas fa-info-circle mr-1"></i> In production this action should check <strong>Survey.Activate</strong> / <strong>Survey.Edit</strong> permission and write an immutable audit record. </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-light-custom" data-dismiss="modal"> Cancel </button>
                    <button id="confirmStatusChange" class="btn btn-primary border-radius"> Confirm </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO)
            In production: GET /api/surveys/{id}?include=qualifications,quotas,allocations,performance,activity
            Basic records match the rows on survey-list.php.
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
            /* Full record for SUR-000001; other surveys get a derived demo record */
            var FULL = {
                'SUR-000001': {
                    audience: 'Adults 25–54 planning to buy a new car in the next 12 months',
                    liveUrl: 'https://surveys.cint-example.com/start/88412031?rid=[RID]',
                    testUrl: 'https://surveys.cint-example.com/test/88412031?rid=[RID]',
                    params: 'rid=[RID] · psid=[SUPPLIER_ID]',
                    lastSynced: '2026-10-19 06:05', created: '2026-10-01 09:12 by API (Cint · Exchange API v2)', modified: '2026-10-17 14:40 by Priya K.', version: 6,
                    quals: [
                        ['Age', 'QUAL_AGE', 'Between', ['25 – 54'], true, 'API · Cint 42'],
                        ['Gender', 'QUAL_GENDER', 'Is any of', ['Male', 'Female'], true, 'API · Cint 43'],
                        ['Purchase Intent (Custom)', 'QUAL_PURCHASE_INTENT', 'Is any of', ['Next 3 months', 'Next 6 months', 'Next 12 months'], true, 'Manual'],
                        ['Household Income', 'QUAL_HH_INCOME', 'Is none of', ['Under $25K'], false, 'Manual']
                    ],
                    quotas: [
                        ['Male', 'Gender', 250, 198, 'Hard'], ['Female', 'Gender', 250, 214, 'Hard'],
                        ['25–34', 'Age', 170, 152, 'Soft'], ['35–44', 'Age', 170, 160, 'Soft'], ['45–54', 'Age', 160, 100, 'Soft']
                    ],
                    suppliers: [
                        ['SUP-000001', 'Panel Network Global', 'Active', 2.10, 50, 1500, 300, 1, 870, 214],
                        ['SUP-000002', 'Insight Supply Ltd.', 'Active', 2.25, 30, 900, 200, 2, 520, 121],
                        ['SUP-000007', 'HBG Owned Panel', 'Active', 1.50, 20, 600, 150, 3, 349, 77]
                    ],
                    excluded: ['Mobile Pulse (SUP-000005)'],
                    outcomes: { 'Complete': 412, 'Terminate': 980, 'Quota Full': 96, 'Quality Term': 41, 'Dropout': 210 },
                    medianLoi: 13.4,
                    daily: { starts: [96, 118, 124, 131, 109, 88, 140, 152, 147, 133, 120, 102, 95, 84], completes: [21, 27, 30, 33, 25, 20, 34, 38, 36, 33, 30, 24, 23, 28] },
                    activity: [
                        ['status', 'fa-play', 'Status changed', 'Priya K.', '2026-10-17 14:40', '<del>Paused</del> → <ins>Live</ins>', 'Quota fix confirmed by client'],
                        ['config', 'fa-chart-pie', 'Quota updated', 'Priya K.', '2026-10-17 14:32', 'Female target <del>230</del> → <ins>250</ins>', ''],
                        ['status', 'fa-pause', 'Status changed', 'System', '2026-10-17 09:05', '<del>Live</del> → <ins>Paused</ins>', 'Female quota reached 100% (hard cap)'],
                        ['pricing', 'fa-dollar-sign', 'Client CPI changed', 'Mark T.', '2026-10-12 11:20', '<del>$3.00</del> → <ins>$3.25</ins>', 'IR lower than bid (28% vs 35%)'],
                        ['api', 'fa-sync-alt', 'API update received', 'Cint · Exchange API v2', '2026-10-12 11:02', 'Expected IR <del>35%</del> → <ins>28%</ins>', ''],
                        ['config', 'fa-truck', 'Supplier allocation added', 'Sarah L.', '2026-10-05 16:45', '<ins>HBG Owned Panel</ins> at 20%, CPI $1.50', ''],
                        ['status', 'fa-play', 'Status changed', 'Mark T.', '2026-10-02 08:00', '<del>Ready</del> → <ins>Live</ins>', 'Test completes verified'],
                        ['config', 'fa-exchange-alt', 'Qualification mapping changed', 'Alex R.', '2026-10-01 15:10', 'Cint 1249 → <ins>QUAL_PURCHASE_INTENT</ins>', ''],
                        ['api', 'fa-cloud-download-alt', 'Survey ingested', 'Cint · Exchange API v2', '2026-10-01 09:12', 'Created as <ins>Draft</ins> with 2 qualifications and 2 quotas', '']
                    ]
                }
            };
            var COUNTRY_NAMES = { US: 'United States', CA: 'Canada', UK: 'United Kingdom', DE: 'Germany', IN: 'India', AU: 'Australia', FR: 'France', SG: 'Singapore', JP: 'Japan', MX: 'Mexico' };
            var NEXT_STATUS = {
                'Draft': ['Testing'], 'Testing': ['Ready', 'Draft'], 'Ready': ['Live', 'Testing'], 'Live': ['Paused', 'Closed'],
                'Paused': ['Live', 'Closed'], 'Closed': ['Reconciliation'], 'Reconciliation': ['Archived'], 'Archived': []
            };
            var STATUS_ICON = { 'Draft': 'fa-pen', 'Testing': 'fa-vial', 'Ready': 'fa-check', 'Live': 'fa-play', 'Paused': 'fa-pause', 'Closed': 'fa-stop', 'Reconciliation': 'fa-balance-scale', 'Archived': 'fa-archive' };
            var STATUS_TEXT = { 'Live': 'text-success', 'Paused': 'text-warning', 'Closed': 'text-danger', 'Archived': 'text-muted' };
            /* Redirect host: set to the HBG Connect respondent endpoint */
            var REDIRECT_BASE = '<?php echo $base_url; ?>r/';
            var TODAY = new Date('2026-10-19T00:00:00');

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function money(v, dp) { return '$' + Number(v).toLocaleString(undefined, { minimumFractionDigits: dp == null ? 2 : dp, maximumFractionDigits: dp == null ? 2 : dp }); }
            function num(v) { return Number(v).toLocaleString(); }
            function pct(a, b, dp) { return b ? (a / b * 100).toFixed(dp == null ? 1 : dp) + '%' : '—'; }
            function badge(s) { return '<span class="status-badge survey-' + s.toLowerCase() + '">' + s + '</span>'; }
            function fmtDate(d) { var x = new Date(d + 'T00:00:00'); return x.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }

            /* Build a demo record for surveys without a full sample */
            function derive(id, b) {
                var comp = b[11], req = b[10], ir = b[9];
                var starts = comp ? Math.round(comp / (ir / 100 * 0.82)) : 0;
                var term = Math.round((starts - comp) * 0.72), qf = Math.round((starts - comp) * 0.08), ql = Math.round((starts - comp) * 0.04);
                var drop = Math.max(0, starts - comp - term - qf - ql);
                var supCpi = +(b[7] * 0.64).toFixed(2);
                var c1 = Math.round(comp * 0.6), s1 = Math.round(starts * 0.6);
                var daily = { starts: [], completes: [] };
                for (var i = 0; i < 14; i++) {
                    var w = comp ? 1 + 0.25 * Math.sin(i * 0.9) : 0;
                    daily.starts.push(Math.round(starts / 14 * w)); daily.completes.push(Math.round(comp / 14 * w));
                }
                var slug = id.replace('SUR-', '');
                return {
                    audience: '—', liveUrl: 'https://client-survey.example.com/s/' + slug + '?rid=[RID]', testUrl: 'https://client-survey.example.com/s/' + slug + '?rid=[RID]&test=1',
                    params: 'rid=[RID] · psid=[SUPPLIER_ID]', lastSynced: b[14] === 'API' ? '2026-10-19 06:04' : '—',
                    created: fmtDate(b[15]) + ' by ' + (b[14] === 'API' ? 'API' : 'Sarah L.'), modified: '2026-10-18 10:15 by Mark T.', version: 2,
                    quals: [['Age', 'QUAL_AGE', 'Between', ['18 – 65'], true, b[14] === 'API' ? 'API' : 'Manual'], ['Gender', 'QUAL_GENDER', 'Is any of', ['Male', 'Female'], true, b[14] === 'API' ? 'API' : 'Manual']],
                    quotas: [['Male', 'Gender', Math.ceil(req / 2), Math.ceil(comp / 2), 'Hard'], ['Female', 'Gender', Math.floor(req / 2), Math.floor(comp / 2), 'Hard']],
                    suppliers: [['SUP-000001', 'Panel Network Global', 'Active', supCpi, 60, req * 4, Math.round(req / 2), 1, s1, c1],
                        ['SUP-000002', 'Insight Supply Ltd.', 'Active', +(supCpi * 1.08).toFixed(2), 40, req * 3, Math.round(req / 3), 2, starts - s1, comp - c1]],
                    excluded: [],
                    outcomes: { 'Complete': comp, 'Terminate': term, 'Quota Full': qf, 'Quality Term': ql, 'Dropout': drop },
                    medianLoi: comp ? +(b[8] * 1.08).toFixed(1) : null, daily: daily,
                    activity: [['status', STATUS_ICON[b[13]], 'Status changed', 'Mark T.', '2026-10-18 10:15', 'Now <ins>' + b[13] + '</ins>', ''],
                        [b[14] === 'API' ? 'api' : 'config', b[14] === 'API' ? 'fa-cloud-download-alt' : 'fa-plus', b[14] === 'API' ? 'Survey ingested' : 'Survey created', b[14] === 'API' ? b[1] + ' API' : 'Sarah L.', b[15] + ' 09:00', 'Created as <ins>Draft</ins>', '']]
                };
            }

            /* =====================================================
            LOAD
            ===================================================== */
            var params = new URLSearchParams(window.location.search);
            var id = BASICS[params.get('id')] ? params.get('id') : 'SUR-000001';
            var b = BASICS[id];
            var S = $.extend({
                id: id, name: b[0], client: b[1], projectId: b[2], project: b[3], extId: b[4], country: b[5], language: b[6],
                cpi: b[7], loi: b[8], ir: b[9], required: b[10], completes: b[11], devices: b[12], status: b[13], source: b[14], start: b[15], end: b[16]
            }, FULL[id] || derive(id, b));
            S.starts = 0; $.each(S.outcomes, function(k, v) { S.starts += v; });
            S.cost = 0; $.each(S.suppliers, function(i, x) { S.cost += x[3] * x[9]; });
            S.revenue = S.cpi * S.completes;

            /* =====================================================
            HEADER & SUMMARY
            ===================================================== */
            function renderHeader() {
                document.title = S.name + ' | Survey Details';
                $('#hdrName').text(S.name);
                $('#hdrStatus').html(badge(S.status));
                $('#hdrMeta').html('<span><i class="fas fa-fingerprint mr-1"></i> ' + S.id + '</span><span><i class="fas fa-user-tie mr-1"></i> ' + esc(S.client) + '</span><span><i class="fas fa-briefcase mr-1"></i>' + esc(S.projectId + ' · ' + S.project) + '</span><span><i class="fas fa-globe mr-1"></i>' + S.country + ' · ' + esc(S.language) + '</span><span><i class="fas fa-plug mr-1"></i>' + S.source + '</span>');
                $('#cloneLink').attr('href', 'create-survey.php?mode=clone&from=' + S.id);
                $('#editLink').attr('href', 'survey-configuration.php?id=' + S.id);
                $('.js-manage').each(function() { $(this).attr('href', $(this).data('page') + '?id=' + S.id); });

                var next = NEXT_STATUS[S.status];
                $('#statusMenuBtn').prop('disabled', !next.length);
                $('#statusMenu').html(next.map(function(n) {
                    return '<button class="dropdown-item change-status ' + (STATUS_TEXT[n] || '') + '" data-to="' + n + '"> <i class="fas ' + STATUS_ICON[n] + '"></i> Move to ' + n + ' </button>';
                }).join(''));
            }
            function renderSummary() {
                var p = S.required ? Math.min(100, Math.round(S.completes / S.required * 100)) : 0;
                $('#sumCompletes').text(num(S.completes));
                $('#sumCompletesSub').text('of ' + num(S.required) + ' required (' + p + '%)');
                $('#sumCompletesBar').css('width', p + '%').toggleClass('near', p >= 90);
                $('#sumConv').text(pct(S.completes, S.starts));
                $('#sumConvSub').text(num(S.starts) + ' starts · bid IR ' + S.ir + '%');
                var m = S.revenue - S.cost;
                $('#sumMargin').text(money(m, 0));
                $('#sumMarginSub').attr('class', 'summary-change ' + (m > 0 ? 'text-success' : 'text-muted')).text(S.revenue ? pct(m, S.revenue) + ' of ' + money(S.revenue, 0) + ' revenue' : 'No completes yet');
                var start = new Date(S.start + 'T00:00:00'), end = new Date(S.end + 'T00:00:00');
                var left = Math.ceil((end - TODAY) / 86400000), toStart = Math.ceil((start - TODAY) / 86400000);
                if (toStart > 0) { $('#sumDays').text(toStart + ' days'); $('#sumDaysSub').attr('class', 'summary-change').text('until field start on ' + fmtDate(S.start)); }
                else if (left >= 0) { $('#sumDays').text(left + ' days left'); $('#sumDaysSub').attr('class', 'summary-change' + (left <= 5 ? ' text-danger' : '')).text('ends ' + fmtDate(S.end)); }
                else { $('#sumDays').text('Ended'); $('#sumDaysSub').attr('class', 'summary-change').text(fmtDate(S.start) + ' – ' + fmtDate(S.end)); }
            }

            /* =====================================================
            OVERVIEW
            ===================================================== */
            function item(k, v, muted) { return '<div class="detail-item"><div class="k">' + k + '</div><div class="v' + (muted ? ' muted' : '') + '">' + v + '</div></div>'; }
            function devices(d) {
                return '<span class="device-icons">' + [['D', 'fa-desktop', 'Desktop'], ['M', 'fa-mobile-alt', 'Mobile'], ['T', 'fa-tablet-alt', 'Tablet']].map(function(x) {
                    return '<i class="fas ' + x[1] + (d.indexOf(x[0]) > -1 ? ' on' : '') + '" title="' + x[2] + '"></i>';
                }).join('') + '</span>';
            }
            function urlRow(label, url) {
                return '<div class="redirect-row"><span class="redirect-label">' + label + '</span><div class="input-group input-group-sm"><input class="form-control" readonly value="' + esc(url) + '">' +
                    '<div class="input-group-append"><button type="button" class="btn btn-outline-theme btn-copy" title="Copy"><i class="far fa-copy"></i></button></div></div></div>';
            }
            function renderOverview() {
                $('#gridDetails').html([
                    item('HBG Survey ID', S.id), item('External Client Survey ID', esc(S.extId)), item('Client', esc(S.client)),
                    item('Project', '<a href="../project/project-details.php?id=' + S.projectId + '">' + esc(S.projectId + ' · ' + S.project) + '</a>'),
                    item('Country', esc(COUNTRY_NAMES[S.country] || S.country) + ' (' + S.country + ')'), item('Language', esc(S.language)),
                    item('Start Date', fmtDate(S.start)), item('End Date', fmtDate(S.end)), item('Status', badge(S.status))
                ].join(''));
                $('#gridSpecs').html([
                    item('Client CPI', money(S.cpi) + ' USD'), item('Expected LOI', S.loi + ' min'), item('Expected IR', S.ir + '%'),
                    item('Required Completes', num(S.required)), item('Device Requirements', devices(S.devices)),
                    item('Target Audience', esc(S.audience), true)
                ].join(''));
                $('#urlList').html(urlRow('Live URL', S.liveUrl) + urlRow('Test URL', S.testUrl) +
                    '<div class="small text-muted">Entry parameters: <code>' + esc(S.params) + '</code></div>');
                $('#redirectList').html([['Complete', 'complete'], ['Terminate', 'terminate'], ['Quota Full', 'quotafull'], ['Quality Term', 'quality']].map(function(o) {
                    return urlRow(o[0], REDIRECT_BASE + o[1] + '?sid=' + S.id + '&rid=[RID]');
                }).join(''));
                $('#gridRecord').html([
                    item('Source', S.source), item('Last Synced', esc(S.lastSynced)), item('Created', esc(S.created), true),
                    item('Last Modified', esc(S.modified), true), item('Configuration Version', 'v' + S.version)
                ].join(''));
            }
            $(document).on('click', '.btn-copy', function() {
                var $btn = $(this), val = $btn.closest('.input-group').find('input').val();
                var done = function() { $btn.html('<i class="fas fa-check"></i>'); setTimeout(function() { $btn.html('<i class="far fa-copy"></i>'); }, 1200); };
                if (navigator.clipboard) { navigator.clipboard.writeText(val).then(done, done); }
                else { $btn.closest('.input-group').find('input').select(); document.execCommand('copy'); done(); }
            });

            /* =====================================================
            TARGETING, QUOTAS, SUPPLIERS
            ===================================================== */
            function renderTables() {
                $('#cntQuals').text(S.quals.length);
                $('#qualBody').html(S.quals.map(function(q) {
                    return '<tr><td><strong>' + esc(q[0]) + '</strong></td><td><code>' + q[1] + '</code></td><td>' + q[2] + '</td>' +
                        '<td class="wrap">' + q[3].map(function(a) { return '<span class="answer-chip">' + esc(a) + '</span>'; }).join('') + '</td>' +
                        '<td>' + (q[4] ? '<i class="fas fa-check text-success"></i> Yes' : '<span class="text-muted">No</span>') + '</td><td>' + esc(q[5]) + '</td></tr>';
                }).join('') || '<tr><td colspan="6" class="text-center text-muted">No qualifications</td></tr>');

                $('#cntQuotas').text(S.quotas.length);
                $('#quotaBody').html(S.quotas.map(function(q) {
                    var p = q[2] ? Math.round(q[3] / q[2] * 100) : 0, rem = Math.max(0, q[2] - q[3]);
                    var full = p >= 100, cls = full ? 'full' : (p >= 90 ? 'near' : '');
                    var st = full ? (q[4] === 'Hard' ? '<span class="status-badge survey-closed">Closed</span>' : '<span class="status-badge survey-paused">Over target</span>')
                        : '<span class="status-badge survey-live">Open</span>';
                    return '<tr><td><strong>' + esc(q[0]) + '</strong></td><td>' + q[1] + '</td><td>' + num(q[2]) + '</td><td>' + num(q[3]) + '</td><td>' + num(rem) + '</td>' +
                        '<td>' + p + '%<div class="progress quota-bar"><div class="progress-bar ' + cls + '" style="width:' + Math.min(100, p) + '%"></div></div></td>' +
                        '<td>' + q[4] + '</td><td>' + st + '</td></tr>';
                }).join('') || '<tr><td colspan="8" class="text-center text-muted">No quotas</td></tr>');

                $('#cntSuppliers').text(S.suppliers.length);
                $('#supplierBody').html(S.suppliers.map(function(x) {
                    var cost = x[3] * x[9], rev = S.cpi * x[9];
                    return '<tr><td><a href="../supplier/supplier-details.php?id=' + x[0] + '"><strong>' + esc(x[1]) + '</strong></a><div class="sub-value">' + x[0] + '</div></td>' +
                        '<td><span class="status-badge survey-live">' + x[2] + '</span></td><td>' + money(x[3]) + '</td><td>' + x[4] + '%</td>' +
                        '<td>' + num(x[5]) + '</td><td>' + num(x[6]) + '</td><td>' + x[7] + '</td><td>' + num(x[8]) + '</td><td>' + num(x[9]) + '</td>' +
                        '<td>' + pct(x[9], x[8]) + '</td><td>' + money(cost, 0) + '</td><td class="' + (rev - cost > 0 ? 'text-success' : 'text-muted') + '">' + (x[9] ? pct(rev - cost, rev) : '—') + '</td></tr>';
                }).join('') || '<tr><td colspan="12" class="text-center text-muted">No suppliers allocated</td></tr>');
                $('#excludedNote').html(S.excluded.length ? '<i class="fas fa-ban mr-1"></i> Excluded: ' + S.excluded.map(esc).join(', ') : '');
            }

            /* =====================================================
            PERFORMANCE
            ===================================================== */
            function renderPerformance() {
                var o = S.outcomes, term = o['Terminate'] || 0;
                var actualIr = S.completes + term ? S.completes / (S.completes + term) * 100 : 0;
                var kpis = [
                    ['Starts', num(S.starts), 'all supplier traffic'],
                    ['Completes', num(S.completes), pct(S.completes, S.required, 0) + ' of target'],
                    ['Conversion', pct(S.completes, S.starts), 'completes / starts'],
                    ['Actual IR', S.starts ? actualIr.toFixed(1) + '%' : '—', 'bid ' + S.ir + '%'],
                    ['Median LOI', S.medianLoi ? S.medianLoi + ' min' : '—', 'bid ' + S.loi + ' min'],
                    ['Revenue', money(S.revenue, 0), money(S.cpi) + ' CPI'],
                    ['Supplier Cost', money(S.cost, 0), S.completes ? money(S.cost / S.completes) + ' avg CPI' : '—'],
                    ['Margin', money(S.revenue - S.cost, 0), S.revenue ? pct(S.revenue - S.cost, S.revenue) : '—']
                ];
                $('#perfKpis').html(kpis.map(function(k) { return '<div class="col-md-3 mb-3"><div class="endpoint-box"><div class="mapping-label">' + k[0] + '</div><div class="summary-value">' + k[1] + '</div><div class="s">' + k[2] + '</div></div></div>'; }).join(''));
                $('#outcomeTable tbody').html($.map(o, function(v, k) {
                    var p = S.starts ? v / S.starts * 100 : 0;
                    return '<tr><td>' + k + '</td><td class="text-right">' + num(v) + '</td><td><div class="d-flex align-items-center"><div class="progress quota-bar flex-fill mt-0 mr-2" style="min-width:60px"><div class="progress-bar" style="width:' + p + '%;background:#3f4bb0"></div></div><span class="small">' + p.toFixed(1) + '%</span></div></td></tr>';
                }).join(''));
            }
            var trendChart = null;
            function drawTrend() {
                if (trendChart || typeof Chart === 'undefined') {
                    if (typeof Chart === 'undefined') { $('#trendChart').replaceWith('<div class="text-muted small">Chart.js is not loaded.</div>'); }
                    return;
                }
                var labels = [];
                for (var i = 13; i >= 0; i--) { var d = new Date(TODAY); d.setDate(d.getDate() - i); labels.push(d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })); }
                var line = function(label, data, color) {
                    return { label: label, data: data, borderColor: color, backgroundColor: color, borderWidth: 2, tension: 0.3, pointRadius: 0, pointHoverRadius: 5, pointHitRadius: 12 };
                };
                trendChart = new Chart(document.getElementById('trendChart'), {
                    type: 'line',
                    data: { labels: labels, datasets: [line('Starts', S.daily.starts, '#3f4bb0'), line('Completes', S.daily.completes, '#2a9d88')] },
                    options: {
                        responsive: true, maintainAspectRatio: false,
                        interaction: { mode: 'index', intersect: false },
                        plugins: { tooltip: { backgroundColor: '#202654', padding: 10, boxPadding: 4 } },
                        scales: {
                            x: { grid: { display: false }, ticks: { color: '#8a8b8b', font: { size: 11 }, maxRotation: 0, autoSkipPadding: 12 } },
                            y: { beginAtZero: true, border: { display: false }, grid: { color: '#eef0f2' }, ticks: { color: '#8a8b8b', font: { size: 11 }, maxTicksLimit: 5 } }
                        }
                    }
                });
            }
            /* Chart.js needs a visible canvas, so draw on first open of the tab */
            $('#perfTabLink').on('shown.bs.tab', drawTrend);

            /* =====================================================
            ACTIVITY
            ===================================================== */
            function renderActivity(filter) {
                $('#activityList').html(S.activity.filter(function(a) { return !filter || a[0] === filter; }).map(function(a) {
                    return '<li class="activity-item"><div class="activity-icon ' + a[0] + '"><i class="fas ' + a[1] + '"></i></div>' + '<div>' + '<div class="activity-title">' + esc(a[2]) + '</div><div class="activity-desc">' + esc(a[4]) + ' · ' + esc(a[3]) + '</div>' +
                        '<div class="a-change">' + a[5] + '</div>' + (a[6] ? '<div class="a-meta mt-1"><i class="far fa-comment-alt mr-1"></i>' + esc(a[6]) + '</div>' : '') + '</div>' + '</li>';
                }).join('') || '<li class="text-muted small">No activity of this type.</li>');
            }
            $('.activity-filter').on('click', '.btn', function() {
                $(this).addClass('active').siblings().removeClass('active');
                renderActivity($(this).data('filter'));
            });

            /* =====================================================
            SURVEY STATUS
            ===================================================== */
            var pendingTo = null;
            $(document).on('click', '.change-status', function() {
                pendingTo = $(this).data('to');
                $('#statusModalTitle').text('Move Survey to ' + pendingTo);
                $('#statusMessage').html('Are you sure you want to move <strong>' + esc(S.name) + '</strong> (' + S.id + ') from ' + badge(S.status) + ' to ' + badge(pendingTo) + '?');
                $('#statusReason').val('');
                $('#statusModal').modal('show');
            });
            $('#confirmStatusChange').on('click', function() {
                if (!pendingTo) { return; }
                var reason = $('#statusReason').val().trim();
                if (!reason) { $('#statusReason').focus(); return; }
                /*
                * DEMO ONLY. In production:
                * POST /api/surveys/{id}/status  { status, reason }
                * Backend must enforce RBAC, validate lifecycle rules,
                * notify allocated suppliers and create an audit record.
                */
                var from = S.status;
                S.status = pendingTo;
                S.activity.unshift(['status', STATUS_ICON[pendingTo], 'Status changed', 'You', 'Just now', '<del>' + from + '</del> → <ins>' + pendingTo + '</ins>', reason]);
                renderHeader(); renderOverview();
                renderActivity($('.activity-filter .active').data('filter'));
                $('#statusModal').modal('hide');
                pendingTo = null;
            });

            renderHeader(); renderSummary(); renderOverview(); renderTables(); renderPerformance(); renderActivity('');
            /* Open a tab from the URL hash, e.g. survey-details.php?id=SUR-000001#tabQuotas */
            if (location.hash && $('.detail-tabs a[href="' + location.hash + '"]').length) { $('.detail-tabs a[href="' + location.hash + '"]').tab('show'); }
        });
    </script>

<?php include("../footer.php") ?>
