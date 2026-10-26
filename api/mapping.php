<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">
        <!-- CONTENT HEADER -->
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">API Mapping</h3> </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>dashboard.php">Home</a> </li>
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>api-integrations/integration-list.php">API Integrations</a> </li>
                        <li class="breadcrumb-item active">Mapping</li>
                    </ol>
                </div>
            </div>
        </section>
        <div class="content">
            <!-- PAGE CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-3 mapping-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="d-flex align-items-center">
                        <div class="section-icon purple"> <i class="fas fa-random"></i> </div>
                        <div>
                            <h6 class="page-context-title mb-0">
                                Partner Mapping Management
                                <span class="status-pill success ml-2">
                                    Mapping Engine Active
                                </span>
                            </h6>
                            <div class="page-context-meta"> External Partner Values ↔ HBG Standardized Data Model </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <button type="button" id="validateMappings" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-check-double"></i> Validate </button>
                        <button type="button" id="exportMappings" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-download"></i> Export </button>
                        <button type="button" id="addMapping" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-plus"></i> Add Mapping </button>
                    </div>
                </div>
            </div>
            <!-- FILTERS -->
            <div class="card payslip-card position-relative flex-fill p-3 filter-card">
                <div class="card-body p-0">
                    <div class="row align-items-end">
                        <div class="col-xl-3 col-md-6 mb-3 mb-xl-0">
                            <label class="filter-label">Integration</label>
                            <select id="integrationFilter" class="form-control select2">
                                <option value="">All Integrations</option>
                                <option value="INT-000041">Insight Research API</option>
                                <option value="INT-000124">Panel Network Supply API</option>
                                <option value="INT-000052">Global Consumer Exchange</option>
                                <option value="INT-000131">SampleConnect API</option>
                                <option value="INT-000063">NorthStar Demand API</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-3 mb-3 mb-xl-0">
                            <label class="filter-label">Mapping Type</label>
                            <select id="mappingTypeFilter" class="custom-select">
                                <option value="">All Types</option>
                                <option>Country</option>
                                <option>Language</option>
                                <option>Qualification</option>
                                <option>Answer</option>
                                <option>Device</option>
                                <option>Status</option>
                                <option>Termination Reason</option>
                                <option>Survey</option>
                                <option>Quota</option>
                                <option>Currency</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-3 mb-3 mb-xl-0">
                            <label class="filter-label">Direction</label>
                            <select id="directionFilter" class="custom-select">
                                <option value="">All Directions</option>
                                <option value="Inbound">Inbound</option>
                                <option value="Outbound">Outbound</option>
                                <option value="Bidirectional">Bidirectional</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-4 mb-3 mb-xl-0">
                            <label class="filter-label">Validation Status</label>
                            <select id="validationFilter" class="custom-select">
                                <option value="">All Validation</option>
                                <option value="Valid">Valid</option>
                                <option value="Unmapped">Unmapped</option>
                                <option value="Conflict">Conflict</option>
                                <option value="Invalid">Invalid</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-4 mb-3 mb-xl-0">
                            <label class="filter-label">Mapping Status</label>
                            <select id="statusFilter" class="custom-select">
                                <option value="">All Statuses</option>
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>
                        <div class="col-xl-1 col-md-4">
                            <button type="button" id="resetMappingFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-undo"></i> Reset </button>
                        </div>
                    </div>
                </div>
            </div>
            <!-- KPI SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Total Mappings</div>
                            <div class="summary-value">2,846</div>
                            <div class="summary-change">Across active integrations</div>
                            <div class="summary-icon purple"> <i class="fas fa-project-diagram"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Valid Mappings</div>
                            <div class="summary-value">2,781</div>
                            <div class="summary-change green">97.7% validated</div>
                            <div class="summary-icon green"> <i class="fas fa-check-circle"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Unmapped Values</div>
                            <div class="summary-value">42</div>
                            <div class="summary-change warning">Require mapping review</div>
                            <div class="summary-icon warning"> <i class="fas fa-question-circle"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Mapping Conflicts</div>
                            <div class="summary-value">23</div>
                            <div class="summary-change warning">Conflicts / invalid values</div>
                            <div class="summary-icon danger"> <i class="fas fa-exclamation-triangle"></i> </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- MAPPING COVERAGE -->
            <div class="row">
                <div class="col-xl-8">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon purple"> <i class="fas fa-chart-bar"></i> </div>
                                <div>
                                    <h3 class="card-title">Mapping Coverage by Type</h3>
                                    <div class="section-subtitle"> Validated mappings across standardized data categories </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="mapping-chart">
                                <canvas id="mappingCoverageChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-4">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-chart-pie"></i> </div>
                                <div>
                                    <h3 class="card-title">Validation Distribution</h3>
                                    <div class="section-subtitle"> Overall mapping health </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="mapping-doughnut">
                                <canvas id="mappingStatusChart"></canvas>
                            </div>
                            <div class="mt-3">
                                <div class="legend-row"> <span><i class="legend-dot" style="background:#49ae9c"></i> Valid</span> <strong>2,781</strong> </div>
                                <div class="legend-row"> <span><i class="legend-dot" style="background:#f5c518"></i> Unmapped</span> <strong>42</strong> </div>
                                <div class="legend-row"> <span><i class="legend-dot" style="background:#e05260"></i> Conflict / Invalid</span> <strong>23</strong> </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- MAPPING DIRECTORY -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon"> <i class="fas fa-list-alt"></i> </div>
                            <div>
                                <h3 class="card-title">Partner Mapping Directory</h3>
                                <div class="section-subtitle"> External-to-HBG value associations and validation status </div>
                            </div>
                        </div> <span class="text-muted" style="font-size:10px;">
                            Versioned & auditable
                        </span> </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-5">
                            <div class="input-group input-group-md search-box">
                                <input id="mappingSearch" class="form-control" placeholder="Search mapping ID, external value, HBG value..."> <span class="input-group-append">
                                    <button type="button" id="mappingSearchBtn"
                                            class="btn btn-outline-theme btn-sm">
                                        <i class="fas fa-search"></i>
                                    </button>
                                </span> </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="mappingTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>Mapping ID</th>
                                <th>Integration</th>
                                <th>Type</th>
                                <th>External Key</th>
                                <th>External Value</th>
                                <th>HBG Value</th>
                                <th>Direction</th>
                                <th>Version</th>
                                <th>Effective Date</th>
                                <th>Status</th>
                                <th>Validation</th>
                                <th>Modified By</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <div class="table-title">MAP-000841</div>
                                </td>
                                <td>
                                    <div class="table-title">Insight Research API</div>
                                    <div class="sub-value">INT-000041</div>
                                </td>
                                <td>Country</td>
                                <td>country_code</td>
                                <td>US</td>
                                <td>
                                    <div class="table-title">United States</div>
                                    <div class="sub-value">HBG-US</div>
                                </td>
                                <td>Inbound</td>
                                <td>v1.2</td>
                                <td data-order="2026-09-01">Sep 01, 2026</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td><span class="validation-status valid"><i class="fas fa-check-circle"></i> Valid</span></td>
                                <td>Ryan Brooks</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn edit-mapping" title="Edit Mapping"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12px"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">MAP-000842</div>
                                </td>
                                <td>
                                    <div class="table-title">Insight Research API</div>
                                    <div class="sub-value">INT-000041</div>
                                </td>
                                <td>Language</td>
                                <td>locale</td>
                                <td>en-US</td>
                                <td>
                                    <div class="table-title">English (United States)</div>
                                    <div class="sub-value">en-US</div>
                                </td>
                                <td>Inbound</td>
                                <td>v1.0</td>
                                <td data-order="2026-09-01">Sep 01, 2026</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td><span class="validation-status valid"><i class="fas fa-check-circle"></i> Valid</span></td>
                                <td>Ryan Brooks</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn edit-mapping" title="Edit Mapping"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12px"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">MAP-000843</div>
                                </td>
                                <td>
                                    <div class="table-title">Global Consumer Exchange</div>
                                    <div class="sub-value">INT-000052</div>
                                </td>
                                <td>Status</td>
                                <td>response_status</td>
                                <td>10</td>
                                <td>
                                    <div class="table-title">COMPLETE</div>
                                    <div class="sub-value">HBG Standard Status</div>
                                </td>
                                <td>Inbound</td>
                                <td>v2.1</td>
                                <td data-order="2026-08-15">Aug 15, 2026</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td><span class="validation-status valid"><i class="fas fa-check-circle"></i> Valid</span></td>
                                <td>Maya Singh</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn edit-mapping" title="Edit Mapping"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12px"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">MAP-000844</div>
                                </td>
                                <td>
                                    <div class="table-title">Panel Network Supply API</div>
                                    <div class="sub-value">INT-000124</div>
                                </td>
                                <td>Qualification</td>
                                <td>question_id</td>
                                <td>Q_GENDER</td>
                                <td>
                                    <div class="table-title">QUAL_GENDER</div>
                                    <div class="sub-value">Gender</div>
                                </td>
                                <td>Bidirectional</td>
                                <td>v1.3</td>
                                <td data-order="2026-09-10">Sep 10, 2026</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td><span class="validation-status valid"><i class="fas fa-check-circle"></i> Valid</span></td>
                                <td>Maya Singh</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn edit-mapping" title="Edit Mapping"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12px"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">MAP-000845</div>
                                </td>
                                <td>
                                    <div class="table-title">Panel Network Supply API</div>
                                    <div class="sub-value">INT-000124</div>
                                </td>
                                <td>Answer</td>
                                <td>answer_id</td>
                                <td>G_M</td>
                                <td>
                                    <div class="table-title">GENDER_MALE</div>
                                    <div class="sub-value">QUAL_GENDER</div>
                                </td>
                                <td>Bidirectional</td>
                                <td>v1.1</td>
                                <td data-order="2026-09-10">Sep 10, 2026</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td><span class="validation-status valid"><i class="fas fa-check-circle"></i> Valid</span></td>
                                <td>Maya Singh</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn edit-mapping" title="Edit Mapping"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12px"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">MAP-000846</div>
                                </td>
                                <td>
                                    <div class="table-title">SampleConnect API</div>
                                    <div class="sub-value">INT-000131</div>
                                </td>
                                <td>Termination Reason</td>
                                <td>exit_reason</td>
                                <td>QF_01</td>
                                <td>
                                    <div class="table-title">QUOTA_FULL</div>
                                    <div class="sub-value">HBG Termination Reason</div>
                                </td>
                                <td>Inbound</td>
                                <td>v1.0</td>
                                <td data-order="2026-09-15">Sep 15, 2026</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td><span class="validation-status valid"><i class="fas fa-check-circle"></i> Valid</span></td>
                                <td>Chris Taylor</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn edit-mapping" title="Edit Mapping"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12px"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">MAP-000847</div>
                                </td>
                                <td>
                                    <div class="table-title">Global Consumer Exchange</div>
                                    <div class="sub-value">INT-000052</div>
                                </td>
                                <td>Qualification</td>
                                <td>qualification_id</td>
                                <td>Q_984</td>
                                <td>
                                    <div class="table-title">—</div>
                                    <div class="sub-value">No HBG match</div>
                                </td>
                                <td>Inbound</td>
                                <td>v1.0</td>
                                <td data-order="2026-10-10">Oct 10, 2026</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td><span class="validation-status unmapped"><i class="fas fa-question-circle"></i> Unmapped</span></td>
                                <td>System</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn edit-mapping" title="Resolve Mapping"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12px"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">MAP-000848</div>
                                </td>
                                <td>
                                    <div class="table-title">NorthStar Demand API</div>
                                    <div class="sub-value">INT-000063</div>
                                </td>
                                <td>Status</td>
                                <td>status_code</td>
                                <td>1</td>
                                <td>
                                    <div class="table-title">COMPLETE</div>
                                    <div class="sub-value">Conflicting active mapping</div>
                                </td>
                                <td>Inbound</td>
                                <td>v2.0</td>
                                <td data-order="2026-10-08">Oct 08, 2026</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td><span class="validation-status conflict"><i class="fas fa-exclamation-triangle"></i> Conflict</span></td>
                                <td>System</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn edit-mapping" title="Resolve Conflict"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12px"> </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <!-- VALIDATION EXCEPTIONS -->
            <div class="row">
                <div class="col-lg-7">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon orange"> <i class="fas fa-exclamation-triangle"></i> </div>
                                <div>
                                    <h3 class="card-title">Mapping Validation Exceptions</h3>
                                    <div class="section-subtitle"> Unmapped values and conflicting mapping definitions </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="exception-item">
                                <div class="recent-icon orange"> <i class="fas fa-question-circle"></i> </div>
                                <div class="flex-fill">
                                    <div class="table-title">Unmapped qualification Q_984</div>
                                    <div class="exception-text"> No valid HBG qualification exists for the external qualification code. </div>
                                    <div class="sub-value">INT-000052 • MAP-000847</div>
                                </div> <span class="status-badge badge-warning-soft">Unmapped</span> </div>
                            <div class="exception-item">
                                <div class="recent-icon badge-danger-soft"> <i class="fas fa-exclamation-triangle"></i> </div>
                                <div class="flex-fill">
                                    <div class="table-title">Conflicting status mapping</div>
                                    <div class="exception-text"> External status code 1 has conflicting active HBG mappings. </div>
                                    <div class="sub-value">INT-000063 • MAP-000848</div>
                                </div> <span class="status-badge badge-danger-soft">Conflict</span> </div>
                            <div class="exception-item">
                                <div class="recent-icon orange"> <i class="fas fa-list-alt"></i> </div>
                                <div class="flex-fill">
                                    <div class="table-title">Invalid answer mapping</div>
                                    <div class="exception-text"> An external answer is associated with an incompatible qualification. </div>
                                    <div class="sub-value">INT-000124 • Answer validation</div>
                                </div> <span class="status-badge badge-warning-soft">Invalid</span> </div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-5">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-shield-alt"></i> </div>
                                <div>
                                    <h3 class="card-title">Mapping Governance</h3>
                                    <div class="section-subtitle"> Standardization and change controls </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="legend-row"> <span>HBG Master Data Validation</span> <strong class="positive">Required</strong> </div>
                            <div class="legend-row"> <span>Duplicate Mapping Detection</span> <strong class="positive">Enabled</strong> </div>
                            <div class="legend-row"> <span>Mapping Version History</span> <strong class="positive">Enabled</strong> </div>
                            <div class="legend-row"> <span>Effective Date Tracking</span> <strong class="positive">Enabled</strong> </div>
                            <div class="legend-row"> <span>Change Reason</span> <strong>Required</strong> </div>
                            <div class="legend-row"> <span>Audit Logging</span> <strong class="positive">Enabled</strong> </div>
                            <div class="info-message mt-3"> <i class="fas fa-info-circle"></i> Partner-specific mapping values must translate into HBG-standard values without modifying the platform's core business logic. </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- MAPPING AUDIT HISTORY -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"> <i class="fas fa-history"></i> </div>
                        <div>
                            <h3 class="card-title">Mapping Change History</h3>
                            <div class="section-subtitle"> Versioned mapping configuration and audit events </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="mappingHistoryTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>Date / Time</th>
                                <th>Mapping ID</th>
                                <th>Integration</th>
                                <th>Action</th>
                                <th>Previous Value</th>
                                <th>New Value</th>
                                <th>Version</th>
                                <th>Changed By</th>
                                <th>Correlation ID</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td data-order="2026-10-10 10:42">Oct 10, 2026
                                    <div class="sub-value">10:42 AM</div>
                                </td>
                                <td>MAP-000847</td>
                                <td>INT-000052</td>
                                <td>Unmapped value detected</td>
                                <td>—</td>
                                <td>Q_984</td>
                                <td>v1.0</td>
                                <td>System</td>
                                <td>COR-89F312</td>
                            </tr>
                            <tr>
                                <td data-order="2026-10-08 09:18">Oct 08, 2026
                                    <div class="sub-value">09:18 AM</div>
                                </td>
                                <td>MAP-000848</td>
                                <td>INT-000063</td>
                                <td>Mapping conflict detected</td>
                                <td>TERMINATE</td>
                                <td>COMPLETE</td>
                                <td>v2.0</td>
                                <td>System</td>
                                <td>COR-89F041</td>
                            </tr>
                            <tr>
                                <td data-order="2026-09-15 14:36">Sep 15, 2026
                                    <div class="sub-value">02:36 PM</div>
                                </td>
                                <td>MAP-000846</td>
                                <td>INT-000131</td>
                                <td>Mapping updated</td>
                                <td>QF</td>
                                <td>QUOTA_FULL</td>
                                <td>v1.0</td>
                                <td>Chris Taylor</td>
                                <td>COR-884FE1</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
    <!-- ADD / EDIT MAPPING MODAL -->
    <div class="modal fade" id="mappingModal" tabindex="-1" role="dialog" aria-labelledby="mappingModalTitle" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-scrollable" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="mappingModalTitle">Add Mapping</h5>
                        <div class="modal-subtitle"> Configure external-to-HBG standardized value mapping </div>
                    </div>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close"> <span aria-hidden="true">&times;</span> </button>
                </div>
                <div class="modal-body">
                    <form id="mappingForm" novalidate>
                        <input type="hidden" id="mappingId">
                        <div class="row">
                            <div class="col-md-6 form-group">
                                <label class="form-label">Integration <span class="required">*</span></label>
                                <select id="mappingIntegration" class="form-control select2-modal" required>
                                    <option value="">Select Integration</option>
                                    <option value="INT-000041">Insight Research API</option>
                                    <option value="INT-000124">Panel Network Supply API</option>
                                    <option value="INT-000052">Global Consumer Exchange</option>
                                    <option value="INT-000131">SampleConnect API</option>
                                    <option value="INT-000063">NorthStar Demand API</option>
                                </select>
                            </div>
                            <div class="col-md-6 form-group">
                                <label class="form-label">Mapping Type <span class="required">*</span></label>
                                <select id="mappingType" class="custom-select" required>
                                    <option value="">Select Mapping Type</option>
                                    <option>Country</option>
                                    <option>Language</option>
                                    <option>Qualification</option>
                                    <option>Answer</option>
                                    <option>Device</option>
                                    <option>Status</option>
                                    <option>Termination Reason</option>
                                    <option>Survey</option>
                                    <option>Quota</option>
                                    <option>Currency</option>
                                </select>
                            </div>
                            <div class="col-md-6 form-group">
                                <label class="form-label">External Key <span class="required">*</span></label>
                                <input id="externalKey" class="form-control" placeholder="e.g. response_status" required> </div>
                            <div class="col-md-6 form-group">
                                <label class="form-label">External Value <span class="required">*</span></label>
                                <input id="externalValue" class="form-control" placeholder="e.g. 10" required> </div>
                            <div class="col-md-6 form-group">
                                <label class="form-label">HBG Standard Value <span class="required">*</span></label>
                                <select id="hbgValue" class="form-control select2-modal" required>
                                    <option value="">Select HBG Value</option>
                                </select> <small class="form-help">
                                    Options are based on the selected HBG master-data category.
                                </small> </div>
                            <div class="col-md-6 form-group">
                                <label class="form-label">HBG Entity ID</label>
                                <input id="hbgEntityId" class="form-control readonly-field" readonly placeholder="Auto-selected from HBG master"> </div>
                            <div class="col-md-4 form-group">
                                <label class="form-label">Direction <span class="required">*</span></label>
                                <select id="mappingDirection" class="custom-select">
                                    <option>Inbound</option>
                                    <option>Outbound</option>
                                    <option>Bidirectional</option>
                                </select>
                            </div>
                            <div class="col-md-4 form-group">
                                <label class="form-label">Version</label>
                                <input id="mappingVersion" class="form-control" value="v1.0"> </div>
                            <div class="col-md-4 form-group">
                                <label class="form-label">Effective Date</label>
                                <input type="date" id="mappingEffectiveDate" class="form-control"> </div>
                            <div class="col-md-6 form-group">
                                <label class="form-label">Mapping Status</label>
                                <select id="mappingStatus" class="custom-select">
                                    <option>Active</option>
                                    <option>Inactive</option>
                                </select>
                            </div>
                            <div class="col-md-6 form-group">
                                <label class="form-label">Validation Status</label>
                                <input id="mappingValidation" class="form-control readonly-field" value="Pending Validation" readonly> </div>
                            <div class="col-12 form-group mb-0">
                                <label class="form-label">Change Reason</label>
                                <textarea id="mappingReason" class="form-control textarea-control" rows="3" placeholder="Reason for mapping creation or modification"></textarea>
                            </div>
                        </div>
                    </form>
                    <div class="info-message mt-3"> <i class="fas fa-info-circle"></i> Mapping validation should check HBG master-data compatibility, duplicate mappings, conflicting direction rules and effective dates before activation. </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal">Cancel</button>
                    <button type="button" id="saveMapping" class="btn btn-primary border-radius btn-sm"> <i class="far fa-save"></i> Save Mapping </button>
                </div>
            </div>
        </div>
    </div>
    
    <script>
        $(document).ready(function() {
            'use strict';
            /* SELECT2 */
            
            $('.select2-modal').select2({
                width: '100%',
                dropdownParent: $('#mappingModal')
            });
            /* MAPPING DATATABLE */
            var mappingTable = $('#mappingTable').DataTable({
                pageLength: 10,
                autoWidth: false,
                scrollX: true,
                responsive: false,
                order: [
                    [0, 'asc']
                ],
                columnDefs: [{
                    targets: 12,
                    orderable: false,
                    searchable: false
                }],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    lengthMenu: 'Show _MENU_ mappings',
                    info: 'Showing _START_ to _END_ of _TOTAL_ mappings',
                    zeroRecords: 'No matching mappings found'
                }
            });
            /* HISTORY DATATABLE */
            $('#mappingHistoryTable').DataTable({
                pageLength: 5,
                autoWidth: false,
                scrollX: true,
                responsive: false,
                order: [
                    [0, 'desc']
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    lengthMenu: 'Show _MENU_ mappings',
                    info: 'Showing _START_ to _END_ of _TOTAL_ mappings',
                    zeroRecords: 'No matching mappings found'
                }
            });
            /* SEARCH */
            $('#mappingSearch').on('keyup', function() {
                mappingTable.search(this.value).draw();
            });
            $('#mappingSearchBtn').on('click', function() {
                mappingTable.search($('#mappingSearch').val()).draw();
            });
            /* FILTERS */
            function exactFilter(column, value) {
                var escaped = $.fn.dataTable.util.escapeRegex(value || '');
                mappingTable.column(column).search(escaped ? '^' + escaped + '$' : '', true, false).draw();
            }
            $('#integrationFilter').on('change', function() {
                mappingTable.column(1).search($(this).val()).draw();
            });
            $('#mappingTypeFilter').on('change', function() {
                exactFilter(2, $(this).val());
            });
            $('#directionFilter').on('change', function() {
                exactFilter(6, $(this).val());
            });
            $('#validationFilter').on('change', function() {
                exactFilter(10, $(this).val());
            });
            $('#statusFilter').on('change', function() {
                exactFilter(9, $(this).val());
            });
            $('#resetMappingFilters').on('click', function() {
                $('#integrationFilter').val('').trigger('change');
                $('#mappingTypeFilter').val('');
                $('#directionFilter').val('');
                $('#validationFilter').val('');
                $('#statusFilter').val('');
                $('#mappingSearch').val('');
                mappingTable.search('').columns().search('').draw();
            });
            /* CHARTS */
            new Chart(document.getElementById('mappingCoverageChart'), {
                type: 'bar',
                data: {
                    labels: ['Country', 'Language', 'Qualification', 'Answer', 'Status', 'Termination', 'Device', 'Survey', 'Quota', 'Currency'],
                    datasets: [{
                        label: 'Mappings',
                        data: [
                            184, 142, 428, 862, 286,
                            214, 96, 312, 224, 98
                        ],
                        backgroundColor: '#202654',
                        borderRadius: 4,
                        maxBarThickness: 14
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        },
                        x: {
                            grid: {
                                display: false
                            }
                        }
                    }
                }
            });
            new Chart(document.getElementById('mappingStatusChart'), {
                type: 'doughnut',
                data: {
                    labels: ['Valid', 'Unmapped', 'Conflict / Invalid'],
                    datasets: [{
                        data: [
                            2781,
                            42,
                            23
                        ],
                        backgroundColor: ['#49ae9c', '#f5c518', '#e05260'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '68%',
                    plugins: {
                        legend: {
                            display: false
                        }
                    }
                }
            });
            /* HBG MASTER DATA OPTIONS */
            var hbgMasterData = {
                Country: [{
                    id: 'HBG-US',
                    text: 'United States'
                }, {
                    id: 'HBG-GB',
                    text: 'United Kingdom'
                }, {
                    id: 'HBG-CA',
                    text: 'Canada'
                }, {
                    id: 'HBG-IN',
                    text: 'India'
                }],
                Language: [{
                    id: 'en-US',
                    text: 'English (United States)'
                }, {
                    id: 'en-GB',
                    text: 'English (United Kingdom)'
                }, {
                    id: 'de-DE',
                    text: 'German (Germany)'
                }],
                Qualification: [{
                    id: 'QUAL_AGE',
                    text: 'Age'
                }, {
                    id: 'QUAL_GENDER',
                    text: 'Gender'
                }, {
                    id: 'QUAL_INCOME',
                    text: 'Income'
                }],
                Answer: [{
                    id: 'GENDER_MALE',
                    text: 'Gender - Male'
                }, {
                    id: 'GENDER_FEMALE',
                    text: 'Gender - Female'
                }, {
                    id: 'GENDER_OTHER',
                    text: 'Gender - Other'
                }],
                Device: [{
                    id: 'DEVICE_DESKTOP',
                    text: 'Desktop'
                }, {
                    id: 'DEVICE_MOBILE',
                    text: 'Mobile'
                }, {
                    id: 'DEVICE_TABLET',
                    text: 'Tablet'
                }],
                Status: [{
                    id: 'COMPLETE',
                    text: 'Complete'
                }, {
                    id: 'TERMINATE',
                    text: 'Terminate'
                }, {
                    id: 'QUOTA_FULL',
                    text: 'Quota Full'
                }, {
                    id: 'SECURITY_TERMINATE',
                    text: 'Security Terminate'
                }],
                'Termination Reason': [{
                    id: 'QUALIFICATION_FAILURE',
                    text: 'Qualification Failure'
                }, {
                    id: 'QUOTA_FULL',
                    text: 'Quota Full'
                }, {
                    id: 'SECURITY_FAILURE',
                    text: 'Security Failure'
                }, {
                    id: 'TECHNICAL_FAILURE',
                    text: 'Technical Failure'
                }],
                Survey: [{
                    id: 'SUR-004812',
                    text: 'Consumer Technology Study'
                }, {
                    id: 'SUR-004819',
                    text: 'Smart Home Adoption'
                }],
                Quota: [{
                    id: 'QTA-00412',
                    text: 'Total Completes'
                }, {
                    id: 'QTA-00413',
                    text: 'Female 25-44'
                }],
                Currency: [{
                    id: 'USD',
                    text: 'US Dollar'
                }, {
                    id: 'GBP',
                    text: 'Pound Sterling'
                }, {
                    id: 'EUR',
                    text: 'Euro'
                }]
            };

            function loadHbgValues(type, selectedValue) {
                var values = hbgMasterData[type] || [];
                var $select = $('#hbgValue');
                $select.empty();
                $select.append(new Option('Select HBG Value', '', true, true));
                values.forEach(function(item) {
                    $select.append(new Option(item.text, item.id));
                });
                $select.val(selectedValue || '').trigger('change');
            }
            $('#mappingType').on('change', function() {
                loadHbgValues($(this).val());
                $('#mappingValidation').val('Pending Validation');
            });
            $('#hbgValue').on('change', function() {
                $('#hbgEntityId').val($(this).val() || '');
            });
            /* ADD MAPPING */
            $('#addMapping').on('click', function() {
                $('#mappingForm')[0].reset();
                $('#mappingId').val('');
                $('#mappingIntegration').val('').trigger('change');
                $('#mappingType').val('').trigger('change');
                $('#mappingModalTitle').text('Add Mapping');
                $('#mappingValidation').val('Pending Validation');
                $('#mappingModal').modal('show');
            });
            /* EDIT MAPPING */
            $('#mappingTable').on('click', '.edit-mapping', function() {
                var cells = $(this).closest('tr').find('td');
                var id = cells.eq(0).text().trim();
                var integration = cells.eq(1).find('.sub-value').text().trim();
                var type = cells.eq(2).text().trim();
                var externalKey = cells.eq(3).text().trim();
                var externalValue = cells.eq(4).text().trim();
                var hbgValue = cells.eq(5).find('.sub-value').text().trim();
                $('#mappingForm')[0].reset();
                $('#mappingId').val(id);
                $('#mappingModalTitle').text('Edit Mapping — ' + id);
                $('#mappingIntegration').val(integration).trigger('change');
                $('#mappingType').val(type);
                loadHbgValues(type);
                $('#externalKey').val(externalKey);
                $('#externalValue').val(externalValue);
                $('#mappingDirection').val(cells.eq(6).text().trim());
                $('#mappingVersion').val(cells.eq(7).text().trim());
                $('#mappingEffectiveDate').val(cells.eq(8).attr('data-order'));
                $('#mappingStatus').val(cells.eq(9).text().trim());
                $('#mappingValidation').val(cells.eq(10).text().trim());
                /*
                * In production, load the exact HBG Entity ID from backend.
                * Table display labels are not authoritative identifiers.
                */
                $('#mappingModal').modal('show');
            });
            /* SAVE MAPPING */
            $('#saveMapping').on('click', function() {
                var integration = $('#mappingIntegration').val();
                var type = $('#mappingType').val();
                var externalKey = $.trim($('#externalKey').val());
                var externalValue = $.trim($('#externalValue').val());
                var hbgValue = $('#hbgValue').val();
                var reason = $.trim($('#mappingReason').val());
                if(!integration || !type || !externalKey || !externalValue || !hbgValue) {
                    alert('Please complete all required mapping fields.');
                    return;
                }
                if($('#mappingId').val() && !reason) {
                    alert('A change reason is required when updating a mapping.');
                    return;
                }
                var payload = {
                    mappingId: $('#mappingId').val() || null,
                    integrationId: integration,
                    mappingType: type,
                    externalKey: externalKey,
                    externalValue: externalValue,
                    hbgEntityId: hbgValue,
                    direction: $('#mappingDirection').val(),
                    version: $('#mappingVersion').val(),
                    effectiveDate: $('#mappingEffectiveDate').val(),
                    status: $('#mappingStatus').val(),
                    reason: reason
                };
                console.log('Mapping payload (prototype):', payload);
                alert('Mapping validated locally. Backend must check duplicates, conflicts and master data before saving.');
                $('#mappingModal').modal('hide');
            });
            /* VALIDATE MAPPINGS */
            $('#validateMappings').on('click', function() {
                /*
                * Actual validation should execute server-side against:
                * - HBG master data
                * - Integration-specific mappings
                * - Direction rules
                * - Effective dates
                * - Duplicate external keys
                * - Answer-to-qualification compatibility
                */
                alert('Demo mode: connect the Mapping Validation API to validate all selected records.');
            });
            /* EXPORT */
            $('#exportMappings').on('click', function() {
                var rows = [
                    ['Mapping ID', 'Integration', 'Type', 'External Key', 'External Value', 'HBG Value', 'Direction', 'Version', 'Effective Date', 'Status', 'Validation', 'Modified By']
                ];
                mappingTable.rows({
                    search: 'applied'
                }).every(function() {
                    var row = [];
                    $(this.node()).find('td').slice(0, 12).each(function() {
                        row.push($(this).text().replace(/\s+/g, ' ').trim());
                    });
                    rows.push(row);
                });

                function csvCell(value) {
                    value = String(value);
                    if(/^\s*[=+\-@]/.test(value)) {
                        value = "'" + value;
                    }
                    return '"' + value.replace(/"/g, '""') + '"';
                }
                var csv = rows.map(function(row) {
                    return row.map(csvCell).join(',');
                }).join('\r\n');
                var blob = new Blob(['\uFEFF' + csv], {
                    type: 'text/csv;charset=utf-8;'
                });
                var url = URL.createObjectURL(blob);
                var link = document.createElement('a');
                link.href = url;
                link.download = 'hbg-partner-mappings.csv';
                document.body.appendChild(link);
                link.click();
                link.remove();
                setTimeout(function() {
                    URL.revokeObjectURL(url);
                }, 1000);
            });
        });
    </script>

<?php include("../footer.php") ?>
