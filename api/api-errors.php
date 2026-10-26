<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">
        <!-- CONTENT HEADER -->
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">API Errors</h3> </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>dashboard.php">Home</a> </li>
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>api-integrations/integration-list.php">API Integrations</a> </li>
                        <li class="breadcrumb-item active">API Errors</li>
                    </ol>
                </div>
            </div>
        </section>
        <div class="content">
            <!-- PAGE CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-3 integration-context">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="d-flex align-items-center">
                        <div class="section-icon purple"> <i class="fas fa-exclamation-triangle"></i> </div>
                        <div>
                            <h6 class="page-context-title mb-0">
                                API Error Monitoring
                                <span class="status-pill success ml-2">Monitoring Active</span>
                            </h6>
                            <div class="page-context-meta"> Authentication • Timeouts • Mapping • Webhooks • Routing • System Failures </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <button type="button" id="refreshErrors" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-sync-alt"></i> Refresh </button>
                        <button type="button" id="exportErrors" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-download"></i> Export Errors </button>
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
                                <option value="INT-000063">NorthStar Demand API</option>
                                <option value="INT-000131">SampleConnect API</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-3 mb-3 mb-xl-0">
                            <label class="filter-label">Error Category</label>
                            <select id="categoryFilter" class="custom-select">
                                <option value="">All Categories</option>
                                <option value="Authentication">Authentication</option>
                                <option value="Timeout">Timeout</option>
                                <option value="Mapping">Mapping</option>
                                <option value="Webhook">Webhook</option>
                                <option value="Routing">Routing</option>
                                <option value="Rate Limit">Rate Limit</option>
                                <option value="Invalid Payload">Invalid Payload</option>
                                <option value="System">System</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-3 mb-3 mb-xl-0">
                            <label class="filter-label">Severity</label>
                            <select id="severityFilter" class="custom-select">
                                <option value="">All Severities</option>
                                <option value="Critical">Critical</option>
                                <option value="High">High</option>
                                <option value="Medium">Medium</option>
                                <option value="Low">Low</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-4 mb-3 mb-xl-0">
                            <label class="filter-label">Status</label>
                            <select id="statusFilter" class="custom-select">
                                <option value="">All Statuses</option>
                                <option value="Open">Open</option>
                                <option value="Investigating">Investigating</option>
                                <option value="Resolved">Resolved</option>
                                <option value="Monitoring">Monitoring</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-4 mb-3 mb-xl-0">
                            <label class="filter-label">Date Range</label>
                            <select id="dateRange" class="custom-select">
                                <option value="24">Last 24 Hours</option>
                                <option value="7" selected>Last 7 Days</option>
                                <option value="30">Last 30 Days</option>
                                <option value="90">Last 90 Days</option>
                            </select>
                        </div>
                        <div class="col-xl-1 col-md-4">
                            <button type="button" id="resetErrorFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-undo"></i> Reset </button>
                        </div>
                    </div>
                </div>
            </div>
            <!-- KPI SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Total Errors</div>
                            <div class="summary-value">67.4K</div>
                            <div class="summary-change warning"> Last 7 days </div>
                            <div class="summary-icon danger"> <i class="fas fa-exclamation-circle"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Open Errors</div>
                            <div class="summary-value">24</div>
                            <div class="summary-change warning"> Awaiting resolution </div>
                            <div class="summary-icon warning"> <i class="fas fa-folder-open"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Critical Errors</div>
                            <div class="summary-value">3</div>
                            <div class="summary-change text-danger"> Immediate attention required </div>
                            <div class="summary-icon danger"> <i class="fas fa-radiation"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Resolved Errors</div>
                            <div class="summary-value">58</div>
                            <div class="summary-change green"> 70.7% resolution rate </div>
                            <div class="summary-icon green"> <i class="fas fa-check-circle"></i> </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- ERROR TREND + DISTRIBUTION -->
            <div class="row">
                <div class="col-xl-8 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon"> <i class="fas fa-chart-line"></i> </div>
                                <div>
                                    <h3 class="card-title">API Error Trend</h3>
                                    <div class="section-subtitle"> Error occurrences by day and severity </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="activity-chart-container">
                                <canvas id="errorTrendChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-4 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon orange"> <i class="fas fa-chart-pie"></i> </div>
                                <div>
                                    <h3 class="card-title">Error Distribution</h3>
                                    <div class="section-subtitle"> By technical error category </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="response-chart-container">
                                <canvas id="errorDistributionChart"></canvas>
                            </div>
                            <div class="mt-3">
                                <div class="legend-row"> <span><i class="legend-dot" style="background:#202654"></i> Timeout</span> <strong>24.3K</strong> </div>
                                <div class="legend-row"> <span><i class="legend-dot" style="background:#e05260"></i> Authentication</span> <strong>18.4K</strong> </div>
                                <div class="legend-row"> <span><i class="legend-dot" style="background:#7359d6"></i> Mapping</span> <strong>12.1K</strong> </div>
                                <div class="legend-row"> <span><i class="legend-dot" style="background:#49ae9c"></i> Webhook</span> <strong>8.1K</strong> </div>
                                <div class="legend-row"> <span><i class="legend-dot" style="background:#f5c518"></i> Other</span> <strong>4.5K</strong> </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- ERROR TABLE -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex justify-content-between align-items-center">
                        <div class="section-heading d-flex">
                            <div class="section-icon purple"> <i class="fas fa-list-alt"></i> </div>
                            <div>
                                <h3 class="card-title">API Error Log</h3>
                                <div class="section-subtitle"> Error records, occurrence counts, ownership and resolution status </div>
                            </div>
                        </div> <span class="text-muted" style="font-size:10px;">
                            Errors grouped by category and integration
                        </span> </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-5">
                            <div class="input-group input-group-md search-box">
                                <input type="text" id="errorSearch" class="form-control" placeholder="Search error ID, integration, message..."> <span class="input-group-append">
                                    <button type="button" id="errorSearchBtn"
                                            class="btn btn-outline-theme btn-sm">
                                        <i class="fas fa-search"></i>
                                    </button>
                                </span> </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="errorTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>Error ID</th>
                                <th>Integration</th>
                                <th>Category</th>
                                <th>Severity</th>
                                <th>Error Message</th>
                                <th>First Occurrence</th>
                                <th>Latest Occurrence</th>
                                <th>Count</th>
                                <th>Status</th>
                                <th>Assigned Owner</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <div class="table-title">ERR-002841</div>
                                </td>
                                <td>
                                    <div class="table-title">NorthStar Demand API</div>
                                    <div class="sub-value">INT-000063</div>
                                </td>
                                <td>Authentication</td>
                                <td> <span class="status-pill danger">Critical</span> </td>
                                <td>
                                    <div class="error-message"> Authentication endpoint timeout </div>
                                    <div class="sub-value">AUTH_TIMEOUT</div>
                                </td>
                                <td data-order="2026-10-12 08:14"> Oct 12, 2026
                                    <div class="sub-value">08:14 AM</div>
                                </td>
                                <td data-order="2026-10-12 10:41"> Today
                                    <div class="sub-value">10:41 AM</div>
                                </td>
                                <td data-order="10442">10,442</td>
                                <td> <span class="status-badge badge-danger-soft">Open</span> </td>
                                <td>Chris Taylor</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn view-error" data-error="ERR-002841" title="View Error"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="14"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">ERR-002817</div>
                                </td>
                                <td>
                                    <div class="table-title">Global Consumer Exchange</div>
                                    <div class="sub-value">INT-000052</div>
                                </td>
                                <td>Timeout</td>
                                <td> <span class="status-pill warning">High</span> </td>
                                <td>
                                    <div class="error-message"> Quota API exceeded response timeout </div>
                                    <div class="sub-value">UPSTREAM_TIMEOUT</div>
                                </td>
                                <td data-order="2026-10-11 09:12"> Oct 11, 2026
                                    <div class="sub-value">09:12 AM</div>
                                </td>
                                <td data-order="2026-10-12 10:28"> Today
                                    <div class="sub-value">10:28 AM</div>
                                </td>
                                <td data-order="8420">8,420</td>
                                <td> <span class="status-badge event-warning">Investigating</span> </td>
                                <td>Ryan Brooks</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn view-error" data-error="ERR-002817" title="View Error"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="14"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">ERR-002798</div>
                                </td>
                                <td>
                                    <div class="table-title">Insight Research API</div>
                                    <div class="sub-value">INT-000041</div>
                                </td>
                                <td>Mapping</td>
                                <td> <span class="status-pill warning">Medium</span> </td>
                                <td>
                                    <div class="error-message"> Unmapped qualification answer code </div>
                                    <div class="sub-value">QUAL_MAPPING_FAILED</div>
                                </td>
                                <td data-order="2026-10-10 11:35"> Oct 10, 2026
                                    <div class="sub-value">11:35 AM</div>
                                </td>
                                <td data-order="2026-10-12 09:18"> Today
                                    <div class="sub-value">09:18 AM</div>
                                </td>
                                <td data-order="2184">2,184</td>
                                <td> <span class="status-badge status-monitoring">Monitoring</span> </td>
                                <td>Maya Singh</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn view-error" data-error="ERR-002798" title="View Error"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="14"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">ERR-002765</div>
                                </td>
                                <td>
                                    <div class="table-title">Panel Network Supply API</div>
                                    <div class="sub-value">INT-000124</div>
                                </td>
                                <td>Webhook</td>
                                <td> <span class="status-pill warning">Medium</span> </td>
                                <td>
                                    <div class="error-message"> Postback delivery failed after retry </div>
                                    <div class="sub-value">WEBHOOK_DELIVERY_FAILED</div>
                                </td>
                                <td data-order="2026-10-09 14:20"> Oct 09, 2026
                                    <div class="sub-value">02:20 PM</div>
                                </td>
                                <td data-order="2026-10-11 16:44"> Oct 11, 2026
                                    <div class="sub-value">04:44 PM</div>
                                </td>
                                <td data-order="128">128</td>
                                <td> <span class="status-badge status-active">Resolved</span> </td>
                                <td>Maya Singh</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn view-error" data-error="ERR-002765" title="View Error"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="14"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">ERR-002744</div>
                                </td>
                                <td>
                                    <div class="table-title">SampleConnect API</div>
                                    <div class="sub-value">INT-000131</div>
                                </td>
                                <td>Rate Limit</td>
                                <td> <span class="status-pill info">Low</span> </td>
                                <td>
                                    <div class="error-message"> Request throttled by rate limit policy </div>
                                    <div class="sub-value">RATE_LIMIT_EXCEEDED</div>
                                </td>
                                <td data-order="2026-10-08 10:10"> Oct 08, 2026
                                    <div class="sub-value">10:10 AM</div>
                                </td>
                                <td data-order="2026-10-10 12:05"> Oct 10, 2026
                                    <div class="sub-value">12:05 PM</div>
                                </td>
                                <td data-order="442">442</td>
                                <td> <span class="status-badge status-active">Resolved</span> </td>
                                <td>Ryan Brooks</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn view-error" data-error="ERR-002744" title="View Error"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="14"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">ERR-002721</div>
                                </td>
                                <td>
                                    <div class="table-title">Insight Research API</div>
                                    <div class="sub-value">INT-000041</div>
                                </td>
                                <td>Invalid Payload</td>
                                <td> <span class="status-pill warning">Medium</span> </td>
                                <td>
                                    <div class="error-message"> Survey response missing required field </div>
                                    <div class="sub-value">INVALID_PAYLOAD</div>
                                </td>
                                <td data-order="2026-10-07 08:44"> Oct 07, 2026
                                    <div class="sub-value">08:44 AM</div>
                                </td>
                                <td data-order="2026-10-09 11:32"> Oct 09, 2026
                                    <div class="sub-value">11:32 AM</div>
                                </td>
                                <td data-order="812">812</td>
                                <td> <span class="status-badge status-active">Resolved</span> </td>
                                <td>Chris Taylor</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn view-error" data-error="ERR-002721" title="View Error"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="14"> </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <!-- TOP AFFECTED INTEGRATIONS -->
            <div class="row">
                <div class="col-lg-7 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon orange"> <i class="fas fa-server"></i> </div>
                                <div>
                                    <h3 class="card-title">Top Affected Integrations</h3>
                                    <div class="section-subtitle"> Integrations generating the highest error volume </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="activity-chart-container small">
                                <canvas id="affectedIntegrationChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-5 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-tasks"></i> </div>
                                <div>
                                    <h3 class="card-title">Error Resolution Summary</h3>
                                    <div class="section-subtitle"> Current investigation and resolution workload </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="legend-row"> <span>Open</span> <strong>24</strong> </div>
                            <div class="legend-row"> <span>Investigating</span> <strong>12</strong> </div>
                            <div class="legend-row"> <span>Monitoring</span> <strong>8</strong> </div>
                            <div class="legend-row"> <span>Resolved</span> <strong class="positive">58</strong> </div>
                            <div class="legend-row"> <span>Average Resolution Time</span> <strong>3.4 hours</strong> </div>
                            <div class="legend-row"> <span>Critical Unresolved</span> <strong class="text-danger">3</strong> </div>
                            <div class="info-message mt-3"> <i class="fas fa-info-circle"></i> Repeated API errors may later be grouped into incidents. Individual error records and audit history must remain traceable. </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <!-- ERROR DETAILS MODAL -->
    <div class="modal fade" id="errorDetailModal" tabindex="-1" role="dialog" aria-labelledby="errorDetailModalTitle" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-scrollable" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="errorDetailModalTitle">API Error Details</h5>
                        <div class="modal-subtitle" id="modalErrorId">ERR-002841</div>
                    </div>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close"> <span aria-hidden="true">&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="row">
                        <div class="col-md-6">
                            <div class="detail-row"> <span>Integration</span> <strong id="modalIntegration">—</strong> </div>
                        </div>
                        <div class="col-md-6">
                            <div class="detail-row"> <span>Category</span> <strong id="modalCategory">—</strong> </div>
                        </div>
                        <div class="col-md-6">
                            <div class="detail-row"> <span>Severity</span> <strong id="modalSeverity">—</strong> </div>
                        </div>
                        <div class="col-md-6">
                            <div class="detail-row"> <span>Occurrences</span> <strong id="modalCount">—</strong> </div>
                        </div>
                        <div class="col-md-6">
                            <div class="detail-row"> <span>First Occurrence</span> <strong id="modalFirst">—</strong> </div>
                        </div>
                        <div class="col-md-6">
                            <div class="detail-row"> <span>Latest Occurrence</span> <strong id="modalLatest">—</strong> </div>
                        </div>
                        <div class="col-12">
                            <div class="detail-row"> <span>Error Message</span> <strong id="modalMessage">—</strong> </div>
                        </div>
                    </div>
                    <div class="modal-section-title mt-3"> Investigation & Resolution </div>
                    <form id="errorResolutionForm">
                        <input type="hidden" id="selectedErrorId">
                        <div class="row">
                            <div class="col-md-4 form-group">
                                <label class="form-label">Status</label>
                                <select id="resolutionStatus" class="custom-select">
                                    <option>Open</option>
                                    <option>Investigating</option>
                                    <option>Monitoring</option>
                                    <option>Resolved</option>
                                </select>
                            </div>
                            <div class="col-md-4 form-group">
                                <label class="form-label">Assigned Owner</label>
                                <select id="resolutionOwner" class="form-control select2" style="width:100%;">
                                    <option>Chris Taylor</option>
                                    <option>Ryan Brooks</option>
                                    <option>Maya Singh</option>
                                </select>
                            </div>
                            <div class="col-md-4 form-group">
                                <label class="form-label">Resolution Date</label>
                                <input type="datetime-local" id="resolutionDate" class="form-control"> 
                            </div>
                            <div class="col-12 form-group">
                                <label class="form-label">Investigation Notes / Resolution</label>
                                <textarea id="resolutionNotes" class="form-control textarea-control" rows="4" placeholder="Describe investigation findings, corrective action and resolution"></textarea>
                            </div>
                        </div>
                    </form>
                    <div class="info-note"> <i class="fas fa-shield-alt"></i> Error investigation must use sanitized logs. Credentials, tokens, authentication secrets and sensitive respondent data must not be exposed through error messages or audit records. </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal">Cancel</button>
                    <button type="button" id="saveResolution" class="btn btn-primary border-radius btn-sm"> <i class="far fa-save"></i> Save Resolution </button>
                </div>
            </div>
        </div>
    </div>
    
    <script>
        $(document).ready(function() {
            'use strict';
            
            /* ERROR DATATABLE */
            var errorTable = $('#errorTable').DataTable({
                pageLength: 10,
                autoWidth: false,
                scrollX: true,
                responsive: false,
                order: [
                    [6, 'desc']
                ],
                columnDefs: [{
                    targets: 10,
                    orderable: false,
                    searchable: false
                }],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    lengthMenu: 'Show _MENU_ errors',
                    info: 'Showing _START_ to _END_ of _TOTAL_ errors',
                    zeroRecords: 'No matching errors found'
                }
            });
            /* SEARCH */
            $('#errorSearch').on('keyup', function() {
                errorTable.search(this.value).draw();
            });
            $('#errorSearchBtn').on('click', function() {
                errorTable.search($('#errorSearch').val()).draw();
            });
            /* FILTERS */
            function exactFilter(column, value) {
                var escaped = $.fn.dataTable.util.escapeRegex(value);
                errorTable.column(column).search(escaped ? '^' + escaped + '$' : '', true, false).draw();
            }
            $('#integrationFilter').on('change', function() {
                errorTable.column(1).search($(this).val()).draw();
            });
            $('#categoryFilter').on('change', function() {
                exactFilter(2, $(this).val());
            });
            $('#severityFilter').on('change', function() {
                exactFilter(3, $(this).val());
            });
            $('#statusFilter').on('change', function() {
                exactFilter(8, $(this).val());
            });
            $('#resetErrorFilters').on('click', function() {
                $('#integrationFilter').val('').trigger('change');
                $('#categoryFilter').val('');
                $('#severityFilter').val('');
                $('#statusFilter').val('');
                $('#dateRange').val('7');
                $('#errorSearch').val('');
                errorTable.search('').columns().search('').draw();
            });
            /* CHARTS */
            Chart.defaults.font.size = 10;
            Chart.defaults.color = '#858b95';
            new Chart(document.getElementById('errorTrendChart'), {
                type: 'line',
                data: {
                    labels: ['Oct 6', 'Oct 7', 'Oct 8', 'Oct 9', 'Oct 10', 'Oct 11', 'Oct 12'],
                    datasets: [{
                        label: 'Critical',
                        data: [420, 560, 680, 720, 890, 760, 840],
                        borderColor: '#e05260',
                        tension: .35,
                        borderWidth: 2,
                        pointRadius: 3
                    }, {
                        label: 'High',
                        data: [1280, 1460, 1580, 1690, 1840, 1750, 1920],
                        borderColor: '#e3b10e',
                        tension: .35,
                        borderWidth: 2,
                        pointRadius: 3
                    }, {
                        label: 'Medium / Low',
                        data: [6100, 6380, 6840, 7790, 7070, 8590, 8240],
                        borderColor: '#202654',
                        backgroundColor: 'rgba(32,38,84,.08)',
                        fill: true,
                        tension: .35,
                        borderWidth: 2,
                        pointRadius: 3
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    interaction: {
                        mode: 'index',
                        intersect: false
                    },
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                boxWidth: 10
                            }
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
            new Chart(document.getElementById('errorDistributionChart'), {
                type: 'doughnut',
                data: {
                    labels: ['Timeout', 'Authentication', 'Mapping', 'Webhook', 'Other'],
                    datasets: [{
                        data: [24300, 18400, 12100, 8100, 4500],
                        backgroundColor: ['#202654', '#e05260', '#7359d6', '#49ae9c', '#f5c518'],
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
            new Chart(document.getElementById('affectedIntegrationChart'), {
                type: 'bar',
                data: {
                    labels: ['NorthStar', 'Global Consumer', 'Insight Research', 'Panel Network', 'SampleConnect'],
                    datasets: [{
                        label: 'Error Occurrences',
                        data: [10442, 8420, 2996, 1280, 442],
                        backgroundColor: ['#e05260', '#e3b10e', '#202654', '#7359d6', '#49ae9c'],
                        borderRadius: 4,
                        maxBarThickness: 14
                    }]
                },
                options: {
                    indexAxis: 'y',
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        x: {
                            beginAtZero: true
                        },
                        y: {
                            grid: {
                                display: false
                            }
                        }
                    }
                }
            });
            /* ERROR DETAIL MODAL */
            $('#errorTable').on('click', '.view-error', function() {
                var $row = $(this).closest('tr');
                var cells = $row.find('td');
                var errorId = $(this).data('error');
                $('#selectedErrorId').val(errorId);
                $('#modalErrorId').text(errorId);
                $('#modalIntegration').text($(cells[1]).text().replace(/\s+/g, ' ').trim());
                $('#modalCategory').text($(cells[2]).text().trim());
                $('#modalSeverity').text($(cells[3]).text().trim());
                $('#modalMessage').text($(cells[4]).text().replace(/\s+/g, ' ').trim());
                $('#modalFirst').text($(cells[5]).text().replace(/\s+/g, ' ').trim());
                $('#modalLatest').text($(cells[6]).text().replace(/\s+/g, ' ').trim());
                $('#modalCount').text($(cells[7]).text().trim());
                $('#resolutionStatus').val($(cells[8]).text().trim());
                $('#resolutionOwner').val($(cells[9]).text().trim()).trigger('change');
                $('#resolutionNotes').val('');
                $('#resolutionDate').val('');
                $('#errorDetailModal').modal('show');
            });
            /* SAVE RESOLUTION - DEMO */
            $('#saveResolution').on('click', function() {
                var status = $('#resolutionStatus').val();
                var owner = $('#resolutionOwner').val();
                var notes = $.trim($('#resolutionNotes').val());
                if(!owner) {
                    alert('Please select an assigned owner.');
                    return;
                }
                if(status === 'Resolved' && !notes) {
                    alert('Resolution notes are required when resolving an error.');
                    return;
                }
                var payload = {
                    errorId: $('#selectedErrorId').val(),
                    status: status,
                    owner: owner,
                    resolutionDate: $('#resolutionDate').val(),
                    notes: notes
                };
                console.log('Error resolution payload:', payload);
                alert('Resolution validated. Connect this action to your backend API.');
                $('#errorDetailModal').modal('hide');
            });
            /* CSV EXPORT */
            $('#exportErrors').on('click', function() {
                var rows = [
                    ['Error ID', 'Integration', 'Category', 'Severity', 'Error Message', 'First Occurrence', 'Latest Occurrence', 'Count', 'Status', 'Assigned Owner']
                ];
                errorTable.rows({
                    search: 'applied'
                }).every(function() {
                    var row = [];
                    $(this.node()).find('td').slice(0, 10).each(function() {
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
                link.download = 'hbg-api-errors.csv';
                document.body.appendChild(link);
                link.click();
                link.remove();
                setTimeout(function() {
                    URL.revokeObjectURL(url);
                }, 1000);
            });
            /* REFRESH - DEMO */
            $('#refreshErrors').on('click', function() {
                alert('Demo mode: connect the error-monitoring API to refresh records.');
            });
        });
    </script>

<?php include("../footer.php") ?>
