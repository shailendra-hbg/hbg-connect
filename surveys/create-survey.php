<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content client-add create-survey">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center">
                        <div class="section-icon purple"> <i class="fas fa-plus-circle"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Create Survey</h6>
                            <div class="client-meta"> Set up a survey manually, ingest it from a client API, clone an existing survey or start from a template. </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <a href="survey-list.php" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-arrow-left"></i> Back to Surveys
                        </a>
                    </div>
                </div>
            </div>

            <form id="surveyForm" novalidate>
            <div class="row">
                <!-- ===================== LEFT: FORM ===================== -->
                <div class="col-xl-9 col-lg-8">

                    <!-- 1. CREATION METHOD -->
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card form-section">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-magic"></i> </div>
                                <div>
                                    <h3 class="card-title">Creation Method</h3>
                                    <div class="section-subtitle"> How this survey enters HBG Connect </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="mode-picker">
                                <label class="mode-option">
                                    <input type="radio" name="mode" value="manual" checked>
                                    <span class="mode-card">
                                        <span class="mode-icon"><i class="fas fa-pen"></i></span>
                                        <span><span class="mode-title d-block">Manual</span><span class="mode-desc d-block">Enter every detail by hand for offline or direct client work.</span></span>
                                    </span>
                                </label>
                                <label class="mode-option">
                                    <input type="radio" name="mode" value="api">
                                    <span class="mode-card">
                                        <span class="mode-icon"><i class="fas fa-cloud-download-alt"></i></span>
                                        <span><span class="mode-title d-block">API Ingestion</span><span class="mode-desc d-block">Pull the survey, qualifications and quotas from a demand API.</span></span>
                                    </span>
                                </label>
                                <label class="mode-option">
                                    <input type="radio" name="mode" value="clone">
                                    <span class="mode-card">
                                        <span class="mode-icon"><i class="far fa-copy"></i></span>
                                        <span><span class="mode-title d-block">Clone</span><span class="mode-desc d-block">Copy an existing survey's setup, then change what differs.</span></span>
                                    </span>
                                </label>
                                <label class="mode-option">
                                    <input type="radio" name="mode" value="template">
                                    <span class="mode-card">
                                        <span class="mode-icon"><i class="far fa-file-alt"></i></span>
                                        <span><span class="mode-title d-block">Template</span><span class="mode-desc d-block">Start from a saved setup such as Gen Pop or B2B IT.</span></span>
                                    </span>
                                </label>
                            </div>

                            <!-- API ingestion -->
                            <div class="mode-panel" data-panel="api">
                                <div class="form-row align-items-end">
                                    <div class="col-md-4 mb-2 mb-md-0">
                                        <label for="apiIntegration">Demand Integration <span class="req">*</span></label>
                                        <select id="apiIntegration" class="custom-select">
                                            <option value="">Select integration</option>
                                        </select>
                                    </div>
                                    <div class="col-md-5 mb-2 mb-md-0">
                                        <label for="apiExternalId">External Client Survey ID <span class="req">*</span></label>
                                        <input id="apiExternalId" class="form-control" placeholder="e.g. CNT-88412077">
                                    </div>
                                    <div class="col-md-3">
                                        <button type="button" id="apiFetch" class="btn btn-primary border-radius btn-block"> <i class="fas fa-sync-alt"></i> Fetch Survey </button>
                                    </div>
                                </div>
                                <div id="apiResult" class="small mt-2"></div>
                            </div>

                            <!-- Clone -->
                            <div class="mode-panel" data-panel="clone">
                                <div class="form-row align-items-end">
                                    <div class="col-md-9 mb-2 mb-md-0">
                                        <label for="cloneSource">Survey to Clone <span class="req">*</span></label>
                                        <select id="cloneSource" class="custom-select">
                                            <option value="">Select a survey</option>
                                        </select>
                                    </div>
                                    <div class="col-md-3">
                                        <button type="button" id="cloneApply" class="btn btn-primary border-radius btn-block"> <i class="far fa-copy"></i> Copy Setup </button>
                                    </div>
                                </div>
                                <div class="small text-muted mt-2"> URLs, dates and the external survey ID are cleared so the clone cannot send traffic to the original survey. </div>
                            </div>

                            <!-- Template -->
                            <div class="mode-panel" data-panel="template">
                                <div class="form-row align-items-end">
                                    <div class="col-md-9 mb-2 mb-md-0">
                                        <label for="templateSource">Template <span class="req">*</span></label>
                                        <select id="templateSource" class="custom-select">
                                            <option value="">Select a template</option>
                                        </select>
                                    </div>
                                    <div class="col-md-3">
                                        <button type="button" id="templateApply" class="btn btn-primary border-radius btn-block"> <i class="far fa-file-alt"></i> Apply Template </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 2. SURVEY DETAILS -->
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card form-section" id="secDetails">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="far fa-id-card"></i> </div>
                                <div>
                                    <h3 class="card-title">Survey Details</h3>
                                    <div class="section-subtitle"> Identity, ownership, market and field dates </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="form-row">
                                <div class="col-md-4 form-group">
                                    <label for="hbgSurveyId">HBG Survey ID</label>
                                    <input id="hbgSurveyId" class="form-control readonly-id" value="SUR-000019" readonly>
                                    <small class="form-text text-muted">Generated by HBG Connect</small>
                                </div>
                                <div class="col-md-4 form-group">
                                    <label for="externalId">External Client Survey ID</label>
                                    <input id="externalId" name="external_survey_id" class="form-control" placeholder="Client's own survey ID">
                                </div>
                                <div class="col-md-4 form-group">
                                    <label for="source">Source</label>
                                    <input id="source" name="source" class="form-control readonly-id" value="Manual" readonly>
                                </div>
                                <div class="col-md-12 form-group">
                                    <label for="surveyName">Survey Name <span class="req">*</span></label>
                                    <input id="surveyName" name="survey_name" class="form-control" placeholder="e.g. New Car Purchase Intent 2026" required maxlength="150">
                                    <div class="invalid-feedback">Enter a survey name.</div>
                                </div>
                                <div class="col-md-6 form-group">
                                    <label for="client">Client <span class="req">*</span></label>
                                    <select id="client" name="client_id" class="custom-select" required>
                                        <option value="">Select client</option>
                                    </select>
                                    <div class="invalid-feedback">Select a client.</div>
                                </div>
                                <div class="col-md-6 form-group">
                                    <label for="project">Project <span class="req">*</span></label>
                                    <select id="project" name="project_id" class="custom-select" required disabled>
                                        <option value="">Select a client first</option>
                                    </select>
                                    <div class="invalid-feedback">Select a project.</div>
                                </div>
                                <div class="col-md-6 form-group">
                                    <label for="country">Country <span class="req">*</span></label>
                                    <select id="country" name="country_id" class="custom-select" required>
                                        <option value="">Select country</option>
                                    </select>
                                    <div class="invalid-feedback">Select a country.</div>
                                </div>
                                <div class="col-md-6 form-group">
                                    <label for="language">Language <span class="req">*</span></label>
                                    <select id="language" name="language_id" class="custom-select" required disabled>
                                        <option value="">Select a country first</option>
                                    </select>
                                    <div class="invalid-feedback">Select a language.</div>
                                </div>
                                <div class="col-md-6 form-group mb-md-0">
                                    <label for="startDate">Start Date <span class="req">*</span></label>
                                    <input type="date" id="startDate" name="start_date" class="form-control" required>
                                    <div class="invalid-feedback">Select a start date.</div>
                                </div>
                                <div class="col-md-6 form-group mb-0">
                                    <label for="endDate">End Date <span class="req">*</span></label>
                                    <input type="date" id="endDate" name="end_date" class="form-control" required>
                                    <div class="invalid-feedback" id="endDateError">Select an end date after the start date.</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 3. SURVEY URLS -->
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card form-section" id="secUrls">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-link"></i> </div>
                                <div>
                                    <h3 class="card-title">Survey URLs</h3>
                                    <div class="section-subtitle"> Client links, entry parameters and HBG redirect endpoints </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="form-row">
                                <div class="col-md-12 form-group">
                                    <label for="liveUrl">Client Survey URL (Live) <span class="req">*</span></label>
                                    <input type="url" id="liveUrl" name="survey_url" class="form-control" placeholder="https://client-survey.example.com/s/12345?rid=[RID]" required>
                                    <small class="form-text text-muted">Use <code>[RID]</code> where the HBG respondent ID should be passed.</small>
                                    <div class="invalid-feedback">Enter a valid https URL.</div>
                                </div>
                                <div class="col-md-12 form-group">
                                    <label for="testUrl">Test URL</label>
                                    <input type="url" id="testUrl" name="test_url" class="form-control" placeholder="https://client-survey.example.com/s/12345?rid=[RID]&amp;test=1">
                                    <div class="invalid-feedback">Enter a valid https URL.</div>
                                </div>
                            </div>

                            <label class="d-block">Entry Parameters</label>
                            <div class="table-responsive">
                                <table class="table repeat-table" id="paramTable">
                                    <thead><tr><th style="width:35%">Parameter</th><th>Value</th><th style="width:40px"></th></tr></thead>
                                    <tbody></tbody>
                                </table>
                            </div>
                            <button type="button" class="btn btn-light-custom btn-sm btn-add-row" id="addParam"><i class="fas fa-plus"></i> Add parameter</button>

                            <hr>
                            <label class="d-block">HBG Redirect Endpoints</label>
                            <p class="small text-muted mb-2">Give these to the client. Their survey sends the respondent back here with the outcome.</p>
                            <div id="redirectList"></div>
                        </div>
                    </div>

                    <!-- 4. SPECIFICATIONS -->
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card form-section" id="secSpecs">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-sliders-h"></i> </div>
                                <div>
                                    <h3 class="card-title">Survey Specifications</h3>
                                    <div class="section-subtitle"> Commercials, length, incidence, sample size and devices </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="form-row">
                                <div class="col-md-3 col-6 form-group">
                                    <label for="cpi">Client CPI <span class="req">*</span></label>
                                    <div class="input-group">
                                        <input type="number" id="cpi" name="expected_cpi" class="form-control" min="0.01" step="0.01" placeholder="0.00" required>
                                        <div class="input-group-append">
                                            <select id="currency" name="currency" class="custom-select" style="border-radius:0 .25rem .25rem 0;">
                                                <option>USD</option><option>EUR</option><option>GBP</option><option>INR</option>
                                            </select>
                                        </div>
                                        <div class="invalid-feedback">Enter the client CPI.</div>
                                    </div>
                                </div>
                                <div class="col-md-3 col-6 form-group">
                                    <label for="loi">Expected LOI <span class="req">*</span></label>
                                    <div class="input-group">
                                        <input type="number" id="loi" name="expected_loi" class="form-control" min="1" max="120" step="1" placeholder="15" required>
                                        <div class="input-group-append"><span class="input-group-text">min</span></div>
                                        <div class="invalid-feedback">Enter LOI in minutes (1–120).</div>
                                    </div>
                                </div>
                                <div class="col-md-3 col-6 form-group">
                                    <label for="ir">Expected IR <span class="req">*</span></label>
                                    <div class="input-group">
                                        <input type="number" id="ir" name="expected_ir" class="form-control" min="1" max="100" step="1" placeholder="30" required>
                                        <div class="input-group-append"><span class="input-group-text">%</span></div>
                                        <div class="invalid-feedback">Enter IR between 1 and 100.</div>
                                    </div>
                                </div>
                                <div class="col-md-3 col-6 form-group">
                                    <label for="required">Required Completes <span class="req">*</span></label>
                                    <input type="number" id="required" name="required_completes" class="form-control" min="1" step="1" placeholder="500" required>
                                    <div class="invalid-feedback">Enter the number of completes.</div>
                                </div>
                                <div class="col-md-12 form-group">
                                    <label class="d-block">Device Requirements <span class="req">*</span></label>
                                    <label class="device-toggle"><input type="checkbox" name="devices[]" value="desktop" checked><span><i class="fas fa-desktop"></i> Desktop</span></label>
                                    <label class="device-toggle"><input type="checkbox" name="devices[]" value="mobile" checked><span><i class="fas fa-mobile-alt"></i> Mobile</span></label>
                                    <label class="device-toggle"><input type="checkbox" name="devices[]" value="tablet" checked><span><i class="fas fa-tablet-alt"></i> Tablet</span></label>
                                    <div class="invalid-feedback" id="deviceError">Select at least one device.</div>
                                </div>
                                <div class="col-md-12 form-group mb-0">
                                    <label for="audience">Target Audience / Sample Requirement</label>
                                    <textarea id="audience" name="target_audience" class="form-control" rows="4" style="height:auto" placeholder="e.g. Adults 25–44 planning to buy a new car in the next 12 months"></textarea>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- 5. TARGETING & QUALIFICATIONS -->
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card form-section" id="secTargeting">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-bullseye"></i> </div>
                                <div>
                                    <h3 class="card-title">Targeting &amp; Qualifications</h3>
                                    <div class="section-subtitle"> Screening conditions from the HBG qualification master </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="table-responsive">
                                <table class="table repeat-table" id="qualTable">
                                    <thead><tr><th style="width:26%">Qualification</th><th style="width:16%">Operator</th><th>Allowed Values</th><th style="width:80px" class="text-center">Required</th><th style="width:40px"></th></tr></thead>
                                    <tbody></tbody>
                                </table>
                            </div>
                            <button type="button" class="btn btn-light-custom btn-sm btn-add-row" id="addQual"><i class="fas fa-plus"></i> Add qualification</button>
                        </div>
                    </div>

                    <!-- 6. QUOTAS -->
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card form-section" id="secQuotas">
                        <div class="card-header">
                            <div class="section-heading d-flex justify-content-between w-100">
                                <div class="d-flex">
                                    <div class="section-icon green"> <i class="fas fa-chart-pie"></i> </div>
                                    <div>
                                        <h3 class="card-title">Quotas</h3>
                                        <div class="section-subtitle"> Segment targets within the total required completes </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="table-responsive">
                                <table class="table repeat-table" id="quotaTable">
                                    <thead><tr><th style="width:30%">Quota Name</th><th style="width:22%">Quota Type</th><th style="width:16%">Target</th><th style="width:16%">Hard / Soft</th><th style="width:40px"></th></tr></thead>
                                    <tbody></tbody>
                                </table>
                            </div>
                            <div class="d-flex justify-content-between align-items-start flex-wrap">
                                <button type="button" class="btn btn-light-custom btn-sm btn-add-row mb-2" id="addQuota"><i class="fas fa-plus"></i> Add quota</button>
                                <div class="quota-meter" id="quotaMeter" style="min-width:220px;">
                                    <div class="quota-text"></div>
                                    <div class="progress"><div class="progress-bar" style="width:0%"></div></div>
                                </div>
                            </div>
                            <small class="form-text text-muted">Quotas of the same type should add up to the required completes. Nested and interlocked quotas are set up later in Quota Management.</small>
                        </div>
                    </div>

                    <!-- 7. SUPPLIER ELIGIBILITY -->
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card form-section" id="secSuppliers">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-truck"></i> </div>
                                <div>
                                    <h3 class="card-title">Supplier Eligibility</h3>
                                    <div class="section-subtitle"> Only allocated suppliers can see and send traffic to this survey </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="table-responsive">
                                <table class="table repeat-table" id="supplierTable">
                                    <thead><tr><th style="width:28%">Supplier</th><th>Supplier CPI</th><th>Allocation %</th><th>Traffic Cap</th><th>Daily Cap</th><th>Priority</th><th style="width:40px"></th></tr></thead>
                                    <tbody></tbody>
                                </table>
                            </div>
                            <button type="button" class="btn btn-light-custom btn-sm btn-add-row mb-3" id="addSupplier"><i class="fas fa-plus"></i> Add supplier</button>
                            <div class="form-row">
                                <div class="col-md-12 form-group mb-0">
                                    <label for="excludedSuppliers">Excluded Suppliers</label>
                                    <select id="excludedSuppliers" name="excluded_suppliers[]" class="custom-select" multiple></select>
                                    <small class="form-text text-muted">Excluded suppliers never receive this survey, even through routing fallback.</small>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="footer-actions">
                        <div class="d-flex justify-content-between align-items-center">
                            <a href="survey-list.php" class="btn btn-outline-primary"><i class="fas fa-arrow-left"></i> Cancel</a>
                            <div>
                                <button type="button" class="btn btn-warning mr-2 js-save" data-status="Draft"> <i class="far fa-save"></i> Save as Draft </button>
                                <button type="button" class="btn btn-primary js-save" data-status="Testing"> <i class="fas fa-plus"></i> Create Survey </button>
                            </div>
                        </div>
                    </div>
                
                </div>

                <!-- ===================== RIGHT: SUMMARY ===================== -->
                <div class="col-xl-3 col-lg-4">
                    <div class="card payslip-card flex-fill p-0 summary-card">
                        <div class="card-header"><h3 class="card-title">Survey Summary</h3></div>
                        <div class="card-body">
                            <div class="text-center mb-3">
                                <div id="summaryAvatar" class="summary-avatar">NS</div>
                                <div id="summaryName" class="summary-name">New Survey</div>
                                <div id="summaryCode" class="summary-id">ID generated on save
                                </div>
                            </div>
                            <div class="summary-line"><span class="k">Survey ID</span><span class="v" id="sumId">SUR-000019</span></div>
                            <div class="summary-line"><span class="k">Name</span><span class="v" id="sumName">—</span></div>
                            <div class="summary-line"><span class="k">Client</span><span class="v" id="sumClient">—</span></div>
                            <div class="summary-line"><span class="k">Market</span><span class="v" id="sumMarket">—</span></div>
                            <div class="summary-line"><span class="k">LOI / IR</span><span class="v" id="sumLoiIr">—</span></div>
                            <div class="summary-line"><span class="k">Completes</span><span class="v" id="sumCompletes">—</span></div>
                            <div class="summary-line"><span class="k">Field Dates</span><span class="v" id="sumDates">—</span></div>
                            <div class="alert alert-info p-2" id="marginBox">
                                <div class="summary-label">Estimated Margin</div>
                                <div class="margin-value" id="marginValue">—</div>
                                <div class="margin-sub" id="marginSub" style="font-size:10px;">Add client CPI and supplier CPI to estimate</div>
                            </div>
                            <h3 class="card-title mb-2" style="font-size:13px;">Setup Checklist</h3>
                            <ul class="checklist" id="checklist">
                                <li data-check="details"><i class="fas fa-check-circle"></i> Survey details</li>
                                <li data-check="urls"><i class="fas fa-check-circle"></i> Live survey URL</li>
                                <li data-check="specs"><i class="fas fa-check-circle"></i> CPI, LOI, IR and completes</li>
                                <li data-check="quals"><i class="fas fa-check-circle"></i> At least one qualification</li>
                                <li data-check="quotas"><i class="fas fa-check-circle"></i> Quotas within total</li>
                                <li data-check="suppliers"><i class="fas fa-check-circle"></i> At least one supplier</li>
                            </ul>
                            <div class="alert alert-warning mt-3 mb-0" style="border:1px solid #e5eaf0;font-size:11px;"> <i class="fas fa-info-circle mr-1"></i> <strong>Create Survey</strong> saves it in <strong>Testing</strong> so the links can be checked before it goes Live. <strong>Save as Draft</strong> skips the required fields. </div>
                        </div>
                    </div>
                </div>
            </div>
            </form>
        </div>
    </div>

    <!-- =========================================================
        SAVE RESULT MODAL
    ========================================================= -->
    <div class="modal fade" id="saveModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="saveModalTitle">Survey Created</h5>
                        <small class="text-muted">Survey creation is audited.</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <p id="saveMessage" class="mb-3"></p>
                    <div class="alert alert-warning mb-0" style="border:1px solid #e5eaf0;font-size:11px;"> <i class="fas fa-info-circle mr-1"></i> In production this action should check <strong>Survey.Create</strong> permission, validate on the server and write an immutable audit record. </div>
                </div>
                <div class="modal-footer">
                    <a href="survey-list.php" class="btn btn-light-custom"> Back to Surveys </a>
                    <a href="#" id="saveDetailsLink" class="btn btn-primary border-radius"> Open Survey </a>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            MASTER DATA (DEMO)
            In production load these from the API:
            GET /api/clients, /api/projects?client_id=, /api/countries,
            /api/qualifications, /api/suppliers, /api/integrations?type=demand
            ===================================================== */
            var CLIENTS = [
                { id: 'CLI-000001', name: 'Dynata', projects: [['PRJ-000002', 'IT Decision Makers 2026'], ['PRJ-000008', 'Smart Home Devices']] },
                { id: 'CLI-000002', name: 'PureSpectrum', projects: [['PRJ-000005', 'Streaming Habits'], ['PRJ-000011', 'Retail Media Study']] },
                { id: 'CLI-000003', name: 'Cint', projects: [['PRJ-000001', 'Auto Intenders Q4'], ['PRJ-000007', 'Gen Z Fashion']] },
                { id: 'CLI-000004', name: 'Toluna', projects: [['PRJ-000003', 'FMCG Snack Tracker'], ['PRJ-000009', 'Travel Recovery']] },
                { id: 'CLI-000005', name: 'Kantar', projects: [['PRJ-000006', 'Fintech Adoption'], ['PRJ-000012', 'SMB Payroll Software']] },
                { id: 'CLI-000006', name: 'Ipsos', projects: [['PRJ-000004', 'Healthcare HCP Panel'], ['PRJ-000010', 'Pharma Patient Journey']] }
            ];
            var COUNTRIES = [
                { code: 'US', name: 'United States', languages: ['English', 'Spanish'] },
                { code: 'CA', name: 'Canada', languages: ['English', 'French'] },
                { code: 'UK', name: 'United Kingdom', languages: ['English'] },
                { code: 'DE', name: 'Germany', languages: ['German'] },
                { code: 'FR', name: 'France', languages: ['French'] },
                { code: 'IN', name: 'India', languages: ['English', 'Hindi'] },
                { code: 'AU', name: 'Australia', languages: ['English'] },
                { code: 'SG', name: 'Singapore', languages: ['English'] },
                { code: 'JP', name: 'Japan', languages: ['Japanese'] },
                { code: 'MX', name: 'Mexico', languages: ['Spanish'] }
            ];
            /* type: range = min/max numbers, select = answer IDs (PRD 10.12 / 10.13) */
            var QUALIFICATIONS = {
                QUAL_AGE: { name: 'Age', type: 'range' },
                QUAL_GENDER: { name: 'Gender', type: 'select', answers: ['Male', 'Female', 'Non-binary', 'Other'] },
                QUAL_REGION: { name: 'Region', type: 'select', answers: ['Northeast', 'Midwest', 'South', 'West'] },
                QUAL_HH_INCOME: { name: 'Household Income', type: 'select', answers: ['Under $25K', '$25K–$49K', '$50K–$74K', '$75K–$99K', '$100K–$149K', '$150K+'] },
                QUAL_EDUCATION: { name: 'Education', type: 'select', answers: ['High school', 'Some college', "Bachelor's", 'Postgraduate'] },
                QUAL_EMPLOYMENT: { name: 'Employment', type: 'select', answers: ['Full-time', 'Part-time', 'Self-employed', 'Student', 'Retired', 'Not employed'] },
                QUAL_INDUSTRY: { name: 'Industry (B2B)', type: 'select', answers: ['IT / Technology', 'Healthcare', 'Finance', 'Retail', 'Manufacturing', 'Education'] },
                QUAL_JOB_ROLE: { name: 'Job Role (B2B)', type: 'select', answers: ['C-level', 'VP / Director', 'Manager', 'Individual contributor'] },
                QUAL_COMPANY_SIZE: { name: 'Company Size (B2B)', type: 'select', answers: ['1–49', '50–249', '250–999', '1,000–4,999', '5,000+'] },
                QUAL_DECISION: { name: 'Decision-Making Authority', type: 'select', answers: ['Final decision maker', 'Influencer', 'No involvement'] },
                QUAL_PURCHASE_INTENT: { name: 'Purchase Intent (Custom)', type: 'select', answers: ['Next 3 months', 'Next 6 months', 'Next 12 months', 'No plans'] }
            };
            var QUOTA_TYPES = ['Total', 'Age', 'Gender', 'Region', 'Household Income', 'Device', 'Custom'];
            var SUPPLIERS = [
                ['SUP-000001', 'Panel Network Global', 2.10], ['SUP-000002', 'Insight Supply Ltd.', 2.25],
                ['SUP-000003', 'Audience Hub', 1.80], ['SUP-000004', 'Research Panel Co.', 2.40],
                ['SUP-000005', 'Mobile Pulse', 1.60], ['SUP-000006', 'B2B Voices', 6.50],
                ['SUP-000007', 'HBG Owned Panel', 1.50], ['SUP-000008', 'Rewards Republic', 1.70]
            ];
            var INTEGRATIONS = [['INT-CINT-V2', 'Cint · Exchange API v2', 'CLI-000003'], ['INT-DYN-SAPI', 'Dynata · Sample API', 'CLI-000001'],
                ['INT-PS-BUY', 'PureSpectrum · Buyer API', 'CLI-000002'], ['INT-TOL-QS', 'Toluna · Quick Surveys API', 'CLI-000004']];
            /* Clone sources: a short version of the surveys on survey-list.php */
            var EXISTING = {
                'SUR-000001': { name: 'New Car Purchase Intent 2026', client: 'CLI-000003', project: 'PRJ-000001', country: 'US', language: 'English', cpi: 3.25, loi: 12, ir: 28, required: 500, devices: ['desktop', 'mobile', 'tablet'],
                    audience: 'Adults 25–54 planning to buy a new car in the next 12 months',
                    quals: [['QUAL_AGE', 'between', [25, 54]], ['QUAL_PURCHASE_INTENT', 'in', ['Next 3 months', 'Next 6 months', 'Next 12 months']]],
                    quotas: [['Male', 'Gender', 250, 'Hard'], ['Female', 'Gender', 250, 'Hard']],
                    suppliers: [['SUP-000001', 2.10, 50, 1500, 300, 1], ['SUP-000002', 2.25, 30, 900, 200, 2], ['SUP-000007', 1.50, 20, 600, 150, 3]] },
                'SUR-000003': { name: 'Cloud Security Buyers (B2B)', client: 'CLI-000001', project: 'PRJ-000002', country: 'UK', language: 'English', cpi: 14.50, loi: 20, ir: 8, required: 150, devices: ['desktop'],
                    audience: 'IT decision makers at companies with 250+ employees involved in security purchases',
                    quals: [['QUAL_INDUSTRY', 'in', ['IT / Technology', 'Finance', 'Healthcare']], ['QUAL_COMPANY_SIZE', 'in', ['250–999', '1,000–4,999', '5,000+']], ['QUAL_DECISION', 'in', ['Final decision maker', 'Influencer']]],
                    quotas: [['Total', 'Total', 150, 'Hard']],
                    suppliers: [['SUP-000006', 6.50, 70, 2000, 250, 1], ['SUP-000002', 7.00, 30, 900, 120, 2]] },
                'SUR-000008': { name: 'Video Streaming Subscriptions', client: 'CLI-000002', project: 'PRJ-000005', country: 'AU', language: 'English', cpi: 2.40, loi: 10, ir: 35, required: 400, devices: ['desktop', 'mobile', 'tablet'],
                    audience: 'Adults 18–64 with at least one paid streaming subscription',
                    quals: [['QUAL_AGE', 'between', [18, 64]], ['QUAL_GENDER', 'in', ['Male', 'Female', 'Non-binary']]],
                    quotas: [['18–34', 'Age', 160, 'Soft'], ['35–64', 'Age', 240, 'Soft']],
                    suppliers: [['SUP-000005', 1.60, 60, 2000, 400, 1], ['SUP-000008', 1.70, 40, 1200, 300, 2]] }
            };
            var TEMPLATES = {
                genpop: { label: 'Gen Pop · Nat Rep Adults 18+', loi: 10, ir: 80, devices: ['desktop', 'mobile', 'tablet'], audience: 'Nationally representative adults 18+',
                    quals: [['QUAL_AGE', 'between', [18, 99]], ['QUAL_GENDER', 'in', ['Male', 'Female']]],
                    quotas: [['Male', 'Gender', 0, 'Hard'], ['Female', 'Gender', 0, 'Hard']] },
                b2bit: { label: 'B2B · IT Decision Makers', loi: 20, ir: 10, devices: ['desktop'], audience: 'IT decision makers, manager level and above',
                    quals: [['QUAL_INDUSTRY', 'in', ['IT / Technology']], ['QUAL_JOB_ROLE', 'in', ['C-level', 'VP / Director', 'Manager']], ['QUAL_DECISION', 'in', ['Final decision maker', 'Influencer']]],
                    quotas: [['Total', 'Total', 0, 'Hard']] },
                hcp: { label: 'Healthcare · Physicians (HCP)', loi: 25, ir: 5, devices: ['desktop'], audience: 'Practising physicians in the specified specialty',
                    quals: [['QUAL_INDUSTRY', 'in', ['Healthcare']]], quotas: [['Total', 'Total', 0, 'Hard']] }
            };
            var DEFAULT_PARAMS = [['rid', '[RID]'], ['psid', '[SUPPLIER_ID]']];
            /* Redirect host: set to the HBG Connect respondent endpoint */
            var REDIRECT_BASE = '<?php echo $base_url; ?>r/';
            var OUTCOMES = [['Complete', 'complete'], ['Terminate', 'terminate'], ['Quota Full', 'quotafull'], ['Quality Term', 'quality']];

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function money(v) { return '$' + (Number(v) || 0).toFixed(2); }

            /* =====================================================
            FILL SELECTS
            ===================================================== */
            $.each(CLIENTS, function(i, c) { $('#client').append(new Option(c.name, c.id)); });
            $.each(COUNTRIES, function(i, c) { $('#country').append(new Option(c.name + ' (' + c.code + ')', c.code)); });
            $.each(INTEGRATIONS, function(i, x) { $('#apiIntegration').append(new Option(x[1], x[0])); });
            $.each(EXISTING, function(id, s) { $('#cloneSource').append(new Option(id + ' · ' + s.name, id)); });
            $.each(TEMPLATES, function(k, t) { $('#templateSource').append(new Option(t.label, k)); });
            $.each(SUPPLIERS, function(i, s) { $('#excludedSuppliers').append(new Option(s[1] + ' (' + s[0] + ')', s[0])); });
            if ($.fn.select2) {
                $('#client, #country').select2({ width: '100%' });
                $('#excludedSuppliers').select2({ width: '100%', placeholder: 'None excluded' });
            }

            $('#client').on('change', function() {
                var c = CLIENTS.filter(function(x) { return x.id === $('#client').val(); })[0];
                var $p = $('#project').empty();
                if (!c) { $p.append(new Option('Select a client first', '')).prop('disabled', true); }
                else {
                    $p.append(new Option('Select project', '')).prop('disabled', false);
                    $.each(c.projects, function(i, p) { $p.append(new Option(p[0] + ' · ' + p[1], p[0])); });
                }
                $p.trigger('change');
            });
            $('#country').on('change', function() {
                var c = COUNTRIES.filter(function(x) { return x.code === $('#country').val(); })[0];
                var $l = $('#language').empty();
                if (!c) { $l.append(new Option('Select a country first', '')).prop('disabled', true); }
                else {
                    $l.prop('disabled', false);
                    if (c.languages.length > 1) { $l.append(new Option('Select language', '')); }
                    $.each(c.languages, function(i, l) { $l.append(new Option(l, l)); });
                }
                $l.trigger('change');
            });

            /* =====================================================
            CREATION MODE
            ===================================================== */
            var MODE_SOURCE = { manual: 'Manual', api: 'API', clone: 'Manual (Clone)', template: 'Manual (Template)' };
            function setMode(mode) {
                $('input[name="mode"][value="' + mode + '"]').prop('checked', true);
                $('.mode-panel').removeClass('show').filter('[data-panel="' + mode + '"]').addClass('show');
                $('#source').val(MODE_SOURCE[mode]);
            }
            $('input[name="mode"]').on('change', function() { setMode(this.value); });
            /* Links from survey-list.php: ?mode=api|clone|template&from=SUR-000001 */
            var params = new URLSearchParams(window.location.search);
            setMode(MODE_SOURCE[params.get('mode')] ? params.get('mode') : 'manual');

            /* =====================================================
            REPEATABLE ROWS
            ===================================================== */
            function emptyRow($table, text, cols) {
                var $tb = $table.find('tbody');
                $tb.find('.empty-row').remove();
                if (!$tb.children('tr').length) { $tb.append('<tr class="empty-row"><td colspan="' + cols + '">' + text + '</td></tr>'); }
            }
            var REMOVE_BTN = '<td class="text-right"><button type="button" class="btn btn-sm action-btn btn-remove-row" title="Remove"><i class="fas fa-trash-alt"></i></button></td>';
            $(document).on('click', '.btn-remove-row', function() {
                $(this).closest('tr').remove();
                refreshEmptyRows();
                updateAll();
            });
            function refreshEmptyRows() {
                emptyRow($('#paramTable'), 'No entry parameters', 3);
                emptyRow($('#qualTable'), 'No qualifications yet. Add at least one so routing can screen respondents.', 5);
                emptyRow($('#quotaTable'), 'No quotas. The required completes act as the only cap.', 5);
                emptyRow($('#supplierTable'), 'No suppliers allocated yet.', 7);
            }

            /* Entry parameters */
            function addParam(key, value) {
                $('#paramTable tbody').append('<tr>' +
                    '<td><input class="form-control form-control-sm" name="param_key[]" value="' + esc(key) + '" placeholder="e.g. rid"></td>' +
                    '<td><input class="form-control form-control-sm" name="param_value[]" value="' + esc(value) + '" placeholder="e.g. [RID]"></td>' + REMOVE_BTN + '</tr>');
                refreshEmptyRows();
            }
            $('#addParam').on('click', function() { addParam('', ''); });

            /* Qualifications (PRD 10.14 Survey Qualification) */
            function qualValueCell(code, op, values) {
                var q = QUALIFICATIONS[code];
                if (!q) { return '<span class="text-muted small">Select a qualification</span>'; }
                if (q.type === 'range') {
                    var v = values || ['', ''];
                    return '<div class="input-group input-group-sm">' +
                        '<input type="number" class="form-control" name="qual_min[]" min="0" placeholder="Min" value="' + esc(v[0]) + '">' +
                        '<div class="input-group-prepend input-group-append"><span class="input-group-text">to</span></div>' +
                        '<input type="number" class="form-control" name="qual_max[]" min="0" placeholder="Max" value="' + esc(v[1]) + '"></div>';
                }
                var opts = q.answers.map(function(a) {
                    return '<option' + (values && values.indexOf(a) > -1 ? ' selected' : '') + '>' + esc(a) + '</option>';
                }).join('');
                return '<select class="custom-select custom-select-sm qual-answers" name="qual_answers[]" multiple>' + opts + '</select>';
            }
            function qualOperators(code, selected) {
                var q = QUALIFICATIONS[code];
                var ops = q && q.type === 'range' ? [['between', 'Between']] : [['in', 'Is any of'], ['not_in', 'Is none of']];
                return ops.map(function(o) { return '<option value="' + o[0] + '"' + (o[0] === selected ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('');
            }
            function addQual(code, op, values, required) {
                var opts = '<option value="">Select</option>' + $.map(QUALIFICATIONS, function(q, k) {
                    return '<option value="' + k + '"' + (k === code ? ' selected' : '') + '>' + esc(q.name) + '</option>';
                }).join('');
                var $tr = $('<tr>' +
                    '<td><select class="custom-select custom-select-sm qual-code" name="qual_code[]">' + opts + '</select></td>' +
                    '<td><select class="custom-select custom-select-sm qual-op" name="qual_operator[]">' + qualOperators(code, op) + '</select></td>' +
                    '<td class="qual-values">' + qualValueCell(code, op, values) + '</td>' +
                    '<td class="text-center"><div class="custom-control custom-checkbox d-inline-block"><input type="checkbox" class="custom-control-input" name="qual_required[]" id="qr' + Date.now() + Math.floor(Math.random() * 1000) + '"' + (required === false ? '' : ' checked') + '><label class="custom-control-label"></label></div></td>' +
                    REMOVE_BTN + '</tr>');
                $tr.find('.custom-control-label').attr('for', $tr.find('.custom-control-input').attr('id'));
                $('#qualTable tbody').append($tr);
                initAnswerSelect($tr);
                refreshEmptyRows();
            }
            function initAnswerSelect($tr) {
                if ($.fn.select2) { $tr.find('.qual-answers').select2({ width: '100%', placeholder: 'Select answers', closeOnSelect: false }); }
            }
            $(document).on('change', '.qual-code', function() {
                var $tr = $(this).closest('tr'), code = this.value;
                $tr.find('.qual-op').html(qualOperators(code));
                $tr.find('.qual-values').html(qualValueCell(code));
                initAnswerSelect($tr);
                updateAll();
            });
            $('#addQual').on('click', function() { addQual('', '', null, true); });

            /* Quotas (PRD 10.15) */
            function addQuota(name, type, target, hard) {
                var types = QUOTA_TYPES.map(function(t) { return '<option' + (t === type ? ' selected' : '') + '>' + t + '</option>'; }).join('');
                $('#quotaTable tbody').append('<tr>' +
                    '<td><input class="form-control form-control-sm" name="quota_name[]" value="' + esc(name) + '" placeholder="e.g. Female 25–34"></td>' +
                    '<td><select class="custom-select custom-select-sm quota-type" name="quota_type[]">' + types + '</select></td>' +
                    '<td><input type="number" class="form-control form-control-sm quota-target" name="quota_target[]" min="0" step="1" value="' + esc(target || '') + '" placeholder="0"></td>' +
                    '<td><select class="custom-select custom-select-sm" name="quota_flag[]"><option' + (hard === 'Soft' ? '' : ' selected') + '>Hard</option><option' + (hard === 'Soft' ? ' selected' : '') + '>Soft</option></select></td>' +
                    REMOVE_BTN + '</tr>');
                refreshEmptyRows();
            }
            $('#addQuota').on('click', function() { addQuota('', 'Gender', '', 'Hard'); });

            /* Supplier allocation (PRD 10.23) */
            function addSupplier(id, cpi, pct, cap, daily, priority) {
                var opts = '<option value="">Select supplier</option>' + SUPPLIERS.map(function(s) {
                    return '<option value="' + s[0] + '" data-cpi="' + s[2] + '"' + (s[0] === id ? ' selected' : '') + '>' + esc(s[1]) + '</option>';
                }).join('');
                $('#supplierTable tbody').append('<tr>' +
                    '<td><select class="custom-select custom-select-sm sup-id" name="supplier_id[]">' + opts + '</select></td>' +
                    '<td><div class="input-group input-group-sm"><div class="input-group-prepend"><span class="input-group-text">$</span></div><input type="number" class="form-control sup-cpi" name="supplier_cpi[]" min="0" step="0.01" value="' + esc(cpi || '') + '" placeholder="0.00"></div></td>' +
                    '<td><div class="input-group input-group-sm"><input type="number" class="form-control sup-pct" name="allocation_pct[]" min="0" max="100" value="' + esc(pct || '') + '" placeholder="0"><div class="input-group-append"><span class="input-group-text">%</span></div></div></td>' +
                    '<td><input type="number" class="form-control form-control-sm" name="traffic_cap[]" min="0" value="' + esc(cap || '') + '" placeholder="No cap"></td>' +
                    '<td><input type="number" class="form-control form-control-sm" name="daily_cap[]" min="0" value="' + esc(daily || '') + '" placeholder="No cap"></td>' +
                    '<td><input type="number" class="form-control form-control-sm" name="priority[]" min="1" value="' + esc(priority || ($('#supplierTable tbody tr:not(.empty-row)').length + 1)) + '" style="width:60px"></td>' +
                    REMOVE_BTN + '</tr>');
                refreshEmptyRows();
            }
            /* Picking a supplier fills its default CPI if the field is empty */
            $(document).on('change', '.sup-id', function() {
                var $cpi = $(this).closest('tr').find('.sup-cpi');
                if (!$cpi.val()) { $cpi.val($(this).find(':selected').data('cpi') || ''); }
                updateAll();
            });
            $('#addSupplier').on('click', function() { addSupplier('', '', '', '', '', ''); });

            /* =====================================================
            REDIRECT ENDPOINTS
            ===================================================== */
            function renderRedirects() {
                var sid = $('#hbgSurveyId').val();
                $('#redirectList').html(OUTCOMES.map(function(o) {
                    var url = REDIRECT_BASE + o[1] + '?sid=' + sid + '&rid=[RID]';
                    return '<div class="redirect-row"><span class="redirect-label">' + o[0] + '</span>' +
                        '<div class="input-group input-group-sm"><input class="form-control" readonly value="' + esc(url) + '">' +
                        '<div class="input-group-append"><button type="button" class="btn btn-outline-theme btn-copy" title="Copy"><i class="far fa-copy"></i></button></div></div></div>';
                }).join(''));
            }
            $(document).on('click', '.btn-copy', function() {
                var $btn = $(this), val = $btn.closest('.input-group').find('input').val();
                var done = function() { $btn.html('<i class="fas fa-check"></i>'); setTimeout(function() { $btn.html('<i class="far fa-copy"></i>'); }, 1200); };
                if (navigator.clipboard) { navigator.clipboard.writeText(val).then(done, done); }
                else { $btn.closest('.input-group').find('input').select(); document.execCommand('copy'); done(); }
            });

            /* =====================================================
            PREFILL (clone / template / API)
            ===================================================== */
            function clearRows() {
                $('#qualTable tbody, #quotaTable tbody, #supplierTable tbody').empty();
            }
            function setDevices(list) {
                $('input[name="devices[]"]').each(function() { this.checked = list.indexOf(this.value) > -1; });
            }
            function fillFrom(s, opts) {
                opts = opts || {};
                if (s.name !== undefined) { $('#surveyName').val(opts.copyName ? s.name + ' (Copy)' : s.name); }
                if (s.client) { $('#client').val(s.client).trigger('change'); }
                if (s.project) { $('#project').val(s.project).trigger('change'); }
                if (s.country) { $('#country').val(s.country).trigger('change'); }
                if (s.language) { $('#language').val(s.language).trigger('change'); }
                if (s.cpi) { $('#cpi').val(s.cpi.toFixed(2)); }
                if (s.loi) { $('#loi').val(s.loi); }
                if (s.ir) { $('#ir').val(s.ir); }
                if (s.required) { $('#required').val(s.required); }
                if (s.devices) { setDevices(s.devices); }
                if (s.audience) { $('#audience').val(s.audience); }
                clearRows();
                $.each(s.quals || [], function(i, q) { addQual(q[0], q[1], q[2], true); });
                $.each(s.quotas || [], function(i, q) { addQuota(q[0], q[1], q[2], q[3]); });
                $.each(s.suppliers || [], function(i, x) { addSupplier(x[0], x[1], x[2], x[3], x[4], x[5]); });
                refreshEmptyRows();
                updateAll();
            }
            $('#cloneApply').on('click', function() {
                var s = EXISTING[$('#cloneSource').val()];
                if (!s) { $('#cloneSource').focus(); return; }
                fillFrom(s, { copyName: true });
                $('#externalId, #liveUrl, #testUrl, #startDate, #endDate').val('');
                updateAll();
            });
            $('#templateApply').on('click', function() {
                var t = TEMPLATES[$('#templateSource').val()];
                if (!t) { $('#templateSource').focus(); return; }
                fillFrom($.extend({ name: $('#surveyName').val() }, t));
            });
            $('#apiFetch').on('click', function() {
                var integ = INTEGRATIONS.filter(function(x) { return x[0] === $('#apiIntegration').val(); })[0];
                var ext = $.trim($('#apiExternalId').val());
                if (!integ || !ext) {
                    $('#apiResult').html('<span class="text-danger"><i class="fas fa-exclamation-circle"></i> Select an integration and enter the external survey ID.</span>');
                    return;
                }
                /*
                * DEMO ONLY. In production:
                * GET /api/integrations/{id}/surveys/{externalId}
                * returns the survey mapped to the HBG model
                * (PRD: partner fields, qualification codes and statuses mapped to HBG IDs).
                */
                var $btn = $(this).prop('disabled', true).html('<i class="fas fa-spinner fa-spin"></i> Fetching');
                setTimeout(function() {
                    var base = EXISTING['SUR-000001'];
                    /* Supplier allocation is an HBG decision, so nothing is imported for it */
                    fillFrom($.extend({}, base, { client: integ[2], project: '', name: 'Imported survey ' + ext, suppliers: [] }));
                    $('#externalId').val(ext);
                    $('#liveUrl').val('https://surveys.partner-example.com/start/' + encodeURIComponent(ext) + '?rid=[RID]');
                    $('#testUrl').val('https://surveys.partner-example.com/test/' + encodeURIComponent(ext) + '?rid=[RID]');
                    $('#apiResult').html('<span class="text-success"><i class="fas fa-check-circle"></i> Imported details, ' + base.quals.length + ' qualifications and ' + base.quotas.length + ' quotas from ' + esc(integ[1]) + '. Choose the project and check the values below.</span>');
                    $btn.prop('disabled', false).html('<i class="fas fa-sync-alt"></i> Fetch Survey');
                    updateAll();
                }, 700);
            });

            /* =====================================================
            SUMMARY, MARGIN, QUOTA METER, CHECKLIST
            ===================================================== */
            function quotaCheck() {
                var total = parseInt($('#required').val(), 10) || 0;
                var byType = {};
                $('#quotaTable tbody tr:not(.empty-row)').each(function() {
                    var t = $(this).find('.quota-type').val();
                    byType[t] = (byType[t] || 0) + (parseInt($(this).find('.quota-target').val(), 10) || 0);
                });
                var max = 0, maxType = '';
                $.each(byType, function(t, v) { if (v > max) { max = v; maxType = t; } });
                var over = total > 0 && max > total;
                var pct = total ? Math.min(100, Math.round(max / total * 100)) : 0;
                $('#quotaMeter').toggleClass('over', over);
                $('#quotaMeter .progress-bar').css('width', pct + '%');
                $('#quotaMeter .quota-text').html(maxType
                    ? '<strong>' + max.toLocaleString() + '</strong> of ' + total.toLocaleString() + ' completes in ' + esc(maxType) + ' quotas' + (over ? ' (over total)' : '')
                    : 'Required completes: <strong>' + total.toLocaleString() + '</strong>');
                return !over;
            }
            function updateAll() {
                var name = $.trim($('#surveyName').val());
                var clientTxt = $('#client').val() ? $('#client option:selected').text() : '—';
                var market = $('#country').val() ? $('#country').val() + ($('#language').val() ? ' · ' + $('#language').val() : '') : '—';
                var cpi = parseFloat($('#cpi').val()) || 0;
                var req = parseInt($('#required').val(), 10) || 0;
                $('#sumName').text(name || '—').attr('title', name);
                $('#sumClient').text(clientTxt);
                $('#sumMarket').text(market);
                $('#sumLoiIr').text(($('#loi').val() ? $('#loi').val() + ' min' : '—') + ' / ' + ($('#ir').val() ? $('#ir').val() + '%' : '—'));
                $('#sumCompletes').text(req ? req.toLocaleString() : '—');
                $('#sumDates').text($('#startDate').val() && $('#endDate').val() ? $('#startDate').val() + ' → ' + $('#endDate').val() : '—');

                /* Weighted supplier CPI by allocation % (equal weights if no % given) */
                var w = 0, sum = 0, n = 0;
                $('#supplierTable tbody tr:not(.empty-row)').each(function() {
                    var c = parseFloat($(this).find('.sup-cpi').val());
                    if (!c || !$(this).find('.sup-id').val()) { return; }
                    var p = parseFloat($(this).find('.sup-pct').val()) || 1;
                    sum += c * p; w += p; n++;
                });
                var $box = $('#marginBox').removeClass('low neg');
                if (cpi && n) {
                    var supCpi = sum / w, margin = (cpi - supCpi) / cpi * 100;
                    $('#marginValue').text(margin.toFixed(1) + '%');
                    $('#marginSub').text('Client ' + money(cpi) + ' vs avg supplier ' + money(supCpi) + (req ? ' · est. ' + money((cpi - supCpi) * req) + ' total' : ''));
                    if (margin < 0) { $box.addClass('neg'); } else if (margin < 20) { $box.addClass('low'); }
                } else {
                    $('#marginValue').text('—');
                    $('#marginSub').text('Add client CPI and supplier CPI to estimate');
                }

                var quotasOk = quotaCheck();
                var checks = {
                    details: !!(name && $('#client').val() && $('#project').val() && $('#country').val() && $('#language').val() && $('#startDate').val() && $('#endDate').val()),
                    urls: /^https:\/\/\S+$/.test($.trim($('#liveUrl').val())),
                    specs: !!(cpi && $('#loi').val() && $('#ir').val() && req && $('input[name="devices[]"]:checked').length),
                    quals: $('#qualTable .qual-code').filter(function() { return this.value; }).length > 0,
                    quotas: quotasOk,
                    suppliers: $('#supplierTable .sup-id').filter(function() { return this.value; }).length > 0
                };
                $.each(checks, function(k, ok) { $('#checklist [data-check="' + k + '"]').toggleClass('ok', ok); });
                return checks;
            }
            $('#surveyForm').on('input change', 'input, select, textarea', updateAll);

            /* =====================================================
            VALIDATION & SAVE
            ===================================================== */
            function validate() {
                var form = document.getElementById('surveyForm');
                var ok = true;
                /* Dates: end after start */
                var s = $('#startDate').val(), e = $('#endDate').val();
                document.getElementById('endDate').setCustomValidity(s && e && e < s ? 'End before start' : '');
                /* URLs must be https */
                $('#liveUrl, #testUrl').each(function() {
                    var v = $.trim(this.value);
                    this.setCustomValidity(v && !/^https:\/\/\S+$/.test(v) ? 'https only' : '');
                });
                if (!form.checkValidity()) { ok = false; }
                /* Devices */
                var hasDevice = $('input[name="devices[]"]:checked').length > 0;
                $('#deviceError').toggle(!hasDevice);
                if (!hasDevice) { ok = false; }
                $(form).addClass('was-validated');
                /* select2 does not get :invalid styling, so mirror it */
                $('#client, #country').each(function() { $(this).toggleClass('is-invalid', !this.value); });
                return ok;
            }
            $('.js-save').on('click', function() {
                var status = $(this).data('status');
                var checks = updateAll();
                if (status !== 'Draft') {
                    if (!validate()) {
                        var $first = $('#surveyForm :invalid, #surveyForm .is-invalid').first();
                        if ($first.length) { $('html, body').animate({ scrollTop: $first.closest('.card').offset().top - 80 }, 300); }
                        return;
                    }
                    if (!checks.quals || !checks.suppliers || !checks.quotas) {
                        var missing = [];
                        if (!checks.quals) { missing.push('a qualification'); }
                        if (!checks.quotas) { missing.push('quotas within the total'); }
                        if (!checks.suppliers) { missing.push('a supplier'); }
                        if (!confirm('This survey has no ' + missing.join(', ') + '. Create it in Testing anyway?')) { return; }
                    }
                } else if (!$.trim($('#surveyName').val())) {
                    $('#surveyName').addClass('is-invalid').focus();
                    return;
                }
                /*
                * DEMO ONLY. In production:
                *
                * POST /api/surveys
                * {
                *     mode, source, external_survey_id, survey_name, client_id, project_id,
                *     country_id, language_id, start_date, end_date, survey_url, test_url,
                *     entry_parameters[], expected_cpi, currency, expected_loi, expected_ir,
                *     required_completes, devices[], target_audience,
                *     qualifications[], quotas[], supplier_allocations[], excluded_suppliers[],
                *     status: "Draft" | "Testing"
                * }
                *
                * Backend must:
                * - enforce RBAC (Survey.Create)
                * - re-validate every field
                * - generate the HBG Survey ID
                * - create survey version 1 and an audit record
                */
                var payload = $('#surveyForm').serializeArray();
                var id = $('#hbgSurveyId').val();
                $('#saveModalTitle').text(status === 'Draft' ? 'Draft Saved' : 'Survey Created');
                $('#saveMessage').html('<strong>' + esc($('#surveyName').val()) + '</strong> (' + id + ') was saved as <span class="status-badge survey-' + status.toLowerCase() + '">' + status + '</span>.' +
                    (status === 'Testing' ? '<br><small class="text-muted">Run a test complete through the Test URL before moving it to Ready.</small>' : ''));
                $('#saveDetailsLink').attr('href', 'survey-details.php?id=' + id);
                $('#saveModal').modal('show');
                if (window.console) { console.log('Survey payload', payload); }
            });

            /* =====================================================
            INIT
            ===================================================== */
            $.each(DEFAULT_PARAMS, function(i, p) { addParam(p[0], p[1]); });
            renderRedirects();
            refreshEmptyRows();
            if (params.get('mode') === 'clone' && EXISTING[params.get('from')]) {
                $('#cloneSource').val(params.get('from'));
                $('#cloneApply').trigger('click');
            }
            updateAll();
        });
    </script>

<?php include("../footer.php") ?>
