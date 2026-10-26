<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list allocation-rules">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-random"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Allocation Rules</h6>
                            <div class="client-meta"> Reusable policies for splitting survey traffic between suppliers, with commercial guardrails, performance weighting and pacing. </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <button id="exportPolicies" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <button id="addPolicy" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-plus"></i> Add Policy
                        </button>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Active Policies </div>
                            <div class="summary-value" id="sumActive"> 0 </div>
                            <div class="summary-change" id="sumActiveSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-random"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Surveys Covered </div>
                            <div class="summary-value" id="sumSurveys"> 0 </div>
                            <div class="summary-change" id="sumSurveysSub"></div>
                            <div class="summary-icon green"><i class="fas fa-poll-h"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Default Policy </div>
                            <div class="summary-value" id="sumDefault" style="font-size:16px"> — </div>
                            <div class="summary-change" id="sumDefaultSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-star"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Lowest Margin Floor </div>
                            <div class="summary-value" id="sumMargin"> 0% </div>
                            <div class="summary-change" id="sumMarginSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-percentage"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-layer-group"></i> </div>
                        <div>
                            <h3 class="card-title">Allocation Policies</h3>
                            <div class="section-subtitle"> A survey uses the policy applied to it, or the default policy. Per-survey overrides live in Supplier Allocation. </div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-4 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="policySearch" class="form-control" placeholder="Search policy, ID, supplier...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-3 col-md-4 mb-2 mb-lg-0">
                            <select id="methodFilter" class="custom-select"><option value=""> All Methods </option></select>
                        </div>
                        <div class="col-lg-3 col-md-4 mb-2 mb-lg-0">
                            <select id="statusFilter" class="custom-select">
                                <option value=""> All Status </option>
                                <option>Active</option>
                                <option>Inactive</option>
                                <option>Scheduled</option>
                                <option>Expired</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-4">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i> Reset </button>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="policyTable" class="table custom-table rules-table">
                        <thead>
                            <tr>
                                <th>Policy</th>
                                <th>Traffic Split</th>
                                <th>Guardrails</th>
                                <th>Scope</th>
                                <th>Surveys</th>
                                <th>Status &amp; Dates</th>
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
        ADD / EDIT POLICY MODAL
    ========================================================= -->
    <div class="modal fade" id="policyModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <form id="policyForm" novalidate>
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="policyModalTitle">Add Policy</h5>
                        <small class="text-muted" id="policyModalSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="modal-section">Policy</div>
                    <div class="form-row">
                        <div class="col-md-7 form-group">
                            <label for="pName">Policy Name <span class="text-danger">*</span></label>
                            <input type="text" id="pName" class="form-control" required maxlength="80">
                            <div class="invalid-feedback">Enter a policy name.</div>
                        </div>
                        <div class="col-md-5 form-group">
                            <label for="pMethod">Traffic Splitting</label>
                            <select id="pMethod" class="custom-select"></select>
                        </div>
                    </div>

                    <div class="modal-section">Suppliers</div>
                    <div class="method-help" id="methodHelp"></div>
                    <div class="table-responsive">
                        <table class="table split-table">
                            <thead id="splitHead"></thead>
                            <tbody id="splitBody"></tbody>
                        </table>
                    </div>
                    <div class="d-flex justify-content-between align-items-center flex-wrap mb-2">
                        <div class="d-flex" style="gap:6px">
                            <select id="addSupSel" class="custom-select custom-select-sm" style="width:220px"></select>
                            <button type="button" class="btn btn-light-custom btn-sm" id="addSupBtn"><i class="fas fa-plus"></i> Add</button>
                        </div>
                        <div class="split-sum" id="splitSum"></div>
                    </div>
                    <div class="action-box mb-2" id="perfBox">
                        <div class="form-row">
                            <div class="col-md-3 col-6 form-group mb-2"><label class="small font-weight-bold">Conversion weight</label><div class="input-group input-group-sm"><input type="number" id="wConv" class="form-control" min="0" max="100"><div class="input-group-append"><span class="input-group-text">%</span></div></div></div>
                            <div class="col-md-3 col-6 form-group mb-2"><label class="small font-weight-bold">Quality weight</label><div class="input-group input-group-sm"><input type="number" id="wQuality" class="form-control" readonly><div class="input-group-append"><span class="input-group-text">%</span></div></div></div>
                            <div class="col-md-3 col-6 form-group mb-2"><label class="small font-weight-bold">History window</label><div class="input-group input-group-sm"><input type="number" id="wWindow" class="form-control" min="1" max="180"><div class="input-group-append"><span class="input-group-text">days</span></div></div></div>
                            <div class="col-md-3 col-6 form-group mb-2"><label class="small font-weight-bold">Min starts</label><input type="number" id="wMin" class="form-control form-control-sm" min="0"></div>
                            <div class="col-md-3 col-6 form-group mb-0"><label class="small font-weight-bold">Floor per supplier</label><div class="input-group input-group-sm"><input type="number" id="wFloor" class="form-control" min="0" max="50"><div class="input-group-append"><span class="input-group-text">%</span></div></div></div>
                            <div class="col-md-3 col-6 form-group mb-0"><label class="small font-weight-bold">Ceiling per supplier</label><div class="input-group input-group-sm"><input type="number" id="wCeil" class="form-control" min="10" max="100"><div class="input-group-append"><span class="input-group-text">%</span></div></div></div>
                            <div class="col-md-6 a-help align-self-end">Suppliers with fewer starts than the minimum in the window get the floor share until they have enough history.</div>
                        </div>
                    </div>

                    <div class="modal-section">Commercial Guardrails</div>
                    <div class="form-row">
                        <div class="col-md-4 form-group">
                            <label for="pMargin">Minimum Margin</label>
                            <div class="input-group"><input type="number" id="pMargin" class="form-control" min="0" max="90" required><div class="input-group-append"><span class="input-group-text">%</span></div></div>
                        </div>
                        <div class="col-md-4 form-group">
                            <label for="pMaxCpi">Max Supplier CPI</label>
                            <div class="input-group"><input type="number" id="pMaxCpi" class="form-control" min="10" max="100" required><div class="input-group-append"><span class="input-group-text">% of client CPI</span></div></div>
                        </div>
                        <div class="col-md-4 form-group">
                            <label for="pCost">Daily Cost Threshold</label>
                            <div class="input-group"><div class="input-group-prepend"><span class="input-group-text">$</span></div><input type="number" id="pCost" class="form-control" min="0" placeholder="No limit"></div>
                            <small class="form-text text-muted">Alert when a survey's supplier cost passes this in a day.</small>
                        </div>
                    </div>

                    <div class="modal-section">Pacing</div>
                    <div class="form-row">
                        <div class="col-md-4 form-group">
                            <label for="pPace">Delivery</label>
                            <select id="pPace" class="custom-select">
                                <option value="even">Even across field days</option>
                                <option value="front">Front-loaded (60% in first half)</option>
                                <option value="asap">As fast as possible</option>
                            </select>
                        </div>
                        <div class="col-md-4 form-group">
                            <label for="pHourly">Hourly Cap per Survey</label>
                            <input type="number" id="pHourly" class="form-control" min="0" placeholder="No cap">
                        </div>
                        <div class="col-md-4 form-group d-flex align-items-end">
                            <div class="custom-control custom-switch mb-2">
                                <input type="checkbox" class="custom-control-input" id="pSupPace">
                                <label class="custom-control-label" for="pSupPace">Pace each supplier separately</label>
                            </div>
                        </div>
                    </div>

                    <div class="modal-section">Scope &amp; Schedule <small class="text-muted text-lowercase font-weight-normal">empty scope = all clients and markets</small></div>
                    <div class="form-row">
                        <div class="col-md-6 form-group">
                            <label for="pClients">Clients</label>
                            <select id="pClients" class="form-control scope-select" multiple data-placeholder="All clients"></select>
                        </div>
                        <div class="col-md-6 form-group">
                            <label for="pCountries">Markets</label>
                            <select id="pCountries" class="form-control scope-select" multiple data-placeholder="All markets"></select>
                        </div>
                        <div class="col-md-4 form-group">
                            <label for="pStart">Start Date</label>
                            <input type="date" id="pStart" class="form-control">
                        </div>
                        <div class="col-md-4 form-group">
                            <label for="pEnd">End Date</label>
                            <input type="date" id="pEnd" class="form-control">
                            <div class="invalid-feedback">End date must be on or after the start date.</div>
                        </div>
                        <div class="col-md-4 form-group d-flex align-items-end">
                            <div class="custom-control custom-switch mb-2">
                                <input type="checkbox" class="custom-control-input" id="pActive">
                                <label class="custom-control-label" for="pActive">Policy is on</label>
                            </div>
                        </div>
                    </div>
                    <div class="form-group mb-0">
                        <label for="pNote">Change Note <span class="text-danger">*</span></label>
                        <textarea id="pNote" class="form-control" rows="2" style="height:auto" required placeholder="Why are you adding or changing this policy?"></textarea>
                        <div class="invalid-feedback">Add a short note for the routing history.</div>
                    </div>
                    <div class="alert alert-danger small mt-3 mb-0" id="policyErr" style="display:none"></div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm mr-auto" id="previewFromEdit"><i class="fas fa-chart-bar"></i> Preview</button>
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="submit" class="btn btn-primary btn-sm border-radius" id="policySubmit"> Save Policy </button>
                </div>
                </form>
            </div>
        </div>
    </div>

    <!-- =========================================================
        PREVIEW MODAL
    ========================================================= -->
    <div class="modal fade" id="previewModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="previewTitle">Preview</h5>
                        <small class="text-muted">How a day of traffic would be split under this policy</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="form-row align-items-end mb-2">
                        <div class="col-md-4 col-6 form-group mb-2">
                            <label class="small font-weight-bold" for="vEntries">Entries per day</label>
                            <input type="number" id="vEntries" class="form-control form-control-sm" min="1" value="1000">
                        </div>
                        <div class="col-md-4 col-6 form-group mb-2">
                            <label class="small font-weight-bold" for="vCpi">Client CPI</label>
                            <div class="input-group input-group-sm"><div class="input-group-prepend"><span class="input-group-text">$</span></div><input type="number" id="vCpi" class="form-control" min="0.01" step="0.01" value="3.25"></div>
                        </div>
                    </div>
                    <div class="split-bar mb-1" id="previewBar" style="height:14px"></div>
                    <div class="split-legend mb-3" id="previewLegend"></div>
                    <div class="table-responsive">
                        <table class="table custom-table preview-table mb-0">
                            <thead><tr><th>Supplier</th><th class="text-right">Share</th><th class="text-right">Entries</th><th class="text-right">Est. Completes</th><th class="text-right">Supplier CPI</th><th class="text-right">Cost</th><th>Guardrails</th></tr></thead>
                            <tbody id="previewBody"></tbody>
                            <tfoot id="previewFoot"></tfoot>
                        </table>
                    </div>
                    <div class="small text-muted mt-2" id="previewNote"></div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-primary btn-sm border-radius" data-dismiss="modal"> Close </button>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        APPLY TO SURVEYS MODAL
    ========================================================= -->
    <div class="modal fade" id="applyModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="applyTitle">Apply to Surveys</h5>
                        <small class="text-muted">Surveys not listed here use the default policy, unless another policy covers them.</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label for="applySurveys">Surveys</label>
                        <select id="applySurveys" class="form-control" multiple data-placeholder="Choose surveys"></select>
                        <small class="form-text text-muted" id="applyHelp"></small>
                    </div>
                    <div class="form-group mb-0">
                        <label for="applyReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="applyReason" class="form-control" rows="2" style="height:auto"></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="applyOk"> Apply </button>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        CONFIRM (toggle / delete / default) MODAL
    ========================================================= -->
    <div class="modal fade" id="confirmModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="confirmTitle">Confirm</h5>
                        <small class="text-muted" id="confirmSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div id="confirmWarn"></div>
                    <div class="form-group mb-0">
                        <label for="confirmReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="confirmReason" class="form-control" rows="2" style="height:auto"></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="confirmOk"> Confirm </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO)
            In production: GET /api/routing/allocation-policies, supplier performance from GET /api/suppliers/performance?days=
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
            var USER = 'You';

            /* Supplier master + recent performance (conversion %, quality score) */
            var SUPPLIERS = {
                'SUP-000001': { name: 'Panel Network Global', quality: 92, cpi: 2.10, conv: 24.6 },
                'SUP-000002': { name: 'Insight Supply Ltd.', quality: 88, cpi: 2.25, conv: 23.3 },
                'SUP-000003': { name: 'Audience Hub', quality: 81, cpi: 1.80, conv: 19.8 },
                'SUP-000004': { name: 'Research Panel Co.', quality: 85, cpi: 2.40, conv: 21.5 },
                'SUP-000005': { name: 'Mobile Pulse', quality: 64, cpi: 1.60, conv: 15.2 },
                'SUP-000006': { name: 'B2B Voices', quality: 90, cpi: 6.50, conv: 9.4 },
                'SUP-000007': { name: 'HBG Owned Panel', quality: 94, cpi: 1.50, conv: 22.1 },
                'SUP-000008': { name: 'Rewards Republic', quality: 58, cpi: 1.70, conv: 17.0 }
            };
            /* Categorical colours for suppliers in split bars (fixed per supplier so they match everywhere) */
            var SUP_COLOR = { 'SUP-000001': '#3f4bb0', 'SUP-000002': '#2a9d88', 'SUP-000003': '#d9a800', 'SUP-000004': '#b0478a', 'SUP-000005': '#e07b39', 'SUP-000006': '#5b8fd6', 'SUP-000007': '#6c6d6d', 'SUP-000008': '#a33b3b' };

            var METHODS = {
                fixed: { label: 'Fixed %', cls: 'success', help: 'Each supplier gets a fixed share of entries. Shares must add up to 100%.' },
                priority: { label: 'Priority Waterfall', cls: 'warning', help: 'Priority 1 gets entries until its daily cap, then priority 2, and so on. Every supplier except the last needs a daily cap.' },
                even: { label: 'Even Split', cls: 't-eligibility', help: 'Entries are split evenly between the suppliers listed.' },
                performance: { label: 'Performance-Weighted', cls: 't-quality', help: 'Shares follow each supplier\'s recent conversion and quality, within the floor and ceiling.' }
            };
            var PACE = { even: 'Even pacing', front: 'Front-loaded', asap: 'As fast as possible' };

            var POLICIES = [
                { id: 'AR-0001', name: 'Standard consumer split', method: 'fixed', isDefault: true,
                  splits: [{ sup: 'SUP-000001', pct: 50, priority: 1, cap: '' }, { sup: 'SUP-000002', pct: 30, priority: 2, cap: '' }, { sup: 'SUP-000007', pct: 20, priority: 3, cap: '' }],
                  perf: { conv: 60, window: 30, min: 200, floor: 10, ceil: 60 }, commercial: { margin: 30, maxCpi: 70, cost: '' }, pacing: { mode: 'even', hourly: '', supplier: true },
                  scope: { clients: [], countries: [] }, start: '2026-01-01', end: '', active: true, version: 4, by: 'Mark T.', modified: '2026-10-05 16:45', surveys: ['SUR-000001', 'SUR-000002', 'SUR-000008', 'SUR-000009', 'SUR-000012'] },
                { id: 'AR-0002', name: 'US/CA performance weighted', method: 'performance', isDefault: false,
                  splits: [{ sup: 'SUP-000001', pct: 0, priority: 1, cap: '' }, { sup: 'SUP-000002', pct: 0, priority: 2, cap: '' }, { sup: 'SUP-000003', pct: 0, priority: 3, cap: '' }, { sup: 'SUP-000004', pct: 0, priority: 4, cap: '' }, { sup: 'SUP-000007', pct: 0, priority: 5, cap: '' }],
                  perf: { conv: 60, window: 30, min: 200, floor: 10, ceil: 40 }, commercial: { margin: 30, maxCpi: 70, cost: 1500 }, pacing: { mode: 'even', hourly: 120, supplier: true },
                  scope: { clients: [], countries: ['US', 'CA'] }, start: '2026-08-01', end: '', active: true, version: 2, by: 'Priya K.', modified: '2026-09-10 11:20', surveys: ['SUR-000007', 'SUR-000013'] },
                { id: 'AR-0003', name: 'B2B waterfall', method: 'priority', isDefault: false,
                  splits: [{ sup: 'SUP-000006', pct: 0, priority: 1, cap: 300 }, { sup: 'SUP-000002', pct: 0, priority: 2, cap: '' }],
                  perf: { conv: 60, window: 30, min: 200, floor: 10, ceil: 60 }, commercial: { margin: 35, maxCpi: 65, cost: 2500 }, pacing: { mode: 'front', hourly: '', supplier: false },
                  scope: { clients: ['Dynata'], countries: [] }, start: '2026-09-28', end: '', active: true, version: 1, by: 'Sarah L.', modified: '2026-09-28 10:30', surveys: ['SUR-000003', 'SUR-000004'] },
                { id: 'AR-0004', name: 'India mobile even split', method: 'even', isDefault: false,
                  splits: [{ sup: 'SUP-000002', pct: 0, priority: 1, cap: '' }, { sup: 'SUP-000007', pct: 0, priority: 2, cap: '' }, { sup: 'SUP-000005', pct: 0, priority: 3, cap: 150 }],
                  perf: { conv: 60, window: 30, min: 200, floor: 10, ceil: 60 }, commercial: { margin: 25, maxCpi: 75, cost: '' }, pacing: { mode: 'asap', hourly: '', supplier: true },
                  scope: { clients: [], countries: ['IN'] }, start: '2026-07-01', end: '', active: false, version: 3, by: 'Daniel R.', modified: '2026-10-01 09:10', surveys: [] },
                { id: 'AR-0005', name: 'Holiday season pacing', method: 'fixed', isDefault: false,
                  splits: [{ sup: 'SUP-000001', pct: 40, priority: 1, cap: '' }, { sup: 'SUP-000002', pct: 30, priority: 2, cap: '' }, { sup: 'SUP-000007', pct: 30, priority: 3, cap: '' }],
                  perf: { conv: 60, window: 30, min: 200, floor: 10, ceil: 60 }, commercial: { margin: 30, maxCpi: 70, cost: '' }, pacing: { mode: 'even', hourly: 80, supplier: true },
                  scope: { clients: [], countries: ['US', 'UK', 'AU'] }, start: '2026-12-20', end: '2027-01-05', active: true, version: 1, by: 'Priya K.', modified: '2026-10-15 15:40', surveys: [] },
                { id: 'AR-0006', name: 'Snack tracker Q3 split', method: 'fixed', isDefault: false,
                  splits: [{ sup: 'SUP-000002', pct: 60, priority: 1, cap: '' }, { sup: 'SUP-000007', pct: 40, priority: 2, cap: '' }],
                  perf: { conv: 60, window: 30, min: 200, floor: 10, ceil: 60 }, commercial: { margin: 30, maxCpi: 70, cost: '' }, pacing: { mode: 'even', hourly: '', supplier: true },
                  scope: { clients: ['Toluna'], countries: ['IN'] }, start: '2026-09-01', end: '2026-09-30', active: true, version: 1, by: 'Sarah L.', modified: '2026-08-28 12:00', surveys: ['SUR-000005', 'SUR-000006'] }
            ];

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function ymd(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
            function fmtDate(d) { return d ? new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }
            function stamp() { var n = new Date(); return ymd(n) + ' ' + n.toTimeString().slice(0, 5); }
            function money(v, dp) { dp = dp == null ? 2 : dp; return '$' + Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
            function supName(id) { return SUPPLIERS[id] ? SUPPLIERS[id].name : id; }
            var CLIENTS = [], COUNTRIES = [];
            $.each(BASICS, function(sid, b) { if (CLIENTS.indexOf(b[1]) < 0) { CLIENTS.push(b[1]); } if (COUNTRIES.indexOf(b[5]) < 0) { COUNTRIES.push(b[5]); } });
            CLIENTS.sort(); COUNTRIES.sort();

            function status(p) {
                if (!p.active) { return 'Inactive'; }
                if (p.start && p.start > TODAY) { return 'Scheduled'; }
                if (p.end && p.end < TODAY) { return 'Expired'; }
                return 'Active';
            }

            /* =====================================================
            SPLIT CALCULATION (shared by the table and the preview)
            Returns [{ sup, share }] with shares in % of entries for a day of `entries`.
            ===================================================== */
            function shares(p, entries) {
                var list = p.splits;
                if (!list.length) { return []; }
                if (p.method === 'fixed') { return list.map(function(s) { return { sup: s.sup, share: +s.pct || 0 }; }); }
                if (p.method === 'even') { return list.map(function(s) { return { sup: s.sup, share: 100 / list.length }; }); }
                if (p.method === 'priority') {
                    var left = entries || 1000, total = left;
                    return list.slice().sort(function(a, b) { return a.priority - b.priority; }).map(function(s, i, arr) {
                        var take = i === arr.length - 1 || s.cap === '' ? left : Math.min(left, +s.cap);
                        left -= take;
                        return { sup: s.sup, share: take / total * 100 };
                    });
                }
                /* Performance: score = conv weight × conversion (scaled to best) + quality weight × quality (scaled to best),
                   then clamp each share to floor/ceiling and spread the difference over the others */
                var wc = (p.perf.conv || 0) / 100, wq = 1 - wc;
                var maxC = Math.max.apply(null, list.map(function(s) { return SUPPLIERS[s.sup].conv; }));
                var maxQ = Math.max.apply(null, list.map(function(s) { return SUPPLIERS[s.sup].quality; }));
                var sc = list.map(function(s) { return wc * SUPPLIERS[s.sup].conv / maxC + wq * SUPPLIERS[s.sup].quality / maxQ; });
                var sum = sc.reduce(function(a, b) { return a + b; }, 0);
                var out = sc.map(function(v) { return v / sum * 100; });
                for (var k = 0; k < 10; k++) {
                    var fixedSum = 0, freeSum = 0, free = [];
                    out = out.map(function(v) { return Math.max(p.perf.floor, Math.min(p.perf.ceil, v)); });
                    out.forEach(function(v, i) { if (v === p.perf.floor || v === p.perf.ceil) { fixedSum += v; } else { freeSum += v; free.push(i); } });
                    var diff = 100 - fixedSum - freeSum;
                    if (Math.abs(diff) < 0.01 || !free.length) { break; }
                    free.forEach(function(i) { out[i] += diff * out[i] / freeSum; });
                }
                return list.map(function(s, i) { return { sup: s.sup, share: out[i] }; });
            }
            function splitBar(arr) {
                return '<div class="split-bar">' + arr.filter(function(x) { return x.share > 0; }).map(function(x) {
                    return '<span style="width:' + x.share + '%;background:' + SUP_COLOR[x.sup] + '" title="' + esc(supName(x.sup)) + ' ' + x.share.toFixed(0) + '%"></span>';
                }).join('') + '</div>';
            }
            function legend(arr) {
                return '<div class="split-legend">' + arr.map(function(x) { return '<span class="lg"><span class="sw" style="background:' + SUP_COLOR[x.sup] + '"></span>' + esc(supName(x.sup)) + ' ' + x.share.toFixed(0) + '%</span>'; }).join('') + '</div>';
            }
            function scopeText(p) {
                var parts = [];
                if (p.scope.clients.length) { parts.push('<span><b>Clients:</b> ' + p.scope.clients.map(esc).join(', ') + '</span>'); }
                if (p.scope.countries.length) { parts.push('<span><b>Markets:</b> ' + p.scope.countries.join(', ') + '</span>'); }
                return '<div class="scope-text">' + (parts.join('') || '<span>All clients and markets</span>') + '</div>';
            }
            function guardText(p) {
                return '<div class="guard-text">Margin <b>' + p.commercial.margin + '%+</b><br>Supplier CPI <b>≤ ' + p.commercial.maxCpi + '%</b><br>' + (p.commercial.cost ? 'Cost alert <b>' + money(p.commercial.cost, 0) + '/day</b><br>' : '') + PACE[p.pacing.mode] + (p.pacing.hourly ? ', ' + p.pacing.hourly + '/hr' : '') + '</div>';
            }

            /* =====================================================
            DATATABLE
            ===================================================== */
            $.each(METHODS, function(k, m) { $('#methodFilter').append(new Option(m.label, k)); $('#pMethod').append(new Option(m.label, k)); });
            var table = $('#policyTable').DataTable({
                data: POLICIES,
                pageLength: 10,
                lengthChange: false,
                scrollX: true,
                autoWidth: false,
                order: [[0, 'asc']],
                columns: [
                    { data: 'name', render: function(d, t, p) { return t === 'display' ? '<a href="#" class="rule-name js-edit">' + esc(d) + (p.isDefault ? '<span class="default-pill">Default</span>' : '') + '</a><span class="status-pill ' + METHODS[p.method].cls + '">' + METHODS[p.method].label + '</span><span class="sub-value d-block mt-1">' + p.id + ' · v' + p.version + ' · ' + esc(p.by) + '</span>' : d + ' ' + p.id + ' ' + METHODS[p.method].label; } },
                    { data: 'splits', orderable: false, render: function(d, t, p) { var s = shares(p, 1000); return t === 'display' ? splitBar(s) + legend(s) : s.map(function(x) { return supName(x.sup); }).join(' '); } },
                    { data: 'commercial', orderable: false, render: function(d, t, p) { return t === 'display' ? guardText(p) : ''; } },
                    { data: 'scope', orderable: false, render: function(d, t, p) { return t === 'display' ? scopeText(p) : p.scope.clients.join(' ') + ' ' + p.scope.countries.join(' '); } },
                    { data: 'surveys', render: function(d, t, p) {
                        if (t !== 'display') { return d.length; }
                        return '<a href="#" class="js-apply"><strong>' + d.length + '</strong> survey' + (d.length === 1 ? '' : 's') + '</a>' + (p.isDefault ? '<div class="sub-value">plus all uncovered</div>' : ''); } },
                    { data: null, render: function(d, t, p) {
                        var s = status(p);
                        if (t !== 'display') { return s; }
                        return '<div class="d-flex align-items-center mb-1"><div class="custom-control custom-switch mr-1"><input type="checkbox" class="custom-control-input js-toggle" id="ps-' + p.id + '"' + (p.active ? ' checked' : '') + '><label class="custom-control-label" for="ps-' + p.id + '"><span class="sr-only">Policy on</span></label></div>' +
                            '<span class="status-badge r-' + s.toLowerCase() + '">' + s + '</span></div><div class="date-text">' + (p.start ? 'From ' + fmtDate(p.start) : 'No start') + '<br>' + (p.end ? 'Until ' + fmtDate(p.end) : 'No end date') + '</div>'; } },
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, p) {
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                            '<button type="button" class="dropdown-item js-edit"><i class="fas fa-pen"></i> Edit Policy</button>' +
                            '<button type="button" class="dropdown-item js-preview"><i class="fas fa-chart-bar"></i> Preview Split</button>' +
                            '<button type="button" class="dropdown-item js-apply"><i class="fas fa-poll-h"></i> Apply to Surveys</button>' +
                            '<button type="button" class="dropdown-item js-dup"><i class="far fa-copy"></i> Duplicate</button>' +
                            (p.isDefault ? '' : '<button type="button" class="dropdown-item js-default"><i class="far fa-star"></i> Set as Default</button>') +
                            '<div class="dropdown-divider"></div><button type="button" class="dropdown-item text-danger js-delete"' + (p.isDefault ? ' disabled title="Set another default first"' : '') + '><i class="fas fa-trash-alt"></i> Delete Policy</button></div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No allocation policies yet.',
                    zeroRecords: 'No policies match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ policies',
                    infoEmpty: 'Showing 0 policies',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            function rowPolicy(el) { return table.row($(el).closest('tr')).data(); }
            function refresh() { table.clear().rows.add(POLICIES).draw(false); renderSummary(); }

            $.fn.dataTable.ext.search.push(function(settings, data, index, p) {
                if (settings.nTable.id !== 'policyTable') { return true; }
                var m = $('#methodFilter').val(), s = $('#statusFilter').val();
                if (m && p.method !== m) { return false; }
                if (s && status(p) !== s) { return false; }
                return true;
            });
            $('#methodFilter, #statusFilter').on('change', function() { table.draw(); });
            var searchTimer;
            $('#policySearch').on('keyup', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { table.search(v).draw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#policySearch').val()).draw(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#policySearch').val(''); $('#methodFilter, #statusFilter').val(''); table.search('').draw(); });

            function renderSummary() {
                var act = POLICIES.filter(function(p) { return status(p) === 'Active'; });
                $('#sumActive').text(act.length);
                $('#sumActiveSub').text((POLICIES.length - act.length) + ' off, scheduled or expired');
                var covered = {}; $.each(act, function(i, p) { $.each(p.surveys, function(j, s) { covered[s] = 1; }); });
                var n = Object.keys(covered).length, total = Object.keys(BASICS).length;
                $('#sumSurveys').text(n);
                $('#sumSurveysSub').text((total - n) + ' of ' + total + ' surveys use the default');
                var def = POLICIES.filter(function(p) { return p.isDefault; })[0];
                $('#sumDefault').text(def ? def.name : 'None');
                $('#sumDefaultSub').text(def ? def.id + ' · ' + METHODS[def.method].label : 'Set a default policy').toggleClass('text-danger', !def);
                var low = act.slice().sort(function(a, b) { return a.commercial.margin - b.commercial.margin; })[0];
                $('#sumMargin').text(low ? low.commercial.margin + '%' : '—');
                $('#sumMarginSub').text(low ? low.name : 'no active policies');
            }
            renderSummary();

            /* =====================================================
            CONFIRM: toggle, delete, set default (reason required)
            ===================================================== */
            var pending = null;
            function confirmAsk(kind, p, title, warn, okText, danger) {
                pending = { kind: kind, p: p };
                $('#confirmTitle').text(title); $('#confirmSub').text(p.id + ' · ' + p.name);
                $('#confirmWarn').html(warn ? '<div class="alert alert-warning small mb-3"><i class="fas fa-exclamation-triangle mr-1"></i> ' + warn + '</div>' : '');
                $('#confirmOk').toggleClass('btn-danger', !!danger).toggleClass('btn-primary', !danger).text(okText);
                $('#confirmReason').val('').removeClass('is-invalid');
                $('#confirmModal').modal('show');
            }
            $('#policyTable').on('change', '.js-toggle', function() {
                var p = rowPolicy(this), on = this.checked;
                this.checked = !on;
                if (!on && p.isDefault) { alert('The default policy cannot be turned off. Set another policy as default first.'); return; }
                pending = null;
                confirmAsk(on ? 'on' : 'off', p, (on ? 'Turn on ' : 'Turn off ') + p.name, !on && p.surveys.length ? p.surveys.length + ' survey' + (p.surveys.length > 1 ? 's' : '') + ' will fall back to the default policy.' : '', on ? 'Turn On' : 'Turn Off');
            });
            $('#policyTable').on('click', '.js-delete', function() {
                var p = rowPolicy(this);
                confirmAsk('delete', p, 'Delete ' + p.name, p.surveys.length ? p.surveys.length + ' survey' + (p.surveys.length > 1 ? 's' : '') + ' will fall back to the default policy.' : '', 'Delete', true);
            });
            $('#policyTable').on('click', '.js-default', function() {
                var p = rowPolicy(this), cur = POLICIES.filter(function(x) { return x.isDefault; })[0];
                confirmAsk('default', p, 'Make ' + p.name + ' the default', 'Every survey without its own policy will use this split' + (cur ? ' instead of ' + esc(cur.name) : '') + '.', 'Set as Default');
            });
            $('#confirmOk').on('click', function() {
                var reason = $.trim($('#confirmReason').val());
                $('#confirmReason').toggleClass('is-invalid', !reason);
                if (!reason || !pending) { return; }
                /* In production: PATCH /api/routing/allocation-policies/{id} or DELETE, with { reason } */
                var p = pending.p;
                if (pending.kind === 'on' || pending.kind === 'off') { p.active = pending.kind === 'on'; }
                if (pending.kind === 'delete') { POLICIES.splice(POLICIES.indexOf(p), 1); }
                if (pending.kind === 'default') { $.each(POLICIES, function(i, x) { x.isDefault = false; }); p.isDefault = true; p.active = true; }
                if (pending.kind !== 'delete') { p.version++; p.by = USER; p.modified = stamp(); }
                pending = null;
                $('#confirmModal').modal('hide');
                refresh();
            });

            /* =====================================================
            APPLY TO SURVEYS
            ===================================================== */
            $.each(BASICS, function(sid, b) { $('#applySurveys').append(new Option(sid + ' · ' + b[0] + ' (' + b[5] + ')', sid)); });
            if ($.fn.select2) { $('#applySurveys').select2({ width: '100%', dropdownParent: $('#applyModal'), placeholder: 'Choose surveys' }); }
            var applying = null;
            $('#policyTable').on('click', '.js-apply', function(e) {
                e.preventDefault();
                applying = rowPolicy(this);
                $('#applyTitle').text('Apply ' + applying.name);
                $('#applySurveys').val(applying.surveys).trigger('change');
                $('#applyReason').val('').removeClass('is-invalid');
                $('#applyHelp').text('');
                $('#applyModal').modal('show');
            });
            $('#applySurveys').on('change', function() {
                if (!applying) { return; }
                var sel = $(this).val() || [], moved = [], outScope = [];
                $.each(sel, function(i, sid) {
                    var other = POLICIES.filter(function(p) { return p !== applying && p.surveys.indexOf(sid) > -1; })[0];
                    if (other) { moved.push(sid + ' (from ' + other.id + ')'); }
                    var b = BASICS[sid], sc = applying.scope;
                    if ((sc.clients.length && sc.clients.indexOf(b[1]) < 0) || (sc.countries.length && sc.countries.indexOf(b[5]) < 0)) { outScope.push(sid); }
                });
                $('#applyHelp').html((moved.length ? 'Moves ' + esc(moved.join(', ')) + '. ' : '') + (outScope.length ? '<span class="text-danger">Outside this policy\'s scope: ' + outScope.join(', ') + '.</span>' : ''));
            });
            $('#applyOk').on('click', function() {
                var reason = $.trim($('#applyReason').val());
                $('#applyReason').toggleClass('is-invalid', !reason);
                if (!reason) { return; }
                var sel = $('#applySurveys').val() || [];
                /* A survey uses one policy, so remove it from any other policy */
                $.each(POLICIES, function(i, p) { if (p !== applying) { p.surveys = p.surveys.filter(function(s) { return sel.indexOf(s) < 0; }); } });
                applying.surveys = sel; applying.version++; applying.by = USER; applying.modified = stamp();
                $('#applyModal').modal('hide');
                refresh();
            });

            /* =====================================================
            ADD / EDIT POLICY
            ===================================================== */
            $.each(CLIENTS, function(i, c) { $('#pClients').append(new Option(c, c)); });
            $.each(COUNTRIES, function(i, c) { $('#pCountries').append(new Option(c, c)); });
            if ($.fn.select2) { $('#policyModal .scope-select').each(function() { $(this).select2({ width: '100%', dropdownParent: $('#policyModal'), placeholder: $(this).data('placeholder') }); }); }

            var editing = null, draft = null;
            function renderSplitEditor() {
                var m = draft.method;
                $('#methodHelp').text(METHODS[m].help);
                $('#perfBox').toggle(m === 'performance');
                $('#splitHead').html('<tr><th>Supplier</th><th class="text-right">Conv.</th><th class="text-right">Quality</th>' + (m === 'fixed' ? '<th>Share</th>' : '') + (m === 'priority' ? '<th>Priority</th><th>Daily Cap</th>' : '') + '<th>Preview</th><th></th></tr>');
                var sh = shares(draft, 1000);
                $('#splitBody').html(draft.splits.length ? draft.splits.map(function(s, i) {
                    var sup = SUPPLIERS[s.sup], share = sh[i] ? sh[i].share : 0;
                    return '<tr data-i="' + i + '"><td><span class="sw" style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:6px;background:' + SUP_COLOR[s.sup] + '"></span><strong>' + esc(sup.name) + '</strong></td>' +
                        '<td class="text-right">' + sup.conv + '%</td><td class="text-right">' + sup.quality + '</td>' +
                        (m === 'fixed' ? '<td><div class="input-group input-group-sm flex-nowrap" style="width:96px"><input type="number" class="form-control n-input s-pct" min="0" max="100" value="' + s.pct + '"><div class="input-group-append"><span class="input-group-text">%</span></div></div></td>' : '') +
                        (m === 'priority' ? '<td><input type="number" class="form-control form-control-sm n-input s-prio" min="1" value="' + s.priority + '"></td><td><input type="number" class="form-control form-control-sm n-input s-cap" min="0" placeholder="None" value="' + s.cap + '"></td>' : '') +
                        '<td class="text-muted">' + share.toFixed(0) + '%</td>' +
                        '<td class="text-right"><button type="button" class="btn action-btn btn-sm s-remove" title="Remove"><i class="fas fa-trash-alt"></i></button></td></tr>';
                }).join('') : '<tr><td colspan="7" class="text-center text-muted">Add at least one supplier.</td></tr>');
                var left = Object.keys(SUPPLIERS).filter(function(k) { return !draft.splits.some(function(s) { return s.sup === k; }); });
                $('#addSupSel').html(left.map(function(k) { return '<option value="' + k + '">' + esc(SUPPLIERS[k].name) + '</option>'; }).join('')).prop('disabled', !left.length);
                $('#addSupBtn').prop('disabled', !left.length);
                var err = splitError();
                $('#splitSum').html(err ? '<span class="text-danger"><i class="fas fa-exclamation-circle"></i> ' + esc(err) + '</span>' : '<span class="text-success"><i class="fas fa-check-circle"></i> Split is valid</span>');
            }
            function splitError() {
                var m = draft.method, n = draft.splits.length;
                if (!n) { return 'Add at least one supplier.'; }
                if (m === 'fixed') { var sum = draft.splits.reduce(function(a, s) { return a + (+s.pct || 0); }, 0); if (sum !== 100) { return 'Shares add up to ' + sum + '%, not 100%.'; } }
                if (m === 'priority') {
                    var sorted = draft.splits.slice().sort(function(a, b) { return a.priority - b.priority; });
                    if (sorted.slice(0, -1).some(function(s) { return s.cap === ''; })) { return 'Every supplier except the last needs a daily cap.'; }
                }
                if (m === 'performance') {
                    if (draft.perf.floor * n > 100) { return 'Floor × ' + n + ' suppliers is over 100%.'; }
                    if (draft.perf.ceil * n < 100) { return 'Ceiling × ' + n + ' suppliers is under 100%.'; }
                    if (draft.perf.floor > draft.perf.ceil) { return 'Floor is above the ceiling.'; }
                }
                return '';
            }
            function readPerf() {
                draft.perf = { conv: Math.max(0, Math.min(100, +$('#wConv').val() || 0)), window: +$('#wWindow').val() || 30, min: +$('#wMin').val() || 0, floor: +$('#wFloor').val() || 0, ceil: +$('#wCeil').val() || 100 };
                $('#wQuality').val(100 - draft.perf.conv);
            }
            $('#pMethod').on('change', function() { draft.method = this.value; renderSplitEditor(); });
            $('#perfBox').on('change', 'input', function() { readPerf(); renderSplitEditor(); });
            $('#splitBody').on('change', '.s-pct', function() { draft.splits[$(this).closest('tr').data('i')].pct = +this.value || 0; renderSplitEditor(); });
            $('#splitBody').on('change', '.s-prio', function() { draft.splits[$(this).closest('tr').data('i')].priority = Math.max(1, +this.value || 1); renderSplitEditor(); });
            $('#splitBody').on('change', '.s-cap', function() { draft.splits[$(this).closest('tr').data('i')].cap = this.value === '' ? '' : +this.value; renderSplitEditor(); });
            $('#splitBody').on('click', '.s-remove', function() { draft.splits.splice($(this).closest('tr').data('i'), 1); renderSplitEditor(); });
            $('#addSupBtn').on('click', function() {
                var k = $('#addSupSel').val(); if (!k) { return; }
                draft.splits.push({ sup: k, pct: 0, priority: draft.splits.length + 1, cap: '' });
                renderSplitEditor();
            });

            function openPolicy(p, copy) {
                editing = copy ? null : p;
                var src = p || { name: '', method: 'fixed', splits: [{ sup: 'SUP-000001', pct: 60, priority: 1, cap: '' }, { sup: 'SUP-000002', pct: 40, priority: 2, cap: '' }],
                    perf: { conv: 60, window: 30, min: 200, floor: 10, ceil: 60 }, commercial: { margin: 30, maxCpi: 70, cost: '' }, pacing: { mode: 'even', hourly: '', supplier: true },
                    scope: { clients: [], countries: [] }, start: TODAY, end: '', active: true };
                draft = $.extend(true, {}, src);
                $('#policyForm').removeClass('was-validated'); $('#policyErr').hide();
                $('#pName').val(copy ? src.name + ' (copy)' : src.name);
                $('#pMethod').val(draft.method);
                $('#wConv').val(draft.perf.conv); $('#wQuality').val(100 - draft.perf.conv); $('#wWindow').val(draft.perf.window); $('#wMin').val(draft.perf.min); $('#wFloor').val(draft.perf.floor); $('#wCeil').val(draft.perf.ceil);
                $('#pMargin').val(draft.commercial.margin); $('#pMaxCpi').val(draft.commercial.maxCpi); $('#pCost').val(draft.commercial.cost);
                $('#pPace').val(draft.pacing.mode); $('#pHourly').val(draft.pacing.hourly); $('#pSupPace').prop('checked', draft.pacing.supplier);
                $('#pClients').val(draft.scope.clients).trigger('change'); $('#pCountries').val(draft.scope.countries).trigger('change');
                $('#pStart').val(draft.start); $('#pEnd').val(draft.end); $('#pActive').prop('checked', copy ? false : draft.active);
                $('#pNote').val('');
                $('#policyModalTitle').text(editing ? 'Edit ' + editing.id : (copy ? 'Duplicate Policy' : 'Add Policy'));
                $('#policyModalSub').text(editing ? 'Saving creates version ' + (editing.version + 1) + '. ' + (editing.surveys.length ? editing.surveys.length + ' survey(s) use this policy.' : '') : (copy ? 'The copy starts turned off and is not applied to any survey.' : 'New policies are not applied to any survey until you apply them.'));
                renderSplitEditor();
                $('#policyModal').modal('show');
            }
            $('#addPolicy').on('click', function() { openPolicy(null); });
            $('#policyTable').on('click', '.js-edit', function(e) { e.preventDefault(); openPolicy(rowPolicy(this)); });
            $('#policyTable').on('click', '.js-dup', function() { openPolicy(rowPolicy(this), true); });

            function readForm() {
                readPerf();
                draft.commercial = { margin: +$('#pMargin').val() || 0, maxCpi: +$('#pMaxCpi').val() || 100, cost: $('#pCost').val() === '' ? '' : +$('#pCost').val() };
                draft.pacing = { mode: $('#pPace').val(), hourly: $('#pHourly').val() === '' ? '' : +$('#pHourly').val(), supplier: $('#pSupPace').prop('checked') };
                draft.scope = { clients: $('#pClients').val() || [], countries: $('#pCountries').val() || [] };
                draft.start = $('#pStart').val(); draft.end = $('#pEnd').val(); draft.active = $('#pActive').prop('checked');
                draft.name = $.trim($('#pName').val());
            }
            $('#policyForm').on('submit', function(e) {
                e.preventDefault();
                var bad = $('#pStart').val() && $('#pEnd').val() && $('#pEnd').val() < $('#pStart').val();
                document.getElementById('pEnd').setCustomValidity(bad ? 'before start' : '');
                var err = splitError();
                $('#policyErr').toggle(!!err).text(err ? 'Fix the supplier split: ' + err : '');
                if (!this.checkValidity() || err) { $(this).addClass('was-validated'); return; }
                readForm();
                if (editing && editing.isDefault && !draft.active) { $('#policyErr').show().text('The default policy must stay on.'); return; }
                /* In production: POST or PUT /api/routing/allocation-policies with { policy, note } */
                if (editing) {
                    $.extend(editing, draft, { version: editing.version + 1, by: USER, modified: stamp(), id: editing.id, isDefault: editing.isDefault, surveys: editing.surveys });
                } else {
                    var next = POLICIES.reduce(function(m, p) { return Math.max(m, +p.id.slice(3)); }, 0) + 1;
                    POLICIES.push($.extend({}, draft, { id: 'AR-' + ('000' + next).slice(-4), isDefault: false, surveys: [], version: 1, by: USER, modified: stamp() }));
                }
                $('#policyModal').modal('hide');
                refresh();
            });

            /* =====================================================
            PREVIEW (a day of traffic)
            ===================================================== */
            var previewing = null;
            function renderPreview() {
                var p = previewing, entries = Math.max(1, +$('#vEntries').val() || 1000), cpi = +$('#vCpi').val() || 0;
                var sh = shares(p, entries), totE = 0, totC = 0, totCost = 0, flags = 0;
                $('#previewBar').replaceWith($(splitBar(sh)).attr('id', 'previewBar').css('height', '14px').addClass('mb-1'));
                $('#previewLegend').html(legend(sh).replace(/^<div class="split-legend">|<\/div>$/g, ''));
                $('#previewBody').html(sh.map(function(x) {
                    var sup = SUPPLIERS[x.sup], e = Math.round(entries * x.share / 100), c = Math.round(e * sup.conv / 100);
                    var scpi = Math.min(sup.cpi, cpi), cost = c * scpi, maxOk = cpi ? scpi / cpi * 100 <= p.commercial.maxCpi : true, mOk = cpi ? (cpi - scpi) / cpi * 100 >= p.commercial.margin : true;
                    totE += e; totC += c; totCost += cost; if (!maxOk || !mOk) { flags++; }
                    return '<tr><td><span class="sw" style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:6px;background:' + SUP_COLOR[x.sup] + '"></span>' + esc(sup.name) + '</td><td class="text-right">' + x.share.toFixed(1) + '%</td><td class="text-right">' + e.toLocaleString() + '</td><td class="text-right">' + c.toLocaleString() + '</td>' +
                        '<td class="text-right">' + money(scpi) + '</td><td class="text-right">' + money(cost, 0) + '</td><td>' + (maxOk && mOk ? '<span class="flag-ok"><i class="fas fa-check-circle"></i> OK</span>' : '<span class="flag-bad"><i class="fas fa-exclamation-circle"></i> ' + (!mOk ? 'Under ' + p.commercial.margin + '% margin' : 'CPI over ' + p.commercial.maxCpi + '%') + '</span>') + '</td></tr>';
                }).join(''));
                var rev = totC * cpi;
                $('#previewFoot').html('<tr><td>Total</td><td class="text-right">100%</td><td class="text-right">' + totE.toLocaleString() + '</td><td class="text-right">' + totC.toLocaleString() + '</td><td class="text-right">' + (totC ? money(totCost / totC) : '—') + '</td><td class="text-right">' + money(totCost, 0) + '</td><td>' + (rev ? ((rev - totCost) / rev * 100).toFixed(1) + '% margin' : '') + '</td></tr>');
                var notes = ['Completes use each supplier\'s conversion over the last ' + p.perf.window + ' days. Supplier CPI is capped at the client CPI.'];
                if (p.commercial.cost && totCost > p.commercial.cost) { notes.push('<span class="text-danger">Supplier cost ' + money(totCost, 0) + ' is over the ' + money(p.commercial.cost, 0) + ' daily threshold.</span>'); }
                if (flags) { notes.push('<span class="text-danger">' + flags + ' supplier' + (flags > 1 ? 's break' : ' breaks') + ' a guardrail at this client CPI and would not get traffic.</span>'); }
                $('#previewNote').html(notes.join(' '));
            }
            function openPreview(p) { previewing = p; $('#previewTitle').text('Preview: ' + (p.name || 'New policy')); renderPreview(); $('#previewModal').modal('show'); }
            $('#policyTable').on('click', '.js-preview', function() { openPreview(rowPolicy(this)); });
            $('#previewFromEdit').on('click', function() { readForm(); openPreview($.extend(true, {}, draft)); });
            $('#vEntries, #vCpi').on('change', renderPreview);
            /* Stacked modals: keep the editor scrollable after the preview closes */
            $('#previewModal').on('hidden.bs.modal', function() { if ($('#policyModal').hasClass('show')) { $('body').addClass('modal-open'); } });

            /* =====================================================
            EXPORT
            ===================================================== */
            $('#exportPolicies').on('click', function() {
                var rows = [['Policy ID', 'Policy', 'Method', 'Default', 'Split', 'Min Margin %', 'Max Supplier CPI %', 'Pacing', 'Clients', 'Markets', 'Surveys', 'Status', 'Start', 'End', 'Version']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(p) {
                    rows.push([p.id, p.name, METHODS[p.method].label, p.isDefault ? 'Yes' : '', shares(p, 1000).map(function(x) { return supName(x.sup) + ' ' + x.share.toFixed(0) + '%'; }).join('; '),
                        p.commercial.margin, p.commercial.maxCpi, PACE[p.pacing.mode], p.scope.clients.join('; '), p.scope.countries.join('; '), p.surveys.join('; '), status(p), p.start, p.end, 'v' + p.version]);
                });
                var csv = rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
                var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a');
                link.href = url; link.download = 'hbg-allocation-policies.csv';
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            });
        });
    </script>

<?php include("../footer.php") ?>
