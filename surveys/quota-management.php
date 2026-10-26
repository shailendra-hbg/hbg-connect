<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list create-survey quota-management">

            <!-- CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-chart-pie"></i> </div>
                        <div>
                            <div class="survey-title-row">
                                <h6 class="client-name mb-0">Quota Management <span id="hdrStatus"></span></h6>
                            </div>
                            <div class="client-meta survey-meta-line" id="hdrMeta"></div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <a href="#" id="backLink" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-arrow-left"></i> Back to Details
                        </a>
                        <button type="button" class="btn btn-light-custom btn-sm mr-2 js-discard" disabled>
                            <i class="fas fa-undo"></i> Discard Changes
                        </button>
                        <button type="button" class="btn btn-primary border-radius btn-sm js-save" disabled>
                            <i class="far fa-save"></i> Save Quotas
                        </button>
                    </div>
                </div>
            </div>

            <!-- SUMMARY CARDS (PRD 11.10.1 Quota Summary) -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Total Quota </div>
                            <div class="summary-value" id="sumTotal"> 0 </div>
                            <div class="summary-change" id="sumTotalSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-check-double"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Open Quotas </div>
                            <div class="summary-value" id="sumOpen"> 0 </div>
                            <div class="summary-change" id="sumOpenSub"></div>
                            <div class="summary-icon green"><i class="fas fa-door-open"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Nearing Full </div>
                            <div class="summary-value" id="sumNear"> 0 </div>
                            <div class="summary-change" id="sumNearSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-hourglass-half"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Full / Closed </div>
                            <div class="summary-value" id="sumFull"> 0 </div>
                            <div class="summary-change" id="sumFullSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-lock"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="row">
                <div class="col-xl-9 col-lg-8">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <ul class="nav detail-tabs" role="tablist">
                            <li class="nav-item"><a class="nav-link active" data-toggle="tab" href="#tabQuotas" role="tab">Quotas <span class="count" id="cntQuotas">0</span></a></li>
                            <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabInterlock" role="tab">Interlocked</a></li>
                            <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabSuppliers" role="tab">Supplier Quotas</a></li>
                            <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabPacing" role="tab">Daily Pacing</a></li>
                            <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabSync" role="tab">Sync &amp; Alerts <span class="count" id="cntAlerts">0</span></a></li>
                            <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabHistory" role="tab">History</a></li>
                        </ul>

                        <div class="tab-content">

                            <!-- QUOTAS (Total + Demographic + Hard/Soft) -->
                            <div class="tab-pane fade show active" id="tabQuotas" role="tabpanel">
                                <div class="total-quota">
                                    <div><div class="tq-label">Total Quota</div><div class="tq-value" id="tqValue"></div></div>
                                    <div class="tq-bar"><div class="d-flex justify-content-between small mb-1"><span id="tqLeft"></span><span id="tqPct"></span></div><div class="progress"><div class="progress-bar" id="tqBar"></div></div></div>
                                    <div><a href="#" id="editTotalLink" class="small">Change in Survey Configuration</a></div>
                                </div>
                                <div class="tab-toolbar">
                                    <div><div class="tab-title">Demographic Quotas</div><div class="tab-sub">Hard quotas stop entries when full. Soft quotas only warn.</div></div>
                                    <button type="button" class="btn btn-primary border-radius btn-sm" id="addQuotaBtn"><i class="fas fa-plus"></i> Add Quota</button>
                                </div>
                                <div id="quotaGroups"></div>
                            </div>

                            <!-- INTERLOCKED -->
                            <div class="tab-pane fade" id="tabInterlock" role="tabpanel">
                                <div class="tab-toolbar">
                                    <div><div class="tab-title">Interlocked Quotas</div><div class="tab-sub" id="ilSub">Targets for combinations of two quota types</div></div>
                                    <button type="button" class="btn btn-light-custom btn-sm" id="removeInterlock" style="display:none"><i class="fas fa-trash-alt"></i> Remove Interlock</button>
                                </div>
                                <div id="interlockArea"></div>
                            </div>

                            <!-- SUPPLIER QUOTAS -->
                            <div class="tab-pane fade" id="tabSuppliers" role="tabpanel">
                                <div class="tab-toolbar">
                                    <div><div class="tab-title">Supplier Quotas</div><div class="tab-sub">Maximum completes each allocated supplier can deliver to this survey</div></div>
                                    <a href="#" class="btn btn-light-custom btn-sm" id="supplierLink"><i class="fas fa-truck"></i> Supplier Eligibility</a>
                                </div>
                                <div class="table-responsive">
                                    <table class="table repeat-table">
                                        <thead><tr><th>Supplier</th><th>Allocation</th><th>Completes Cap</th><th>Achieved</th><th>Remaining</th><th style="width:22%">Fill</th><th>Status</th></tr></thead>
                                        <tbody id="supplierBody"></tbody>
                                    </table>
                                </div>
                                <div class="small mt-2" id="supplierNote"></div>
                            </div>

                            <!-- PACING -->
                            <div class="tab-pane fade" id="tabPacing" role="tabpanel">
                                <div class="tab-toolbar">
                                    <div><div class="tab-title">Daily / Pacing Quotas</div><div class="tab-sub">Spread completes across the field window</div></div>
                                </div>
                                <div class="form-row">
                                    <div class="col-md-3 col-6 form-group">
                                        <label class="small font-weight-bold" for="paceMode">Pacing</label>
                                        <select id="paceMode" class="custom-select custom-select-sm">
                                            <option value="even">Even across field days</option>
                                            <option value="asap">As fast as possible</option>
                                            <option value="custom">Fixed daily target</option>
                                        </select>
                                    </div>
                                    <div class="col-md-3 col-6 form-group">
                                        <label class="small font-weight-bold" for="paceDaily">Daily Target</label>
                                        <div class="input-group"><input type="number" id="paceDaily" class="form-control" min="0"><div class="input-group-append"><span class="input-group-text">completes</span></div></div>
                                    </div>
                                    <div class="col-md-3 col-6 form-group">
                                        <label class="small font-weight-bold" for="paceHourly">Hourly Limit</label>
                                        <div class="input-group"><input type="number" id="paceHourly" class="form-control" min="0" placeholder="No limit"><div class="input-group-append"><span class="input-group-text">completes</span></div></div>
                                    </div>
                                    <div class="col-md-3 col-6 form-group">
                                        <label class="small font-weight-bold">Needed per Day</label>
                                        <div class="form-control readonly-id" id="paceNeeded" style="background:#f7f8fa;padding:8px 12px;"></div>
                                    </div>
                                </div>
                                <div class="small text-muted mb-3" id="paceHelp"></div>
                                <div class="pace-legend"><span class="sw" style="background:#2a9d88"></span>Completes at or under target <span class="sw" style="background:#3f4bb0"></span>Over target <span class="tick"></span>Daily target</div>
                                <ul class="pace-list" id="paceList"></ul>
                            </div>

                            <!-- SYNC & ALERTS -->
                            <div class="tab-pane fade" id="tabSync" role="tabpanel">
                                <div class="row">
                                    <div class="col-lg-6 mb-3 mb-lg-0">
                                        <div class="tab-title mb-2">Quota Synchronization</div>
                                        <div id="syncArea"></div>
                                    </div>
                                    <div class="col-lg-6">
                                        <div class="tab-title mb-2">Quota Alerts</div>
                                        <div id="alertList"></div>
                                        <hr>
                                        <div class="toggle-row">
                                            <div><div class="t-title">Nearing full threshold</div><div class="t-desc">Default warning level for new quotas. Each quota can override it.</div>
                                                <div class="t-extra"><input type="number" id="alertNear" class="form-control form-control-sm" min="50" max="99"> % of target</div></div>
                                        </div>
                                        <div class="toggle-row">
                                            <div><div class="t-title">Alert when a quota closes unexpectedly</div><div class="t-desc">For example when the client API closes a quota that HBG still shows as open.</div></div>
                                            <div class="custom-control custom-switch"><input type="checkbox" class="custom-control-input" id="alertClose"><label class="custom-control-label" for="alertClose" style="min-height:1.25rem;min-width:1px"></label></div>
                                        </div>
                                        <div class="toggle-row">
                                            <div><div class="t-title">Alert on sync failure</div><div class="t-desc">Raises an alert after two failed quota syncs in a row.</div></div>
                                            <div class="custom-control custom-switch"><input type="checkbox" class="custom-control-input" id="alertSync"><label class="custom-control-label" for="alertSync" style="min-height:1.25rem;min-width:1px"></label></div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- HISTORY -->
                            <div class="tab-pane fade" id="tabHistory" role="tabpanel">
                                <div class="tab-toolbar">
                                    <div><div class="tab-title">Quota History</div><div class="tab-sub">Target changes, status changes and count corrections</div></div>
                                    <a href="#" class="btn btn-light-custom btn-sm" id="activityLink2"><i class="fas fa-history"></i> All Survey Activity</a>
                                </div>
                                <ul class="activity-list" id="historyList"></ul>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- RIGHT: CHANGES -->
                <div class="col-xl-3 col-lg-4">
                    <div class="summary-sticky">
                        <div class="card payslip-card position-relative flex-fill p-3">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <h3 class="card-title mb-0">Unsaved Changes</h3>
                                <span class="version-pill" id="versionPill">v1</span>
                            </div>
                            <div id="changeArea"><div class="changes-empty">No changes yet.</div></div>
                            <div class="form-group mt-3 mb-2">
                                <label for="versionNote" style="font-size:12px;color:#59637a;">Change note <span class="text-danger">*</span></label>
                                <textarea id="versionNote" class="form-control" rows="2" style="height:auto" placeholder="Why are you changing the quotas?"></textarea>
                                <div class="invalid-feedback">Add a short note for the quota history.</div>
                            </div>
                            <button type="button" class="btn btn-primary border-radius btn-block js-save" disabled><i class="far fa-save"></i> Save Quotas</button>
                            <div class="save-flash mt-2" id="saveFlash"></div>
                            <div class="alert alert-warning mt-3 mb-0" style="border:1px solid #e5eaf0;font-size:11px;"> <i class="fas fa-info-circle mr-1"></i> Routing reads quota availability on every entry, so saved changes apply straight away. In production this needs <strong>Survey.Edit</strong> permission. </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        ADD / EDIT QUOTA MODAL
    ========================================================= -->
    <div class="modal fade" id="quotaModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <form id="quotaForm" novalidate>
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="quotaModalTitle">Add Quota</h5>
                        <small class="text-muted">A target for one segment of respondents</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body form-section">
                    <div class="form-row">
                        <div class="col-md-6 form-group">
                            <label for="qType">Quota Type <span class="req">*</span></label>
                            <select id="qType" class="custom-select" required></select>
                        </div>
                        <div class="col-md-6 form-group">
                            <label for="qName">Quota Name <span class="req">*</span></label>
                            <input id="qName" class="form-control" required maxlength="40" placeholder="e.g. Female">
                            <div class="invalid-feedback">Enter a name.</div>
                        </div>
                        <div class="col-md-12 form-group">
                            <label for="qCond">Condition <span class="req">*</span></label>
                            <input id="qCond" class="form-control" required maxlength="120" placeholder="e.g. Gender is Female">
                            <small class="form-text text-muted">Uses the survey's qualifications. Add the qualification first in Targeting &amp; Qualifications if it is missing.</small>
                            <div class="invalid-feedback">Describe who counts toward this quota.</div>
                        </div>
                        <div class="col-md-4 col-6 form-group">
                            <label for="qTarget">Target <span class="req">*</span></label>
                            <input type="number" id="qTarget" class="form-control" required min="1">
                            <div class="invalid-feedback">Enter a target above 0.</div>
                        </div>
                        <div class="col-md-4 col-6 form-group">
                            <label for="qFlag">Hard / Soft</label>
                            <select id="qFlag" class="custom-select"><option>Hard</option><option>Soft</option></select>
                        </div>
                        <div class="col-md-4 form-group">
                            <label for="qWarn">Warn at</label>
                            <div class="input-group"><input type="number" id="qWarn" class="form-control" min="50" max="99"><div class="input-group-append"><span class="input-group-text">%</span></div></div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="submit" class="btn btn-primary btn-sm border-radius" id="quotaSubmit"> Add Quota </button>
                </div>
                </form>
            </div>
        </div>
    </div>

    <!-- =========================================================
        SAVE CONFIRMATION MODAL
    ========================================================= -->
    <div class="modal fade" id="saveModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="saveModalTitle">Save Quotas</h5>
                        <small class="text-muted">Quota changes are audited.</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <ul class="change-list mb-3" id="saveModalList"></ul>
                    <div id="saveModalWarn"></div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button id="confirmSave" class="btn btn-primary btn-sm border-radius"> Save </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO)
            In production: GET /api/surveys/{id}/quotas?include=interlocks,suppliers,pacing,sync,alerts,history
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
            var FULL = {
                'SUR-000001': {
                    version: 9,
                    quotas: [
                        { id: 'Q1', name: 'Male', type: 'Gender', cond: 'Gender is Male', target: 250, achieved: 198, flag: 'Hard', warn: 90, closed: false, source: 'API', extId: 'CNT-Q-55120' },
                        { id: 'Q2', name: 'Female', type: 'Gender', cond: 'Gender is Female', target: 250, achieved: 214, flag: 'Hard', warn: 90, closed: false, source: 'API', extId: 'CNT-Q-55121' },
                        { id: 'Q3', name: '25–34', type: 'Age', cond: 'Age 25–34', target: 170, achieved: 152, flag: 'Soft', warn: 90, closed: false, source: 'HBG' },
                        { id: 'Q4', name: '35–44', type: 'Age', cond: 'Age 35–44', target: 170, achieved: 160, flag: 'Soft', warn: 90, closed: false, source: 'HBG' },
                        { id: 'Q5', name: '45–54', type: 'Age', cond: 'Age 45–54', target: 160, achieved: 100, flag: 'Soft', warn: 90, closed: false, source: 'HBG' },
                        { id: 'Q6', name: 'Northeast', type: 'Region', cond: 'Region is Northeast', target: 100, achieved: 88, flag: 'Hard', warn: 90, closed: false, source: 'API', extId: 'CNT-Q-55130' },
                        { id: 'Q7', name: 'Midwest', type: 'Region', cond: 'Region is Midwest', target: 110, achieved: 95, flag: 'Hard', warn: 90, closed: false, source: 'API', extId: 'CNT-Q-55131' },
                        { id: 'Q8', name: 'South', type: 'Region', cond: 'Region is South', target: 170, achieved: 141, flag: 'Hard', warn: 90, closed: false, source: 'API', extId: 'CNT-Q-55132' },
                        { id: 'Q9', name: 'West', type: 'Region', cond: 'Region is West', target: 120, achieved: 88, flag: 'Hard', warn: 90, closed: false, source: 'API', extId: 'CNT-Q-55133' }
                    ],
                    interlock: { rowType: 'Gender', colType: 'Age', cells: {
                        'Male|25–34': [85, 70], 'Male|35–44': [85, 80], 'Male|45–54': [80, 48],
                        'Female|25–34': [85, 82], 'Female|35–44': [85, 80], 'Female|45–54': [80, 52] } },
                    suppliers: [['SUP-000001', 'Panel Network Global', 50, 250, 214], ['SUP-000002', 'Insight Supply Ltd.', 30, 150, 121], ['SUP-000007', 'HBG Owned Panel', 20, 100, 77]],
                    pacing: { mode: 'even', daily: 30, hourly: 6, days: [['13 Oct', 34], ['14 Oct', 38], ['15 Oct', 36], ['16 Oct', 33], ['17 Oct', 30], ['18 Oct', 24], ['19 Oct', 28]] },
                    alerts: { near: 90, close: true, sync: true },
                    sync: { last: '2026-10-19 06:05', interval: '15 minutes', errors: [['2026-10-18 22:40', 'Cint quota endpoint returned 503. Retried at 22:45 and succeeded.']] },
                    history: [
                        ['config', 'fa-chart-pie', 'Quota target changed', 'Priya K.', '2026-10-17 14:32', 'Female <del>230</del> → <ins>250</ins>', 'Client approved extra female completes'],
                        ['status', 'fa-lock', 'Quota closed', 'System', '2026-10-17 09:05', 'Female <ins>Full</ins> at 230 / 230', 'Hard quota reached; survey auto-paused'],
                        ['api', 'fa-sync-alt', 'Quota added by API', 'Cint · Exchange API v2', '2026-10-06 10:20', '<ins>Region</ins> quotas (4) synced from client', ''],
                        ['config', 'fa-pen', 'Count corrected', 'Sarah L.', '2026-10-05 11:00', 'Male achieved <del>64</del> → <ins>62</ins>', '2 completes reversed after quality review'],
                        ['config', 'fa-plus', 'Quotas created', 'Mark T.', '2026-10-01 15:30', '<ins>Age</ins> quotas (3) added as Soft', '']
                    ]
                }
            };
            var TYPES = ['Gender', 'Age', 'Region', 'Household Income', 'Education', 'Device', 'Custom'];
            var READ_ONLY = ['Closed', 'Reconciliation', 'Archived'];

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function badge(s) { return '<span class="status-badge survey-' + s.toLowerCase() + '">' + s + '</span>'; }

            /* =====================================================
            LOAD
            ===================================================== */
            var params = new URLSearchParams(window.location.search);
            var id = BASICS[params.get('id')] ? params.get('id') : 'SUR-000001';
            var b = BASICS[id];
            var S = { id: id, name: b[0], client: b[1], required: b[10], completes: b[11], status: b[13], source: b[14], start: b[15], end: b[16] };
            function derive() {
                var t = S.required, a = S.completes;
                return {
                    version: 2,
                    quotas: [
                        { id: 'Q1', name: 'Male', type: 'Gender', cond: 'Gender is Male', target: Math.ceil(t / 2), achieved: Math.ceil(a / 2), flag: 'Hard', warn: 90, closed: false, source: S.source === 'API' ? 'API' : 'HBG' },
                        { id: 'Q2', name: 'Female', type: 'Gender', cond: 'Gender is Female', target: Math.floor(t / 2), achieved: Math.floor(a / 2), flag: 'Hard', warn: 90, closed: false, source: S.source === 'API' ? 'API' : 'HBG' }
                    ],
                    interlock: null,
                    suppliers: [['SUP-000001', 'Panel Network Global', 60, Math.round(t * 0.6), Math.round(a * 0.6)], ['SUP-000002', 'Insight Supply Ltd.', 40, Math.round(t * 0.4), a - Math.round(a * 0.6)]],
                    pacing: { mode: 'even', daily: Math.ceil(t / 20), hourly: '', days: [] },
                    alerts: { near: 90, close: true, sync: S.source === 'API' },
                    sync: S.source === 'API' ? { last: '2026-10-19 06:04', interval: '15 minutes', errors: [] } : null,
                    history: [['config', 'fa-plus', 'Quotas created', 'Sarah L.', S.start + ' 09:00', '<ins>Gender</ins> quotas (2) added', '']]
                };
            }
            var D = $.extend(true, {}, FULL[id] || derive());
            var version = D.version;
            var readOnly = READ_ONLY.indexOf(S.status) > -1;
            var nextId = D.quotas.length + 1;

            document.title = 'Quotas · ' + S.name + ' | HBG Connect';
            $('#hdrStatus').html(badge(S.status));
            $('#hdrMeta').html('<span><i class="fas fa-fingerprint mr-1"></i>' + S.id + '</span><span><i class="fas fa-briefcase mr-1"></i>' + esc(S.name) + '</span><span><i class="fas fa-user-tie mr-1"></i>' + esc(S.client) + '</span><span><i class="fas fa-plug mr-1"></i>' + S.source + '</span>');
            $('#backLink').attr('href', 'survey-details.php?id=' + S.id);
            $('#editTotalLink').attr('href', 'survey-configuration.php?id=' + S.id + '#secSpecs');
            $('#supplierLink').attr('href', 'supplier-eligibility.php?id=' + S.id);
            $('#activityLink2').attr('href', 'survey-activity.php?id=' + S.id);
            $('#versionPill').text('v' + version);
            $.each(TYPES, function(i, t) { $('#qType').append(new Option(t, t)); });

            /* =====================================================
            STATUS RULES (PRD 11.10.1 Hard / Soft Quotas)
            ===================================================== */
            function qStatus(q) {
                var pct = q.target ? q.achieved / q.target * 100 : 0;
                if (q.closed) { return { key: 'closed', label: 'Closed', open: false }; }
                if (q.achieved >= q.target) {
                    return q.flag === 'Hard' ? { key: 'full', label: 'Full', open: false } : { key: 'over', label: q.achieved > q.target ? 'Over target' : 'At target', open: true };
                }
                if (pct >= q.warn) { return { key: 'near', label: 'Nearing full', open: true }; }
                return { key: 'open', label: 'Open', open: true };
            }
            function bar(achieved, target) {
                var p = target ? Math.round(achieved / target * 100) : 0;
                var cls = p >= 100 ? 'full' : (p >= 90 ? 'near' : '');
                return '<div class="d-flex align-items-center"><div class="progress quota-bar flex-fill mt-0 mr-2"><div class="progress-bar ' + cls + '" style="width:' + Math.min(100, p) + '%"></div></div><span class="small">' + p + '%</span></div>';
            }
            function groups() {
                var g = {};
                $.each(D.quotas, function(i, q) { (g[q.type] = g[q.type] || []).push(q); });
                return g;
            }

            /* =====================================================
            RENDER: QUOTAS TAB
            ===================================================== */
            function renderQuotas() {
                var t = S.required, a = S.completes, p = t ? Math.round(a / t * 100) : 0;
                $('#tqValue').text(num(a) + ' / ' + num(t));
                $('#tqLeft').text(num(Math.max(0, t - a)) + ' remaining');
                $('#tqPct').text(p + '%');
                $('#tqBar').css('width', Math.min(100, p) + '%');
                $('#cntQuotas').text(D.quotas.length);
                var g = groups();
                $('#quotaGroups').html($.map(g, function(list, type) {
                    var sumT = list.reduce(function(s, q) { return s + (+q.target || 0); }, 0);
                    var sumA = list.reduce(function(s, q) { return s + q.achieved; }, 0);
                    var diff = sumT - t;
                    var sumTxt = 'Targets ' + num(sumT) + ' of ' + num(t) + ' total' + (diff === 0 ? ' <i class="fas fa-check text-success"></i>' : ' <span class="text-danger">(' + (diff > 0 ? num(diff) + ' over' : num(-diff) + ' short') + ')</span>') + ' · achieved ' + num(sumA);
                    return '<div class="quota-group"><div class="quota-group-head"><span class="g-title">' + esc(type) + '</span><span class="g-sum">' + sumTxt + '</span></div>' +
                        '<div class="table-responsive"><table class="table repeat-table"><thead><tr><th>Quota</th><th>Target</th><th>Achieved</th><th style="width:16%">Fill</th><th>Hard / Soft</th><th>Warn at</th><th>Status</th><th></th></tr></thead><tbody>' +
                        list.map(function(q) {
                            var st = qStatus(q);
                            return '<tr data-q="' + q.id + '"><td><div class="q-name font-weight-bold">' + esc(q.name) + '</div><div class="cond">' + esc(q.cond) + '</div><span class="src-pill">' + q.source + (q.extId ? ' · ' + esc(q.extId) : '') + '</span></td>' +
                                '<td><input type="number" class="form-control form-control-sm target-input q-target" min="1" value="' + esc(q.target) + '"></td>' +
                                '<td>' + num(q.achieved) + '<div class="sub-value">' + num(Math.max(0, q.target - q.achieved)) + ' left</div></td><td>' + bar(q.achieved, q.target) + '</td>' +
                                '<td><select class="custom-select custom-select-sm q-flag" style="width:80px"><option' + (q.flag === 'Hard' ? ' selected' : '') + '>Hard</option><option' + (q.flag === 'Soft' ? ' selected' : '') + '>Soft</option></select></td>' +
                                '<td><div class="input-group input-group-sm flex-nowrap warn-group"><input type="number" class="form-control warn-input q-warn" min="50" max="99" value="' + esc(q.warn) + '"><div class="input-group-append"><span class="input-group-text">%</span></div></div></td>' +
                                '<td><span class="status-badge q-' + st.key + '">' + st.label + '</span></td>' +
                                '<td class="text-right text-nowrap">' +
                                '<div class="btn-group"><button type="button" class="btn action-btn btn-sm dropdown-toggle" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"></button><div class="dropdown-menu dropdown-menu-right">' +
                                '<button type="button" class="dropdown-item q-edit"><i class="fas fa-pen"></i> Edit Quota</button>' +
                                (q.closed ? '<button type="button" class="dropdown-item text-success q-toggle"><i class="fas fa-lock-open"></i> Reopen Quota</button>' : '<button type="button" class="dropdown-item text-warning q-toggle"><i class="fas fa-lock"></i> Close Quota</button>') +
                                '<div class="dropdown-divider"></div><button type="button" class="dropdown-item text-danger q-delete"><i class="fas fa-trash-alt"></i> Delete Quota</button></div></div></td></tr>';
                        }).join('') + '</tbody></table></div></div>';
                }).join('') || '<div class="text-muted small p-3">No quotas. The total quota is the only cap.</div>');
            }

            /* =====================================================
            RENDER: INTERLOCKED
            ===================================================== */
            function renderInterlock() {
                var g = groups(), il = D.interlock;
                if (il && (!g[il.rowType] || !g[il.colType])) { D.interlock = il = null; }
                $('#removeInterlock').toggle(!!il && !readOnly);
                if (!il) {
                    var types = Object.keys(g).filter(function(t) { return g[t].length > 1; });
                    $('#ilSub').text('Targets for combinations of two quota types, such as Age × Gender');
                    if (types.length < 2) { $('#interlockArea').html('<div class="text-muted small">Add at least two quota types with two or more quotas each to build an interlock.</div>'); return; }
                    var opts = types.map(function(t) { return '<option>' + esc(t) + '</option>'; }).join('');
                    $('#interlockArea').html('<div class="form-row align-items-end"><div class="col-md-4 mb-2"><label class="small font-weight-bold">Rows</label><select id="ilRow" class="custom-select custom-select-sm">' + opts + '</select></div>' +
                        '<div class="col-md-4 mb-2"><label class="small font-weight-bold">Columns</label><select id="ilCol" class="custom-select custom-select-sm">' + opts + '</select></div>' +
                        '<div class="col-md-4 mb-2"><button type="button" class="btn btn-primary border-radius btn-sm btn-block" id="ilCreate"' + (readOnly ? ' disabled' : '') + '><i class="fas fa-th"></i> Build Interlock</button></div></div>' +
                        '<div class="small text-muted">Cell targets start proportional to each quota\'s share of the total. Adjust them after building.</div>');
                    $('#ilCol').val(types[1]);
                    return;
                }
                var rows = g[il.rowType], cols = g[il.colType];
                $('#ilSub').text(il.rowType + ' × ' + il.colType + '. Row and column totals should match the single quotas.');
                var colT = {}, colA = {};
                var body = rows.map(function(r) {
                    var rt = 0, ra = 0;
                    var cells = cols.map(function(c) {
                        var cell = il.cells[r.name + '|' + c.name] || [0, 0];
                        rt += +cell[0] || 0; ra += cell[1];
                        colT[c.name] = (colT[c.name] || 0) + (+cell[0] || 0); colA[c.name] = (colA[c.name] || 0) + cell[1];
                        return '<td><input type="number" class="form-control form-control-sm cell-target il-target" min="0" data-cell="' + esc(r.name + '|' + c.name) + '" value="' + esc(cell[0]) + '"><div class="cell-meta">' + num(cell[1]) + ' achieved</div>' + bar(cell[1], +cell[0]) + '</td>';
                    }).join('');
                    return '<tr><th>' + esc(r.name) + '</th>' + cells + '<td class="total-col"><span class="' + (rt !== +r.target ? 'mismatch' : '') + '">' + num(rt) + '</span><div class="cell-meta">quota ' + num(r.target) + '</div></td></tr>';
                }).join('');
                var foot = '<tr class="total-row"><th>Total</th>' + cols.map(function(c) {
                    return '<td><span class="' + (colT[c.name] !== +c.target ? 'mismatch' : '') + '">' + num(colT[c.name]) + '</span><div class="cell-meta">quota ' + num(c.target) + '</div></td>';
                }).join('') + '<td></td></tr>';
                $('#interlockArea').html('<div class="matrix-wrap"><table class="table border matrix"><thead><tr><th>' + esc(il.rowType) + ' \\ ' + esc(il.colType) + '</th>' + cols.map(function(c) { return '<th>' + esc(c.name) + '</th>'; }).join('') + '<th>Total</th></tr></thead><tbody>' + body + foot + '</tbody></table></div>' +
                    '<div class="small mt-2" id="ilCheck"></div>');
                var mism = $('#interlockArea .mismatch').length;
                $('#ilCheck').html(mism ? '<span class="text-danger"><i class="fas fa-exclamation-circle"></i> ' + mism + ' total' + (mism > 1 ? 's do' : ' does') + ' not match the single quota targets.</span>' : '<span class="text-success"><i class="fas fa-check-circle"></i> All row and column totals match the single quotas.</span>');
            }
            $('#interlockArea').on('click', '#ilCreate', function() {
                var rt = $('#ilRow').val(), ct = $('#ilCol').val();
                if (rt === ct) { alert('Choose two different quota types.'); return; }
                var g = groups(), total = S.required || 1, ach = S.completes || 1;
                var cells = {};
                $.each(g[rt], function(i, r) {
                    $.each(g[ct], function(j, c) {
                        cells[r.name + '|' + c.name] = [Math.round(r.target * c.target / total), Math.round(r.achieved * c.achieved / ach)];
                    });
                });
                D.interlock = { rowType: rt, colType: ct, cells: cells };
                renderAll();
            });
            $('#removeInterlock').on('click', function() {
                if (!confirm('Remove the interlocked quota? Single quotas stay as they are.')) { return; }
                D.interlock = null;
                renderAll();
            });
            $('#interlockArea').on('change', '.il-target', function() {
                D.interlock.cells[$(this).data('cell')][0] = this.value === '' ? 0 : +this.value;
                renderAll();
            });

            /* =====================================================
            RENDER: SUPPLIERS, PACING, SYNC, HISTORY
            ===================================================== */
            function renderSuppliers() {
                var capSum = 0;
                $('#supplierBody').html(D.suppliers.map(function(s, i) {
                    capSum += +s[3] || 0;
                    var full = s[4] >= s[3];
                    return '<tr><td><strong>' + esc(s[1]) + '</strong><div class="sub-value small text-muted">' + s[0] + '</div></td><td>' + s[2] + '%</td>' +
                        '<td><input type="number" class="form-control form-control-sm target-input s-cap" style="width:90px" min="0" data-i="' + i + '" value="' + esc(s[3]) + '"></td>' +
                        '<td>' + num(s[4]) + '</td><td>' + num(Math.max(0, s[3] - s[4])) + '</td><td>' + bar(s[4], +s[3]) + '</td>' +
                        '<td><span class="status-badge q-' + (full ? 'full' : (s[4] / s[3] >= .9 ? 'near' : 'open')) + '">' + (full ? 'Full' : (s[4] / s[3] >= .9 ? 'Nearing full' : 'Open')) + '</span></td></tr>';
                }).join(''));
                var diff = capSum - S.required;
                $('#supplierNote').html(diff < 0 ? '<span class="text-danger"><i class="fas fa-exclamation-circle"></i> Supplier caps add up to ' + num(capSum) + ', which is ' + num(-diff) + ' short of the ' + num(S.required) + ' total. The survey cannot fill unless caps go up.</span>'
                    : '<span class="text-muted">Supplier caps add up to ' + num(capSum) + ' for a total quota of ' + num(S.required) + (diff > 0 ? ' (' + num(diff) + ' headroom for routing)' : '') + '.</span>');
            }
            $('#supplierBody').on('change', '.s-cap', function() { D.suppliers[$(this).data('i')][3] = this.value === '' ? 0 : +this.value; renderAll(); });

            function fieldDaysLeft() {
                var end = new Date(S.end + 'T23:59:59'), today = new Date(TODAY + 'T00:00:00');
                return Math.max(1, Math.ceil((end - today) / 86400000));
            }
            function renderPacing() {
                var p = D.pacing, left = fieldDaysLeft(), remain = Math.max(0, S.required - S.completes);
                $('#paceMode').val(p.mode); $('#paceDaily').val(p.daily); $('#paceHourly').val(p.hourly);
                $('#paceDaily').prop('disabled', p.mode === 'asap' || readOnly);
                var needed = Math.ceil(remain / left);
                $('#paceNeeded').text(remain ? num(needed) + ' / day (' + left + ' days left)' : 'Target reached');
                $('#paceHelp').html(p.mode === 'asap' ? 'No daily target. Routing sends as much traffic as quotas allow.'
                    : (p.mode === 'even' ? 'Daily target follows the even pace. Set it to at least ' + num(needed) + ' to finish by ' + S.end + '.' : 'Routing stops sending traffic once the daily target is reached.')
                    + (+p.daily && +p.daily < needed && p.mode !== 'asap' ? ' <span class="text-danger"><i class="fas fa-exclamation-circle"></i> At ' + num(p.daily) + ' a day the survey will not finish in time.</span>' : ''));
                var max = Math.max.apply(null, p.days.map(function(d) { return d[1]; }).concat([+p.daily || 0, 1]));
                $('#paceList').html(p.days.length ? p.days.map(function(d) {
                    var over = +p.daily && d[1] > p.daily;
                    return '<li><span class="p-day">' + d[0] + '</span><span class="p-bar" title="' + d[1] + ' completes"><span class="p-fill d-block' + (over ? ' over' : '') + '" style="width:' + (d[1] / max * 100) + '%"></span>' +
                        (+p.daily && p.mode !== 'asap' ? '<span class="p-target" style="left:' + (p.daily / max * 100) + '%"></span>' : '') + '</span><span class="p-val">' + d[1] + '</span></li>';
                }).join('') : '<li class="text-muted">No completes yet.</li>');
            }
            $('#paceMode, #paceDaily, #paceHourly').on('change', function() {
                D.pacing.mode = $('#paceMode').val();
                D.pacing.daily = $('#paceDaily').val() === '' ? '' : +$('#paceDaily').val();
                D.pacing.hourly = $('#paceHourly').val() === '' ? '' : +$('#paceHourly').val();
                renderAll();
            });

            function alerts() {
                var out = [];
                $.each(D.quotas, function(i, q) {
                    var st = qStatus(q);
                    if (st.key === 'near') { out.push(['warn', 'fa-hourglass-half', q.name + ' quota nearing full', num(q.achieved) + ' of ' + num(q.target) + ' (' + Math.round(q.achieved / q.target * 100) + '%)']); }
                    if (st.key === 'full') { out.push(['err', 'fa-lock', q.name + ' quota full', 'Hard cap reached. Matching respondents get Quota Full.']); }
                });
                if (D.interlock) {
                    $.each(D.interlock.cells, function(k, c) { if (+c[0] && c[1] / c[0] >= D.alerts.near / 100 && c[1] < c[0]) { out.push(['warn', 'fa-th', k.replace('|', ' × ') + ' nearing full', num(c[1]) + ' of ' + num(c[0])]); } });
                }
                if (D.sync && D.sync.errors.length && D.alerts.sync) { $.each(D.sync.errors, function(i, e) { out.push(['err', 'fa-plug', 'Sync failure', e[0] + ': ' + e[1]]); }); }
                return out;
            }
            function renderSync() {
                if (!D.sync) {
                    $('#syncArea').html('<div class="alert-item"><span class="a-ic ok"><i class="fas fa-info"></i></span><div><div class="a-title">Manual survey</div><div>Quotas are managed in HBG only. Nothing is synced from a client API.</div></div></div>');
                } else {
                    var apiQ = D.quotas.filter(function(q) { return q.source === 'API'; }).length;
                    $('#syncArea').html('<div class="alert-item"><span class="a-ic ok"><i class="fas fa-sync-alt"></i></span><div><div class="a-title">Last sync ' + esc(D.sync.last) + '</div><div>' + apiQ + ' of ' + D.quotas.length + ' quotas come from the ' + esc(S.client) + ' API, every ' + esc(D.sync.interval) + '. HBG quotas are not overwritten.</div>' +
                        '<button type="button" class="btn btn-light-custom btn-sm mt-2" id="syncNow"' + (readOnly ? ' disabled' : '') + '><i class="fas fa-sync-alt"></i> Sync Now</button></div></div>' +
                        (D.sync.errors.length ? D.sync.errors.map(function(e) { return '<div class="alert-item"><span class="a-ic err"><i class="fas fa-times"></i></span><div><div class="a-title">Sync error</div><div class="a-time">' + esc(e[0]) + '</div><div>' + esc(e[1]) + '</div></div></div>'; }).join('')
                            : '<div class="alert-item"><span class="a-ic ok"><i class="fas fa-check"></i></span><div>No sync errors in the last 7 days.</div></div>'));
                }
                var al = alerts();
                $('#cntAlerts').text(al.length);
                $('#alertList').html(al.length ? al.map(function(a) { return '<div class="alert-item"><span class="a-ic ' + a[0] + '"><i class="fas ' + a[1] + '"></i></span><div><div class="a-title">' + esc(a[2]) + '</div><div>' + esc(a[3]) + '</div></div></div>'; }).join('')
                    : '<div class="alert-item"><span class="a-ic ok"><i class="fas fa-check"></i></span><div>No active quota alerts.</div></div>');
                $('#alertNear').val(D.alerts.near); $('#alertClose').prop('checked', D.alerts.close); $('#alertSync').prop('checked', D.alerts.sync);
            }
            $('#alertNear, #alertClose, #alertSync').on('change', function() {
                D.alerts.near = +$('#alertNear').val() || 90; D.alerts.close = $('#alertClose').prop('checked'); D.alerts.sync = $('#alertSync').prop('checked');
                renderAll();
            });
            $('#syncArea').on('click', '#syncNow', function() {
                /* DEMO ONLY. In production: POST /api/surveys/{id}/quotas/sync */
                var $b = $(this).prop('disabled', true).html('<i class="fas fa-spinner fa-spin"></i> Syncing');
                setTimeout(function() {
                    var d = new Date(), pad = function(n) { return ('0' + n).slice(-2); };
                    D.sync.last = TODAY + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' (no partner changes)';
                    renderSync();
                }, 800);
            });
            function renderHistory() {
                $('#historyList').html(D.history.map(function(a) {
                    return '<li class="activity-item"><div class="activity-icon ' + a[0] + '"><i class="fas ' + a[1] + '"></i></div>' + '<div>' + '<div class="activity-title">' + esc(a[2]) + '</div><div class="activity-desc">' + esc(a[4]) + ' · ' + esc(a[3]) + '</div>' +
                        '<div class="a-change">' + a[5] + '</div>' + (a[6] ? '<div class="a-meta mt-1"><i class="far fa-comment-alt mr-1"></i>' + esc(a[6]) + '</div>' : '') + '</div>' + '</li>';
                }).join(''));
            }

            /* =====================================================
            SUMMARY + CHANGE TRACKING
            ===================================================== */
            function renderSummary() {
                var st = D.quotas.map(qStatus);
                var open = st.filter(function(s) { return s.open; }).length;
                var near = st.filter(function(s) { return s.key === 'near'; }).length;
                var full = st.filter(function(s) { return s.key === 'full' || s.key === 'closed'; }).length;
                var p = S.required ? Math.round(S.completes / S.required * 100) : 0;
                $('#sumTotal').text(num(S.completes) + ' / ' + num(S.required));
                $('#sumTotalSub').text(p + '% achieved · ' + num(Math.max(0, S.required - S.completes)) + ' remaining');
                $('#sumOpen').text(open + ' / ' + D.quotas.length);
                $('#sumOpenSub').attr('class', 'summary-change text-success').text('accepting respondents');
                $('#sumNear').text(near);
                $('#sumNearSub').attr('class', 'summary-change' + (near ? ' text-warning' : '')).text(near ? 'at or above their warning level' : 'none above warning level');
                $('#sumFull').text(full);
                $('#sumFullSub').attr('class', 'summary-change' + (full ? ' text-danger' : '')).text(full ? 'not accepting respondents' : 'all quotas open');
            }
            /* Flatten everything editable into label → value pairs for the diff */
            /* Settings outside quotas and interlock cells, flattened for a field-by-field diff */
            function flatten(d) {
                var f = {};
                $.each(d.suppliers, function(i, s) { f['Supplier cap · ' + s[1]] = s[3]; });
                f['Pacing'] = d.pacing.mode; f['Daily target'] = d.pacing.daily === '' ? 'none' : d.pacing.daily; f['Hourly limit'] = d.pacing.hourly === '' ? 'none' : d.pacing.hourly;
                f['Alert: nearing full threshold'] = d.alerts.near + '%'; f['Alert: unexpected close'] = d.alerts.close ? 'On' : 'Off'; f['Alert: sync failure'] = d.alerts.sync ? 'On' : 'Off';
                return f;
            }
            function quotaText(q) { return 'target ' + q.target + ', ' + q.flag + (q.closed ? ', closed' : ''); }
            var baseline = JSON.stringify(D);
            function changes() {
                var base = JSON.parse(baseline), out = [], byId = {};
                /* Quotas: compared by id, so an added or deleted quota is one line and a rename keeps its history */
                $.each(base.quotas, function(i, q) { byId[q.id] = q; });
                $.each(D.quotas, function(i, q) {
                    var o = byId[q.id], k = q.type + ' · ' + q.name;
                    delete byId[q.id];
                    if (!o) { out.push({ label: k, from: 'none', to: 'added (' + quotaText(q) + ')' }); return; }
                    if (o.name !== q.name) { out.push({ label: q.type + ' quota name', from: o.name, to: q.name }); }
                    if (+o.target !== +q.target) { out.push({ label: k + ': target', from: o.target, to: q.target }); }
                    if (o.flag !== q.flag) { out.push({ label: k + ': hard/soft', from: o.flag, to: q.flag }); }
                    if (+o.warn !== +q.warn) { out.push({ label: k + ': warn at', from: o.warn + '%', to: q.warn + '%' }); }
                    if (o.closed !== q.closed) { out.push({ label: k + ': status', from: o.closed ? 'Closed' : 'Open', to: q.closed ? 'Closed' : 'Open' }); }
                    if (o.cond !== q.cond) { out.push({ label: k + ': condition', from: o.cond, to: q.cond }); }
                });
                $.each(byId, function(id, q) { out.push({ label: q.type + ' · ' + q.name, from: quotaText(q), to: 'deleted' }); });
                /* Interlock: building or removing it is one line, otherwise cell by cell */
                var bi = base.interlock, ci = D.interlock;
                if (!bi && ci) { out.push({ label: 'Interlock', from: 'none', to: ci.rowType + ' × ' + ci.colType + ' built' }); }
                else if (bi && !ci) { out.push({ label: 'Interlock', from: bi.rowType + ' × ' + bi.colType, to: 'removed' }); }
                else if (bi && ci && (bi.rowType !== ci.rowType || bi.colType !== ci.colType)) { out.push({ label: 'Interlock', from: bi.rowType + ' × ' + bi.colType, to: ci.rowType + ' × ' + ci.colType }); }
                else if (bi && ci) {
                    $.each(ci.cells, function(k, c) {
                        if (!bi.cells[k] && !+c[0]) { return; }
                        var from = bi.cells[k] ? bi.cells[k][0] : 'none';
                        if (String(from) !== String(c[0])) { out.push({ label: 'Interlock ' + k.replace('|', ' × ') + ': target', from: from, to: c[0] }); }
                    });
                }
                var a = flatten(base), c = flatten(D);
                $.each(c, function(k, v) { if (String(a[k]) !== String(v)) { out.push({ label: k, from: a[k], to: v }); } });
                return out;
            }
            function changeItem(c) { return '<li><div class="c-label">' + esc(c.label) + '</div><del>' + esc(c.from) + '</del> → <ins>' + esc(c.to) + '</ins></li>'; }
            function renderAll() {
                renderQuotas(); renderInterlock(); renderSuppliers(); renderPacing(); renderSync(); renderHistory(); renderSummary();
                var ch = changes();
                $('#changeArea').html(readOnly ? '<div class="changes-empty"><i class="fas fa-lock mr-1"></i> ' + S.status + ' surveys are read-only.</div>'
                    : (ch.length ? '<div class="small text-muted mb-1">' + ch.length + ' change' + (ch.length > 1 ? 's' : '') + '</div><ul class="change-list">' + ch.map(changeItem).join('') + '</ul>' : '<div class="changes-empty">No changes yet.</div>'));
                $('.js-save, .js-discard').prop('disabled', readOnly || !ch.length);
                if (readOnly) {
                    $('.tab-content').find('input, select, .q-edit, .q-toggle, .q-delete').prop('disabled', true);
                    $('#addQuotaBtn').prop('disabled', true);
                }
            }

            /* =====================================================
            QUOTA EDITING
            ===================================================== */
            function findQ(el) { var qid = $(el).closest('tr').data('q'); return D.quotas.filter(function(q) { return q.id === qid; })[0]; }
            $('#quotaGroups').on('change', '.q-target', function() { findQ(this).target = this.value === '' ? 0 : +this.value; renderAll(); });
            $('#quotaGroups').on('change', '.q-flag', function() { findQ(this).flag = this.value; renderAll(); });
            $('#quotaGroups').on('change', '.q-warn', function() { findQ(this).warn = +this.value || D.alerts.near; renderAll(); });
            $('#quotaGroups').on('click', '.q-toggle', function() { var q = findQ(this); q.closed = !q.closed; renderAll(); });
            $('#quotaGroups').on('click', '.q-delete', function() {
                var q = findQ(this);
                if (q.source === 'API' && !confirm(q.name + ' comes from the ' + S.client + ' API. Deleting it here does not delete it at the client, and the next sync may add it back. Delete anyway?')) { return; }
                D.quotas = D.quotas.filter(function(x) { return x !== q; });
                renderAll();
            });
            var editing = null;
            $('#addQuotaBtn').on('click', function() {
                editing = null;
                $('#quotaForm')[0].reset(); $('#quotaForm').removeClass('was-validated');
                $('#qWarn').val(D.alerts.near); $('#qType').prop('disabled', false);
                $('#quotaModalTitle').text('Add Quota'); $('#quotaSubmit').text('Add Quota');
                $('#quotaModal').modal('show');
            });
            $('#quotaGroups').on('click', '.q-edit', function() {
                editing = findQ(this);
                $('#quotaForm').removeClass('was-validated');
                $('#qType').val(editing.type).prop('disabled', true); $('#qName').val(editing.name); $('#qCond').val(editing.cond);
                $('#qTarget').val(editing.target); $('#qFlag').val(editing.flag); $('#qWarn').val(editing.warn);
                $('#quotaModalTitle').text('Edit Quota'); $('#quotaSubmit').text('Update Quota');
                $('#quotaModal').modal('show');
            });
            $('#quotaForm').on('submit', function(e) {
                e.preventDefault();
                var name = $.trim($('#qName').val()), type = $('#qType').val();
                var dup = D.quotas.some(function(q) { return q !== editing && q.type === type && q.name.toLowerCase() === name.toLowerCase(); });
                document.getElementById('qName').setCustomValidity(dup ? 'duplicate' : '');
                $('#qName').next('.invalid-feedback').text(dup ? 'A ' + type + ' quota with this name already exists.' : 'Enter a name.');
                if (!this.checkValidity()) { $(this).addClass('was-validated'); return; }
                var vals = { name: name, cond: $.trim($('#qCond').val()), target: +$('#qTarget').val(), flag: $('#qFlag').val(), warn: +$('#qWarn').val() || D.alerts.near };
                if (editing) {
                    /* Renaming a quota keeps interlock cells attached to it */
                    if (D.interlock && editing.name !== vals.name && (D.interlock.rowType === editing.type || D.interlock.colType === editing.type)) {
                        var cells = {};
                        $.each(D.interlock.cells, function(k, c) {
                            var parts = k.split('|');
                            if (D.interlock.rowType === editing.type && parts[0] === editing.name) { parts[0] = vals.name; }
                            if (D.interlock.colType === editing.type && parts[1] === editing.name) { parts[1] = vals.name; }
                            cells[parts.join('|')] = c;
                        });
                        D.interlock.cells = cells;
                    }
                    $.extend(editing, vals);
                } else {
                    D.quotas.push($.extend({ id: 'Q' + (++nextId), type: type, achieved: 0, closed: false, source: 'HBG' }, vals));
                    /* A new quota in an interlocked type gets empty cells */
                    if (D.interlock && (D.interlock.rowType === type || D.interlock.colType === type)) {
                        var g = groups(), other = D.interlock.rowType === type ? D.interlock.colType : D.interlock.rowType;
                        $.each(g[other], function(i, o) { D.interlock.cells[D.interlock.rowType === type ? name + '|' + o.name : o.name + '|' + name] = [0, 0]; });
                    }
                }
                $('#quotaModal').modal('hide');
                renderAll();
            });

            /* =====================================================
            SAVE / DISCARD
            ===================================================== */
            function flash(ok, html) {
                $('#saveFlash').removeClass('text-success text-danger').addClass(ok ? 'text-success' : 'text-danger').html(html).stop(true).fadeIn(150).delay(4500).fadeOut(400);
            }
            $('.js-save').on('click', function() {
                var ch = changes();
                if (!ch.length) { return; }
                var bad = D.quotas.filter(function(q) { return !(q.target > 0); });
                if (bad.length) { flash(false, '<i class="fas fa-exclamation-circle mr-1"></i> Every quota needs a target above 0.'); $('.nav-link[href="#tabQuotas"]').tab('show'); return; }
                var note = $.trim($('#versionNote').val());
                $('#versionNote').toggleClass('is-invalid', !note);
                if (!note) { $('#versionNote').focus(); return; }
                var warn = [];
                var g = groups();
                $.each(g, function(t, list) {
                    var sum = list.reduce(function(s, q) { return s + q.target; }, 0);
                    if (sum !== S.required) { warn.push(t + ' quota targets add up to ' + num(sum) + ', not the ' + num(S.required) + ' total.'); }
                });
                if ($('#interlockArea .mismatch').length) { warn.push('Some interlocked totals do not match the single quota targets.'); }
                var newlyFull = D.quotas.filter(function(q) { return q.flag === 'Hard' && q.achieved >= q.target && !q.closed; });
                if (newlyFull.length) { warn.push(newlyFull.map(function(q) { return q.name; }).join(', ') + ' will be full on save, so matching respondents get Quota Full.'); }
                if (S.status === 'Live') { warn.push('This survey is Live. Routing uses the new quotas for the next entry.'); }
                $('#saveModalTitle').text('Save Quotas v' + (version + 1));
                $('#saveModalList').html(ch.map(changeItem).join(''));
                $('#saveModalWarn').html(warn.length ? '<div class="alert alert-warning mb-0" style="border:1px solid #e5eaf0;font-size:11px;"><i class="fas fa-info-circle mr-1"></i> ' + warn.map(esc).join('<br>') + '</div>' : '');
                $('#saveModal').modal('show');
            });
            $('#confirmSave').on('click', function() {
                var ch = changes();
                /*
                * DEMO ONLY. In production:
                *
                * PUT /api/surveys/{id}/quotas
                * {
                *     version: <current version>,   // reject if someone else saved first
                *     quotas: [{ id, type, name, condition, target, hard_soft, warn_pct, closed }],
                *     interlock: { row_type, col_type, cells: [{ row, col, target }] } | null,
                *     supplier_caps: [{ supplier_id, completes_cap }],
                *     pacing: { mode, daily_target, hourly_limit },
                *     alerts: { near_pct, unexpected_close, sync_failure },
                *     note: "..."
                * }
                *
                * Backend must:
                * - enforce RBAC (Survey.Edit)
                * - keep achieved counts server-side (never trust counts from the page)
                * - write quota history and an audit record (PRD 11.10.1 Quota History)
                * - refresh the routing engine's quota cache
                */
                version += 1;
                D.history.unshift(['config', 'fa-save', 'Quotas saved as v' + version, 'You', 'Just now', ch.slice(0, 3).map(function(c) { return esc(c.label) + ' <del>' + esc(c.from) + '</del> → <ins>' + esc(c.to) + '</ins>'; }).join('<br>') + (ch.length > 3 ? '<br>+' + (ch.length - 3) + ' more' : ''), $.trim($('#versionNote').val())]);
                baseline = JSON.stringify(D);
                $('#versionPill').text('v' + version);
                $('#versionNote').val('').removeClass('is-invalid');
                $('#saveModal').modal('hide');
                flash(true, '<i class="fas fa-check-circle mr-1"></i> Saved as v' + version + ' (' + ch.length + ' change' + (ch.length > 1 ? 's' : '') + ').');
                renderAll();
            });
            $('.js-discard').on('click', function() {
                if (!confirm('Discard all unsaved quota changes?')) { return; }
                D = JSON.parse(baseline);
                $('#versionNote').val('').removeClass('is-invalid');
                renderAll();
            });
            $(window).on('beforeunload', function() { if (changes().length) { return 'You have unsaved changes.'; } });

            renderAll();
            if (location.hash && $('.detail-tabs a[href="' + location.hash + '"]').length) { $('.detail-tabs a[href="' + location.hash + '"]').tab('show'); }
        });
    </script>

<?php include("../footer.php") ?>
