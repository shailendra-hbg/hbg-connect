<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list create-survey supplier-eligibility">

            <!-- CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-user-check"></i> </div>
                        <div>
                            <div class="survey-title-row">
                                <h6 class="client-name mb-0">Supplier Eligibility <span id="hdrStatus"></span></h6>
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
                            <i class="far fa-save"></i> Save Allocations
                        </button>
                    </div>
                </div>
            </div>

            <!-- SUMMARY CARDS -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Approved Suppliers </div>
                            <div class="summary-value" id="sumApproved"> 0 </div>
                            <div class="summary-change" id="sumApprovedSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-truck"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Traffic Allocated </div>
                            <div class="summary-value" id="sumAlloc"> 0% </div>
                            <div class="summary-change" id="sumAllocSub"></div>
                            <div class="summary-icon green"><i class="fas fa-random"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Blended Supplier CPI </div>
                            <div class="summary-value" id="sumCpi"> $0.00 </div>
                            <div class="summary-change" id="sumCpiSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-dollar-sign"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Excluded Suppliers </div>
                            <div class="summary-value" id="sumExcl"> 0 </div>
                            <div class="summary-change" id="sumExclSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-ban"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="row">
                <div class="col-xl-9 col-lg-8">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <ul class="nav detail-tabs" role="tablist">
                            <li class="nav-item"><a class="nav-link active" data-toggle="tab" href="#tabAlloc" role="tab">Approved Suppliers <span class="count" id="cntAlloc">0</span></a></li>
                            <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabExcl" role="tab">Excluded <span class="count" id="cntExcl">0</span></a></li>
                            <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabCheck" role="tab">Eligibility Check</a></li>
                            <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabHistory" role="tab">History</a></li>
                        </ul>

                        <div class="tab-content">

                            <!-- APPROVED SUPPLIERS + ALLOCATION + TRAFFIC LIMITS (PRD 10.23) -->
                            <div class="tab-pane fade show active" id="tabAlloc" role="tabpanel">
                                <div class="tab-toolbar">
                                    <div><div class="tab-title">Approved Suppliers &amp; Allocation</div><div class="tab-sub">Which suppliers can send traffic to this survey, at what CPI, and how much</div></div>
                                    <div>
                                        <button type="button" class="btn btn-light-custom btn-sm mr-1" id="splitEven"><i class="fas fa-equals"></i> Split Evenly</button>
                                        <button type="button" class="btn btn-primary border-radius btn-sm" id="addAllocBtn"><i class="fas fa-plus"></i> Add Supplier</button>
                                    </div>
                                </div>
                                <div class="table-responsive">
                                    <table class="table alloc-table">
                                        <thead><tr><th>Supplier</th><th>Status</th><th>Supplier CPI</th><th>Allocation</th><th>Traffic Cap</th><th>Priority</th><th style="width:14%">Completes</th><th></th></tr></thead>
                                        <tbody id="allocBody"></tbody>
                                        <tfoot id="allocFoot"></tfoot>
                                    </table>
                                </div>

                                <div class="rules-box">
                                    <div class="r-title"><i class="fas fa-sliders-h mr-1"></i> Allocation Rules</div>
                                    <div class="form-row">
                                        <div class="col-md-4 form-group mb-2">
                                            <label for="ruleMode">Traffic Splitting</label>
                                            <select id="ruleMode" class="custom-select custom-select-sm">
                                                <option value="percent">By allocation %</option>
                                                <option value="priority">By priority (fill top first)</option>
                                            </select>
                                            <small class="text-muted" id="ruleModeHelp"></small>
                                        </div>
                                        <div class="col-md-4 form-group mb-2">
                                            <label for="ruleMargin">Minimum Margin</label>
                                            <div class="input-group input-group-sm"><input type="number" id="ruleMargin" class="form-control" min="0" max="90"><div class="input-group-append"><span class="input-group-text">%</span></div></div>
                                            <small class="text-muted">Supplier CPI must leave this margin on the client CPI.</small>
                                        </div>
                                        <div class="col-md-4 form-group mb-2">
                                            <label for="ruleQuality">Default Quality Threshold</label>
                                            <div class="input-group input-group-sm"><input type="number" id="ruleQuality" class="form-control" min="0" max="100"><div class="input-group-append"><span class="input-group-text">score</span></div></div>
                                            <small class="text-muted">Suppliers below this quality score are not eligible.</small>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- EXCLUDED SUPPLIERS -->
                            <div class="tab-pane fade" id="tabExcl" role="tabpanel">
                                <div class="tab-toolbar">
                                    <div><div class="tab-title">Excluded Suppliers</div><div class="tab-sub">Suppliers blocked from this survey, by HBG or by a client rule</div></div>
                                    <button type="button" class="btn btn-primary border-radius btn-sm" id="addExclBtn"><i class="fas fa-ban"></i> Exclude Supplier</button>
                                </div>
                                <div id="exclList"></div>
                            </div>

                            <!-- ELIGIBILITY CHECK (all suppliers vs survey rules) -->
                            <div class="tab-pane fade" id="tabCheck" role="tabpanel">
                                <div class="tab-toolbar">
                                    <div><div class="tab-title">Eligibility Check</div><div class="tab-sub" id="checkSub"></div></div>
                                </div>
                                <div class="table-responsive">
                                    <table class="table elig-table">
                                        <thead><tr><th>Supplier</th><th>Active</th><th>Market</th><th>Device</th><th>Quality</th><th>Fraud</th><th>Client Rule</th><th>Result</th><th></th></tr></thead>
                                        <tbody id="checkBody"></tbody>
                                    </table>
                                </div>
                                <div class="elig-legend" id="checkLegend"></div>
                            </div>

                            <!-- HISTORY -->
                            <div class="tab-pane fade" id="tabHistory" role="tabpanel">
                                <div class="tab-toolbar">
                                    <div><div class="tab-title">Allocation History</div><div class="tab-sub">Suppliers added, excluded, re-priced or re-allocated</div></div>
                                    <a href="#" class="btn btn-light-custom btn-sm" id="activityLink"><i class="fas fa-history"></i> All Survey Activity</a>
                                </div>
                                <ul class="activity-list" id="historyList"></ul>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- RIGHT: CHECKS + CHANGES -->
                <div class="col-xl-3 col-lg-4">
                    <div class="summary-sticky">
                        <div class="card payslip-card position-relative flex-fill p-3">
                            <h3 class="card-title mb-2">Allocation Checks</h3>
                            <ul class="check-list" id="checkList"></ul>
                        </div>
                        <div class="card payslip-card position-relative flex-fill p-3">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <h3 class="card-title mb-0">Unsaved Changes</h3>
                                <span class="version-pill" id="versionPill">v1</span>
                            </div>
                            <div id="changeArea"><div class="changes-empty">No changes yet.</div></div>
                            <div class="form-group mt-3 mb-2">
                                <label for="versionNote" style="font-size:12px;color:#59637a;">Change note <span class="text-danger">*</span></label>
                                <textarea id="versionNote" class="form-control" rows="2" style="height:auto" placeholder="Why are you changing the suppliers?"></textarea>
                                <div class="invalid-feedback">Add a short note for the allocation history.</div>
                            </div>
                            <button type="button" class="btn btn-primary border-radius btn-block js-save" disabled><i class="far fa-save"></i> Save Allocations</button>
                            <div class="save-flash mt-2" id="saveFlash"></div>
                            <div class="alert alert-warning mt-3 mb-0" style="border:1px solid #e5eaf0;font-size:11px;"> <i class="fas fa-info-circle mr-1"></i> A supplier relationship does not give access to every survey. Only suppliers listed here can send traffic. In production this needs <strong>Survey.Edit</strong> permission. </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        ADD / EDIT ALLOCATION MODAL
    ========================================================= -->
    <div class="modal fade" id="allocModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <form id="allocForm" novalidate>
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="allocModalTitle">Add Supplier</h5>
                        <small class="text-muted">Only suppliers that pass the eligibility check can be added.</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="form-row">
                        <div class="col-md-8 form-group">
                            <label for="aSupplier">Supplier <span class="req">*</span></label>
                            <select id="aSupplier" class="custom-select" required></select>
                            <div class="invalid-feedback">Choose a supplier.</div>
                            <small class="form-text text-muted" id="aSupplierInfo"></small>
                        </div>
                        <div class="col-md-4 form-group">
                            <label for="aStatus">Allocation Status</label>
                            <select id="aStatus" class="custom-select"><option>Active</option><option>Paused</option></select>
                        </div>
                        <div class="col-md-4 col-6 form-group">
                            <label for="aCpi">Supplier CPI <span class="req">*</span></label>
                            <div class="input-group"><div class="input-group-prepend"><span class="input-group-text">$</span></div><input type="number" id="aCpi" class="form-control" required min="0.01" step="0.01"><div class="invalid-feedback">Enter a CPI above 0.</div></div>
                            <small class="form-text" id="aMargin"></small>
                        </div>
                        <div class="col-md-4 col-6 form-group">
                            <label for="aPct">Allocation <span class="req">*</span></label>
                            <div class="input-group"><input type="number" id="aPct" class="form-control" required min="0" max="100"><div class="input-group-append"><span class="input-group-text">%</span></div><div class="invalid-feedback">Enter 0 to 100.</div></div>
                        </div>
                        <div class="col-md-4 col-6 form-group">
                            <label for="aPriority">Priority</label>
                            <input type="number" id="aPriority" class="form-control" min="1" value="1">
                            <small class="form-text text-muted">1 is used first.</small>
                        </div>
                        <div class="col-md-4 col-6 form-group">
                            <label for="aCap">Traffic Cap</label>
                            <input type="number" id="aCap" class="form-control" min="0" placeholder="No cap">
                            <small class="form-text text-muted">Total entries allowed.</small>
                        </div>
                        <div class="col-md-4 col-6 form-group">
                            <label for="aDaily">Daily Cap</label>
                            <input type="number" id="aDaily" class="form-control" min="0" placeholder="No cap">
                        </div>
                        <div class="col-md-4 col-6 form-group">
                            <label for="aQuality">Quality Threshold</label>
                            <input type="number" id="aQuality" class="form-control" min="0" max="100">
                        </div>
                        <div class="col-md-6 form-group mb-0">
                            <label for="aStart">Start Date</label>
                            <input type="date" id="aStart" class="form-control">
                        </div>
                        <div class="col-md-6 form-group mb-0">
                            <label for="aEnd">End Date</label>
                            <input type="date" id="aEnd" class="form-control">
                            <div class="invalid-feedback">End date must be on or after the start date.</div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="submit" class="btn btn-primary btn-sm border-radius" id="allocSubmit"> Add Supplier </button>
                </div>
                </form>
            </div>
        </div>
    </div>

    <!-- =========================================================
        EXCLUDE SUPPLIER MODAL
    ========================================================= -->
    <div class="modal fade" id="exclModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <form id="exclForm" novalidate>
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Exclude Supplier</h5>
                        <small class="text-muted">An excluded supplier cannot send traffic to this survey.</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label for="xSupplier">Supplier <span class="req">*</span></label>
                        <select id="xSupplier" class="custom-select" required></select>
                        <div class="invalid-feedback">Choose a supplier.</div>
                        <small class="form-text text-warning" id="xWarn"></small>
                    </div>
                    <div class="form-group mb-0">
                        <label for="xReason">Reason <span class="req">*</span></label>
                        <textarea id="xReason" class="form-control" rows="2" style="height:auto" required placeholder="For example: high fraud rate on similar surveys"></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="submit" class="btn btn-danger btn-sm border-radius"> Exclude </button>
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
                        <h5 class="modal-title">Save Allocations</h5>
                        <small class="text-muted">Allocation changes are audited.</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <ul class="change-list mb-3" id="saveModalList"></ul>
                    <div id="saveModalWarn"></div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="confirmSave"> Save </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO)
            In production: GET /api/surveys/{id}/supplier-allocations?include=exclusions,rules,history
            and GET /api/suppliers?fields=status,markets,devices,quality,fraud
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

            /* Supplier master (Supplier module) */
            var SUPPLIERS = {
                'SUP-000001': { name: 'Panel Network Global', status: 'Active', markets: ['US', 'CA', 'UK', 'AU', 'DE', 'FR', 'MX'], devices: 'DMT', quality: 92, fraud: 1.2, cpi: 2.10 },
                'SUP-000002': { name: 'Insight Supply Ltd.', status: 'Active', markets: ['US', 'CA', 'UK', 'DE', 'IN', 'SG', 'JP'], devices: 'DMT', quality: 88, fraud: 1.8, cpi: 2.25 },
                'SUP-000003': { name: 'Audience Hub', status: 'Active', markets: ['US', 'UK', 'AU', 'JP', 'SG'], devices: 'DMT', quality: 81, fraud: 2.6, cpi: 1.80 },
                'SUP-000004': { name: 'Research Panel Co.', status: 'Active', markets: ['US', 'CA', 'FR', 'DE', 'MX'], devices: 'DM', quality: 85, fraud: 2.0, cpi: 2.40 },
                'SUP-000005': { name: 'Mobile Pulse', status: 'Active', markets: ['US', 'IN', 'SG'], devices: 'M', quality: 64, fraud: 6.8, cpi: 1.60 },
                'SUP-000006': { name: 'B2B Voices', status: 'Active', markets: ['US', 'UK', 'DE'], devices: 'D', quality: 90, fraud: 1.0, cpi: 6.50 },
                'SUP-000007': { name: 'HBG Owned Panel', status: 'Active', markets: ['US', 'UK', 'IN', 'AU'], devices: 'DMT', quality: 94, fraud: 0.6, cpi: 1.50 },
                'SUP-000008': { name: 'Rewards Republic', status: 'Suspended', markets: ['US', 'AU'], devices: 'MT', quality: 58, fraud: 9.4, cpi: 1.70 }
            };
            /* Prohibited supplier/client combinations (Routing & Allocation > Exclusion Rules) */
            var CLIENT_BLOCKS = {
                'Cint': [['SUP-000003', 'Commercial agreement: Cint does not accept Audience Hub traffic']],
                'Dynata': [['SUP-000005', 'Client blocks mobile-only panels on B2B work']]
            };
            var FRAUD_MAX = 5;

            var FULL = {
                'SUR-000001': {
                    version: 5,
                    rules: { mode: 'percent', margin: 30, quality: 75 },
                    alloc: [
                        { sup: 'SUP-000001', status: 'Active', cpi: 2.10, pct: 50, cap: 1500, daily: 300, priority: 1, quality: 75, start: '2026-10-02', end: '2026-10-31', starts: 870, completes: 214 },
                        { sup: 'SUP-000002', status: 'Active', cpi: 2.25, pct: 30, cap: 900, daily: 200, priority: 2, quality: 75, start: '2026-10-02', end: '2026-10-31', starts: 520, completes: 121 },
                        { sup: 'SUP-000007', status: 'Active', cpi: 1.50, pct: 20, cap: 600, daily: 150, priority: 3, quality: 80, start: '2026-10-05', end: '2026-10-31', starts: 349, completes: 77 }
                    ],
                    excluded: [{ sup: 'SUP-000005', reason: 'High fraud rate on auto surveys last quarter', by: 'Sarah L.', at: '2026-10-02 09:30' }],
                    history: [
                        ['pricing', 'fa-dollar-sign', 'Supplier CPI changed', 'Mark T.', '2026-10-12 11:30', 'Insight Supply Ltd. <del>$2.10</del> → <ins>$2.25</ins>', 'IR dropped to 28%, supplier asked for more'],
                        ['config', 'fa-truck', 'Supplier allocation added', 'Sarah L.', '2026-10-05 16:45', '<ins>HBG Owned Panel</ins> at 20%, CPI $1.50', 'Own panel to protect margin'],
                        ['config', 'fa-random', 'Allocation changed', 'Sarah L.', '2026-10-05 16:45', 'Panel Network Global <del>60%</del> → <ins>50%</ins>, Insight Supply Ltd. <del>40%</del> → <ins>30%</ins>', ''],
                        ['status', 'fa-ban', 'Supplier excluded', 'Sarah L.', '2026-10-02 09:30', '<ins>Mobile Pulse</ins>', 'High fraud rate on auto surveys last quarter'],
                        ['config', 'fa-plus', 'Suppliers allocated', 'Mark T.', '2026-10-01 15:30', 'Panel Network Global 60%, Insight Supply Ltd. 40%', '']
                    ]
                }
            };
            var READ_ONLY = ['Closed', 'Reconciliation', 'Archived'];
            var DEVICE_NAMES = { D: 'Desktop', M: 'Mobile', T: 'Tablet' };

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function money(v) { return '$' + Number(v || 0).toFixed(2); }
            function badge(s) { return '<span class="status-badge survey-' + s.toLowerCase() + '">' + s + '</span>'; }
            function supName(id) { return SUPPLIERS[id] ? SUPPLIERS[id].name : id; }

            /* =====================================================
            LOAD
            ===================================================== */
            var params = new URLSearchParams(window.location.search);
            var id = BASICS[params.get('id')] ? params.get('id') : 'SUR-000001';
            var b = BASICS[id];
            var S = { id: id, name: b[0], client: b[1], country: b[5], cpi: b[7], ir: b[9], required: b[10], completes: b[11], devices: b[12], status: b[13], source: b[14], start: b[15], end: b[16] };
            function derive() {
                var comp = S.completes, starts = comp ? Math.round(comp / (S.ir / 100 * 0.82)) : 0;
                var c1 = Math.round(comp * 0.6), s1 = Math.round(starts * 0.6), cpi = +(S.cpi * 0.64).toFixed(2);
                var allStarts = Math.round(S.required / (S.ir / 100 * 0.82));
                /* Demo: allocate the two best-quality suppliers that cover this market and device */
                var blocked = (CLIENT_BLOCKS[S.client] || []).map(function(x) { return x[0]; });
                var picks = Object.keys(SUPPLIERS).filter(function(k) {
                    var s = SUPPLIERS[k];
                    return s.status === 'Active' && s.markets.indexOf(S.country) > -1 && blocked.indexOf(k) < 0 && s.fraud <= FRAUD_MAX &&
                        S.devices.split('').some(function(d) { return s.devices.indexOf(d) > -1; });
                }).sort(function(x, y) { return SUPPLIERS[y].quality - SUPPLIERS[x].quality; }).slice(0, 2);
                var shares = picks.length === 1 ? [[100, comp, starts]] : [[60, c1, s1], [40, comp - c1, starts - s1]];
                return {
                    version: 2,
                    rules: { mode: 'percent', margin: 30, quality: 75 },
                    alloc: picks.map(function(k, i) {
                        var sh = shares[i];
                        return { sup: k, status: 'Active', cpi: +(cpi * (i ? 1.08 : 1)).toFixed(2), pct: sh[0], cap: Math.round(allStarts * sh[0] / 100 * 1.3), daily: Math.round(S.required / (i ? 3 : 2)),
                            priority: i + 1, quality: 75, start: S.start, end: S.end, starts: sh[2], completes: sh[1] };
                    }),
                    excluded: [],
                    history: [['config', 'fa-plus', 'Suppliers allocated', 'Sarah L.', S.start + ' 09:00', picks.map(function(k, i) { return esc(SUPPLIERS[k].name) + ' ' + shares[i][0] + '%'; }).join(', '), '']]
                };
            }
            var D = $.extend(true, {}, FULL[id] || derive());
            var version = D.version;
            var readOnly = READ_ONLY.indexOf(S.status) > -1;

            document.title = 'Supplier Eligibility · ' + S.name + ' | HBG Connect';
            $('#hdrStatus').html(badge(S.status));
            $('#hdrMeta').html('<span><i class="fas fa-fingerprint mr-1"></i>' + S.id + '</span><span><i class="fas fa-briefcase mr-1"></i>' + esc(S.name) + '</span><span><i class="fas fa-user-tie mr-1"></i>' + esc(S.client) + '</span><span><i class="fas fa-globe mr-1"></i>' + S.country + '</span><span><i class="fas fa-plug mr-1"></i>Client CPI ' + money(S.cpi) + '</span>');
            $('#backLink').attr('href', 'survey-details.php?id=' + S.id);
            $('#activityLink').attr('href', 'survey-activity.php?id=' + S.id);
            $('#versionPill').text('v' + version);

            /* =====================================================
            ELIGIBILITY RULES (PRD 11.11.1 Eligibility / Exclusion Rules)
            ===================================================== */
            function clientBlock(sid) {
                var r = (CLIENT_BLOCKS[S.client] || []).filter(function(x) { return x[0] === sid; })[0];
                return r ? r[1] : '';
            }
            function isExcluded(sid) { return D.excluded.some(function(x) { return x.sup === sid; }); }
            function findAlloc(sid) { return D.alloc.filter(function(a) { return a.sup === sid; })[0]; }
            function eligibility(sid) {
                var s = SUPPLIERS[sid], devOk = S.devices.split('').some(function(d) { return s.devices.indexOf(d) > -1; });
                var checks = {
                    active: [s.status === 'Active', 'Supplier is ' + s.status],
                    market: [s.markets.indexOf(S.country) > -1, 'No ' + S.country + ' panel'],
                    device: [devOk, 'Supplies ' + s.devices.split('').map(function(d) { return DEVICE_NAMES[d]; }).join(', ') + ' only'],
                    quality: [s.quality >= D.rules.quality, 'Quality ' + s.quality + ' is below ' + D.rules.quality],
                    fraud: [s.fraud <= FRAUD_MAX, 'Fraud rate ' + s.fraud + '% is above ' + FRAUD_MAX + '%'],
                    client: [!clientBlock(sid), clientBlock(sid)]
                };
                var reasons = [];
                $.each(checks, function(k, c) { if (!c[0]) { reasons.push(c[1]); } });
                if (isExcluded(sid)) { reasons.push('Excluded from this survey'); }
                return { checks: checks, ok: !reasons.length, reasons: reasons };
            }
            function margin(cpi) { return S.cpi ? (S.cpi - cpi) / S.cpi * 100 : 0; }
            function qScore(v) { return '<span class="q-score ' + (v >= 85 ? 'good' : (v >= 70 ? 'mid' : 'bad')) + '" title="Quality score">Q ' + v + '</span>'; }
            function bar(a, t) {
                var p = t ? Math.round(a / t * 100) : 0;
                return '<div class="d-flex align-items-center"><div class="progress quota-bar flex-fill mt-0 mr-2"><div class="progress-bar ' + (p >= 100 ? 'full' : (p >= 90 ? 'near' : '')) + '" style="width:' + Math.min(100, p) + '%"></div></div><span class="small">' + p + '%</span></div>';
            }

            /* =====================================================
            RENDER: APPROVED SUPPLIERS
            ===================================================== */
            function activeAlloc() { return D.alloc.filter(function(a) { return a.status === 'Active'; }); }
            function renderAlloc() {
                $('#cntAlloc').text(D.alloc.length);
                if (!D.alloc.length) {
                    $('#allocBody').html('<tr><td colspan="8" class="text-center text-muted py-4">No suppliers are approved for this survey yet. Add one to start sending traffic.</td></tr>');
                    $('#allocFoot').empty();
                    return;
                }
                var list = D.alloc.slice().sort(function(x, y) { return x.priority - y.priority; });
                $('#allocBody').html(list.map(function(a) {
                    var s = SUPPLIERS[a.sup], m = margin(a.cpi), low = m < D.rules.margin, el = eligibility(a.sup);
                    var target = Math.round(S.required * a.pct / 100);
                    return '<tr data-sup="' + a.sup + '" class="' + (a.status === 'Paused' ? 'is-paused' : '') + '">' +
                        '<td><a class="sup-name" href="../supplier/supplier-details.php?id=' + a.sup + '">' + esc(s.name) + '</a>' + qScore(s.quality) +
                            '<div class="sup-meta">' + a.sup + ' · min Q ' + a.quality + '</div><div class="sup-meta">' + esc(a.start) + ' to ' + esc(a.end) + '</div>' +
                            (el.ok ? '' : '<div class="elig-reason"><i class="fas fa-exclamation-triangle mr-1"></i>' + esc(el.reasons.join('; ')) + '</div>') + '</td>' +
                        '<td><span class="status-badge a-' + a.status.toLowerCase() + '">' + a.status + '</span></td>' +
                        '<td><input type="number" class="form-control form-control-sm cpi-input a-cpi" min="0.01" step="0.01" value="' + a.cpi.toFixed(2) + '"><div class="' + (low ? 'margin-low' : 'margin-ok') + '">' + m.toFixed(1) + '% margin</div></td>' +
                        '<td><div class="input-group input-group-sm flex-nowrap" style="width:92px"><input type="number" class="form-control pct-input a-pct" min="0" max="100" value="' + a.pct + '"><div class="input-group-append"><span class="input-group-text">%</span></div></div><div class="sup-meta">' + num(target) + ' completes</div></td>' +
                        '<td><input type="number" class="form-control form-control-sm cap-input a-cap" min="0" placeholder="None" value="' + (a.cap === '' ? '' : a.cap) + '"><div class="sup-meta">' + num(a.starts) + ' used · daily ' + (a.daily === '' ? 'no cap' : num(a.daily)) + '</div></td>' +
                        '<td><input type="number" class="form-control form-control-sm pri-input a-priority" min="1" value="' + a.priority + '"></td>' +
                        '<td>' + num(a.completes) + ' of ' + num(target) + bar(a.completes, target) + '</td>' +
                        '<td class="text-right"><div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button>' +
                            '<div class="dropdown-menu dropdown-menu-right">' +
                            '<button type="button" class="dropdown-item a-edit"><i class="fas fa-pen"></i> Edit Allocation</button>' +
                            (a.status === 'Active' ? '<button type="button" class="dropdown-item text-warning a-toggle"><i class="fas fa-pause"></i> Pause Traffic</button>' : '<button type="button" class="dropdown-item text-success a-toggle"><i class="fas fa-play"></i> Resume Traffic</button>') +
                            '<a class="dropdown-item" href="../supplier/supplier-details.php?id=' + a.sup + '"><i class="fas fa-external-link-alt"></i> Supplier Details</a>' +
                            '<div class="dropdown-divider"></div>' +
                            '<button type="button" class="dropdown-item text-danger a-exclude"><i class="fas fa-ban"></i> Remove &amp; Exclude</button>' +
                            '<button type="button" class="dropdown-item text-danger a-remove"><i class="fas fa-trash-alt"></i> Remove</button>' +
                            '</div></div></td></tr>';
                }).join(''));

                var act = activeAlloc(), sum = act.reduce(function(t, a) { return t + (+a.pct || 0); }, 0);
                var comp = D.alloc.reduce(function(t, a) { return t + a.completes; }, 0);
                var mode = D.rules.mode === 'percent';
                $('#allocFoot').html('<tr><td>Total (' + act.length + ' active)</td><td></td><td>' + money(blendedCpi()) + '</td>' +
                    '<td><span class="' + (!mode || sum === 100 ? 'sum-ok' : 'sum-bad') + '">' + sum + '%</span>' + (mode && sum !== 100 ? '<div class="margin-low">should be 100%</div>' : '') + '</td>' +
                    '<td></td><td></td><td>' + num(comp) + ' of ' + num(S.required) + '</td><td></td></tr>');
            }
            function blendedCpi() {
                var act = activeAlloc(), w = act.reduce(function(t, a) { return t + (+a.pct || 0); }, 0);
                if (!act.length) { return 0; }
                if (!w) { return act.reduce(function(t, a) { return t + a.cpi; }, 0) / act.length; }
                return act.reduce(function(t, a) { return t + a.cpi * (+a.pct || 0); }, 0) / w;
            }

            /* =====================================================
            RENDER: EXCLUSIONS
            ===================================================== */
            function renderExcl() {
                var rules = (CLIENT_BLOCKS[S.client] || []);
                $('#cntExcl').text(D.excluded.length + rules.length);
                var html = D.excluded.map(function(x) {
                    return '<div class="excl-item" data-sup="' + x.sup + '"><div class="x-ic"><i class="fas fa-ban"></i></div><div>' +
                        '<div class="x-title">' + esc(supName(x.sup)) + ' <span class="sup-meta">' + x.sup + '</span></div>' +
                        '<div class="x-reason">' + esc(x.reason) + '</div><div class="x-meta">Excluded by ' + esc(x.by) + ' · ' + esc(x.at) + '</div></div>' +
                        '<div class="x-act"><button type="button" class="btn btn-light-custom btn-sm x-restore"' + (readOnly ? ' disabled' : '') + '><i class="fas fa-undo"></i> Restore</button></div></div>';
                }).join('');
                html += rules.map(function(r) {
                    return '<div class="excl-item"><div class="x-ic rule"><i class="fas fa-shield-alt"></i></div><div>' +
                        '<div class="x-title">' + esc(supName(r[0])) + ' <span class="sup-meta">' + r[0] + '</span></div>' +
                        '<div class="x-reason">' + esc(r[1]) + '</div><div class="x-meta">Client rule for ' + esc(S.client) + '. Change it in Routing &amp; Allocation &gt; Exclusion Rules.</div></div></div>';
                }).join('');
                $('#exclList').html(html || '<div class="excl-empty">No suppliers are excluded from this survey.</div>');
            }

            /* =====================================================
            RENDER: ELIGIBILITY CHECK
            ===================================================== */
            function ck(c) { return c[0] ? '<i class="fas fa-check-circle ck ok"></i>' : '<i class="fas fa-times-circle ck fail" title="' + esc(c[1]) + '"></i>'; }
            function renderCheck() {
                $('#checkSub').text('Every supplier checked against this survey: ' + S.country + ', ' + S.devices.split('').map(function(d) { return DEVICE_NAMES[d]; }).join(' / ') + ', quality ' + D.rules.quality + '+, fraud under ' + FRAUD_MAX + '%');
                var eligible = 0;
                $('#checkBody').html(Object.keys(SUPPLIERS).map(function(sid) {
                    var s = SUPPLIERS[sid], e = eligibility(sid), c = e.checks, a = findAlloc(sid), res, act = '';
                    if (e.ok) { eligible++; }
                    if (isExcluded(sid)) { res = '<span class="status-badge badge-danger-soft">Excluded</span>'; }
                    else if (a) { res = '<span class="status-badge a-active">Approved</span>'; }
                    else if (e.ok) { res = '<span class="status-badge badge-user">Eligible</span>'; act = '<button type="button" class="btn btn-light-custom btn-sm c-add"' + (readOnly ? ' disabled' : '') + '><i class="fas fa-plus"></i> Add</button>'; }
                    else { res = '<span class="status-badge badge-neutral">Not eligible</span>'; }
                    return '<tr data-sup="' + sid + '"><td><span class="sup-name">' + esc(s.name) + '</span><div class="sup-meta">' + sid + '</div>' +
                        (e.ok || isExcluded(sid) ? '' : '<div class="elig-reason">' + esc(e.reasons.join('; ')) + '</div>') + '</td>' +
                        '<td>' + ck(c.active) + '</td><td>' + ck(c.market) + '</td><td>' + ck(c.device) + '</td>' +
                        '<td>' + ck(c.quality) + '<div class="sup-meta">' + s.quality + '</div></td><td>' + ck(c.fraud) + '<div class="sup-meta">' + s.fraud + '%</div></td>' +
                        '<td>' + ck(c.client) + '</td><td>' + res + '</td><td class="text-right">' + act + '</td></tr>';
                }).join(''));
                $('#checkLegend').html('<span><i class="fas fa-check-circle ck ok text-success"></i> passes</span><span><i class="fas fa-times-circle text-danger"></i> fails (hover for the reason)</span><span>' + eligible + ' of ' + Object.keys(SUPPLIERS).length + ' suppliers are eligible</span>');
            }

            /* =====================================================
            RENDER: HISTORY, SUMMARY, CHECKS
            ===================================================== */
            function renderHistory() {
                $('#historyList').html(D.history.map(function(a) {
                    return '<li class="activity-item"><div class="activity-icon ' + a[0] + '"><i class="fas ' + a[1] + '"></i></div>' + '<div>' + '<div class="activity-title">' + esc(a[2]) + '</div><div class="activity-desc">' + esc(a[4]) + ' · ' + esc(a[3]) + '</div>' +
                        '<div class="a-change">' + a[5] + '</div>' + (a[6] ? '<div class="a-meta mt-1"><i class="far fa-comment-alt mr-1"></i>' + esc(a[6]) + '</div>' : '') + '</div>' + '</li>';
                }).join(''));
            }
            function checks() {
                var out = [], act = activeAlloc(), sum = act.reduce(function(t, a) { return t + (+a.pct || 0); }, 0);
                if (!act.length) { out.push(['err', 'No active supplier. The survey gets no traffic.']); }
                if (D.rules.mode === 'percent' && act.length) { out.push(sum === 100 ? ['ok', 'Active allocation adds up to 100%.'] : ['err', 'Active allocation adds up to ' + sum + '%, not 100%.']); }
                var low = D.alloc.filter(function(a) { return margin(a.cpi) < D.rules.margin; });
                out.push(low.length ? ['warn', low.length + ' supplier CPI' + (low.length > 1 ? 's are' : ' is') + ' below the ' + D.rules.margin + '% minimum margin: ' + low.map(function(a) { return supName(a.sup); }).join(', ') + '.'] : ['ok', 'Every supplier CPI meets the ' + D.rules.margin + '% margin.']);
                var inel = D.alloc.filter(function(a) { return !eligibility(a.sup).ok; });
                if (inel.length) { out.push(['err', inel.map(function(a) { return supName(a.sup); }).join(', ') + (inel.length > 1 ? ' are' : ' is') + ' no longer eligible.']); }
                var remaining = Math.max(0, S.required - S.completes);
                var capLeft = act.reduce(function(t, a) { return t === null || a.cap === '' ? null : t + Math.max(0, a.cap - a.starts); }, 0);
                if (remaining && capLeft !== null) {
                    var needStarts = Math.round(remaining / Math.max(0.01, S.ir / 100 * 0.82));
                    out.push(capLeft >= needStarts ? ['ok', 'Traffic caps leave room for about ' + num(needStarts) + ' more entries needed.'] : ['warn', 'Traffic caps allow ' + num(capLeft) + ' more entries, but about ' + num(needStarts) + ' are needed for ' + num(remaining) + ' completes.']);
                }
                var badDates = D.alloc.filter(function(a) { return a.start && a.end && a.end < a.start; });
                if (badDates.length) { out.push(['err', 'End date is before start date for ' + badDates.map(function(a) { return supName(a.sup); }).join(', ') + '.']); }
                return out;
            }
            function renderSummary() {
                var act = activeAlloc(), paused = D.alloc.length - act.length, sum = act.reduce(function(t, a) { return t + (+a.pct || 0); }, 0), bc = blendedCpi();
                $('#sumApproved').text(D.alloc.length);
                $('#sumApprovedSub').text(act.length + ' active' + (paused ? ', ' + paused + ' paused' : ''));
                $('#sumAlloc').text(sum + '%');
                $('#sumAllocSub').text(D.rules.mode === 'priority' ? 'priority mode, % is a guide only' : (sum === 100 ? 'split across active suppliers' : 'should add up to 100%')).toggleClass('text-danger', D.rules.mode === 'percent' && sum !== 100);
                $('#sumCpi').text(act.length ? money(bc) : '—');
                $('#sumCpiSub').text(act.length ? margin(bc).toFixed(1) + '% margin on ' + money(S.cpi) : 'no active suppliers').toggleClass('text-danger', act.length > 0 && margin(bc) < D.rules.margin);
                var rules = (CLIENT_BLOCKS[S.client] || []).length;
                $('#sumExcl').text(D.excluded.length + rules);
                $('#sumExclSub').text(D.excluded.length + ' by HBG, ' + rules + ' by client rule');
                $('#checkList').html(checks().map(function(c) {
                    var ic = { ok: 'fa-check-circle', warn: 'fa-exclamation-triangle', err: 'fa-times-circle' }[c[0]];
                    return '<li class="' + c[0] + '"><i class="fas ' + ic + '"></i><span>' + esc(c[1]) + '</span></li>';
                }).join(''));
                $('#ruleMode').val(D.rules.mode); $('#ruleMargin').val(D.rules.margin); $('#ruleQuality').val(D.rules.quality);
                $('#ruleModeHelp').text(D.rules.mode === 'percent' ? 'Entries are split by the % on each supplier.' : 'Priority 1 gets traffic until its cap, then priority 2.');
            }

            /* =====================================================
            CHANGE TRACKING
            ===================================================== */
            var baseline = JSON.stringify(D);
            var FIELDS = [['status', 'status'], ['cpi', 'CPI'], ['pct', 'allocation'], ['cap', 'traffic cap'], ['daily', 'daily cap'], ['priority', 'priority'], ['quality', 'quality threshold'], ['start', 'start date'], ['end', 'end date']];
            function fmt(k, v) {
                if (v === '' || v == null) { return 'none'; }
                if (k === 'cpi') { return money(v); }
                if (k === 'pct') { return v + '%'; }
                return v;
            }
            function changes() {
                var base = JSON.parse(baseline), out = [], old = {};
                $.each(base.alloc, function(i, a) { old[a.sup] = a; });
                $.each(D.alloc, function(i, a) {
                    var o = old[a.sup], n = supName(a.sup);
                    delete old[a.sup];
                    if (!o) { out.push({ label: n, from: 'none', to: 'added (' + money(a.cpi) + ', ' + a.pct + '%)' }); return; }
                    $.each(FIELDS, function(j, f) { if (String(o[f[0]]) !== String(a[f[0]])) { out.push({ label: n + ': ' + f[1], from: fmt(f[0], o[f[0]]), to: fmt(f[0], a[f[0]]) }); } });
                });
                $.each(old, function(sid, a) { out.push({ label: supName(sid), from: money(a.cpi) + ', ' + a.pct + '%', to: 'removed' }); });
                var bx = base.excluded.map(function(x) { return x.sup; }), cx = D.excluded.map(function(x) { return x.sup; });
                $.each(cx, function(i, s) { if (bx.indexOf(s) < 0) { out.push({ label: supName(s), from: 'allowed', to: 'excluded' }); } });
                $.each(bx, function(i, s) { if (cx.indexOf(s) < 0) { out.push({ label: supName(s), from: 'excluded', to: 'restored' }); } });
                if (base.rules.mode !== D.rules.mode) { out.push({ label: 'Traffic splitting', from: base.rules.mode === 'percent' ? 'By %' : 'By priority', to: D.rules.mode === 'percent' ? 'By %' : 'By priority' }); }
                if (+base.rules.margin !== +D.rules.margin) { out.push({ label: 'Minimum margin', from: base.rules.margin + '%', to: D.rules.margin + '%' }); }
                if (+base.rules.quality !== +D.rules.quality) { out.push({ label: 'Default quality threshold', from: base.rules.quality, to: D.rules.quality }); }
                return out;
            }
            function changeItem(c) { return '<li><div class="c-label">' + esc(c.label) + '</div><del>' + esc(c.from) + '</del> → <ins>' + esc(c.to) + '</ins></li>'; }

            function renderAll() {
                renderAlloc(); renderExcl(); renderCheck(); renderHistory(); renderSummary();
                var ch = changes();
                $('#changeArea').html(readOnly ? '<div class="changes-empty"><i class="fas fa-lock mr-1"></i> ' + S.status + ' surveys are read-only.</div>'
                    : (ch.length ? '<div class="small text-muted mb-1">' + ch.length + ' change' + (ch.length > 1 ? 's' : '') + '</div><ul class="change-list">' + ch.map(changeItem).join('') + '</ul>' : '<div class="changes-empty">No changes yet.</div>'));
                $('.js-save, .js-discard').prop('disabled', readOnly || !ch.length);
                if (readOnly) {
                    $('.tab-content').find('input, select, .a-edit, .a-toggle, .a-exclude, .a-remove').prop('disabled', true);
                    $('#addAllocBtn, #addExclBtn, #splitEven, #versionNote').prop('disabled', true);
                }
            }

            /* =====================================================
            INLINE EDITING
            ===================================================== */
            function rowAlloc(el) { return findAlloc($(el).closest('tr').data('sup')); }
            function numOrBlank(v) { return v === '' ? '' : +v; }
            $('#allocBody').on('change', '.a-cpi', function() { rowAlloc(this).cpi = +(+this.value || 0).toFixed(2); renderAll(); });
            $('#allocBody').on('change', '.a-pct', function() { rowAlloc(this).pct = Math.max(0, Math.min(100, +this.value || 0)); renderAll(); });
            $('#allocBody').on('change', '.a-cap', function() { rowAlloc(this).cap = numOrBlank(this.value); renderAll(); });
            $('#allocBody').on('change', '.a-priority', function() { rowAlloc(this).priority = Math.max(1, +this.value || 1); renderAll(); });
            $('#allocBody').on('click', '.a-toggle', function() { var a = rowAlloc(this); a.status = a.status === 'Active' ? 'Paused' : 'Active'; renderAll(); });
            $('#allocBody').on('click', '.a-remove', function() {
                var a = rowAlloc(this);
                if (a.completes && !confirm(supName(a.sup) + ' already has ' + a.completes + ' completes. Remove it from this survey? Its completes stay counted.')) { return; }
                D.alloc = D.alloc.filter(function(x) { return x !== a; });
                renderAll();
            });
            $('#allocBody').on('click', '.a-exclude', function() { openExclude(rowAlloc(this).sup); });
            $('#splitEven').on('click', function() {
                var act = activeAlloc();
                if (!act.length) { return; }
                var each = Math.floor(100 / act.length), extra = 100 - each * act.length;
                $.each(act.slice().sort(function(x, y) { return x.priority - y.priority; }), function(i, a) { a.pct = each + (i < extra ? 1 : 0); });
                renderAll();
            });
            $('#ruleMode').on('change', function() { D.rules.mode = this.value; renderAll(); });
            $('#ruleMargin').on('change', function() { D.rules.margin = Math.max(0, +this.value || 0); renderAll(); });
            $('#ruleQuality').on('change', function() { D.rules.quality = Math.max(0, Math.min(100, +this.value || 0)); renderAll(); });

            /* =====================================================
            ADD / EDIT ALLOCATION
            ===================================================== */
            var editing = null;
            function supplierInfo(sid) {
                var s = SUPPLIERS[sid];
                if (!s) { $('#aSupplierInfo').text(''); return; }
                $('#aSupplierInfo').html('Quality ' + s.quality + ' · fraud ' + s.fraud + '% · markets ' + s.markets.join(', ') + ' · usual CPI ' + money(s.cpi));
            }
            function showMargin() {
                var v = +$('#aCpi').val();
                if (!v) { $('#aMargin').text('').removeClass('text-danger text-success'); return; }
                var m = margin(v);
                $('#aMargin').text(m.toFixed(1) + '% margin on ' + money(S.cpi) + (m < D.rules.margin ? ', below the ' + D.rules.margin + '% minimum' : '')).toggleClass('text-danger', m < D.rules.margin).toggleClass('text-success', m >= D.rules.margin);
            }
            function openAdd(sid) {
                editing = null;
                var opts = Object.keys(SUPPLIERS).filter(function(k) { return !findAlloc(k) && eligibility(k).ok; });
                if (!opts.length) { alert('No other supplier is eligible for this survey. Check the Eligibility Check tab for reasons.'); return; }
                $('#allocForm')[0].reset(); $('#allocForm').removeClass('was-validated');
                $('#aSupplier').prop('disabled', false).html('<option value="">Choose a supplier</option>' + opts.map(function(k) { return '<option value="' + k + '">' + esc(SUPPLIERS[k].name) + ' (' + k + ')</option>'; }).join(''));
                $('#aSupplier').val(sid && opts.indexOf(sid) > -1 ? sid : '');
                var s = SUPPLIERS[$('#aSupplier').val()];
                $('#aCpi').val(s ? s.cpi.toFixed(2) : ''); $('#aPct').val(0);
                $('#aPriority').val(D.alloc.reduce(function(m, a) { return Math.max(m, a.priority); }, 0) + 1);
                $('#aCap').val(S.required * 2); $('#aDaily').val(''); $('#aQuality').val(D.rules.quality);
                $('#aStart').val(S.start); $('#aEnd').val(S.end); $('#aStatus').val('Active');
                supplierInfo($('#aSupplier').val()); showMargin();
                $('#allocModalTitle').text('Add Supplier'); $('#allocSubmit').text('Add Supplier');
                $('#allocModal').modal('show');
            }
            $('#addAllocBtn').on('click', function() { openAdd(); });
            $('#checkBody').on('click', '.c-add', function() { openAdd($(this).closest('tr').data('sup')); });
            $('#aSupplier').on('change', function() {
                var s = SUPPLIERS[this.value];
                if (s && !editing) { $('#aCpi').val(s.cpi.toFixed(2)); }
                supplierInfo(this.value); showMargin();
            });
            $('#aCpi').on('input', showMargin);
            $('#allocBody').on('click', '.a-edit', function() {
                editing = rowAlloc(this);
                $('#allocForm').removeClass('was-validated');
                $('#aSupplier').html('<option value="' + editing.sup + '">' + esc(supName(editing.sup)) + ' (' + editing.sup + ')</option>').prop('disabled', true);
                $('#aStatus').val(editing.status); $('#aCpi').val(editing.cpi.toFixed(2)); $('#aPct').val(editing.pct); $('#aPriority').val(editing.priority);
                $('#aCap').val(editing.cap); $('#aDaily').val(editing.daily); $('#aQuality').val(editing.quality);
                $('#aStart').val(editing.start); $('#aEnd').val(editing.end);
                supplierInfo(editing.sup); showMargin();
                $('#allocModalTitle').text('Edit Allocation'); $('#allocSubmit').text('Update Allocation');
                $('#allocModal').modal('show');
            });
            $('#allocForm').on('submit', function(e) {
                e.preventDefault();
                var badDate = $('#aStart').val() && $('#aEnd').val() && $('#aEnd').val() < $('#aStart').val();
                document.getElementById('aEnd').setCustomValidity(badDate ? 'before start' : '');
                if (!this.checkValidity()) { $(this).addClass('was-validated'); return; }
                var vals = {
                    status: $('#aStatus').val(), cpi: +(+$('#aCpi').val()).toFixed(2), pct: +$('#aPct').val(), priority: Math.max(1, +$('#aPriority').val() || 1),
                    cap: numOrBlank($('#aCap').val()), daily: numOrBlank($('#aDaily').val()), quality: +$('#aQuality').val() || D.rules.quality,
                    start: $('#aStart').val(), end: $('#aEnd').val()
                };
                if (editing) { $.extend(editing, vals); }
                else { D.alloc.push($.extend({ sup: $('#aSupplier').val(), starts: 0, completes: 0 }, vals)); }
                $('#allocModal').modal('hide');
                renderAll();
            });

            /* =====================================================
            EXCLUSIONS
            ===================================================== */
            function openExclude(sid) {
                var opts = Object.keys(SUPPLIERS).filter(function(k) { return !isExcluded(k) && !clientBlock(k); });
                $('#exclForm')[0].reset(); $('#exclForm').removeClass('was-validated');
                $('#xSupplier').html('<option value="">Choose a supplier</option>' + opts.map(function(k) { return '<option value="' + k + '">' + esc(SUPPLIERS[k].name) + ' (' + k + ')' + (findAlloc(k) ? ' · approved' : '') + '</option>'; }).join(''));
                $('#xSupplier').val(sid || '').trigger('change');
                $('#exclModal').modal('show');
            }
            $('#addExclBtn').on('click', function() { openExclude(); });
            $('#xSupplier').on('change', function() {
                var a = findAlloc(this.value);
                $('#xWarn').text(a ? 'This supplier is approved' + (a.completes ? ' with ' + a.completes + ' completes' : '') + '. Excluding it removes its allocation.' : '');
            });
            $('#exclForm').on('submit', function(e) {
                e.preventDefault();
                if (!this.checkValidity()) { $(this).addClass('was-validated'); return; }
                var sid = $('#xSupplier').val();
                D.alloc = D.alloc.filter(function(a) { return a.sup !== sid; });
                D.excluded.push({ sup: sid, reason: $.trim($('#xReason').val()), by: 'You', at: 'unsaved' });
                $('#exclModal').modal('hide');
                renderAll();
            });
            $('#exclList').on('click', '.x-restore', function() {
                var sid = $(this).closest('.excl-item').data('sup');
                D.excluded = D.excluded.filter(function(x) { return x.sup !== sid; });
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
                var errs = checks().filter(function(c) { return c[0] === 'err' && /End date/.test(c[1]); });
                if (errs.length) { flash(false, '<i class="fas fa-exclamation-circle mr-1"></i> ' + esc(errs[0][1])); return; }
                var note = $.trim($('#versionNote').val());
                $('#versionNote').toggleClass('is-invalid', !note);
                if (!note) { $('#versionNote').focus(); return; }
                var warn = checks().filter(function(c) { return c[0] !== 'ok'; }).map(function(c) { return c[1]; });
                if (S.status === 'Live') { warn.push('This survey is Live. Routing uses the new allocation for the next entry.'); }
                $('#saveModalList').html(ch.map(changeItem).join(''));
                $('#saveModalWarn').html(warn.length ? '<div class="alert alert-warning mb-0" style="font-size:12px;"><i class="fas fa-exclamation-triangle mr-1"></i> ' + warn.map(esc).join('<br>') + '</div>' : '');
                $('#saveModal').modal('show');
            });
            $('#confirmSave').on('click', function() {
                /* In production: PUT /api/surveys/{id}/supplier-allocations with { allocations, exclusions, rules, note } */
                var ch = changes(), note = $.trim($('#versionNote').val());
                var now = new Date(), stamp = now.toISOString().slice(0, 10) + ' ' + now.toTimeString().slice(0, 5);
                $.each(D.excluded, function(i, x) { if (x.at === 'unsaved') { x.at = stamp; } });
                D.history.unshift(['config', 'fa-truck', 'Supplier allocation updated', 'You', stamp, ch.slice(0, 3).map(function(c) { return esc(c.label) + ' <del>' + esc(c.from) + '</del> → <ins>' + esc(c.to) + '</ins>'; }).join('<br>') + (ch.length > 3 ? '<br>and ' + (ch.length - 3) + ' more' : ''), note]);
                version++;
                $('#versionPill').text('v' + version);
                baseline = JSON.stringify(D);
                $('#versionNote').val('').removeClass('is-invalid');
                $('#saveModal').modal('hide');
                renderAll();
                flash(true, '<i class="fas fa-check-circle mr-1"></i> Saved as version ' + version + '.');
            });
            $('.js-discard').on('click', function() {
                if (!confirm('Discard all unsaved changes?')) { return; }
                D = JSON.parse(baseline);
                $('#versionNote').val('').removeClass('is-invalid');
                renderAll();
            });
            $(window).on('beforeunload', function() { if (changes().length) { return 'You have unsaved changes.'; } });

            renderAll();
        });
    </script>

<?php include("../footer.php") ?>
