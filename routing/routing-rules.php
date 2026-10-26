<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list routing-rules">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-code-branch"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Routing Rules</h6>
                            <div class="client-meta"> Decide which surveys each respondent can reach, in what order, and what happens when nothing matches. </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <button id="exportRules" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <button id="openSim" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-vial"></i> Simulate Routing
                        </button>
                        <button id="addRule" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-plus"></i> Add Rule
                        </button>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Active Rules </div>
                            <div class="summary-value" id="sumActive"> 0 </div>
                            <div class="summary-change" id="sumActiveSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-code-branch"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Exclusion Rules </div>
                            <div class="summary-value" id="sumExcl"> 0 </div>
                            <div class="summary-change" id="sumExclSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-ban"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Scheduled </div>
                            <div class="summary-value" id="sumSched"> 0 </div>
                            <div class="summary-change" id="sumSchedSub"></div>
                            <div class="summary-icon green"><i class="far fa-calendar-alt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Ending Soon </div>
                            <div class="summary-value" id="sumEnding"> 0 </div>
                            <div class="summary-change" id="sumEndingSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-hourglass-half"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-list-ol"></i> </div>
                        <div>
                            <h3 class="card-title">Rule List</h3>
                            <div class="section-subtitle"> Rules run in priority order for every respondent entry. Priority 1 runs first. </div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="ruleSearch" class="form-control" placeholder="Search rule, ID, condition...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="typeFilter" class="custom-select"><option value=""> All Types </option></select>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="statusFilter" class="custom-select">
                                <option value=""> All Status </option>
                                <option>Active</option>
                                <option>Inactive</option>
                                <option>Scheduled</option>
                                <option>Expired</option>
                            </select>
                        </div>
                        <div class="col-lg-3 col-md-4 mb-2 mb-lg-0">
                            <select id="scopeFilter" class="custom-select">
                                <option value=""> All Scopes </option>
                                <option value="global">Global (all traffic)</option>
                            </select>
                        </div>
                        <div class="col-lg-2">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i> Reset </button>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="rulesTable" class="table custom-table rules-table">
                        <thead>
                            <tr>
                                <th>Rule</th>
                                <th>Type</th>
                                <th>Conditions</th>
                                <th>Action</th>
                                <th>Scope</th>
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
        ADD / EDIT RULE MODAL
    ========================================================= -->
    <div class="modal fade" id="ruleModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <form id="ruleForm" novalidate>
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="ruleModalTitle">Add Rule</h5>
                        <small class="text-muted" id="ruleModalSub">Rules apply to the next respondent entry after saving.</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="modal-section">Rule</div>
                    <div class="form-row">
                        <div class="col-md-6 form-group">
                            <label for="rName">Rule Name <span class="text-danger">*</span></label>
                            <input type="text" id="rName" class="form-control" required maxlength="80">
                            <div class="invalid-feedback">Enter a rule name.</div>
                        </div>
                        <div class="col-md-4 col-8 form-group">
                            <label for="rType">Rule Type</label>
                            <select id="rType" class="custom-select"></select>
                        </div>
                        <div class="col-md-2 col-4 form-group">
                            <label for="rPriority">Priority</label>
                            <input type="number" id="rPriority" class="form-control" min="1" required>
                        </div>
                    </div>

                    <div class="modal-section">Conditions <small class="text-muted text-lowercase font-weight-normal" id="condHelp"></small></div>
                    <div class="cond-builder" id="condBuilder"></div>
                    <button type="button" class="btn btn-light-custom btn-sm" id="addCond"><i class="fas fa-plus"></i> Add Condition</button>

                    <div class="modal-section">Action</div>
                    <div class="action-box" id="actionBox"></div>

                    <div class="modal-section">Scope <small class="text-muted text-lowercase font-weight-normal">leave empty to apply to all</small></div>
                    <div class="form-row">
                        <div class="col-md-4 form-group">
                            <label for="rClients">Clients</label>
                            <select id="rClients" class="form-control scope-select" multiple data-placeholder="All clients"></select>
                        </div>
                        <div class="col-md-4 form-group">
                            <label for="rSurveys">Surveys</label>
                            <select id="rSurveys" class="form-control scope-select" multiple data-placeholder="All surveys"></select>
                        </div>
                        <div class="col-md-4 form-group">
                            <label for="rSuppliers">Suppliers</label>
                            <select id="rSuppliers" class="form-control scope-select" multiple data-placeholder="All suppliers"></select>
                        </div>
                    </div>

                    <div class="modal-section">Schedule</div>
                    <div class="form-row">
                        <div class="col-md-4 form-group">
                            <label for="rStart">Start Date</label>
                            <input type="date" id="rStart" class="form-control">
                        </div>
                        <div class="col-md-4 form-group">
                            <label for="rEnd">End Date</label>
                            <input type="date" id="rEnd" class="form-control">
                            <div class="invalid-feedback">End date must be on or after the start date.</div>
                        </div>
                        <div class="col-md-4 form-group d-flex align-items-end">
                            <div class="custom-control custom-switch mb-2">
                                <input type="checkbox" class="custom-control-input" id="rActive">
                                <label class="custom-control-label" for="rActive">Rule is on</label>
                            </div>
                        </div>
                    </div>
                    <div class="form-group mb-0">
                        <label for="rNote">Change Note <span class="text-danger">*</span></label>
                        <textarea id="rNote" class="form-control" rows="2" style="height:auto" required placeholder="Why are you adding or changing this rule?"></textarea>
                        <div class="invalid-feedback">Add a short note for the routing history.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="submit" class="btn btn-primary btn-sm border-radius" id="ruleSubmit"> Save Rule </button>
                </div>
                </form>
            </div>
        </div>
    </div>

    <!-- =========================================================
        CONFIRM (toggle / delete) MODAL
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

    <!-- =========================================================
        RULE HISTORY MODAL
    ========================================================= -->
    <div class="modal fade" id="historyModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="historyTitle">Rule History</h5>
                        <small class="text-muted">Every version of this rule</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body"><ul class="sim-steps" id="historyList"></ul></div>
                <div class="modal-footer">
                    <a href="routing-history.php" class="btn btn-sm btn-light-custom"> <i class="fas fa-history"></i> Routing History </a>
                    <button type="button" class="btn btn-primary btn-sm border-radius" data-dismiss="modal"> Close </button>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        ROUTING SIMULATION MODAL (PRD 11.11.1 Routing Simulation)
    ========================================================= -->
    <div class="modal fade" id="simModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-xl">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Simulate Routing</h5>
                        <small class="text-muted">Test a respondent profile against the current rules. Nothing is sent to any survey.</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="form-row align-items-end">
                        <div class="col-md-3 col-6 form-group">
                            <label for="sSupplier">Supplier</label>
                            <select id="sSupplier" class="custom-select custom-select-sm"></select>
                        </div>
                        <div class="col-md-2 col-6 form-group">
                            <label for="sCountry">Country</label>
                            <select id="sCountry" class="custom-select custom-select-sm"></select>
                        </div>
                        <div class="col-md-2 col-6 form-group">
                            <label for="sLanguage">Language</label>
                            <select id="sLanguage" class="custom-select custom-select-sm"></select>
                        </div>
                        <div class="col-md-2 col-6 form-group">
                            <label for="sDevice">Device</label>
                            <select id="sDevice" class="custom-select custom-select-sm"><option value="D">Desktop</option><option value="M">Mobile</option><option value="T">Tablet</option></select>
                        </div>
                        <div class="col-md-2 form-group">
                            <button type="button" class="btn btn-primary border-radius btn-block" id="runSim"><i class="fas fa-play"></i> Run Simulation</button>
                        </div>
                    </div>
                    <div id="simResult"><div class="text-muted small">Choose a profile and run the simulation.</div></div>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO)
            In production: GET /api/routing/rules, POST /api/routing/simulate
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

            var SUPPLIERS = {
                'SUP-000001': { name: 'Panel Network Global', quality: 92, cpi: 2.10 },
                'SUP-000002': { name: 'Insight Supply Ltd.', quality: 88, cpi: 2.25 },
                'SUP-000003': { name: 'Audience Hub', quality: 81, cpi: 1.80 },
                'SUP-000004': { name: 'Research Panel Co.', quality: 85, cpi: 2.40 },
                'SUP-000005': { name: 'Mobile Pulse', quality: 64, cpi: 1.60 },
                'SUP-000006': { name: 'B2B Voices', quality: 90, cpi: 6.50 },
                'SUP-000007': { name: 'HBG Owned Panel', quality: 94, cpi: 1.50 },
                'SUP-000008': { name: 'Rewards Republic', quality: 58, cpi: 1.70 }
            };
            /* Entries this hour per supplier, for Traffic Cap rules */
            var HOURLY = { 'SUP-000001': 210, 'SUP-000002': 140, 'SUP-000003': 75, 'SUP-000004': 60, 'SUP-000005': 118, 'SUP-000006': 22, 'SUP-000007': 95, 'SUP-000008': 0 };
            var COUNTRIES = ['US', 'CA', 'UK', 'AU', 'DE', 'FR', 'IN', 'JP', 'SG', 'MX'];
            var LANGUAGES = ['English', 'French', 'German', 'Hindi', 'Japanese', 'Spanish'];
            var STATUSES = ['Draft', 'Testing', 'Ready', 'Live', 'Paused', 'Closed', 'Reconciliation', 'Archived'];
            var DEVICES = { D: 'Desktop', M: 'Mobile', T: 'Tablet' };

            /* Rule types (PRD 10.22) with what their conditions mean */
            var TYPES = {
                'Eligibility': { cls: 't-eligibility', help: 'a survey stays eligible only when all conditions match' },
                'Exclusion': { cls: 'danger', help: 'a survey is excluded when all conditions match' },
                'Priority': { cls: 'success', help: 'matching surveys get a score boost' },
                'Allocation': { cls: 'purple', help: 'how matching traffic is split between suppliers' },
                'Traffic Cap': { cls: 'warning', help: 'limits entries when conditions match' },
                'Commercial': { cls: 'warning', help: 'applies the margin floor when conditions match (empty = always)' },
                'Quality': { cls: 't-quality', help: 'applies the quality floor when conditions match (empty = always)' },
                'Fallback': { cls: 'info', help: 'runs when no survey is left after all other rules' }
            };

            /* Condition fields. ops without a value compare respondent to survey. */
            var FIELDS = {
                country: { label: 'Respondent country', ops: ['matches survey', 'is', 'is not'], values: COUNTRIES },
                language: { label: 'Respondent language', ops: ['matches survey', 'is', 'is not'], values: LANGUAGES },
                device: { label: 'Respondent device', ops: ['supported by survey', 'is', 'is not'], values: ['Desktop', 'Mobile', 'Tablet'] },
                status: { label: 'Survey status', ops: ['is', 'is not'], values: STATUSES },
                quota: { label: 'Quota remaining', ops: ['>', '≥', '≤'], number: true },
                client: { label: 'Client', ops: ['is', 'is not'], values: [] },
                supplier: { label: 'Supplier', ops: ['is', 'is not'], values: [] },
                quality: { label: 'Supplier quality score', ops: ['≥', '≤'], number: true },
                margin: { label: 'Margin %', ops: ['≥', '≤'], number: true },
                conversion: { label: 'Expected conversion %', ops: ['≥', '≤'], number: true }
            };
            var NO_VALUE = ['matches survey', 'supported by survey'];

            var RULES = [
                { id: 'RR-0001', name: 'Market and language must match', type: 'Eligibility', priority: 1, conds: [['country', 'matches survey', ''], ['language', 'matches survey', '']], action: {}, scope: { clients: [], surveys: [], suppliers: [] }, start: '2026-01-01', end: '', active: true, version: 1, by: 'Mark T.', modified: '2026-01-05 10:00' },
                { id: 'RR-0002', name: 'Device must be supported', type: 'Eligibility', priority: 2, conds: [['device', 'supported by survey', '']], action: {}, scope: { clients: [], surveys: [], suppliers: [] }, start: '2026-01-01', end: '', active: true, version: 1, by: 'Mark T.', modified: '2026-01-05 10:02' },
                { id: 'RR-0003', name: 'Live surveys with open quota only', type: 'Eligibility', priority: 3, conds: [['status', 'is', 'Live'], ['quota', '>', '0']], action: {}, scope: { clients: [], surveys: [], suppliers: [] }, start: '2026-01-01', end: '', active: true, version: 2, by: 'Priya K.', modified: '2026-08-14 16:20' },
                { id: 'RR-0004', name: 'Block Audience Hub on Cint', type: 'Exclusion', priority: 4, conds: [['supplier', 'is', 'SUP-000003'], ['client', 'is', 'Cint']], action: {}, scope: { clients: [], surveys: [], suppliers: [] }, start: '2026-03-01', end: '', active: true, version: 1, by: 'Sarah L.', modified: '2026-03-01 09:15' },
                { id: 'RR-0005', name: 'No mobile-only panels on Dynata B2B', type: 'Exclusion', priority: 5, conds: [['supplier', 'is', 'SUP-000005'], ['client', 'is', 'Dynata']], action: {}, scope: { clients: [], surveys: [], suppliers: [] }, start: '2026-04-10', end: '', active: true, version: 1, by: 'Sarah L.', modified: '2026-04-10 11:30' },
                { id: 'RR-0006', name: 'Minimum 30% margin', type: 'Commercial', priority: 6, conds: [], action: { margin: 30 }, scope: { clients: [], surveys: [], suppliers: [] }, start: '2026-01-01', end: '', active: true, version: 3, by: 'Daniel R.', modified: '2026-09-02 14:00' },
                { id: 'RR-0007', name: 'Supplier quality floor', type: 'Quality', priority: 7, conds: [], action: { quality: 75 }, scope: { clients: [], surveys: [], suppliers: [] }, start: '2026-01-01', end: '', active: true, version: 2, by: 'Priya K.', modified: '2026-06-18 12:10' },
                { id: 'RR-0008', name: 'Hourly cap for Mobile Pulse', type: 'Traffic Cap', priority: 8, conds: [['supplier', 'is', 'SUP-000005']], action: { cap: 120, per: 'hour' }, scope: { clients: [], surveys: [], suppliers: [] }, start: '2026-09-15', end: '2026-10-24', active: true, version: 1, by: 'Sarah L.', modified: '2026-09-15 08:45' },
                { id: 'RR-0009', name: 'Prefer high-converting surveys', type: 'Priority', priority: 9, conds: [['conversion', '≥', '20']], action: { boost: 20 }, scope: { clients: [], surveys: [], suppliers: [] }, start: '2026-02-01', end: '', active: true, version: 1, by: 'Mark T.', modified: '2026-02-01 10:00' },
                { id: 'RR-0010', name: 'Kantar priority client', type: 'Priority', priority: 10, conds: [['client', 'is', 'Kantar']], action: { boost: 15 }, scope: { clients: [], surveys: [], suppliers: [] }, start: '2026-10-01', end: '2026-12-31', active: true, version: 1, by: 'Daniel R.', modified: '2026-09-28 17:30' },
                { id: 'RR-0011', name: 'Supplier split by allocation %', type: 'Allocation', priority: 11, conds: [], action: { mode: 'percent' }, scope: { clients: [], surveys: [], suppliers: [] }, start: '2026-01-01', end: '', active: true, version: 1, by: 'Mark T.', modified: '2026-01-05 10:10' },
                { id: 'RR-0012', name: 'Holiday even split', type: 'Allocation', priority: 12, conds: [], action: { mode: 'even' }, scope: { clients: [], surveys: [], suppliers: [] }, start: '2026-12-20', end: '2026-12-31', active: true, version: 1, by: 'Priya K.', modified: '2026-10-15 15:40' },
                { id: 'RR-0013', name: 'B2B surveys from B2B Voices only', type: 'Eligibility', priority: 13, conds: [['supplier', 'is', 'SUP-000006']], action: {}, scope: { clients: [], surveys: ['SUR-000003', 'SUR-000004'], suppliers: [] }, start: '2026-09-28', end: '', active: false, version: 2, by: 'Sarah L.', modified: '2026-10-02 09:00' },
                { id: 'RR-0014', name: 'Summer quality boost for Toluna', type: 'Quality', priority: 14, conds: [], action: { quality: 85 }, scope: { clients: ['Toluna'], surveys: [], suppliers: [] }, start: '2026-06-01', end: '2026-09-30', active: true, version: 1, by: 'Daniel R.', modified: '2026-05-28 11:00' },
                { id: 'RR-0015', name: 'No-match fallback', type: 'Fallback', priority: 99, conds: [], action: { then: 'next', tries: 3 }, scope: { clients: [], surveys: [], suppliers: [] }, start: '2026-01-01', end: '', active: true, version: 1, by: 'Mark T.', modified: '2026-01-05 10:15' }
            ];
            /* Version history per rule (newest first) */
            var HISTORY = {
                'RR-0003': [['v2', 'Priya K.', '2026-08-14 16:20', 'Added quota remaining > 0', 'Paused and full surveys were still getting traffic'], ['v1', 'Mark T.', '2026-01-05 10:00', 'Rule created', '']],
                'RR-0006': [['v3', 'Daniel R.', '2026-09-02 14:00', 'Margin <del>25%</del> → <ins>30%</ins>', 'Finance target for Q4'], ['v2', 'Daniel R.', '2026-04-01 09:00', 'Margin <del>20%</del> → <ins>25%</ins>', ''], ['v1', 'Mark T.', '2026-01-05 10:05', 'Rule created', '']],
                'RR-0013': [['v2', 'Sarah L.', '2026-10-02 09:00', 'Turned <ins>off</ins>', 'B2B Voices short on DE panel; Insight added instead'], ['v1', 'Sarah L.', '2026-09-28 10:30', 'Rule created', '']]
            };

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function ymd(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
            function addDays(d, n) { var x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); return ymd(x); }
            function fmtDate(d) { return d ? new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''; }
            function stamp() { var n = new Date(); return ymd(n) + ' ' + n.toTimeString().slice(0, 5); }
            function supName(id) { return SUPPLIERS[id] ? SUPPLIERS[id].name : id; }
            var CLIENTS = [];
            $.each(BASICS, function(sid, b) { if (CLIENTS.indexOf(b[1]) < 0) { CLIENTS.push(b[1]); } });
            CLIENTS.sort();
            FIELDS.client.values = CLIENTS;
            FIELDS.supplier.values = Object.keys(SUPPLIERS);

            /* =====================================================
            RULE DISPLAY HELPERS
            ===================================================== */
            function ruleStatus(r) {
                if (!r.active) { return 'Inactive'; }
                if (r.start && r.start > TODAY) { return 'Scheduled'; }
                if (r.end && r.end < TODAY) { return 'Expired'; }
                return 'Active';
            }
            function valueText(field, v) { return field === 'supplier' ? supName(v) : v; }
            function condText(c) {
                var f = FIELDS[c[0]];
                return '<div><span class="cond-chip">' + esc(f.label) + ' <b>' + esc(c[1]) + '</b>' + (NO_VALUE.indexOf(c[1]) > -1 ? '' : ' ' + esc(valueText(c[0], c[2])) + (c[0] === 'margin' || c[0] === 'conversion' ? '%' : '')) + '</span></div>';
            }
            function condsHtml(r) {
                if (!r.conds.length) { return '<span class="text-muted small">' + (r.type === 'Fallback' ? 'No survey left' : 'Always') + '</span>'; }
                return r.conds.map(condText).join('<span class="cond-and">AND</span>');
            }
            function actionText(r) {
                var a = r.action;
                switch (r.type) {
                    case 'Eligibility': return 'Keep surveys that match; exclude the rest';
                    case 'Exclusion': return 'Exclude matching surveys';
                    case 'Priority': return 'Boost score by +' + a.boost;
                    case 'Allocation': return { percent: 'Split by each supplier\'s allocation %', even: 'Split evenly across suppliers', priority: 'Fill by supplier priority' }[a.mode];
                    case 'Traffic Cap': return 'Stop at ' + Number(a.cap).toLocaleString() + ' entries per ' + a.per;
                    case 'Commercial': return 'Exclude surveys under ' + a.margin + '% margin';
                    case 'Quality': return 'Require supplier quality ' + a.quality + '+';
                    case 'Fallback': return { next: 'Try the next best survey, up to ' + a.tries + ' times, then no-match redirect', nomatch: 'Send to the supplier\'s no-match redirect', alt: 'Route to alternative survey ' + (a.survey || '') }[a.then];
                }
                return '';
            }
            function scopeHtml(r) {
                var s = r.scope, parts = [];
                if (s.clients.length) { parts.push('<span><b>Clients:</b> ' + s.clients.map(esc).join(', ') + '</span>'); }
                if (s.surveys.length) { parts.push('<span><b>Surveys:</b> ' + s.surveys.map(esc).join(', ') + '</span>'); }
                if (s.suppliers.length) { parts.push('<span><b>Suppliers:</b> ' + s.suppliers.map(supName).map(esc).join(', ') + '</span>'); }
                return '<div class="scope-text">' + (parts.join('') || '<span>Global</span>') + '</div>';
            }
            function isGlobal(r) { return !r.scope.clients.length && !r.scope.surveys.length && !r.scope.suppliers.length; }

            /* =====================================================
            DATATABLE
            ===================================================== */
            $.each(TYPES, function(t) { $('#typeFilter').append(new Option(t, t)); $('#rType').append(new Option(t, t)); });
            $.each(CLIENTS, function(i, c) { $('#scopeFilter').append(new Option('Client: ' + c, 'client:' + c)); });
            $.each(SUPPLIERS, function(k, s) { $('#scopeFilter').append(new Option('Supplier: ' + s.name, 'supplier:' + k)); });

            var table = $('#rulesTable').DataTable({
                data: RULES,
                pageLength: 10,
                lengthChange: false,
                scrollX:true,
                autoWidth: false,
                order: [[0, 'asc']],
                rowId: 'id',
                columns: [
                    { data: 'name', render: function(d, t, r) { return t === 'display' ? '<a href="#" class="table-title js-edit">' + esc(d) + '</a><div class="sub-value">' + r.id + ' · v' + r.version + '</div>' : d + ' ' + r.id; } },
                    { data: 'type', render: function(d, t) { return t === 'display' ? '<span class="status-pill ' + TYPES[d].cls + '">' + d + '</span>' : d; } },
                    { data: 'conds', orderable: false, render: function(d, t, r) { return t === 'display' ? condsHtml(r) : $('<div>').html(condsHtml(r)).text(); } },
                    { data: 'action', orderable: false, render: function(d, t, r) { return t === 'display' ? '<div class="action-text">' + esc(actionText(r)) + '</div>' : actionText(r); } },
                    { data: 'scope', orderable: false, render: function(d, t, r) { return t === 'display' ? scopeHtml(r) : $('<div>').html(scopeHtml(r)).text(); } },
                    { data: null, render: function(d, t, r) {
                        var s = ruleStatus(r);
                        if (t !== 'display') { return s + ' ' + r.start + ' ' + r.end; }
                        return '<div class="d-flex align-items-center mb-1"><div class="custom-control custom-switch mr-1"><input type="checkbox" class="custom-control-input js-toggle" id="sw-' + r.id + '"' + (r.active ? ' checked' : '') + '><label class="custom-control-label" for="sw-' + r.id + '"><span class="sr-only">Rule on</span></label></div>' +
                            '<span class="status-badge r-' + s.toLowerCase() + '">' + s + '</span></div>' +
                            '<div class="date-text">' + (r.start ? 'From ' + fmtDate(r.start) : 'No start') + '<br>' + (r.end ? 'Until ' + fmtDate(r.end) : 'No end date') + '</div>'; } },
                    { data: 'id', orderable: false, searchable: false, render: function() {
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                            '<button type="button" class="dropdown-item js-edit"><i class="fas fa-pen"></i> Edit Rule</button>' +
                            '<button type="button" class="dropdown-item js-dup"><i class="far fa-copy"></i> Duplicate</button>' +
                            '<button type="button" class="dropdown-item js-sim"><i class="fas fa-vial"></i> Test in Simulation</button>' +
                            '<button type="button" class="dropdown-item js-history"><i class="fas fa-history"></i> View History</button>' +
                            '<div class="dropdown-divider"></div><button type="button" class="dropdown-item text-danger js-delete"><i class="fas fa-trash-alt"></i> Delete Rule</button></div></div>'; } }
                ],
                drawCallback: function() {
                    /* Runs on the first draw too, before `table` is assigned, so use this.api() */
                    var api = this.api(), max = RULES.length;
                    $('#rulesTable tbody tr').each(function() {
                        var r = api.row(this).data(); if (!r) { return; }
                        var sorted = sortedRules(), i = sorted.indexOf(r);
                        $(this).find('.js-up').prop('disabled', i <= 0);
                        $(this).find('.js-down').prop('disabled', i >= max - 1);
                    });
                },
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No routing rules yet.',
                    zeroRecords: 'No rules match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ rules',
                    infoEmpty: 'Showing 0 rules',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            function rowRule(el) { var d = table.row($(el).closest('tr')).data(); return d || null; }
            function sortedRules() { return RULES.slice().sort(function(a, b) { return a.priority - b.priority; }); }
            function refresh() { table.clear().rows.add(RULES).draw(false); renderSummary(); }

            /* Filters */
            $.fn.dataTable.ext.search.push(function(settings, data, index, r) {
                if (settings.nTable.id !== 'rulesTable') { return true; }
                var type = $('#typeFilter').val(), st = $('#statusFilter').val(), sc = $('#scopeFilter').val();
                if (type && r.type !== type) { return false; }
                if (st && ruleStatus(r) !== st) { return false; }
                if (sc === 'global' && !isGlobal(r)) { return false; }
                if (sc && sc.indexOf('client:') === 0) {
                    var c = sc.slice(7), inConds = r.conds.some(function(x) { return x[0] === 'client' && x[2] === c; });
                    if (r.scope.clients.indexOf(c) < 0 && !inConds) { return false; }
                }
                if (sc && sc.indexOf('supplier:') === 0) {
                    var s = sc.slice(9), inC = r.conds.some(function(x) { return x[0] === 'supplier' && x[2] === s; });
                    if (r.scope.suppliers.indexOf(s) < 0 && !inC) { return false; }
                }
                return true;
            });
            $('#typeFilter, #statusFilter, #scopeFilter').on('change', function() { table.draw(); });
            var searchTimer;
            $('#ruleSearch').on('keyup', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { table.search(v).draw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#ruleSearch').val()).draw(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#ruleSearch').val(''); $('#typeFilter, #statusFilter, #scopeFilter').val(''); table.search('').draw(); });

            /* Summary */
            function renderSummary() {
                var by = { Active: 0, Inactive: 0, Scheduled: 0, Expired: 0 };
                $.each(RULES, function(i, r) { by[ruleStatus(r)]++; });
                $('#sumActive').text(by.Active); $('#sumActiveSub').text(by.Inactive + ' off, ' + by.Expired + ' expired');
                var ex = RULES.filter(function(r) { return r.type === 'Exclusion' && ruleStatus(r) === 'Active'; });
                $('#sumExcl').text(ex.length); $('#sumExclSub').text('active supplier/client blocks');
                var sch = RULES.filter(function(r) { return ruleStatus(r) === 'Scheduled'; }).sort(function(a, b) { return a.start < b.start ? -1 : 1; });
                $('#sumSched').text(sch.length); $('#sumSchedSub').text(sch.length ? 'next starts ' + fmtDate(sch[0].start) : 'nothing scheduled');
                var soon = RULES.filter(function(r) { return ruleStatus(r) === 'Active' && r.end && r.end <= addDays(TODAY, 7); });
                $('#sumEnding').text(soon.length); $('#sumEndingSub').text(soon.length ? soon.map(function(r) { return r.id; }).join(', ') + ' within 7 days' : 'none in the next 7 days');
            }
            renderSummary();

            function log(r, change, note) {
                (HISTORY[r.id] = HISTORY[r.id] || []).unshift(['v' + r.version, USER, stamp(), change, note || '']);
            }

            /* =====================================================
            PRIORITY ORDER
            ===================================================== */
            $('#rulesTable').on('click', '.js-up, .js-down', function() {
                var r = rowRule(this), sorted = sortedRules(), i = sorted.indexOf(r), j = $(this).hasClass('js-up') ? i - 1 : i + 1;
                if (j < 0 || j >= sorted.length) { return; }
                var o = sorted[j], p = r.priority, q = o.priority;
                r.priority = q; o.priority = p;
                if (r.priority === o.priority) { r.priority += $(this).hasClass('js-up') ? -1 : 1; }
                r.version++; o.version++;
                log(r, 'Priority <del>' + p + '</del> → <ins>' + r.priority + '</ins>', ''); log(o, 'Priority <del>' + q + '</del> → <ins>' + o.priority + '</ins>', '');
                refresh();
            });

            /* =====================================================
            TOGGLE / DELETE (reason required)
            ===================================================== */
            var pending = null;
            $('#rulesTable').on('change', '.js-toggle', function() {
                var r = rowRule(this), on = this.checked;
                this.checked = !on;
                pending = { kind: 'toggle', rule: r, on: on };
                $('#confirmTitle').text((on ? 'Turn on ' : 'Turn off ') + r.name);
                $('#confirmSub').text(r.id + ' · ' + r.type);
                $('#confirmWarn').html(!on && (r.type === 'Exclusion' || r.type === 'Commercial' || r.type === 'Quality') ? '<div class="alert alert-warning small mb-3"><i class="fas fa-exclamation-triangle mr-1"></i> Turning this off lets traffic through that this rule currently blocks.</div>' : '');
                $('#confirmOk').removeClass('btn-danger').addClass('btn-primary').text(on ? 'Turn On' : 'Turn Off');
                $('#confirmReason').val('').removeClass('is-invalid');
                $('#confirmModal').modal('show');
            });
            $('#rulesTable').on('click', '.js-delete', function() {
                var r = rowRule(this);
                pending = { kind: 'delete', rule: r };
                $('#confirmTitle').text('Delete ' + r.name);
                $('#confirmSub').text(r.id + ' · ' + r.type);
                $('#confirmWarn').html('<div class="alert alert-warning small mb-3"><i class="fas fa-exclamation-triangle mr-1"></i> The rule stops applying straight away. Its history stays in Routing History.</div>');
                $('#confirmOk').removeClass('btn-primary').addClass('btn-danger').text('Delete');
                $('#confirmReason').val('').removeClass('is-invalid');
                $('#confirmModal').modal('show');
            });
            $('#confirmOk').on('click', function() {
                var reason = $.trim($('#confirmReason').val());
                $('#confirmReason').toggleClass('is-invalid', !reason);
                if (!reason || !pending) { return; }
                /* In production: PATCH /api/routing/rules/{id} or DELETE with { reason } */
                var r = pending.rule;
                if (pending.kind === 'toggle') { r.active = pending.on; r.version++; r.by = USER; r.modified = stamp(); log(r, 'Turned <ins>' + (pending.on ? 'on' : 'off') + '</ins>', reason); }
                else { RULES.splice(RULES.indexOf(r), 1); }
                pending = null;
                $('#confirmModal').modal('hide');
                refresh();
            });

            /* =====================================================
            HISTORY
            ===================================================== */
            $('#rulesTable').on('click', '.js-history', function() {
                var r = rowRule(this), h = HISTORY[r.id] || [['v' + r.version, r.by, r.modified, 'Rule created', '']];
                $('#historyTitle').text(r.name);
                $('#historyList').html(h.map(function(x) {
                    return '<li><span class="s-prio">' + x[0] + '</span><div><div>' + x[3] + '</div>' + (x[4] ? '<div class="text-muted"><i class="far fa-comment-alt mr-1"></i>' + esc(x[4]) + '</div>' : '') + '</div><span class="s-res skip">' + esc(x[1]) + '<br>' + esc(x[2]) + '</span></li>';
                }).join(''));
                $('#historyModal').modal('show');
            });

            /* =====================================================
            ADD / EDIT RULE
            ===================================================== */
            var editing = null;
            function optionList(values, field, sel) {
                return values.map(function(v) { return '<option value="' + esc(v) + '"' + (String(v) === String(sel) ? ' selected' : '') + '>' + esc(valueText(field, v)) + '</option>'; }).join('');
            }
            function condRow(c) {
                c = c || ['country', 'matches survey', ''];
                var f = FIELDS[c[0]];
                var fieldSel = '<select class="custom-select custom-select-sm c-field">' + $.map(FIELDS, function(x, k) { return '<option value="' + k + '"' + (k === c[0] ? ' selected' : '') + '>' + esc(x.label) + '</option>'; }).join('') + '</select>';
                var opSel = '<select class="custom-select custom-select-sm c-op">' + f.ops.map(function(o) { return '<option' + (o === c[1] ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select>';
                var val = f.number ? '<input type="number" class="form-control form-control-sm c-val" value="' + esc(c[2]) + '" required>' : '<select class="custom-select custom-select-sm c-val">' + optionList(f.values, c[0], c[2]) + '</select>';
                var row = $('<div class="cond-row">' + fieldSel + opSel + val + '<button type="button" class="btn action-btn btn-sm c-remove" title="Remove"><i class="fas fa-trash-alt"></i></button></div>');
                row.find('.c-val').toggle(NO_VALUE.indexOf(c[1]) < 0);
                return row;
            }
            function renderConds(conds) {
                $('#condBuilder').empty();
                $.each(conds, function(i, c) { $('#condBuilder').append(condRow(c)); });
                emptyNote();
            }
            function emptyNote() {
                $('#condBuilder .cond-empty').remove();
                if (!$('#condBuilder .cond-row').length) { $('#condBuilder').append('<div class="cond-empty">No conditions. ' + ($('#rType').val() === 'Fallback' ? 'Fallback runs when no survey is left.' : 'The rule applies to all traffic in its scope.') + '</div>'); }
            }
            $('#addCond').on('click', function() { $('#condBuilder .cond-empty').remove(); $('#condBuilder').append(condRow()); });
            $('#condBuilder').on('click', '.c-remove', function() { $(this).closest('.cond-row').remove(); emptyNote(); });
            $('#condBuilder').on('change', '.c-field', function() {
                var k = this.value, f = FIELDS[k];
                $(this).closest('.cond-row').replaceWith(condRow([k, f.ops[0], f.number ? '' : (f.values[0] || '')]));
            });
            $('#condBuilder').on('change', '.c-op', function() { $(this).closest('.cond-row').find('.c-val').toggle(NO_VALUE.indexOf(this.value) < 0); });
            function readConds() {
                return $('#condBuilder .cond-row').map(function() {
                    var op = $(this).find('.c-op').val();
                    return [[$(this).find('.c-field').val(), op, NO_VALUE.indexOf(op) > -1 ? '' : $(this).find('.c-val').val()]];
                }).get();
            }

            function renderAction(type, a) {
                a = a || {};
                var html = '';
                switch (type) {
                    case 'Eligibility': html = '<div>Keep surveys that match every condition. Others are excluded for this respondent.</div>'; break;
                    case 'Exclusion': html = '<div>Exclude surveys that match every condition. Use this for prohibited supplier and client combinations, device or market restrictions.</div>'; break;
                    case 'Priority': html = '<label class="small font-weight-bold">Score boost</label><div class="input-group input-group-sm" style="max-width:200px"><div class="input-group-prepend"><span class="input-group-text">+</span></div><input type="number" class="form-control" id="aBoost" min="1" max="100" value="' + (a.boost || 10) + '" required></div><div class="a-help">Surveys are ranked by expected conversion × margin. The boost is added to that score.</div>'; break;
                    case 'Allocation': html = '<label class="small font-weight-bold">Split traffic</label><select class="custom-select custom-select-sm" id="aMode" style="max-width:320px"><option value="percent">By each supplier\'s allocation %</option><option value="even">Evenly across suppliers</option><option value="priority">By supplier priority (fill top first)</option></select><div class="a-help">Per-survey percentages are set in Supplier Allocation.</div>'; break;
                    case 'Traffic Cap': html = '<label class="small font-weight-bold">Maximum entries</label><div class="d-flex" style="gap:6px;max-width:320px"><input type="number" class="form-control form-control-sm" id="aCap" min="1" value="' + (a.cap || 100) + '" required><select class="custom-select custom-select-sm" id="aPer"><option value="hour">per hour</option><option value="day">per day</option></select></div>'; break;
                    case 'Commercial': html = '<label class="small font-weight-bold">Minimum margin</label><div class="input-group input-group-sm" style="max-width:200px"><input type="number" class="form-control" id="aMargin" min="0" max="90" value="' + (a.margin == null ? 30 : a.margin) + '" required><div class="input-group-append"><span class="input-group-text">%</span></div></div><div class="a-help">Margin = (client CPI − supplier CPI) / client CPI.</div>'; break;
                    case 'Quality': html = '<label class="small font-weight-bold">Minimum supplier quality score</label><input type="number" class="form-control form-control-sm" id="aQuality" min="0" max="100" value="' + (a.quality || 75) + '" style="max-width:200px" required>'; break;
                    case 'Fallback': html = '<label class="small font-weight-bold">When no survey is left</label><select class="custom-select custom-select-sm" id="aThen" style="max-width:360px"><option value="next">Try the next best survey</option><option value="alt">Route to an alternative survey</option><option value="nomatch">Send to supplier no-match redirect</option></select>' +
                        '<div class="d-flex mt-2" style="gap:8px;max-width:520px"><div id="aTriesWrap"><label class="small">Tries</label><input type="number" class="form-control form-control-sm" id="aTries" min="1" max="10" value="' + (a.tries || 3) + '"></div>' +
                        '<div id="aAltWrap" class="flex-fill"><label class="small">Alternative survey</label><select class="custom-select custom-select-sm" id="aAlt">' + $.map(BASICS, function(b, sid) { return '<option value="' + sid + '"' + (sid === a.survey ? ' selected' : '') + '>' + sid + ' · ' + esc(b[0]) + '</option>'; }).join('') + '</select></div></div>'; break;
                }
                $('#actionBox').html(html);
                if (a.mode) { $('#aMode').val(a.mode); }
                if (a.per) { $('#aPer').val(a.per); }
                if (a.then) { $('#aThen').val(a.then); }
                fallbackFields();
                $('#condHelp').text('(' + TYPES[type].help + ')');
            }
            function fallbackFields() { var t = $('#aThen').val(); $('#aTriesWrap').toggle(t === 'next'); $('#aAltWrap').toggle(t === 'alt'); }
            $('#actionBox').on('change', '#aThen', fallbackFields);
            $('#rType').on('change', function() { renderAction(this.value); emptyNote(); });
            function readAction(type) {
                switch (type) {
                    case 'Priority': return { boost: +$('#aBoost').val() };
                    case 'Allocation': return { mode: $('#aMode').val() };
                    case 'Traffic Cap': return { cap: +$('#aCap').val(), per: $('#aPer').val() };
                    case 'Commercial': return { margin: +$('#aMargin').val() };
                    case 'Quality': return { quality: +$('#aQuality').val() };
                    case 'Fallback': return { then: $('#aThen').val(), tries: +$('#aTries').val() || 1, survey: $('#aAlt').val() };
                }
                return {};
            }

            /* Scope pickers (select2 is loaded in the header) */
            $.each(CLIENTS, function(i, c) { $('#rClients').append(new Option(c, c)); });
            $.each(BASICS, function(sid, b) { $('#rSurveys').append(new Option(sid + ' · ' + b[0], sid)); });
            $.each(SUPPLIERS, function(k, s) { $('#rSuppliers').append(new Option(s.name, k)); });
            if ($.fn.select2) {
                $('.scope-select').each(function() { $(this).select2({ width: '100%', dropdownParent: $('#ruleModal'), placeholder: $(this).data('placeholder') }); });
            }

            function openRule(r, copy) {
                editing = copy ? null : r;
                var src = r || { name: '', type: 'Eligibility', priority: sortedRules().filter(function(x) { return x.priority < 99; }).reduce(function(m, x) { return Math.max(m, x.priority); }, 0) + 1, conds: [['country', 'matches survey', '']], action: {}, scope: { clients: [], surveys: [], suppliers: [] }, start: TODAY, end: '', active: true };
                $('#ruleForm').removeClass('was-validated');
                $('#rName').val(copy ? src.name + ' (copy)' : src.name);
                $('#rType').val(src.type);
                $('#rPriority').val(copy ? src.priority + 1 : src.priority);
                renderConds(src.conds);
                renderAction(src.type, src.action);
                $('#rClients').val(src.scope.clients).trigger('change');
                $('#rSurveys').val(src.scope.surveys).trigger('change');
                $('#rSuppliers').val(src.scope.suppliers).trigger('change');
                $('#rStart').val(src.start); $('#rEnd').val(src.end);
                $('#rActive').prop('checked', copy ? false : src.active);
                $('#rNote').val('');
                $('#ruleModalTitle').text(editing ? 'Edit ' + editing.id : (copy ? 'Duplicate Rule' : 'Add Rule'));
                $('#ruleModalSub').text(editing ? 'Saving creates version ' + (editing.version + 1) + '. Rules apply to the next respondent entry.' : 'Rules apply to the next respondent entry after saving.' + (copy ? ' The copy starts turned off.' : ''));
                $('#ruleModal').modal('show');
            }
            $('#addRule').on('click', function() { openRule(null); });
            $('#rulesTable').on('click', '.js-edit', function(e) { e.preventDefault(); openRule(rowRule(this)); });
            $('#rulesTable').on('click', '.js-dup', function() { openRule(rowRule(this), true); });

            function describe(r) { return $('<div>').html(condsHtml(r)).text() + ' → ' + actionText(r); }
            $('#ruleForm').on('submit', function(e) {
                e.preventDefault();
                var bad = $('#rStart').val() && $('#rEnd').val() && $('#rEnd').val() < $('#rStart').val();
                document.getElementById('rEnd').setCustomValidity(bad ? 'before start' : '');
                if (!this.checkValidity()) { $(this).addClass('was-validated'); return; }
                var type = $('#rType').val();
                var vals = {
                    name: $.trim($('#rName').val()), type: type, priority: Math.max(1, +$('#rPriority').val() || 1), conds: readConds(), action: readAction(type),
                    scope: { clients: $('#rClients').val() || [], surveys: $('#rSurveys').val() || [], suppliers: $('#rSuppliers').val() || [] },
                    start: $('#rStart').val(), end: $('#rEnd').val(), active: $('#rActive').prop('checked')
                };
                var note = $.trim($('#rNote').val());
                /* In production: POST /api/routing/rules or PUT /api/routing/rules/{id} with { rule, note } */
                if (editing) {
                    var before = describe(editing);
                    $.extend(editing, vals, { version: editing.version + 1, by: USER, modified: stamp() });
                    var after = describe(editing);
                    log(editing, before === after ? 'Name, scope or schedule updated' : '<del>' + esc(before) + '</del> → <ins>' + esc(after) + '</ins>', note);
                } else {
                    var next = RULES.reduce(function(m, r) { return Math.max(m, +r.id.slice(3)); }, 0) + 1;
                    var r = $.extend({ id: 'RR-' + ('000' + next).slice(-4), version: 1, by: USER, modified: stamp() }, vals);
                    RULES.push(r);
                    log(r, 'Rule created: ' + esc(describe(r)), note);
                }
                $('#ruleModal').modal('hide');
                refresh();
            });

            /* =====================================================
            ROUTING SIMULATION
            Candidates: every survey. Rules run in priority order; each survey keeps the first reason it was excluded.
            Remaining surveys are ranked by expected conversion × margin per complete, plus Priority boosts.
            ===================================================== */
            $.each(SUPPLIERS, function(k, s) { $('#sSupplier').append(new Option(s.name + ' (Q ' + s.quality + ')', k)); });
            $.each(COUNTRIES, function(i, c) { $('#sCountry').append(new Option(c, c)); });
            $.each(LANGUAGES, function(i, l) { $('#sLanguage').append(new Option(l, l)); });
            function supplierCpi(sid, surveyCpi) { return +(surveyCpi * Math.min(0.8, SUPPLIERS[sid].cpi / 3.25)).toFixed(2); }
            function surveyCtx(sid, b, p) {
                var scpi = supplierCpi(p.supplier, b[7]);
                return { id: sid, name: b[0], client: b[1], country: b[5], language: b[6], cpi: b[7], devices: b[12], status: b[13], quota: Math.max(0, b[10] - b[11]),
                    conversion: +(b[9] * 0.82).toFixed(1), supCpi: scpi, margin: b[7] ? (b[7] - scpi) / b[7] * 100 : 0 };
            }
            function cmp(op, a, v) { a = +a; v = +v; return op === '>' ? a > v : (op === '≥' ? a >= v : a <= v); }
            function condMatch(c, s, p) {
                var f = c[0], op = c[1], v = c[2];
                switch (f) {
                    case 'country': return op === 'matches survey' ? p.country === s.country : (op === 'is' ? p.country === v : p.country !== v);
                    case 'language': return op === 'matches survey' ? p.language === s.language : (op === 'is' ? p.language === v : p.language !== v);
                    case 'device': var dn = DEVICES[p.device]; return op === 'supported by survey' ? s.devices.indexOf(p.device) > -1 : (op === 'is' ? dn === v : dn !== v);
                    case 'status': return op === 'is' ? s.status === v : s.status !== v;
                    case 'client': return op === 'is' ? s.client === v : s.client !== v;
                    case 'supplier': return op === 'is' ? p.supplier === v : p.supplier !== v;
                    case 'quota': return cmp(op, s.quota, v);
                    case 'quality': return cmp(op, SUPPLIERS[p.supplier].quality, v);
                    case 'margin': return cmp(op, s.margin, v);
                    case 'conversion': return cmp(op, s.conversion, v);
                }
                return true;
            }
            function inScope(r, s, p) {
                var sc = r.scope;
                return (!sc.clients.length || sc.clients.indexOf(s.client) > -1) && (!sc.surveys.length || sc.surveys.indexOf(s.id) > -1) && (!sc.suppliers.length || sc.suppliers.indexOf(p.supplier) > -1);
            }
            function failed(r, s, p) { return r.conds.filter(function(c) { return !condMatch(c, s, p); }); }
            function condPlain(c) { return $('<div>').html(condText(c)).text(); }
            function simulate(p) {
                var cands = $.map(BASICS, function(b, sid) { return surveyCtx(sid, b, p); });
                $.each(cands, function(i, s) { s.out = ''; s.boost = 0; s.base = +(s.conversion * (s.cpi - s.supCpi)).toFixed(1); });
                var steps = [], active = sortedRules().filter(function(r) { return ruleStatus(r) === 'Active'; });
                $.each(active, function(i, r) {
                    if (r.type === 'Fallback') { return; }
                    var live = cands.filter(function(s) { return !s.out && inScope(r, s, p); }), hit = 0;
                    $.each(live, function(j, s) {
                        var miss = failed(r, s, p), all = !miss.length;
                        switch (r.type) {
                            case 'Eligibility': if (!all) { s.out = r.id + ': ' + condPlain(miss[0]) + ' (no)'; hit++; } break;
                            case 'Exclusion': if (all) { s.out = r.id + ': ' + r.name; hit++; } break;
                            case 'Commercial': if (all && s.margin < r.action.margin) { s.out = r.id + ': margin ' + s.margin.toFixed(0) + '% under ' + r.action.margin + '%'; hit++; } break;
                            case 'Quality': if (all && SUPPLIERS[p.supplier].quality < r.action.quality) { s.out = r.id + ': supplier quality ' + SUPPLIERS[p.supplier].quality + ' under ' + r.action.quality; hit++; } break;
                            case 'Traffic Cap': if (all && r.action.per === 'hour' && HOURLY[p.supplier] >= r.action.cap) { s.out = r.id + ': hourly cap of ' + r.action.cap + ' reached'; hit++; } break;
                            case 'Priority': if (all) { s.boost += r.action.boost; hit++; } break;
                            case 'Allocation': if (all) { hit++; } break;
                        }
                    });
                    var res;
                    if (!live.length) { res = ['skip', 'not in scope']; }
                    else if (r.type === 'Priority') { res = [hit ? 'ok' : 'skip', hit ? '+' + r.action.boost + ' to ' + hit : 'no match']; }
                    else if (r.type === 'Allocation') { res = ['skip', hit ? actionText(r) : 'no match']; }
                    else if (r.type === 'Traffic Cap') { res = [hit ? 'out' : 'ok', hit ? hit + ' excluded' : (r.conds.length && !live.some(function(s) { return !failed(r, s, p).length; }) ? 'does not apply' : HOURLY[p.supplier] + ' of ' + r.action.cap + ' this hour')]; }
                    else { res = [hit ? 'out' : 'ok', hit ? hit + ' excluded' : 'all passed']; }
                    steps.push('<li><span class="s-prio">' + r.priority + '</span><div><strong>' + esc(r.name) + '</strong> <span class="status-pill ' + TYPES[r.type].cls + '">' + r.type + '</span></div><span class="s-res ' + res[0] + '">' + esc(res[1]) + '</span></li>');
                });
                var left = cands.filter(function(s) { return !s.out; }).sort(function(a, b) { return (b.base + b.boost) - (a.base + a.boost); });
                var fb = active.filter(function(r) { return r.type === 'Fallback'; })[0];
                var winner = left[0], html = '';
                if (winner) {
                    html += '<div class="sim-winner"><div class="w-title"><i class="fas fa-check-circle text-success mr-1"></i> Routed to ' + esc(winner.name) + ' (' + winner.id + ')</div>' +
                        '<div class="small">Score ' + (winner.base + winner.boost).toFixed(1) + ' · ' + esc(winner.client) + ' · supplier CPI $' + winner.supCpi.toFixed(2) + ' on client CPI $' + winner.cpi.toFixed(2) + ' (' + winner.margin.toFixed(0) + '% margin)' +
                        (left.length > 1 ? '. ' + (left.length - 1) + ' more eligible survey' + (left.length > 2 ? 's' : '') + ' as fallback.' : '.') + '</div></div>';
                } else {
                    var fbText = fb ? actionText(fb) : 'No fallback rule. The respondent gets the supplier\'s no-match redirect.';
                    html += '<div class="sim-winner none"><div class="w-title"><i class="fas fa-times-circle text-danger mr-1"></i> No eligible survey</div><div class="small">' + (fb ? fb.id + ': ' : '') + esc(fbText) + '</div></div>';
                }
                html += '<div class="row"><div class="col-lg-5 mb-3"><div class="modal-section">Rules Applied</div><ul class="sim-steps">' + steps.join('') + (fb ? '<li><span class="s-prio">' + fb.priority + '</span><div><strong>' + esc(fb.name) + '</strong> <span class="status-pill t-fallback">Fallback</span></div><span class="s-res ' + (winner ? 'skip' : 'out') + '">' + (winner ? 'not needed' : 'used') + '</span></li>' : '') + '</ul></div>';
                html += '<div class="col-lg-7"><div class="modal-section">Surveys Considered (' + cands.length + ')</div><div class="table-responsive" style="max-height:300px"><table class="table custom-table sim-table mb-0"><thead><tr><th>Survey</th><th>Market</th><th>Status</th><th class="text-right">Score</th><th>Result</th></tr></thead><tbody>' +
                    left.concat(cands.filter(function(s) { return s.out; })).map(function(s) {
                        return '<tr class="' + (s === winner ? 'picked' : '') + '"><td><strong>' + esc(s.name) + '</strong><div class="sub-value">' + s.id + ' · ' + esc(s.client) + '</div></td><td>' + s.country + ' · ' + esc(s.language) + '</td><td>' + s.status + '</td>' +
                            '<td class="text-right">' + (s.out ? '—' : (s.base + s.boost).toFixed(1) + (s.boost ? '<div class="sub-value">+' + s.boost + ' boost</div>' : '')) + '</td>' +
                            '<td>' + (s.out ? '<div class="sim-reason">' + esc(s.out) + '</div>' : (s === winner ? '<span class="status-badge r-active">Selected</span>' : '<span class="status-badge r-scheduled">Eligible</span>')) + '</td></tr>';
                    }).join('') + '</tbody></table></div></div></div>';
                /* In production each simulation is also written to Routing Logs */
                $('#simResult').html(html);
            }
            function openSim(prefill) {
                $('#simResult').html('<div class="text-muted small">Choose a profile and run the simulation.</div>');
                if (prefill) { $.each(prefill, function(k, v) { $('#' + k).val(v); }); }
                $('#simModal').modal('show');
            }
            $('#openSim').on('click', function() { openSim({ sSupplier: 'SUP-000001', sCountry: 'US', sLanguage: 'English', sDevice: 'M' }); });
            $('#rulesTable').on('click', '.js-sim', function() {
                var r = rowRule(this), pre = { sSupplier: 'SUP-000001', sCountry: 'US', sLanguage: 'English', sDevice: 'M' };
                $.each(r.conds, function(i, c) {
                    if (c[1] !== 'is') { return; }
                    if (c[0] === 'supplier') { pre.sSupplier = c[2]; }
                    if (c[0] === 'country') { pre.sCountry = c[2]; }
                    if (c[0] === 'language') { pre.sLanguage = c[2]; }
                });
                if (r.scope.suppliers.length) { pre.sSupplier = r.scope.suppliers[0]; }
                openSim(pre);
                simulate({ supplier: pre.sSupplier, country: pre.sCountry, language: pre.sLanguage, device: pre.sDevice });
            });
            $('#runSim').on('click', function() { simulate({ supplier: $('#sSupplier').val(), country: $('#sCountry').val(), language: $('#sLanguage').val(), device: $('#sDevice').val() }); });

            /* =====================================================
            EXPORT
            ===================================================== */
            $('#exportRules').on('click', function() {
                var rows = [['Priority', 'Rule ID', 'Rule', 'Type', 'Conditions', 'Action', 'Scope', 'Start', 'End', 'Status', 'Version']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(r) {
                    rows.push([r.priority, r.id, r.name, r.type, $('<div>').html(condsHtml(r)).text(), actionText(r), $('<div>').html(scopeHtml(r)).text(), r.start, r.end, ruleStatus(r), 'v' + r.version]);
                });
                var csv = rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
                var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a');
                link.href = url; link.download = 'hbg-routing-rules.csv';
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            });
        });
    </script>

<?php include("../footer.php") ?>
