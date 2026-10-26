<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list create-survey targeting-qualifications">

            <!-- CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-bullseye"></i> </div>
                        <div>
                            <div class="survey-title-row">
                                <h6 class="client-name mb-0">Targeting &amp; Qualifications <span id="hdrStatus"></span></h6>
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
                            <i class="far fa-save"></i> Save Targeting
                        </button>
                    </div>
                </div>
            </div>

            <!-- SUMMARY CARDS -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Qualifications </div>
                            <div class="summary-value" id="sumQuals"> 0 </div>
                            <div class="summary-change" id="sumQualsSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-bullseye"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Client Mapping </div>
                            <div class="summary-value" id="sumClient"> — </div>
                            <div class="summary-change" id="sumClientSub"></div>
                            <div class="summary-icon green"><i class="fas fa-exchange-alt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Supplier Mapping Issues </div>
                            <div class="summary-value" id="sumIssues"> 0 </div>
                            <div class="summary-change" id="sumIssuesSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-exclamation-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> HBG Screener Questions </div>
                            <div class="summary-value" id="sumScreener"> 0 </div>
                            <div class="summary-change" id="sumScreenerSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-list-ol"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="row">
                <!-- ===================== LEFT ===================== -->
                <div class="col-xl-8 col-lg-7">

                    <!-- RULES (PRD 11.9.1 Survey Qualification Setup) -->
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card form-section">
                        <div class="card-header">
                            <div class="section-heading d-flex justify-content-between align-items-center w-100 flex-wrap">
                                <div class="d-flex">
                                    <div class="section-icon green"> <i class="fas fa-filter"></i> </div>
                                    <div>
                                        <h3 class="card-title">Survey Qualifications</h3>
                                        <div class="section-subtitle"> Asked in this order. Required rules decide who qualifies. </div>
                                    </div>
                                </div>
                                <div class="mt-2 mt-md-0">
                                    <button type="button" class="btn btn-light-custom btn-sm mr-1" data-toggle="modal" data-target="#customModal"><i class="fas fa-pen"></i> Custom Question</button>
                                    <button type="button" class="btn btn-primary border-radius btn-sm" data-toggle="modal" data-target="#masterModal"><i class="fas fa-plus"></i> Add from Library</button>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="table-responsive">
                                <table class="table repeat-table rule-table">
                                    <thead><tr><th>#</th><th style="width:22%">Qualification</th><th style="width:15%">Operator</th><th>Answers / Range</th><th class="text-center">Required</th><th style="width:40px"></th></tr></thead>
                                    <tbody id="ruleBody"></tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <!-- MAPPING (PRD 11.9.1 Qualification Mapping) -->
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card form-section">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-project-diagram"></i> </div>
                                <div>
                                    <h3 class="card-title">Qualification Mapping</h3>
                                    <div class="section-subtitle" id="mapSubtitle"> Client and supplier codes mapped to HBG qualifications </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="table-responsive">
                                <table class="table repeat-table">
                                    <thead id="mapHead"></thead>
                                    <tbody id="mapBody"></tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <!-- VALIDATION (PRD 11.9.1 Mapping Validation) -->
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card form-section">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-clipboard-check"></i> </div>
                                <div>
                                    <h3 class="card-title">Mapping Validation</h3>
                                    <div class="section-subtitle"> Unmapped values, conflicting mappings and invalid answers </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <ul class="issue-list" id="issueList"></ul>
                        </div>
                    </div>
                </div>

                <!-- ===================== RIGHT ===================== -->
                <div class="col-xl-4 col-lg-5">
                    <div class="summary-sticky">
                        <div class="card payslip-card position-relative flex-fill p-3">
                            <h3 class="card-title mb-2">Who Qualifies</h3>
                            <div class="logic-summary" id="logicSummary"></div>
                        </div>
                        <div class="card payslip-card position-relative flex-fill p-3">
                            <h3 class="card-title mb-2">Screener Preview</h3>
                            <div class="small text-muted mb-2">What the HBG screener shows. Green answers qualify.</div>
                            <div class="screener" id="screener"></div>
                        </div>
                        <div class="card payslip-card position-relative flex-fill p-3">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <h3 class="card-title mb-0">Unsaved Changes</h3>
                                <span class="version-pill" id="versionPill">v1</span>
                            </div>
                            <div id="changeArea"><div class="changes-empty">No changes yet.</div></div>
                            <div class="form-group mt-3 mb-2">
                                <label for="versionNote" style="font-size:12px;color:#59637a;">Change note <span class="text-danger">*</span></label>
                                <textarea id="versionNote" class="form-control" rows="2" style="height:auto" placeholder="Why are you changing the targeting?"></textarea>
                                <div class="invalid-feedback">Add a short note for the version history.</div>
                            </div>
                            <button type="button" class="btn btn-primary border-radius btn-block js-save" disabled><i class="far fa-save"></i> Save Targeting</button>
                            <div class="save-flash text-success mt-2" id="saveFlash"></div>
                            <div class="alert alert-warning mt-3 mb-0" style="border:1px solid #e5eaf0;font-size:11px;"> <i class="fas fa-info-circle mr-1"></i> Each save creates a new targeting version in <a href="#" id="activityLink">Survey Activity</a>. In production this needs <strong>Survey.Edit</strong> permission. </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        QUALIFICATION LIBRARY MODAL (PRD 11.9.1 Qualification Master)
    ========================================================= -->
    <div class="modal fade" id="masterModal" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Add from Qualification Library</h5>
                        <small class="text-muted" id="masterSub">HBG standard qualifications</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="master-filter">
                        <input id="masterSearch" class="form-control" placeholder="Search name, code or question...">
                        <select id="masterCategory" class="custom-select"><option value="">All categories</option></select>
                    </div>
                    <div class="master-list" id="masterList"></div>
                </div>
                <div class="modal-footer">
                    <span class="small text-muted mr-auto" id="masterCount">0 selected</span>
                    <button class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button id="masterAdd" class="btn btn-primary btn-sm border-radius" disabled> Add Selected </button>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        CUSTOM QUESTION MODAL (PRD 11.9.1 Custom Questions)
    ========================================================= -->
    <div class="modal fade" id="customModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <form id="customForm" novalidate>
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Custom Question</h5>
                        <small class="text-muted">A client-specific qualification for this survey</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body form-section">
                    <div class="form-group">
                        <label for="cName">Name <span class="req">*</span></label>
                        <input id="cName" class="form-control" required maxlength="60" placeholder="e.g. Current Car Brand">
                        <div class="invalid-feedback">Enter a name.</div>
                    </div>
                    <div class="form-group">
                        <label for="cQuestion">Question Text <span class="req">*</span></label>
                        <input id="cQuestion" class="form-control" required maxlength="200" placeholder="e.g. Which brand is your main car?">
                        <div class="invalid-feedback">Enter the question respondents see.</div>
                    </div>
                    <div class="form-group">
                        <label for="cType">Answer Type</label>
                        <select id="cType" class="custom-select"><option value="single">Single choice</option><option value="multi">Multiple choice</option></select>
                    </div>
                    <div class="form-group">
                        <label for="cAnswers">Answers <span class="req">*</span></label>
                        <textarea id="cAnswers" class="form-control" rows="5" style="height:auto" required placeholder="One answer per line"></textarea>
                        <div class="invalid-feedback">Enter at least two answers, one per line.</div>
                    </div>
                    <div class="custom-control custom-checkbox">
                        <input type="checkbox" class="custom-control-input" id="cTemp" checked>
                        <label class="custom-control-label" for="cTemp" style="font-weight:400">Temporary: only for this survey (not added to the shared library)</label>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="submit" class="btn btn-primary btn-sm border-radius"> Add Question </button>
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
                        <h5 class="modal-title" id="saveModalTitle">Save Targeting</h5>
                        <small class="text-muted">Targeting changes are audited.</small>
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
            In production:
            GET /api/qualifications                      (library)
            GET /api/surveys/{id}/qualifications         (rules)
            GET /api/surveys/{id}/qualification-mapping  (client + supplier codes)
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

            /* Qualification library (PRD 10.12 / 10.13, 11.9.1). type: range | single | multi */
            var MASTER = [
                { code: 'QUAL_AGE', name: 'Age', cat: 'Standard Demographics', q: 'What is your age?', type: 'range', min: 13, max: 99, countries: 'All' },
                { code: 'QUAL_GENDER', name: 'Gender', cat: 'Standard Demographics', q: 'How do you describe your gender?', type: 'single', answers: ['Male', 'Female', 'Non-binary', 'Prefer not to say'], countries: 'All' },
                { code: 'QUAL_REGION_US', name: 'Region (US)', cat: 'Standard Demographics', q: 'Which region do you live in?', type: 'single', answers: ['Northeast', 'Midwest', 'South', 'West'], countries: 'US' },
                { code: 'QUAL_EDUCATION', name: 'Education', cat: 'Standard Demographics', q: 'What is the highest level of education you have completed?', type: 'single', answers: ['High school or less', 'Some college', "Bachelor's degree", 'Postgraduate degree'], countries: 'All' },
                { code: 'QUAL_EMPLOYMENT', name: 'Employment', cat: 'Standard Demographics', q: 'Which best describes your employment status?', type: 'single', answers: ['Full-time', 'Part-time', 'Self-employed', 'Student', 'Retired', 'Not employed'], countries: 'All' },
                { code: 'QUAL_HH_INCOME', name: 'Household Income', cat: 'Standard Demographics', q: 'What is your total annual household income before tax?', type: 'single', answers: ['Under $25K', '$25K–$49K', '$50K–$74K', '$75K–$99K', '$100K–$149K', '$150K+'], countries: 'US' },
                { code: 'QUAL_INDUSTRY', name: 'Industry', cat: 'B2B Qualifications', q: 'Which industry do you work in?', type: 'single', answers: ['IT / Technology', 'Healthcare', 'Finance', 'Retail', 'Manufacturing', 'Education', 'Other'], countries: 'All' },
                { code: 'QUAL_JOB_ROLE', name: 'Seniority', cat: 'B2B Qualifications', q: 'Which best describes your job level?', type: 'single', answers: ['C-level', 'VP / Director', 'Manager', 'Individual contributor'], countries: 'All' },
                { code: 'QUAL_COMPANY_SIZE', name: 'Company Size', cat: 'B2B Qualifications', q: 'How many people work at your company?', type: 'single', answers: ['1–49', '50–249', '250–999', '1,000–4,999', '5,000+'], countries: 'All' },
                { code: 'QUAL_DEPARTMENT', name: 'Department', cat: 'B2B Qualifications', q: 'Which department do you work in?', type: 'single', answers: ['IT', 'Finance', 'HR', 'Marketing', 'Operations', 'Sales'], countries: 'All' },
                { code: 'QUAL_DECISION', name: 'Decision-Making Authority', cat: 'B2B Qualifications', q: 'What is your role in purchase decisions for your team?', type: 'single', answers: ['Final decision maker', 'Influencer', 'No involvement'], countries: 'All' },
                { code: 'QUAL_DEVICE_OS', name: 'Operating System', cat: 'Device & Technology', q: 'Detected from the respondent device', type: 'multi', answers: ['Windows', 'macOS', 'iOS', 'Android'], countries: 'All', passive: true },
                { code: 'QUAL_BROWSER', name: 'Browser', cat: 'Device & Technology', q: 'Detected from the respondent browser', type: 'multi', answers: ['Chrome', 'Safari', 'Edge', 'Firefox'], countries: 'All', passive: true },
                { code: 'QUAL_PURCHASE_INTENT', name: 'Car Purchase Intent', cat: 'Custom Questions', q: 'When do you plan to buy your next new car?', type: 'single', answers: ['Next 3 months', 'Next 6 months', 'Next 12 months', 'No plans'], countries: 'All', custom: true }
            ];
            /* Client API question IDs per HBG code (client side of 11.9.1 Qualification Mapping) */
            var CLIENT_MAP = {
                'Cint': { QUAL_AGE: '42', QUAL_GENDER: '43', QUAL_HH_INCOME: '61', QUAL_REGION_US: '96', QUAL_EDUCATION: '633', QUAL_EMPLOYMENT: '2189', QUAL_PURCHASE_INTENT: '1249' },
                'Dynata': { QUAL_AGE: 'AGE', QUAL_GENDER: 'GENDER', QUAL_INDUSTRY: 'B2B_IND', QUAL_COMPANY_SIZE: 'B2B_SIZE', QUAL_DECISION: 'B2B_ROLE_DM', QUAL_JOB_ROLE: 'B2B_SEN' },
                'PureSpectrum': { QUAL_AGE: '212', QUAL_GENDER: '211', QUAL_HH_INCOME: '213', QUAL_EDUCATION: '216' },
                'Toluna': { QUAL_AGE: '1001007', QUAL_GENDER: '1001042', QUAL_EDUCATION: '1001538' }
            };
            /* Supplier profiling: which HBG codes each supplier can pre-screen, and value-level problems */
            var SUPPLIERS = {
                'SUP-000001': { name: 'Panel Network Global', profiled: ['QUAL_AGE', 'QUAL_GENDER', 'QUAL_REGION_US', 'QUAL_HH_INCOME', 'QUAL_EDUCATION', 'QUAL_EMPLOYMENT', 'QUAL_PURCHASE_INTENT', 'QUAL_DEVICE_OS', 'QUAL_BROWSER'], unmapped: {}, conflict: {} },
                'SUP-000002': { name: 'Insight Supply Ltd.', profiled: ['QUAL_AGE', 'QUAL_GENDER', 'QUAL_HH_INCOME', 'QUAL_EDUCATION', 'QUAL_EMPLOYMENT', 'QUAL_INDUSTRY', 'QUAL_JOB_ROLE', 'QUAL_COMPANY_SIZE', 'QUAL_PURCHASE_INTENT', 'QUAL_DEVICE_OS', 'QUAL_BROWSER'],
                    unmapped: { QUAL_GENDER: ['Non-binary', 'Prefer not to say'] },
                    conflict: { QUAL_HH_INCOME: { values: ['$100K–$149K', '$150K+'], code: 'INC_100PLUS' } } },
                'SUP-000007': { name: 'HBG Owned Panel', profiled: ['QUAL_AGE', 'QUAL_GENDER', 'QUAL_REGION_US', 'QUAL_HH_INCOME', 'QUAL_EDUCATION', 'QUAL_EMPLOYMENT', 'QUAL_DEVICE_OS', 'QUAL_BROWSER'], unmapped: {}, conflict: {} },
                'SUP-000006': { name: 'B2B Voices', profiled: ['QUAL_AGE', 'QUAL_GENDER', 'QUAL_INDUSTRY', 'QUAL_JOB_ROLE', 'QUAL_COMPANY_SIZE', 'QUAL_DEPARTMENT', 'QUAL_DECISION'], unmapped: { QUAL_INDUSTRY: ['Other'] }, conflict: {} }
            };
            /* Survey rules: [code, operator, values, required, source] */
            var RULES = {
                'SUR-000001': { version: 4, suppliers: ['SUP-000001', 'SUP-000002', 'SUP-000007'], rules: [
                    ['QUAL_AGE', 'between', [25, 54], true, 'API'],
                    ['QUAL_GENDER', 'in', ['Male', 'Female'], true, 'API'],
                    ['QUAL_PURCHASE_INTENT', 'in', ['Next 3 months', 'Next 6 months', 'Next 12 months'], true, 'Manual'],
                    ['QUAL_HH_INCOME', 'not_in', ['Under $25K'], false, 'Manual']
                ] },
                'SUR-000003': { version: 3, suppliers: ['SUP-000006', 'SUP-000002'], rules: [
                    ['QUAL_INDUSTRY', 'in', ['IT / Technology', 'Finance', 'Healthcare'], true, 'API'],
                    ['QUAL_COMPANY_SIZE', 'in', ['250–999', '1,000–4,999', '5,000+'], true, 'API'],
                    ['QUAL_DECISION', 'in', ['Final decision maker', 'Influencer'], true, 'API']
                ] }
            };
            var OPS = { range: [['between', 'Between'], ['gte', 'At least'], ['lte', 'At most']], select: [['in', 'Is any of'], ['not_in', 'Is none of']] };
            var MAPPING_PAGE = '../api-integration/mapping.php';

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function badge(s) { return '<span class="status-badge survey-' + s.toLowerCase() + '">' + s + '</span>'; }
            function master(code) { return MASTER.filter(function(m) { return m.code === code; })[0]; }
            function isRange(m) { return m.type === 'range'; }

            /* =====================================================
            LOAD
            ===================================================== */
            var params = new URLSearchParams(window.location.search);
            var id = BASICS[params.get('id')] ? params.get('id') : 'SUR-000001';
            var b = BASICS[id];
            var S = { id: id, name: b[0], client: b[1], country: b[5], status: b[13], source: b[14] };
            var R = RULES[id] || { version: 2, suppliers: ['SUP-000001', 'SUP-000002'], rules: [['QUAL_AGE', 'between', [18, 65], true, S.source], ['QUAL_GENDER', 'in', ['Male', 'Female'], true, S.source]] };
            var version = R.version;
            var rules = R.rules.map(function(r) { return { code: r[0], op: r[1], values: r[2].slice(), required: r[3], source: r[4] }; });
            var baseline = JSON.stringify(rules);
            var clientMap = S.source === 'API' ? (CLIENT_MAP[S.client] || {}) : null;
            var readOnly = ['Closed', 'Reconciliation', 'Archived'].indexOf(S.status) > -1;

            document.title = 'Targeting · ' + S.name + ' | HBG Connect';
            $('#hdrStatus').html(badge(S.status));
            $('#hdrMeta').html('<span><i class="fas fa-fingerprint mr-1"></i>' + S.id + '</span><span><i class="fas fa-user-tie mr-1"></i>' + esc(S.name) + '</span><span><i class="fas fa-briefcase mr-1"></i>' + esc(S.client) + '</span><span><i class="fas fa-globe mr-1"></i>' + S.country + '</span><span><i class="fas fa-plug mr-1"></i>' + S.source + '</span>');
            $('#backLink').attr('href', 'survey-details.php?id=' + S.id);
            $('#activityLink').attr('href', 'survey-activity.php?id=' + S.id);
            $('#versionPill').text('v' + version);

            /* =====================================================
            MAPPING CHECKS
            ===================================================== */
            function selectedValues(rule) {
                var m = master(rule.code);
                if (isRange(m)) { return []; }
                /* Values a supplier must be able to send or recognise */
                return rule.op === 'in' ? rule.values : m.answers.filter(function(a) { return rule.values.indexOf(a) === -1; });
            }
            function supplierCheck(supId, rule) {
                var sup = SUPPLIERS[supId], m = master(rule.code);
                if (m.passive) { return { level: 'ok', text: 'Detected' }; }
                if (sup.profiled.indexOf(rule.code) === -1) { return { level: 'warn', text: 'Not profiled', detail: sup.name + ' does not profile ' + m.name + ', so the HBG screener asks it.' }; }
                var vals = selectedValues(rule);
                var bad = (sup.unmapped[rule.code] || []).filter(function(v) { return vals.indexOf(v) > -1; });
                if (bad.length) { return { level: 'err', kind: 'unmapped', text: 'Unmapped value', detail: sup.name + ' has no code for ' + bad.join(', ') + ' in ' + m.name + '.' }; }
                var c = sup.conflict[rule.code];
                if (c) {
                    var hit = c.values.filter(function(v) { return vals.indexOf(v) > -1; });
                    if (hit.length && hit.length < c.values.length) {
                        return { level: 'err', kind: 'conflict', text: 'Conflicting mapping', detail: sup.name + ' maps ' + c.values.join(' and ') + ' to one code (' + c.code + '), but this rule only allows ' + hit.join(', ') + '.' };
                    }
                }
                return { level: 'ok', text: 'Mapped' };
            }
            function clientCheck(rule) {
                if (!clientMap) { return null; }
                var m = master(rule.code);
                if (m.passive) { return { level: 'ok', text: 'Detected' }; }
                return clientMap[rule.code]
                    ? { level: 'ok', text: S.client + ' ' + clientMap[rule.code] }
                    : { level: 'warn', text: 'Not in client API', detail: S.client + ' has no matching question for ' + m.name + '. It is applied by HBG only.' };
            }
            function ruleErrors(rule) {
                var m = master(rule.code);
                if (isRange(m)) {
                    var lo = rule.values[0], hi = rule.values[1];
                    if ((rule.op !== 'lte' && (lo === '' || lo == null)) || (rule.op !== 'gte' && (hi === '' || hi == null))) { return 'Enter the range for ' + m.name + '.'; }
                    if (rule.op === 'between' && +lo > +hi) { return m.name + ': minimum is above maximum.'; }
                    if ((lo !== '' && (+lo < m.min || +lo > m.max)) || (hi !== '' && (+hi < m.min || +hi > m.max))) { return m.name + ' must be between ' + m.min + ' and ' + m.max + '.'; }
                    return null;
                }
                if (!rule.values.length) { return 'Select at least one answer for ' + m.name + '.'; }
                if (rule.op === 'in' && rule.values.length === m.answers.length && rule.required) { return m.name + ' allows every answer, so it does not screen anyone out.'; }
                if (rule.op === 'not_in' && rule.values.length === m.answers.length) { return m.name + ' excludes every answer, so nobody can qualify.'; }
                return null;
            }
            function chip(c) {
                var icon = c.level === 'ok' ? 'fa-check' : (c.level === 'warn' ? 'fa-exclamation' : 'fa-times');
                return '<span class="map-chip map-' + c.level + '"' + (c.detail ? ' title="' + esc(c.detail) + '"' : '') + '><i class="fas ' + icon + '"></i>' + esc(c.text) + '</span>';
            }

            /* =====================================================
            RENDER
            ===================================================== */
            function renderRules() {
                if (!rules.length) {
                    $('#ruleBody').html('<tr class="empty-row"><td colspan="6">No qualifications. Everyone who passes security checks qualifies.</td></tr>');
                    return;
                }
                $('#ruleBody').html(rules.map(function(r, i) {
                    var m = master(r.code), range = isRange(m);
                    var ops = (range ? OPS.range : OPS.select).map(function(o) { return '<option value="' + o[0] + '"' + (o[0] === r.op ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('');
                    var valueCell;
                    if (range) {
                        valueCell = '<div class="range-inputs">' +
                            (r.op !== 'lte' ? '<input type="number" class="form-control form-control-sm r-min" min="' + m.min + '" max="' + m.max + '" value="' + esc(r.values[0]) + '" placeholder="Min">' : '') +
                            (r.op === 'between' ? 'to' : '') +
                            (r.op !== 'gte' ? '<input type="number" class="form-control form-control-sm r-max" min="' + m.min + '" max="' + m.max + '" value="' + esc(r.values[1]) + '" placeholder="Max">' : '') + '</div>';
                    } else {
                        valueCell = m.answers.map(function(a, j) {
                            return '<label class="answer-check"><input type="checkbox" class="r-ans" value="' + esc(a) + '"' + (r.values.indexOf(a) > -1 ? ' checked' : '') + '><span>' + esc(a) + '</span></label>';
                        }).join('');
                        valueCell += '<div class="small"><a href="#" class="r-all">All</a> · <a href="#" class="r-none">None</a></div>';
                    }
                    var err = ruleErrors(r);
                    return '<tr data-i="' + i + '">' +
                        '<td class="order-cell"><span class="order-num">' + (i + 1) + '</span></td>' +
                        '<td><div class="q-name">' + esc(m.name) + '</div><div class="q-code">' + m.code + '</div><span class="q-cat' + (m.custom ? ' custom' : '') + '">' + esc(m.cat) + '</span> <span class="src-tag">' + esc(r.source) + '</span></td>' +
                        '<td><select class="custom-select custom-select-sm r-op" style="width:120px">' + ops + '</select></td>' +
                        '<td class="' + (r.op === 'not_in' ? 'exclude-mode' : '') + '">' + valueCell + (err ? '<div class="small text-danger mt-1"><i class="fas fa-exclamation-circle"></i> ' + esc(err) + '</div>' : '') + '</td>' +
                        '<td class="text-center"><div class="custom-control custom-switch d-inline-block"><input type="checkbox" class="custom-control-input r-req" id="req' + i + '"' + (r.required ? ' checked' : '') + '><label class="custom-control-label" for="req' + i + '" style="min-height:1.25rem;min-width:1px"></label></div></td>' +
                        '<td class="text-right"><button type="button" class="btn btn-sm action-btn btn-remove-row" title="Remove"><i class="fas fa-trash-alt"></i></button></td></tr>';
                }).join(''));
            }
            function renderMapping() {
                var sups = R.suppliers;
                $('#mapSubtitle').text(clientMap ? 'Client (' + S.client + ' API) and allocated supplier codes mapped to HBG qualifications' : 'Allocated supplier codes mapped to HBG qualifications. Manual survey, so there is no client API mapping.');
                $('#mapHead').html('<tr><th>Qualification</th>' + (clientMap ? '<th>Client</th>' : '') + sups.map(function(s) { return '<th>' + esc(SUPPLIERS[s].name) + '</th>'; }).join('') + '</tr>');
                $('#mapBody').html(rules.map(function(r) {
                    var c = clientCheck(r);
                    return '<tr><td><span class="q-name">' + esc(master(r.code).name) + '</span></td>' + (c ? '<td>' + chip(c) + '</td>' : '') +
                        sups.map(function(s) { return '<td>' + chip(supplierCheck(s, r)) + '</td>'; }).join('') + '</tr>';
                }).join('') || '<tr><td colspan="' + (sups.length + 2) + '" class="text-center text-muted">No qualifications to map</td></tr>');
            }
            function collectIssues() {
                var out = [];
                $.each(rules, function(i, r) {
                    var e = ruleErrors(r);
                    if (e) { out.push({ level: 'err', title: 'Invalid answers', desc: e }); }
                    var c = clientCheck(r);
                    if (c && c.level !== 'ok') { out.push({ level: c.level, title: 'Client: ' + c.text, desc: c.detail, fix: true }); }
                    $.each(R.suppliers, function(j, s) {
                        var x = supplierCheck(s, r);
                        if (x.level !== 'ok') { out.push({ level: x.level, title: SUPPLIERS[s].name + ': ' + x.text, desc: x.detail, fix: x.level === 'err' }); }
                    });
                });
                return out.sort(function(a, b2) { return (a.level === 'err' ? 0 : 1) - (b2.level === 'err' ? 0 : 1); });
            }
            function renderIssues(issues) {
                $('#issueList').html(issues.length ? issues.map(function(x) {
                    return '<li><span class="i-icon ' + x.level + '"><i class="fas ' + (x.level === 'err' ? 'fa-times' : 'fa-exclamation') + '"></i></span>' +
                        '<div><div class="i-title">' + esc(x.title) + '</div><div class="i-desc">' + esc(x.desc) + '</div></div>' +
                        (x.fix ? '<a class="i-fix btn btn-light-custom btn-sm" href="' + MAPPING_PAGE + '">Fix mapping</a>' : '') + '</li>';
                }).join('') : '<li class="issue-empty"><i class="fas fa-check-circle mr-1"></i> All qualifications are valid and mapped for the client and every allocated supplier.</li>');
            }
            function describe(r) {
                var m = master(r.code);
                if (isRange(m)) {
                    if (r.op === 'between') { return '<strong>' + esc(m.name) + '</strong> is ' + esc(r.values[0]) + '–' + esc(r.values[1]); }
                    return '<strong>' + esc(m.name) + '</strong> is ' + (r.op === 'gte' ? 'at least ' + esc(r.values[0]) : 'at most ' + esc(r.values[1]));
                }
                var list = r.values.map(esc);
                var joined = list.length > 1 ? list.slice(0, -1).join(', ') + ' or ' + list[list.length - 1] : list[0] || '…';
                return '<strong>' + esc(m.name) + '</strong> ' + (r.op === 'in' ? 'is ' : 'is not ') + joined;
            }
            function renderLogic() {
                var req = rules.filter(function(r) { return r.required; }), opt = rules.filter(function(r) { return !r.required; });
                var html = req.length ? 'A respondent qualifies when ' + req.map(describe).join(' <span class="and">AND</span> ') + '.' : 'No required rules, so every respondent qualifies.';
                if (opt.length) { html += '<div class="mt-2 text-muted">Asked but not screened (for quotas and reporting): ' + opt.map(function(r) { return esc(master(r.code).name); }).join(', ') + '.</div>'; }
                $('#logicSummary').html(html);
            }
            function renderScreener() {
                /* Questions every allocated supplier already profiles are skipped by the HBG screener */
                var asked = rules.filter(function(r) {
                    var m = master(r.code);
                    return !m.passive && R.suppliers.some(function(s) { return SUPPLIERS[s].profiled.indexOf(r.code) === -1; });
                });
                $('#screener').html(rules.map(function(r) {
                    var m = master(r.code), skip = asked.indexOf(r) === -1;
                    var opts;
                    if (isRange(m)) {
                        opts = '<div class="sq-opt"><i class="far fa-keyboard"></i> Number entry · qualifies: ' + describe(r).replace(/<[^>]+>/g, '').replace(m.name + ' is ', '') + '</div>';
                    } else {
                        opts = m.answers.map(function(a) {
                            var pass = !r.required || (r.op === 'in' ? r.values.indexOf(a) > -1 : r.values.indexOf(a) === -1);
                            return '<div class="sq-opt ' + (pass ? 'pass' : 'fail') + '"><i class="far ' + (m.type === 'multi' ? 'fa-square' : 'fa-circle') + '"></i> ' + esc(a) + '</div>';
                        }).join('');
                    }
                    var note = m.passive ? 'Not asked: detected from the device' : (skip ? 'Usually skipped: every allocated supplier pre-profiles this' : '');
                    return '<div class="screener-q"><div class="sq-text">' + esc(m.q) + '</div>' + opts + (note ? '<div class="sq-note">' + note + '</div>' : '') + '</div>';
                }).join('') || '<div class="text-muted small">No questions.</div>');
                return asked.length;
            }
            function renderSummary(issues, asked) {
                var req = rules.filter(function(r) { return r.required; }).length;
                $('#sumQuals').text(rules.length);
                $('#sumQualsSub').text(req + ' required · ' + (rules.length - req) + ' optional');
                if (clientMap) {
                    var mapped = rules.filter(function(r) { var c = clientCheck(r); return c && c.level === 'ok'; }).length;
                    $('#sumClient').text(mapped + ' / ' + rules.length);
                    $('#sumClientSub').attr('class', 'summary-change ' + (mapped === rules.length ? 'text-success' : 'text-warning')).text(mapped === rules.length ? 'All mapped to ' + S.client : (rules.length - mapped) + ' not in ' + S.client + ' API');
                } else {
                    $('#sumClient').text('N/A');
                    $('#sumClientSub').attr('class', 'summary-change').text('Manual survey');
                }
                var errs = issues.filter(function(x) { return x.level === 'err'; }).length, warns = issues.length - errs;
                $('#sumIssues').text(errs);
                $('#sumIssuesSub').attr('class', 'summary-change ' + (errs ? 'text-danger' : 'text-success')).text(errs ? errs + ' to fix · ' + warns + ' warning' + (warns === 1 ? '' : 's') : (warns ? 'No errors · ' + warns + ' warning' + (warns === 1 ? '' : 's') : 'No issues'));
                $('#sumScreener').text(asked);
                $('#sumScreenerSub').attr('class', 'summary-change').text(asked ? 'asked by HBG before entry' : 'all pre-profiled by suppliers');
            }

            /* =====================================================
            CHANGE TRACKING
            ===================================================== */
            function changes() {
                var before = JSON.parse(baseline), out = [];
                var key = function(list) { var o = {}; $.each(list, function(i, r) { o[r.code] = { r: r, i: i }; }); return o; };
                var A = key(before), B = key(rules);
                $.each(B, function(code, x) {
                    var name = master(code).name;
                    if (!A[code]) { out.push({ label: name, from: 'not used', to: describe(x.r).replace(/<[^>]+>/g, '') }); return; }
                    var a = A[code].r;
                    if (a.op !== x.r.op || JSON.stringify(a.values.map(String)) !== JSON.stringify(x.r.values.map(String))) { out.push({ label: name, from: describe(a).replace(/<[^>]+>/g, ''), to: describe(x.r).replace(/<[^>]+>/g, '') }); }
                    if (a.required !== x.r.required) { out.push({ label: name + ' required', from: a.required ? 'Yes' : 'No', to: x.r.required ? 'Yes' : 'No' }); }
                });
                $.each(A, function(code, x) { if (!B[code]) { out.push({ label: master(code).name, from: describe(x.r).replace(/<[^>]+>/g, ''), to: 'removed' }); } });
                var orderA = before.map(function(r) { return r.code; }).filter(function(c) { return B[c]; });
                var orderB = rules.map(function(r) { return r.code; }).filter(function(c) { return A[c]; });
                if (orderA.join() !== orderB.join()) { out.push({ label: 'Question order', from: orderA.map(function(c) { return master(c).name; }).join(', '), to: orderB.map(function(c) { return master(c).name; }).join(', ') }); }
                return out;
            }
            function changeItem(c) { return '<li><div class="c-label">' + esc(c.label) + '</div><del>' + esc(c.from) + '</del> → <ins>' + esc(c.to) + '</ins></li>'; }

            function renderAll() {
                renderRules(); renderMapping();
                var issues = collectIssues();
                renderIssues(issues); renderLogic();
                var asked = renderScreener();
                renderSummary(issues, asked);
                var ch = changes();
                $('#changeArea').html(readOnly ? '<div class="changes-empty"><i class="fas fa-lock mr-1"></i> ' + S.status + ' surveys are read-only.</div>'
                    : (ch.length ? '<div class="small text-muted mb-1">' + ch.length + ' change' + (ch.length > 1 ? 's' : '') + '</div><ul class="change-list">' + ch.map(changeItem).join('') + '</ul>' : '<div class="changes-empty">No changes yet.</div>'));
                $('.js-save, .js-discard').prop('disabled', readOnly || !ch.length);
                if (readOnly) { $('#ruleBody').find('input, select, button').prop('disabled', true); $('[data-target="#masterModal"], [data-target="#customModal"]').prop('disabled', true); }
            }

            /* =====================================================
            RULE EDITING
            ===================================================== */
            function rowRule(el) { return rules[$(el).closest('tr').data('i')]; }
            $('#ruleBody').on('change', '.r-op', function() {
                var r = rowRule(this), m = master(r.code);
                r.op = this.value;
                if (isRange(m)) { if (r.op === 'gte') { r.values[1] = ''; } if (r.op === 'lte') { r.values[0] = ''; } }
                renderAll();
            });
            $('#ruleBody').on('change', '.r-min, .r-max', function() {
                var r = rowRule(this);
                r.values[$(this).hasClass('r-min') ? 0 : 1] = this.value === '' ? '' : +this.value;
                renderAll();
            });
            $('#ruleBody').on('change', '.r-ans', function() {
                var r = rowRule(this), m = master(r.code);
                var checked = $(this).closest('td').find('.r-ans:checked').map(function() { return this.value; }).get();
                r.values = m.answers.filter(function(a) { return checked.indexOf(a) > -1; });
                renderAll();
            });
            $('#ruleBody').on('click', '.r-all, .r-none', function(e) {
                e.preventDefault();
                var r = rowRule(this);
                r.values = $(this).hasClass('r-all') ? master(r.code).answers.slice() : [];
                renderAll();
            });
            $('#ruleBody').on('change', '.r-req', function() { rowRule(this).required = this.checked; renderAll(); });
            $('#ruleBody').on('click', '.btn-remove-row', function() {
                rules.splice($(this).closest('tr').data('i'), 1);
                renderAll();
            });
            function addRule(code) {
                var m = master(code);
                rules.push({ code: code, op: isRange(m) ? 'between' : 'in', values: isRange(m) ? [m.min < 18 ? 18 : m.min, 65] : [], required: true, source: 'Manual' });
            }

            /* =====================================================
            LIBRARY MODAL
            ===================================================== */
            $.each(MASTER.map(function(m) { return m.cat; }).filter(function(c, i, a) { return a.indexOf(c) === i; }), function(i, c) { $('#masterCategory').append(new Option(c, c)); });
            function renderMaster() {
                var q = $.trim($('#masterSearch').val()).toLowerCase(), cat = $('#masterCategory').val();
                var used = rules.map(function(r) { return r.code; });
                var list = MASTER.filter(function(m) {
                    return (!cat || m.cat === cat) && (!q || (m.name + ' ' + m.code + ' ' + m.q).toLowerCase().indexOf(q) > -1) && (m.countries === 'All' || m.countries === S.country || m.temp === S.id);
                });
                $('#masterList').html(list.map(function(m) {
                    var added = used.indexOf(m.code) > -1;
                    return '<label class="master-item' + (added ? ' added' : '') + '"><input type="checkbox" value="' + m.code + '"' + (added ? ' disabled checked' : '') + '>' +
                        '<div><div class="q-name">' + esc(m.name) + ' <span class="q-code">' + m.code + '</span></div><div class="m-q">' + esc(m.q) + '</div>' +
                        '<div class="m-meta">' + esc(m.cat) + ' · ' + (isRange(m) ? 'Range ' + m.min + '–' + m.max : (m.type === 'multi' ? 'Multiple choice' : 'Single choice') + ' · ' + m.answers.length + ' answers') + ' · ' + (m.countries === 'All' ? 'All countries' : m.countries) + (added ? ' · already added' : '') + '</div></div></label>';
                }).join('') || '<div class="p-3 text-muted small">No qualifications match.</div>');
                updateMasterCount();
            }
            function updateMasterCount() {
                var n = $('#masterList input:checked:not(:disabled)').length;
                $('#masterCount').text(n + ' selected');
                $('#masterAdd').prop('disabled', !n);
            }
            $('#masterModal').on('show.bs.modal', function() { $('#masterSearch').val(''); $('#masterCategory').val(''); $('#masterSub').text('HBG standard qualifications available in ' + S.country); renderMaster(); });
            $('#masterSearch, #masterCategory').on('input change', renderMaster);
            $('#masterList').on('change', 'input', updateMasterCount);
            $('#masterAdd').on('click', function() {
                $('#masterList input:checked:not(:disabled)').each(function() { addRule(this.value); });
                $('#masterModal').modal('hide');
                renderAll();
            });

            /* =====================================================
            CUSTOM QUESTION
            ===================================================== */
            $('#customModal').on('show.bs.modal', function() { $('#customForm')[0].reset(); $('#customForm').removeClass('was-validated'); });
            $('#customForm').on('submit', function(e) {
                e.preventDefault();
                var answers = $('#cAnswers').val().split('\n').map($.trim).filter(Boolean).filter(function(a, i, arr) { return arr.indexOf(a) === i; });
                document.getElementById('cAnswers').setCustomValidity(answers.length < 2 ? 'two answers' : '');
                if (!this.checkValidity()) { $(this).addClass('was-validated'); return; }
                var name = $.trim($('#cName').val());
                var code = 'QUAL_CUSTOM_' + name.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '');
                if (master(code)) { code += '_' + Date.now().toString().slice(-4); }
                /*
                * DEMO ONLY. In production:
                * POST /api/qualifications { name, question, type, answers[], scope: "survey" | "library", survey_id }
                */
                MASTER.push({ code: code, name: name, cat: 'Custom Questions', q: $.trim($('#cQuestion').val()), type: $('#cType').val(), answers: answers,
                    countries: 'All', custom: true, temp: $('#cTemp').is(':checked') ? S.id : null });
                rules.push({ code: code, op: 'in', values: [], required: true, source: 'Manual' });
                $('#customModal').modal('hide');
                renderAll();
            });

            /* =====================================================
            SAVE / DISCARD
            ===================================================== */
            $('.js-save').on('click', function() {
                var ch = changes();
                if (!ch.length) { return; }
                var errs = rules.map(ruleErrors).filter(Boolean);
                var note = $.trim($('#versionNote').val());
                $('#versionNote').toggleClass('is-invalid', !note);
                if (errs.length) {
                    $('#saveFlash').removeClass('text-success').addClass('text-danger').html('<i class="fas fa-exclamation-circle mr-1"></i> Fix ' + errs.length + ' qualification error' + (errs.length > 1 ? 's' : '') + ' before saving.').stop(true).fadeIn(150).delay(4000).fadeOut(400);
                    $('html, body').animate({ scrollTop: $('#ruleBody').offset().top - 120 }, 300);
                    return;
                }
                if (!note) { $('#versionNote').focus(); return; }
                $('#saveModalTitle').text('Save Targeting v' + (version + 1));
                $('#saveModalList').html(ch.map(changeItem).join(''));
                var warn = [];
                if (S.status === 'Live') { warn.push('This survey is Live. New entries are screened with the new rules straight away; respondents already in the survey are not affected.'); }
                var mapErr = collectIssues().filter(function(x) { return x.level === 'err'; }).length;
                if (mapErr) { warn.push(mapErr + ' supplier mapping issue' + (mapErr > 1 ? 's are' : ' is') + ' still open. Affected suppliers may send respondents who then fail the HBG screener.'); }
                $('#saveModalWarn').html(warn.length ? '<div class="alert alert-warning mb-0" style="border:1px solid #e5eaf0;font-size:11px;"><i class="fas fa-info-circle mr-1"></i> ' + warn.map(esc).join('<br>') + '</div>' : '');
                $('#saveModal').modal('show');
            });
            $('#confirmSave').on('click', function() {
                var n = changes().length;
                /*
                * DEMO ONLY. In production:
                *
                * PUT /api/surveys/{id}/qualifications
                * {
                *     version: <current version>,   // reject if someone else saved first
                *     rules: [{ qualification_code, operator, allowed_answer_ids[] | min, max, required, order }],
                *     note: "..."
                * }
                *
                * Backend must:
                * - enforce RBAC (Survey.Edit)
                * - validate answers against the qualification library
                * - store targeting version N+1 with effective date and an audit record (PRD 11.9.1 Qualification Versioning)
                * - push the new screener to the router and re-check supplier mappings
                */
                version += 1;
                baseline = JSON.stringify(rules);
                $('#versionPill').text('v' + version);
                $('#versionNote').val('').removeClass('is-invalid');
                $('#saveModal').modal('hide');
                $('#saveFlash').removeClass('text-danger').addClass('text-success').html('<i class="fas fa-check-circle mr-1"></i> Saved as v' + version + ' (' + n + ' change' + (n > 1 ? 's' : '') + ').').stop(true).fadeIn(150).delay(4000).fadeOut(400);
                renderAll();
            });
            $('.js-discard').on('click', function() {
                if (!confirm('Discard all unsaved targeting changes?')) { return; }
                rules = JSON.parse(baseline);
                $('#versionNote').val('').removeClass('is-invalid');
                renderAll();
            });
            $(window).on('beforeunload', function() { if (changes().length) { return 'You have unsaved changes.'; } });

            renderAll();
        });
    </script>

<?php include("../footer.php") ?>
