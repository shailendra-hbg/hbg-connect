<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list create-survey survey-configuration">

            <!-- CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-sliders-h"></i> </div>
                        <div>
                            <div class="survey-title-row">
                                <h6 class="client-name mb-0">Survey Configuration <span id="hdrStatus"></span></h6>
                            </div>
                            <div class="client-meta survey-meta-line" id="hdrMeta"></div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <a href="#" id="backLink" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-arrow-left"></i> Back to Details
                        </a>
                    </div>
                </div>
            </div>

            <form id="configForm" novalidate>
                <div class="row">
                    <!-- ===================== LEFT: FORM ===================== -->
                    <div class="col-xl-9 col-lg-8">

                        <div class="config-nav" id="configNav">
                            <a href="#secDetails" data-sec="secDetails">Survey Details<span class="dot"></span></a>
                            <a href="#secUrls" data-sec="secUrls">Survey URLs<span class="dot"></span></a>
                            <a href="#secSpecs" data-sec="secSpecs">Specifications<span class="dot"></span></a>
                            <a href="#secField" data-sec="secField">Field Controls<span class="dot"></span></a>
                            <a href="#secQuality" data-sec="secQuality">Quality &amp; Security<span class="dot"></span></a>
                            <a href="#secSync" data-sec="secSync" id="navSync">API Sync<span class="dot"></span></a>
                            <a href="#secRelated" data-sec="secRelated">Targeting, Quotas &amp; Suppliers</a>
                        </div>

                        <!-- 1. SURVEY DETAILS -->
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card form-section" id="secDetails">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="far fa-id-card"></i> </div>
                                    <div>
                                        <h3 class="card-title">Survey Details</h3>
                                        <div class="section-subtitle"> Name, project, market and field dates </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="form-row">
                                    <div class="col-md-4 form-group">
                                        <label for="hbgSurveyId">HBG Survey ID</label>
                                        <input id="hbgSurveyId" class="form-control readonly-id" readonly>
                                    </div>
                                    <div class="col-md-4 form-group">
                                        <label for="externalId">External Client Survey ID<span class="changed-tag">Changed</span></label>
                                        <input id="externalId" class="form-control" data-key="externalId" data-label="External survey ID" data-sec="secDetails">
                                    </div>
                                    <div class="col-md-4 form-group">
                                        <label for="clientName">Client</label>
                                        <input id="clientName" class="form-control readonly-id" readonly>
                                        <small class="form-text text-muted">A survey cannot move to another client. Clone it instead.</small>
                                    </div>
                                    <div class="col-md-12 form-group">
                                        <label for="surveyName">Survey Name <span class="req">*</span><span class="changed-tag">Changed</span></label>
                                        <input id="surveyName" class="form-control" required maxlength="150" data-key="name" data-label="Survey name" data-sec="secDetails">
                                        <div class="invalid-feedback">Enter a survey name.</div>
                                    </div>
                                    <div class="col-md-12 form-group">
                                        <label for="project">Project <span class="req">*</span><span class="changed-tag">Changed</span></label>
                                        <select id="project" class="custom-select" required data-key="projectId" data-label="Project" data-sec="secDetails"></select>
                                    </div>
                                    <div class="col-md-6 form-group">
                                        <label for="country">Country <span class="req">*</span><span class="changed-tag">Changed</span></label>
                                        <select id="country" class="custom-select" required data-key="country" data-label="Country" data-sec="secDetails"></select>
                                    </div>
                                    <div class="col-md-6 form-group">
                                        <label for="language">Language <span class="req">*</span><span class="changed-tag">Changed</span></label>
                                        <select id="language" class="custom-select" required data-key="language" data-label="Language" data-sec="secDetails"></select>
                                    </div>
                                    <div class="col-md-12 lock-note mb-3" id="marketLock"><i class="fas fa-lock"></i> Country and language are locked once a survey has been Live. Clone the survey to run it in another market.</div>
                                    <div class="col-md-6 form-group mb-md-0">
                                        <label for="startDate">Start Date <span class="req">*</span><span class="changed-tag">Changed</span></label>
                                        <input type="date" id="startDate" class="form-control" required data-key="start" data-label="Start date" data-sec="secDetails">
                                        <div class="invalid-feedback">Select a start date.</div>
                                    </div>
                                    <div class="col-md-6 form-group mb-0">
                                        <label for="endDate">End Date <span class="req">*</span><span class="changed-tag">Changed</span></label>
                                        <input type="date" id="endDate" class="form-control" required data-key="end" data-label="End date" data-sec="secDetails">
                                        <div class="invalid-feedback">Select an end date after the start date.</div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 2. SURVEY URLS -->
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
                                        <label for="liveUrl">Client Survey URL (Live) <span class="req">*</span><span class="changed-tag">Changed</span></label>
                                        <input type="url" id="liveUrl" class="form-control" required data-key="liveUrl" data-label="Live URL" data-sec="secUrls">
                                        <small class="form-text text-muted">Use <code>[RID]</code> where the HBG respondent ID should be passed.</small>
                                        <div class="invalid-feedback">Enter a valid https URL.</div>
                                    </div>
                                    <div class="col-md-12 form-group">
                                        <label for="testUrl">Test URL<span class="changed-tag">Changed</span></label>
                                        <input type="url" id="testUrl" class="form-control" data-key="testUrl" data-label="Test URL" data-sec="secUrls">
                                        <div class="invalid-feedback">Enter a valid https URL.</div>
                                    </div>
                                </div>
                                <div id="liveUrlWarn" class="alert alert-warning py-2 px-3 mb-3" style="display:none;border:1px solid #e5eaf0;font-size:11px;"><i class="fas fa-exclamation-triangle mr-1"></i> This survey is Live. Changing the live URL sends new respondents to the new link straight after saving.</div>

                                <label class="d-block">Entry Parameters<span class="changed-tag" id="paramTag">Changed</span></label>
                                <div class="table-responsive">
                                    <table class="table repeat-table" id="paramTable">
                                        <thead><tr><th style="width:35%">Parameter</th><th>Value</th><th style="width:40px"></th></tr></thead>
                                        <tbody></tbody>
                                    </table>
                                </div>
                                <button type="button" class="btn btn-light-custom btn-add-row" id="addParam"><i class="fas fa-plus"></i> Add parameter</button>

                                <hr>
                                <label class="d-block">HBG Redirect Endpoints</label>
                                <p class="small text-muted mb-2">These stay the same for the life of the survey.</p>
                                <div id="redirectList"></div>
                            </div>
                        </div>

                        <!-- 3. SPECIFICATIONS -->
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
                                        <label for="cpi">Client CPI <span class="req">*</span><span class="changed-tag">Changed</span></label>
                                        <div class="input-group">
                                            <input type="number" id="cpi" class="form-control" min="0.01" step="0.01" required data-key="cpi" data-label="Client CPI" data-sec="secSpecs">
                                            <div class="input-group-append">
                                                <select id="currency" class="custom-select" style="border-radius:0 .25rem .25rem 0;" data-key="currency" data-label="Currency" data-sec="secSpecs">
                                                    <option>USD</option><option>EUR</option><option>GBP</option><option>INR</option>
                                                </select>
                                            </div>
                                            <div class="invalid-feedback">Enter the client CPI.</div>
                                        </div>
                                    </div>
                                    <div class="col-md-3 col-6 form-group">
                                        <label for="loi">Expected LOI <span class="req">*</span><span class="changed-tag">Changed</span></label>
                                        <div class="input-group">
                                            <input type="number" id="loi" class="form-control" min="1" max="120" step="1" required data-key="loi" data-label="Expected LOI (min)" data-sec="secSpecs">
                                            <div class="input-group-append"><span class="input-group-text">min</span></div>
                                            <div class="invalid-feedback">Enter LOI in minutes (1–120).</div>
                                        </div>
                                    </div>
                                    <div class="col-md-3 col-6 form-group">
                                        <label for="ir">Expected IR <span class="req">*</span><span class="changed-tag">Changed</span></label>
                                        <div class="input-group">
                                            <input type="number" id="ir" class="form-control" min="1" max="100" step="1" required data-key="ir" data-label="Expected IR (%)" data-sec="secSpecs">
                                            <div class="input-group-append"><span class="input-group-text">%</span></div>
                                            <div class="invalid-feedback">Enter IR between 1 and 100.</div>
                                        </div>
                                    </div>
                                    <div class="col-md-3 col-6 form-group">
                                        <label for="required">Required Completes <span class="req">*</span><span class="changed-tag">Changed</span></label>
                                        <input type="number" id="required" class="form-control" min="1" step="1" required data-key="required" data-label="Required completes" data-sec="secSpecs">
                                        <div class="invalid-feedback" id="requiredError">Enter the number of completes.</div>
                                    </div>
                                    <div class="col-md-12">
                                        <div class="cpi-effective" id="cpiEffective">
                                            <div class="form-row align-items-end">
                                                <div class="col-md-4 mb-2 mb-md-0">
                                                    <label for="cpiFrom" class="mb-1">CPI Effective From <span class="req">*</span></label>
                                                    <input type="datetime-local" id="cpiFrom" class="form-control form-control-sm">
                                                    <div class="invalid-feedback">Choose when the new CPI starts.</div>
                                                </div>
                                                <div class="col-md-8 small">
                                                    <i class="fas fa-info-circle mr-1"></i> Client CPI is effective-dated. Completes before this time keep the old CPI for revenue and reconciliation.
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-12 form-group mt-3" data-group="devices">
                                        <label class="d-block">Device Requirements <span class="req">*</span><span class="changed-tag">Changed</span></label>
                                        <label class="device-toggle"><input type="checkbox" name="devices" value="D"><span><i class="fas fa-desktop"></i> Desktop</span></label>
                                        <label class="device-toggle"><input type="checkbox" name="devices" value="M"><span><i class="fas fa-mobile-alt"></i> Mobile</span></label>
                                        <label class="device-toggle"><input type="checkbox" name="devices" value="T"><span><i class="fas fa-tablet-alt"></i> Tablet</span></label>
                                        <div class="invalid-feedback" id="deviceError">Select at least one device.</div>
                                    </div>
                                    <div class="col-md-12 form-group mb-0">
                                        <label for="audience">Target Audience / Sample Requirement<span class="changed-tag">Changed</span></label>
                                        <textarea id="audience" class="form-control" rows="2" style="height:auto" data-key="audience" data-label="Target audience" data-sec="secSpecs"></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 4. FIELD CONTROLS -->
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card form-section" id="secField">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="fas fa-traffic-light"></i> </div>
                                    <div>
                                        <h3 class="card-title">Field Controls</h3>
                                        <div class="section-subtitle"> Caps and automatic pause / close rules </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="toggle-row">
                                    <div>
                                        <div class="t-title">Close when target is reached<span class="changed-tag">Changed</span></div>
                                        <div class="t-desc">Moves the survey to Closed once completes reach the required number plus the over-quota allowance.</div>
                                        <div class="t-extra" data-extra="autoClose">Over-quota allowance
                                            <input type="number" id="overQuota" class="form-control form-control-sm" min="0" max="25" data-key="overQuota" data-label="Over-quota allowance (%)" data-sec="secField"> %
                                        </div>
                                    </div>
                                    <div class="custom-control custom-switch"><input type="checkbox" class="custom-control-input" id="autoClose" data-key="autoClose" data-label="Close when target is reached" data-sec="secField"><label class="custom-control-label" for="autoClose"></label></div>
                                </div>
                                <div class="toggle-row">
                                    <div>
                                        <div class="t-title">Close on end date<span class="changed-tag">Changed</span></div>
                                        <div class="t-desc">Moves the survey to Closed at 23:59 on the end date, even if the target is not reached.</div>
                                    </div>
                                    <div class="custom-control custom-switch"><input type="checkbox" class="custom-control-input" id="closeAtEnd" data-key="closeAtEnd" data-label="Close on end date" data-sec="secField"><label class="custom-control-label" for="closeAtEnd"></label></div>
                                </div>
                                <div class="toggle-row">
                                    <div>
                                        <div class="t-title">Pause on conversion drop<span class="changed-tag">Changed</span></div>
                                        <div class="t-desc">Pauses the survey and raises an alert when conversion falls below the threshold, so supplier traffic is not wasted.</div>
                                        <div class="t-extra" data-extra="autoPause">Pause below
                                            <input type="number" id="pauseConv" class="form-control form-control-sm" min="1" max="100" data-key="pauseConv" data-label="Pause below conversion (%)" data-sec="secField"> % conversion after
                                            <input type="number" id="pauseAfter" class="form-control form-control-sm" min="10" step="10" data-key="pauseAfter" data-label="Pause rule minimum starts" data-sec="secField"> starts
                                        </div>
                                    </div>
                                    <div class="custom-control custom-switch"><input type="checkbox" class="custom-control-input" id="autoPause" data-key="autoPause" data-label="Pause on conversion drop" data-sec="secField"><label class="custom-control-label" for="autoPause"></label></div>
                                </div>
                                <div class="toggle-row">
                                    <div>
                                        <div class="t-title">Daily start cap<span class="changed-tag">Changed</span></div>
                                        <div class="t-desc">Maximum starts across all suppliers per day. Leave empty for no cap. Supplier-level caps are set in Supplier Eligibility.</div>
                                        <div class="t-extra">
                                            <input type="number" id="dailyCap" class="form-control form-control-sm" min="0" style="width:120px" placeholder="No cap" data-key="dailyCap" data-label="Daily start cap" data-sec="secField"> starts per day
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 5. QUALITY & SECURITY -->
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card form-section" id="secQuality">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="fas fa-shield-alt"></i> </div>
                                    <div>
                                        <h3 class="card-title">Quality &amp; Security</h3>
                                        <div class="section-subtitle"> Checks run on every entry before the respondent reaches the client survey </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="toggle-row">
                                    <div>
                                        <div class="t-title">Duplicate check<span class="changed-tag">Changed</span></div>
                                        <div class="t-desc">Blocks a second entry to this survey that matches any of the selected signals.</div>
                                        <div class="t-extra">
                                            <div class="custom-control custom-checkbox mr-3"><input type="checkbox" class="custom-control-input" id="dupRid" data-key="dupRid" data-label="Duplicate check: respondent ID" data-sec="secQuality"><label class="custom-control-label" for="dupRid">Respondent ID</label></div>
                                            <div class="custom-control custom-checkbox mr-3"><input type="checkbox" class="custom-control-input" id="dupIp" data-key="dupIp" data-label="Duplicate check: IP address" data-sec="secQuality"><label class="custom-control-label" for="dupIp">IP address</label></div>
                                            <div class="custom-control custom-checkbox"><input type="checkbox" class="custom-control-input" id="dupDevice" data-key="dupDevice" data-label="Duplicate check: device fingerprint" data-sec="secQuality"><label class="custom-control-label" for="dupDevice">Device fingerprint</label></div>
                                        </div>
                                    </div>
                                </div>
                                <div class="toggle-row">
                                    <div>
                                        <div class="t-title">Block VPN, proxy and hosting IPs<span class="changed-tag">Changed</span></div>
                                        <div class="t-desc">Uses the fraud provider's IP intelligence. Blocked entries are recorded as Quality Term.</div>
                                    </div>
                                    <div class="custom-control custom-switch"><input type="checkbox" class="custom-control-input" id="blockVpn" data-key="blockVpn" data-label="Block VPN / proxy" data-sec="secQuality"><label class="custom-control-label" for="blockVpn"></label></div>
                                </div>
                                <div class="toggle-row">
                                    <div>
                                        <div class="t-title">Geo-IP must match survey country<span class="changed-tag">Changed</span></div>
                                        <div class="t-desc" id="geoDesc">Rejects entries whose IP location is outside the survey country.</div>
                                    </div>
                                    <div class="custom-control custom-switch"><input type="checkbox" class="custom-control-input" id="geoMatch" data-key="geoMatch" data-label="Geo-IP country match" data-sec="secQuality"><label class="custom-control-label" for="geoMatch"></label></div>
                                </div>
                                <div class="toggle-row">
                                    <div>
                                        <div class="t-title">Flag speeders<span class="changed-tag">Changed</span></div>
                                        <div class="t-desc">Flags completes faster than a share of the median LOI for manual review.</div>
                                        <div class="t-extra" data-extra="speeder">Faster than
                                            <input type="number" id="speederPct" class="form-control form-control-sm" min="10" max="90" data-key="speederPct" data-label="Speeder threshold (% of median LOI)" data-sec="secQuality"> % of median LOI
                                        </div>
                                    </div>
                                    <div class="custom-control custom-switch"><input type="checkbox" class="custom-control-input" id="speeder" data-key="speeder" data-label="Flag speeders" data-sec="secQuality"><label class="custom-control-label" for="speeder"></label></div>
                                </div>
                                <div class="toggle-row">
                                    <div>
                                        <div class="t-title">Maximum entries per IP<span class="changed-tag">Changed</span></div>
                                        <div class="t-desc">Limits how many respondents can enter from the same IP address.</div>
                                        <div class="t-extra">
                                            <input type="number" id="maxPerIp" class="form-control form-control-sm" min="1" max="50" data-key="maxPerIp" data-label="Max entries per IP" data-sec="secQuality"> entries
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 6. API SYNC (API-sourced surveys only) -->
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card form-section" id="secSync">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="fas fa-sync-alt"></i> </div>
                                    <div>
                                        <h3 class="card-title">API Sync</h3>
                                        <div class="section-subtitle" id="syncSubtitle"> Updates from the demand partner </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="toggle-row">
                                    <div>
                                        <div class="t-title">Automatic sync<span class="changed-tag">Changed</span></div>
                                        <div class="t-desc" id="syncDesc">Pulls status, CPI, LOI, IR, qualifications and quotas from the partner API.</div>
                                        <div class="t-extra" data-extra="autoSync">Every
                                            <select id="syncInterval" class="custom-select custom-select-sm" style="width:auto" data-key="syncInterval" data-label="Sync interval" data-sec="secSync">
                                                <option value="5">5 minutes</option><option value="15">15 minutes</option><option value="30">30 minutes</option><option value="60">60 minutes</option>
                                            </select>
                                            <button type="button" class="btn btn-light-custom btn-sm" id="syncNow"><i class="fas fa-sync-alt"></i> Sync Now</button>
                                            <span class="text-muted" id="lastSynced"></span>
                                        </div>
                                    </div>
                                    <div class="custom-control custom-switch"><input type="checkbox" class="custom-control-input" id="autoSync" data-key="autoSync" data-label="Automatic sync" data-sec="secSync"><label class="custom-control-label" for="autoSync"></label></div>
                                </div>
                                <div class="toggle-row">
                                    <div>
                                        <div class="t-title">Keep HBG values<span class="changed-tag">Changed</span></div>
                                        <div class="t-desc">Locked fields keep the value set here, and partner updates to them are logged in Survey Activity instead of applied.</div>
                                        <div class="t-extra">
                                            <div class="custom-control custom-checkbox mr-3"><input type="checkbox" class="custom-control-input" id="lockCpi" data-key="lockCpi" data-label="Keep HBG value: CPI" data-sec="secSync"><label class="custom-control-label" for="lockCpi">CPI</label></div>
                                            <div class="custom-control custom-checkbox mr-3"><input type="checkbox" class="custom-control-input" id="lockLoiIr" data-key="lockLoiIr" data-label="Keep HBG value: LOI / IR" data-sec="secSync"><label class="custom-control-label" for="lockLoiIr">LOI / IR</label></div>
                                            <div class="custom-control custom-checkbox mr-3"><input type="checkbox" class="custom-control-input" id="lockQuotas" data-key="lockQuotas" data-label="Keep HBG value: Quotas" data-sec="secSync"><label class="custom-control-label" for="lockQuotas">Quotas</label></div>
                                            <div class="custom-control custom-checkbox"><input type="checkbox" class="custom-control-input" id="lockStatus" data-key="lockStatus" data-label="Keep HBG value: Status" data-sec="secSync"><label class="custom-control-label" for="lockStatus">Status</label></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- 7. RELATED SETUP -->
                        <div class="card payslip-card position-relative flex-fill p-0 custom-card form-section" id="secRelated">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="fas fa-th-large"></i> </div>
                                    <div>
                                        <h3 class="card-title">Targeting, Quotas &amp; Suppliers</h3>
                                        <div class="section-subtitle"> These have their own pages </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="related-grid" id="relatedGrid"></div>
                            </div>
                        </div>
                    </div>

                    <!-- ===================== RIGHT: CHANGES ===================== -->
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
                                    <textarea id="versionNote" class="form-control" rows="3" style="height:auto" placeholder="Why are you making these changes?"></textarea>
                                    <div class="invalid-feedback">Add a short note for the version history.</div>
                                </div>
                                <button type="button" class="btn btn-primary border-radius btn-block js-save" disabled><i class="far fa-save"></i> Save Changes</button>
                                <button type="button" class="btn btn-light-custom btn-block js-discard" disabled><i class="fas fa-undo"></i> Discard</button>
                                <div class="save-flash text-success mt-2" id="saveFlash"></div>
                                <div class="alert alert-warning mt-3 mb-0" style="border:1px solid #e5eaf0;font-size:11px;"> <i class="fas fa-info-circle mr-1"></i> Each save creates a new configuration version in <a href="#" id="activityLink">Survey Activity</a>. In production this needs <strong>Survey.Edit</strong> permission. </div>
                            </div>
                        </div>
                    </div>
                </div>
            </form>

        </div>
        <div class="footer-actions">
            <div class="d-flex justify-content-between align-items-center">
                <a href="survey-list.php" class="btn btn-outline-primary"><i class="fas fa-arrow-left"></i> Cancel</a>
                <div>
                    <button type="button" class="btn btn-warning mr-2 js-discard" disabled> <i class="fas fa-undo"></i> Discard Changes </button>
                    <button type="button" class="btn btn-primary js-save" disabled> <i class="far fa-save"></i> Save Changes </button>
                </div>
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
                        <h5 class="modal-title" id="saveModalTitle">Save Configuration</h5>
                        <small class="text-muted">Configuration changes are audited.</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <p class="mb-2" id="saveModalIntro"></p>
                    <ul class="change-list mb-3" id="saveModalList"></ul>
                    <div id="saveModalWarn"></div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-light-custom" data-dismiss="modal"> Cancel </button>
                    <button id="confirmSave" class="btn btn-primary border-radius"> Save </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO)
            In production: GET /api/surveys/{id}/configuration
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
            var CLIENT_PROJECTS = {
                'Dynata': [['PRJ-000002', 'IT Decision Makers 2026'], ['PRJ-000008', 'Smart Home Devices']],
                'PureSpectrum': [['PRJ-000005', 'Streaming Habits'], ['PRJ-000011', 'Retail Media Study']],
                'Cint': [['PRJ-000001', 'Auto Intenders Q4'], ['PRJ-000007', 'Gen Z Fashion']],
                'Toluna': [['PRJ-000003', 'FMCG Snack Tracker'], ['PRJ-000009', 'Travel Recovery']],
                'Kantar': [['PRJ-000006', 'Fintech Adoption'], ['PRJ-000012', 'SMB Payroll Software']],
                'Ipsos': [['PRJ-000004', 'Healthcare HCP Panel'], ['PRJ-000010', 'Pharma Patient Journey']]
            };
            var COUNTRIES = [
                ['US', 'United States', ['English', 'Spanish']], ['CA', 'Canada', ['English', 'French']], ['UK', 'United Kingdom', ['English']],
                ['DE', 'Germany', ['German']], ['FR', 'France', ['French']], ['IN', 'India', ['English', 'Hindi']], ['AU', 'Australia', ['English']],
                ['SG', 'Singapore', ['English']], ['JP', 'Japan', ['Japanese']], ['MX', 'Mexico', ['Spanish']]
            ];
            var INTEGRATION = { 'Cint': 'Cint · Exchange API v2', 'Dynata': 'Dynata · Sample API', 'PureSpectrum': 'PureSpectrum · Buyer API', 'Toluna': 'Toluna · Quick Surveys API' };
            /* Extra configuration for SUR-000001; other surveys use DEFAULTS */
            var CONFIG = {
                'SUR-000001': {
                    audience: 'Adults 25–54 planning to buy a new car in the next 12 months',
                    liveUrl: 'https://surveys.cint-example.com/start/88412031?rid=[RID]',
                    testUrl: 'https://surveys.cint-example.com/test/88412031?rid=[RID]',
                    params: [['rid', '[RID]'], ['psid', '[SUPPLIER_ID]']],
                    version: 6, lastSynced: '2026-10-19 06:05', counts: { quals: 4, quotas: 5, suppliers: 3 },
                    overQuota: 5, dailyCap: 400, pauseConv: 8, pauseAfter: 200, speederPct: 33, maxPerIp: 2, lockCpi: true
                }
            };
            var DEFAULTS = {
                audience: '', params: [['rid', '[RID]'], ['psid', '[SUPPLIER_ID]']], version: 2, lastSynced: '2026-10-19 06:04',
                counts: { quals: 2, quotas: 2, suppliers: 2 }, currency: 'USD',
                autoClose: true, overQuota: 5, closeAtEnd: true, autoPause: true, pauseConv: 10, pauseAfter: 100, dailyCap: '',
                dupRid: true, dupIp: true, dupDevice: true, blockVpn: true, geoMatch: true, speeder: true, speederPct: 33, maxPerIp: 3,
                autoSync: true, syncInterval: '15', lockCpi: false, lockLoiIr: false, lockQuotas: false, lockStatus: false
            };
            var LOCKED_MARKET = ['Live', 'Paused', 'Closed', 'Reconciliation', 'Archived'];
            var READ_ONLY = ['Closed', 'Reconciliation', 'Archived'];
            /* Redirect host: set to the HBG Connect respondent endpoint */
            var REDIRECT_BASE = '<?php echo $base_url; ?>r/';

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function badge(s) { return '<span class="status-badge survey-' + s.toLowerCase() + '">' + s + '</span>'; }

            /* =====================================================
            LOAD
            ===================================================== */
            var params = new URLSearchParams(window.location.search);
            var id = BASICS[params.get('id')] ? params.get('id') : 'SUR-000001';
            var b = BASICS[id];
            var slug = id.replace('SUR-', '');
            var S = $.extend({}, DEFAULTS, {
                id: id, name: b[0], client: b[1], projectId: b[2], project: b[3], externalId: b[4], country: b[5], language: b[6],
                cpi: b[7].toFixed(2), loi: b[8], ir: b[9], required: b[10], completes: b[11], devices: b[12], status: b[13], source: b[14], start: b[15], end: b[16],
                liveUrl: 'https://client-survey.example.com/s/' + slug + '?rid=[RID]', testUrl: 'https://client-survey.example.com/s/' + slug + '?rid=[RID]&test=1'
            }, CONFIG[id] || {});

            document.title = 'Configure ' + S.name + ' | HBG Connect';
            $('#hdrStatus').html(badge(S.status));
            $('#hdrMeta').html('<span><i class="fas fa-fingerprint mr-1"></i>' + S.id + '</span><span><i class="fas fa-briefcase mr-1"></i>' + esc(S.name) + '</span><span><i class="fas fa-user-tie mr-1"></i>' + esc(S.client) + '</span><span><i class="fas fa-plug mr-1"></i>' + S.source + '</span>');
            $('#backLink').attr('href', 'survey-details.php?id=' + S.id);
            $('#activityLink').attr('href', 'survey-activity.php?id=' + S.id);
            $('#hbgSurveyId').val(S.id);
            $('#clientName').val(S.client);
            $.each(CLIENT_PROJECTS[S.client] || [], function(i, p) { $('#project').append(new Option(p[0] + ' · ' + p[1], p[0])); });
            $.each(COUNTRIES, function(i, c) { $('#country').append(new Option(c[1] + ' (' + c[0] + ')', c[0])); });
            function fillLanguages(code, selected) {
                var c = COUNTRIES.filter(function(x) { return x[0] === code; })[0];
                var $l = $('#language').empty();
                $.each(c ? c[2] : [], function(i, l) { $l.append(new Option(l, l)); });
                if (selected) { $l.val(selected); }
            }
            $('#country').on('change', function() { fillLanguages(this.value); });
            $('#redirectList').html([['Complete', 'complete'], ['Terminate', 'terminate'], ['Quota Full', 'quotafull'], ['Quality Term', 'quality']].map(function(o) {
                return '<div class="redirect-row"><span class="redirect-label">' + o[0] + '</span><div class="input-group input-group-sm"><input class="form-control" readonly value="' + esc(REDIRECT_BASE + o[1] + '?sid=' + S.id + '&rid=[RID]') + '"></div></div>';
            }).join(''));
            $('#relatedGrid').html([
                ['targeting-qualifications.php', 'fa-bullseye', 'Targeting & Qualifications', S.counts.quals + ' qualifications'],
                ['quota-management.php', 'fa-chart-pie', 'Quota Management', S.counts.quotas + ' quotas'],
                ['supplier-eligibility.php', 'fa-truck', 'Supplier Eligibility', S.counts.suppliers + ' suppliers allocated']
            ].map(function(r) {
                return '<a class="related-card" href="' + r[0] + '?id=' + S.id + '"><span class="r-icon"><i class="fas ' + r[1] + '"></i></span><span><span class="r-title d-block">' + esc(r[2]) + '</span><span class="r-sub d-block">' + r[3] + '</span></span></a>';
            }).join(''));

            /* API sync only applies to API-sourced surveys */
            if (S.source !== 'API') {
                $('#secSync, #navSync').remove();
            } else {
                $('#syncSubtitle').text('Updates from ' + (INTEGRATION[S.client] || S.client + ' API'));
                $('#lastSynced').text('Last synced ' + S.lastSynced);
            }
            $('#geoDesc').text('Rejects entries whose IP location is outside ' + S.country + '.');

            /* Status rules */
            var marketLocked = LOCKED_MARKET.indexOf(S.status) > -1;
            $('#country, #language').prop('disabled', marketLocked);
            $('#marketLock').toggle(marketLocked);
            var readOnly = READ_ONLY.indexOf(S.status) > -1;

            /* =====================================================
            ENTRY PARAMETERS
            ===================================================== */
            function addParam(k, v) {
                $('#paramTable tbody').append('<tr><td><input class="form-control form-control-sm p-key" value="' + esc(k) + '" placeholder="e.g. rid"></td>' +
                    '<td><input class="form-control form-control-sm p-val" value="' + esc(v) + '" placeholder="e.g. [RID]"></td>' +
                    '<td class="text-right"><button type="button" class="btn btn-sm action-btn btn-remove-row" title="Remove"><i class="fas fa-trash-alt"></i></button></td></tr>');
            }
            $('#addParam').on('click', function() { addParam('', ''); refresh(); });
            $(document).on('click', '.btn-remove-row', function() { $(this).closest('tr').remove(); refresh(); });

            /* =====================================================
            READ / WRITE FORM
            ===================================================== */
            function getValue(el) {
                return el.type === 'checkbox' ? el.checked : $.trim($(el).val() == null ? '' : $(el).val());
            }
            function displayValue(el, raw) {
                if (el.type === 'checkbox') { return raw ? 'On' : 'Off'; }
                if (el.tagName === 'SELECT') { var o = $(el).find('option').filter(function() { return this.value === raw; }); return o.length ? o.text() : raw; }
                return raw === '' ? '(empty)' : raw;
            }
            function snapshot() {
                var snap = {};
                $('#configForm [data-key]').each(function() {
                    var raw = getValue(this);
                    snap[$(this).data('key')] = { label: $(this).data('label'), sec: $(this).data('sec'), raw: raw, text: displayValue(this, raw), el: this };
                });
                var dev = $('input[name="devices"]:checked').map(function() { return this.value; }).get().join('');
                var names = { D: 'Desktop', M: 'Mobile', T: 'Tablet' };
                snap.devices = { label: 'Devices', sec: 'secSpecs', raw: dev, text: dev.split('').map(function(d) { return names[d]; }).join(', ') || '(none)' };
                var p = $('#paramTable tbody tr').map(function() {
                    var k = $.trim($(this).find('.p-key').val()), v = $.trim($(this).find('.p-val').val());
                    return k ? k + '=' + v : null;
                }).get().join(' & ');
                snap.params = { label: 'Entry parameters', sec: 'secUrls', raw: p, text: p || '(none)' };
                return snap;
            }
            function fillForm(src) {
                $('#configForm [data-key]').each(function() {
                    var k = $(this).data('key'), v = src[k];
                    if (k === 'language') { return; }
                    if (this.type === 'checkbox') { this.checked = !!v; } else { $(this).val(v == null ? '' : v); }
                });
                fillLanguages(src.country, src.language);
                $('input[name="devices"]').each(function() { this.checked = String(src.devices).indexOf(this.value) > -1; });
                $('#paramTable tbody').empty();
                $.each(src.params || [], function(i, p) { addParam(p[0], p[1]); });
                $('#cpiFrom').val('');
            }
            /* Turn a snapshot back into the shape fillForm() reads */
            function snapToSource(snap) {
                var src = {};
                $.each(snap, function(k, v) { src[k] = v.raw; });
                src.params = snap.params.raw ? snap.params.raw.split(' & ').map(function(x) { var i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }) : [];
                return src;
            }

            /* =====================================================
            CHANGE TRACKING
            ===================================================== */
            var baseline = null;
            function diff() {
                var now = snapshot(), out = [];
                $.each(now, function(k, v) {
                    if (baseline[k] && String(baseline[k].raw) !== String(v.raw)) { out.push({ key: k, label: v.label, sec: v.sec, from: baseline[k].text, to: v.text, el: v.el }); }
                });
                return out;
            }
            function changeItem(c) { return '<li><div class="c-label">' + esc(c.label) + '</div><del>' + esc(c.from) + '</del> → <ins>' + esc(c.to) + '</ins></li>'; }
            function refresh() {
                if (!baseline) { return; }
                var changes = diff();
                /* Field highlights */
                $('#configForm .is-changed').removeClass('is-changed');
                $('#configForm .field-changed').removeClass('field-changed');
                $('#configNav a').removeClass('changed');
                $.each(changes, function(i, c) {
                    if (c.el) {
                        $(c.el).addClass('is-changed');
                        $(c.el).closest('.form-group, .toggle-row').addClass('field-changed');
                    }
                    if (c.key === 'devices') { $('[data-group="devices"]').addClass('field-changed'); }
                    if (c.key === 'params') { $('#paramTag').parent().addClass('field-changed'); }
                    $('#configNav a[data-sec="' + c.sec + '"]').addClass('changed');
                });
                /* Effective date appears only when CPI changes */
                var cpiChanged = changes.some(function(c) { return c.key === 'cpi'; });
                $('#cpiEffective').toggleClass('show', cpiChanged);
                if (cpiChanged && !$('#cpiFrom').val()) {
                    var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
                    $('#cpiFrom').val(d.toISOString().slice(0, 16));
                }
                $('#liveUrlWarn').toggle(S.status === 'Live' && changes.some(function(c) { return c.key === 'liveUrl'; }));
                /* Dependent inputs follow their switch */
                $('[data-extra]').each(function() { $(this).toggleClass('disabled', !$('#' + $(this).data('extra')).prop('checked')); });
                /* Panel */
                $('#changeArea').html(changes.length
                    ? '<div class="small text-muted mb-1">' + changes.length + ' field' + (changes.length > 1 ? 's' : '') + ' changed</div><ul class="change-list">' + changes.map(changeItem).join('') + '</ul>'
                    : '<div class="changes-empty">No changes yet.</div>');
                $('.js-save, .js-discard').prop('disabled', !changes.length || readOnly);
                return changes;
            }
            $('#configForm').on('input change', 'input, select, textarea', refresh);
            $('#configNav').on('click', 'a', function(e) {
                e.preventDefault();
                var $t = $($(this).attr('href'));
                if ($t.length) { $('html, body').animate({ scrollTop: $t.offset().top - 70 }, 300); }
            });

            /* =====================================================
            VALIDATION & SAVE
            ===================================================== */
            function validate(changes) {
                var form = document.getElementById('configForm'), ok = true;
                var s = $('#startDate').val(), e = $('#endDate').val();
                document.getElementById('endDate').setCustomValidity(s && e && e < s ? 'End before start' : '');
                $('#liveUrl, #testUrl').each(function() {
                    var v = $.trim(this.value);
                    this.setCustomValidity(v && !/^https:\/\/\S+$/.test(v) ? 'https only' : '');
                });
                /* Required completes cannot drop below completes already collected */
                var req = parseInt($('#required').val(), 10);
                document.getElementById('required').setCustomValidity(req && req < S.completes ? 'below completes' : '');
                $('#requiredError').text(req && req < S.completes ? 'This survey already has ' + S.completes.toLocaleString() + ' completes.' : 'Enter the number of completes.');
                var cpiFrom = document.getElementById('cpiFrom');
                cpiFrom.setCustomValidity(changes.some(function(c) { return c.key === 'cpi'; }) && !cpiFrom.value ? 'required' : '');
                if (!form.checkValidity()) { ok = false; }
                var hasDevice = $('input[name="devices"]:checked').length > 0;
                $('#deviceError').toggle(!hasDevice);
                if (!hasDevice) { ok = false; }
                $(form).addClass('was-validated');
                var note = $.trim($('#versionNote').val());
                $('#versionNote').toggleClass('is-invalid', !note);
                if (!note) { ok = false; }
                return ok;
            }
            $('.js-save').on('click', function() {
                var changes = refresh();
                if (!changes.length) { return; }
                if (!validate(changes)) {
                    var $first = $('#configForm :invalid').first();
                    if ($first.length) { $('html, body').animate({ scrollTop: $first.closest('.card').offset().top - 80 }, 300); }
                    else { $('#versionNote').focus(); }
                    return;
                }
                $('#saveModalTitle').text('Save Configuration v' + (S.version + 1));
                $('#saveModalIntro').html('Save <strong>' + changes.length + '</strong> change' + (changes.length > 1 ? 's' : '') + ' to <strong>' + esc(S.name) + '</strong> (' + S.id + ')?');
                $('#saveModalList').html(changes.map(changeItem).join(''));
                var warn = [];
                if (S.status === 'Live') { warn.push('This survey is Live. Changes apply to new entries straight away.'); }
                if (changes.some(function(c) { return c.key === 'cpi'; })) { warn.push('New CPI applies from ' + $('#cpiFrom').val().replace('T', ' ') + '.'); }
                $('#saveModalWarn').html(warn.length ? '<div class="alert alert-warning mb-0" style="border:1px solid #e5eaf0;font-size:11px;"><i class="fas fa-info-circle mr-1"></i> ' + warn.map(esc).join('<br>') + '</div>' : '');
                $('#saveModal').modal('show');
            });
            $('#confirmSave').on('click', function() {
                var changes = diff();
                /*
                * DEMO ONLY. In production:
                *
                * PUT /api/surveys/{id}/configuration
                * {
                *     version: <current version>,        // reject if someone else saved first
                *     changes: { field: newValue, ... },
                *     cpi_effective_from: "...",         // when CPI changed
                *     note: "..."
                * }
                *
                * Backend must:
                * - enforce RBAC (Survey.Edit)
                * - re-validate and apply status rules (locked market, read-only states)
                * - store an effective-dated CPI record
                * - create configuration version N+1 and an audit record
                * - push changed settings to the router and allocated suppliers
                */
                S.version += 1;
                baseline = snapshot();
                $('#versionNote').val('').removeClass('is-invalid');
                $('#configForm').removeClass('was-validated');
                $('#versionPill').text('v' + S.version);
                $('#saveModal').modal('hide');
                $('#saveFlash').html('<i class="fas fa-check-circle mr-1"></i> Saved as v' + S.version + ' (' + changes.length + ' change' + (changes.length > 1 ? 's' : '') + ').').stop(true).fadeIn(150).delay(4000).fadeOut(400);
                refresh();
            });
            $('.js-discard').on('click', function() {
                if (!confirm('Discard all unsaved changes?')) { return; }
                fillForm(snapToSource(baseline));
                $('#versionNote').val('').removeClass('is-invalid');
                $('#configForm').removeClass('was-validated');
                $('#deviceError').hide();
                refresh();
            });
            $('#syncNow').on('click', function() {
                /* DEMO ONLY. In production: POST /api/surveys/{id}/sync */
                var $b = $(this).prop('disabled', true).html('<i class="fas fa-spinner fa-spin"></i> Syncing');
                setTimeout(function() {
                    var d = new Date(), pad = function(n) { return ('0' + n).slice(-2); };
                    $('#lastSynced').text('Last synced ' + d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' · no partner changes');
                    $b.prop('disabled', false).html('<i class="fas fa-sync-alt"></i> Sync Now');
                }, 800);
            });
            /* Warn before leaving with unsaved changes */
            $(window).on('beforeunload', function() { if (baseline && diff().length) { return 'You have unsaved changes.'; } });

            /* =====================================================
            INIT
            ===================================================== */
            fillForm(S);
            $('#versionPill').text('v' + S.version);
            if (readOnly) {
                $('#configForm').find('input, select, textarea, button').prop('disabled', true);
            }
            baseline = snapshot();
            refresh();
            if (readOnly) { $('#changeArea').html('<div class="changes-empty"><i class="fas fa-lock mr-1"></i> ' + S.status + ' surveys are read-only. Reopen is not part of the lifecycle, so clone the survey to run it again.</div>'); }
        });
    </script>

<?php include("../footer.php") ?>
