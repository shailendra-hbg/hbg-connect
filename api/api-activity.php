<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>
    
    <div class="content-wrapper">
        <!-- CONTENT HEADER -->
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">API Activity</h3> </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>dashboard.php">Home</a> </li>
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>api-integrations/integration-list.php">API Integrations</a> </li>
                        <li class="breadcrumb-item active">API Activity</li>
                    </ol>
                </div>
            </div>
        </section>
        <div class="content">
            <!-- PAGE CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-3 integration-context">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="d-flex align-items-center">
                        <div class="section-icon purple"> <i class="fas fa-exchange-alt"></i> </div>
                        <div>
                            <h6 class="page-context-title mb-0">
                                API Request & Response Activity
                                <span class="status-pill success ml-2">Logging Active</span>
                            </h6>
                            <div class="page-context-meta"> Request Logs • Response Codes • Correlation IDs • Technical Activity </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <button type="button" id="refreshActivity" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-sync-alt"></i> Refresh </button>
                        <button type="button" id="exportActivity" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-download"></i> Export Logs </button>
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
                            <label class="filter-label">API Type</label>
                            <select id="typeFilter" class="custom-select">
                                <option value="">All Types</option>
                                <option value="Demand">Demand</option>
                                <option value="Supply">Supply</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-3 mb-3 mb-xl-0">
                            <label class="filter-label">HTTP Method</label>
                            <select id="methodFilter" class="custom-select">
                                <option value="">All Methods</option>
                                <option value="GET">GET</option>
                                <option value="POST">POST</option>
                                <option value="PUT">PUT</option>
                                <option value="PATCH">PATCH</option>
                                <option value="DELETE">DELETE</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-4 mb-3 mb-xl-0">
                            <label class="filter-label">Response Status</label>
                            <select id="responseFilter" class="custom-select">
                                <option value="">All Responses</option>
                                <option value="success">Success (2xx)</option>
                                <option value="client">Client Error (4xx)</option>
                                <option value="server">Server Error (5xx)</option>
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
                            <button type="button" id="resetFilters" class="btn btn-light-custom btn-sm btn-block"> <i class="fas fa-undo"></i> Reset </button>
                        </div>
                    </div>
                </div>
            </div>
            <!-- KPIs -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Total API Requests</div>
                            <div class="summary-value">8.42M</div>
                            <div class="summary-change green"> <i class="fas fa-arrow-up"></i> 12.6% vs previous period </div>
                            <div class="summary-icon"> <i class="fas fa-exchange-alt"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Successful Requests</div>
                            <div class="summary-value">8.35M</div>
                            <div class="summary-change green">99.2% success rate</div>
                            <div class="summary-icon green"> <i class="fas fa-check-circle"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Failed Requests</div>
                            <div class="summary-value">67.4K</div>
                            <div class="summary-change warning">0.8% error rate</div>
                            <div class="summary-icon danger"> <i class="fas fa-times-circle"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Average Response Time</div>
                            <div class="summary-value">248 ms</div>
                            <div class="summary-change">P95 latency: 690 ms</div>
                            <div class="summary-icon purple"> <i class="fas fa-stopwatch"></i> </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- CHARTS -->
            <div class="row">
                <div class="col-xl-8">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon"> <i class="fas fa-chart-line"></i> </div>
                                <div>
                                    <h3 class="card-title">API Request Volume</h3>
                                    <div class="section-subtitle"> Successful and failed requests over time </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="activity-chart-container">
                                <canvas id="requestVolumeChart"></canvas>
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
                                    <h3 class="card-title">HTTP Response Distribution</h3>
                                    <div class="section-subtitle"> Response code categories </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="response-chart-container">
                                <canvas id="responseDistributionChart"></canvas>
                            </div>
                            <div class="mt-3">
                                <div class="legend-row"> <span><i class="legend-dot" style="background:#49ae9c"></i> 2xx Success</span> <strong>99.2%</strong> </div>
                                <div class="legend-row"> <span><i class="legend-dot" style="background:#e3b10e"></i> 4xx Client Error</span> <strong>0.5%</strong> </div>
                                <div class="legend-row"> <span><i class="legend-dot" style="background:#e05260"></i> 5xx Server Error</span> <strong>0.3%</strong> </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- API REQUEST LOG -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex justify-content-between align-items-center">
                        <div class="section-heading d-flex">
                            <div class="section-icon purple"> <i class="fas fa-list-alt"></i> </div>
                            <div>
                                <h3 class="card-title">API Request / Response Logs</h3>
                                <div class="section-subtitle"> Technical request history with correlation-level traceability </div>
                            </div>
                        </div> <span class="text-muted" style="font-size:10px;">
                            Sensitive data masked
                        </span> </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-5">
                            <div class="input-group input-group-md search-box">
                                <input type="text" id="logSearch" class="form-control" placeholder="Search log ID, correlation ID, endpoint..."> <span class="input-group-append">
                                    <button type="button" id="logSearchBtn"
                                            class="btn btn-outline-theme btn-sm">
                                        <i class="fas fa-search"></i>
                                    </button>
                                </span> </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="apiLogTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>API Log ID</th>
                                <th>Date / Time</th>
                                <th>Integration</th>
                                <th>Type</th>
                                <th>Endpoint</th>
                                <th>Method</th>
                                <th>HTTP Code</th>
                                <th>Latency</th>
                                <th>Result</th>
                                <th>Retry</th>
                                <th>Correlation ID</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <div class="table-title">LOG-00984211</div>
                                </td>
                                <td data-order="2026-10-12 10:42:18"> Oct 12, 2026
                                    <div class="sub-value">10:42:18 AM</div>
                                </td>
                                <td>
                                    <div class="table-title">Insight Research API</div>
                                    <div class="sub-value">INT-000041</div>
                                </td>
                                <td>Demand</td>
                                <td>
                                    <div class="table-title">Survey List</div>
                                    <div class="sub-value">/api/v2/surveys</div>
                                </td>
                                <td><span class="method-badge get">GET</span></td>
                                <td data-order="200"><span class="http-code success">200</span></td>
                                <td data-order="184">184 ms</td>
                                <td><span class="status-badge status-active">Success</span></td>
                                <td>0</td>
                                <td>COR-89F312</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn view-log" data-log="LOG-00984211" title="View Log"> <i class="fas fa-eye"></i> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">LOG-00984210</div>
                                </td>
                                <td data-order="2026-10-12 10:42:12"> Oct 12, 2026
                                    <div class="sub-value">10:42:12 AM</div>
                                </td>
                                <td>
                                    <div class="table-title">Panel Network Supply API</div>
                                    <div class="sub-value">INT-000124</div>
                                </td>
                                <td>Supply</td>
                                <td>
                                    <div class="table-title">Respondent Entry</div>
                                    <div class="sub-value">/api/v2/respondents/entry</div>
                                </td>
                                <td><span class="method-badge post">POST</span></td>
                                <td data-order="201"><span class="http-code success">201</span></td>
                                <td data-order="212">212 ms</td>
                                <td><span class="status-badge status-active">Success</span></td>
                                <td>0</td>
                                <td>COR-89F311</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn view-log" data-log="LOG-00984210" title="View Log"> <i class="fas fa-eye"></i> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">LOG-00984209</div>
                                </td>
                                <td data-order="2026-10-12 10:41:58"> Oct 12, 2026
                                    <div class="sub-value">10:41:58 AM</div>
                                </td>
                                <td>
                                    <div class="table-title">Global Consumer Exchange</div>
                                    <div class="sub-value">INT-000052</div>
                                </td>
                                <td>Demand</td>
                                <td>
                                    <div class="table-title">Quota Availability</div>
                                    <div class="sub-value">/api/v3/quotas</div>
                                </td>
                                <td><span class="method-badge get">GET</span></td>
                                <td data-order="504"><span class="http-code error">504</span></td>
                                <td data-order="10000" class="warning">10,000 ms</td>
                                <td><span class="status-badge badge-danger-soft">Failed</span></td>
                                <td>3</td>
                                <td>COR-89F310</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn view-log" data-log="LOG-00984209" title="View Log"> <i class="fas fa-eye"></i> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">LOG-00984208</div>
                                </td>
                                <td data-order="2026-10-12 10:41:44"> Oct 12, 2026
                                    <div class="sub-value">10:41:44 AM</div>
                                </td>
                                <td>
                                    <div class="table-title">SampleConnect API</div>
                                    <div class="sub-value">INT-000131</div>
                                </td>
                                <td>Supply</td>
                                <td>
                                    <div class="table-title">Survey Availability</div>
                                    <div class="sub-value">/api/v2/available-surveys</div>
                                </td>
                                <td><span class="method-badge get">GET</span></td>
                                <td data-order="200"><span class="http-code success">200</span></td>
                                <td data-order="238">238 ms</td>
                                <td><span class="status-badge status-active">Success</span></td>
                                <td>0</td>
                                <td>COR-89F309</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn view-log" data-log="LOG-00984208" title="View Log"> <i class="fas fa-eye"></i> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">LOG-00984207</div>
                                </td>
                                <td data-order="2026-10-12 10:41:20"> Oct 12, 2026
                                    <div class="sub-value">10:41:20 AM</div>
                                </td>
                                <td>
                                    <div class="table-title">NorthStar Demand API</div>
                                    <div class="sub-value">INT-000063</div>
                                </td>
                                <td>Demand</td>
                                <td>
                                    <div class="table-title">Authentication</div>
                                    <div class="sub-value">/api/v1/auth/token</div>
                                </td>
                                <td><span class="method-badge post">POST</span></td>
                                <td data-order="401"><span class="http-code warning-code">401</span></td>
                                <td data-order="420">420 ms</td>
                                <td><span class="status-badge badge-danger-soft">Failed</span></td>
                                <td>1</td>
                                <td>COR-89F308</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn view-log" data-log="LOG-00984207" title="View Log"> <i class="fas fa-eye"></i> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">LOG-00984206</div>
                                </td>
                                <td data-order="2026-10-12 10:40:56"> Oct 12, 2026
                                    <div class="sub-value">10:40:56 AM</div>
                                </td>
                                <td>
                                    <div class="table-title">Insight Research API</div>
                                    <div class="sub-value">INT-000041</div>
                                </td>
                                <td>Demand</td>
                                <td>
                                    <div class="table-title">Survey Detail</div>
                                    <div class="sub-value">/api/v2/surveys/SUR-004812</div>
                                </td>
                                <td><span class="method-badge get">GET</span></td>
                                <td data-order="200"><span class="http-code success">200</span></td>
                                <td data-order="196">196 ms</td>
                                <td><span class="status-badge status-active">Success</span></td>
                                <td>0</td>
                                <td>COR-89F307</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn view-log" data-log="LOG-00984206" title="View Log"> <i class="fas fa-eye"></i> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">LOG-00984205</div>
                                </td>
                                <td data-order="2026-10-12 10:40:31"> Oct 12, 2026
                                    <div class="sub-value">10:40:31 AM</div>
                                </td>
                                <td>
                                    <div class="table-title">Panel Network Supply API</div>
                                    <div class="sub-value">INT-000124</div>
                                </td>
                                <td>Supply</td>
                                <td>
                                    <div class="table-title">Survey Outcome</div>
                                    <div class="sub-value">/api/v2/outcomes</div>
                                </td>
                                <td><span class="method-badge post">POST</span></td>
                                <td data-order="200"><span class="http-code success">200</span></td>
                                <td data-order="265">265 ms</td>
                                <td><span class="status-badge status-active">Success</span></td>
                                <td>0</td>
                                <td>COR-89F306</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn view-log" data-log="LOG-00984205" title="View Log"> <i class="fas fa-eye"></i> </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <!-- ENDPOINT ACTIVITY -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-code"></i> </div>
                        <div>
                            <h3 class="card-title">Endpoint Activity Summary</h3>
                            <div class="section-subtitle"> Request volume, errors and latency by endpoint </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="endpointActivityTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>Endpoint</th>
                                <th>Integration</th>
                                <th>Method</th>
                                <th>Requests</th>
                                <th>Successful</th>
                                <th>Failed</th>
                                <th>Error Rate</th>
                                <th>Avg Latency</th>
                                <th>Last Call</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <div class="table-title">Survey List</div>
                                    <div class="sub-value">/api/v2/surveys</div>
                                </td>
                                <td>INT-000041</td>
                                <td><span class="method-badge get">GET</span></td>
                                <td>842,410</td>
                                <td>841,568</td>
                                <td>842</td>
                                <td class="positive">0.1%</td>
                                <td>142 ms</td>
                                <td>2 min ago</td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">Respondent Entry</div>
                                    <div class="sub-value">/api/v2/respondents/entry</div>
                                </td>
                                <td>INT-000124</td>
                                <td><span class="method-badge post">POST</span></td>
                                <td>1,284,120</td>
                                <td>1,278,983</td>
                                <td>5,137</td>
                                <td>0.4%</td>
                                <td>212 ms</td>
                                <td>1 min ago</td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">Quota Availability</div>
                                    <div class="sub-value">/api/v3/quotas</div>
                                </td>
                                <td>INT-000052</td>
                                <td><span class="method-badge get">GET</span></td>
                                <td>428,120</td>
                                <td>414,420</td>
                                <td>13,700</td>
                                <td class="warning">3.2%</td>
                                <td class="warning">840 ms</td>
                                <td>16 min ago</td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">Authentication</div>
                                    <div class="sub-value">/api/v1/auth/token</div>
                                </td>
                                <td>INT-000063</td>
                                <td><span class="method-badge post">POST</span></td>
                                <td>84,210</td>
                                <td>73,768</td>
                                <td>10,442</td>
                                <td class="text-danger">12.4%</td>
                                <td>420 ms</td>
                                <td>2h 30m ago</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
    <!-- REQUEST DETAIL MODAL -->
    <div class="modal fade" id="apiLogModal" tabindex="-1" role="dialog" aria-labelledby="apiLogModalTitle" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-scrollable" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="apiLogModalTitle">API Request Details</h5>
                        <div class="modal-subtitle" id="modalLogId">LOG-00984211</div>
                    </div>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close"> <span aria-hidden="true">&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="row">
                        <div class="col-md-6">
                            <div class="log-detail-row"> <span>Integration</span> <strong id="modalIntegration">—</strong> </div>
                        </div>
                        <div class="col-md-6">
                            <div class="log-detail-row"> <span>Correlation ID</span> <strong id="modalCorrelation">—</strong> </div>
                        </div>
                        <div class="col-md-6">
                            <div class="log-detail-row"> <span>HTTP Method</span> <strong id="modalMethod">—</strong> </div>
                        </div>
                        <div class="col-md-6">
                            <div class="log-detail-row"> <span>HTTP Response Code</span> <strong id="modalHttpCode">—</strong> </div>
                        </div>
                        <div class="col-md-6">
                            <div class="log-detail-row"> <span>Latency</span> <strong id="modalLatency">—</strong> </div>
                        </div>
                        <div class="col-md-6">
                            <div class="log-detail-row"> <span>Retry Count</span> <strong id="modalRetry">—</strong> </div>
                        </div>
                        <div class="col-12">
                            <div class="log-detail-row"> <span>Endpoint</span> <strong id="modalEndpoint">—</strong> </div>
                        </div>
                    </div>
                    <div class="log-section-title mt-3"> Sanitized Request Metadata </div> <pre class="json-preview" id="requestPreview"></pre>
                    <div class="log-section-title mt-3"> Sanitized Response Metadata </div> <pre class="json-preview" id="responsePreview"></pre>
                    <div class="security-note mt-3"> <i class="fas fa-shield-alt"></i> Authentication headers, API keys, tokens, respondent identifiers, IP addresses and other sensitive values must be masked according to HBG logging and privacy policies. </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal">Close</button>
                </div>
            </div>
        </div>
    </div>
    
    <script>
        $(document).ready(function() {
            'use strict';
            
            /* API LOG DATATABLE */
            var logTable = $('#apiLogTable').DataTable({
                pageLength: 10,
                autoWidth: false,
                scrollX: true,
                responsive: false,
                order: [
                    [1, 'desc']
                ],
                columnDefs: [{
                    targets: 11,
                    orderable: false,
                    searchable: false
                }],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    lengthMenu: 'Show _MENU_ logs',
                    info: 'Showing _START_ to _END_ of _TOTAL_ logs',
                    zeroRecords: 'No matching API activity found'
                }
            });
            /* ENDPOINT TABLE */
            $('#endpointActivityTable').DataTable({
                pageLength: 5,
                scrollX: true,
                autoWidth: false,
                responsive: false,
                order: [
                    [3, 'desc']
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
            });
            /* SEARCH */
            $('#logSearch').on('keyup', function() {
                logTable.search(this.value).draw();
            });
            $('#logSearchBtn').on('click', function() {
                logTable.search($('#logSearch').val()).draw();
            });
            /* COLUMN FILTERS */
            function exactFilter(index, value) {
                var escaped = $.fn.dataTable.util.escapeRegex(value);
                logTable.column(index).search(escaped ? '^' + escaped + '$' : '', true, false).draw();
            }
            $('#integrationFilter').on('change', function() {
                logTable.column(2).search($(this).val()).draw();
            });
            $('#typeFilter').on('change', function() {
                exactFilter(3, $(this).val());
            });
            $('#methodFilter').on('change', function() {
                exactFilter(5, $(this).val());
            });
            /* HTTP RESPONSE GROUP FILTER */
            $.fn.dataTable.ext.search.push(function(settings, data) {
                if(settings.nTable.id !== 'apiLogTable') {
                    return true;
                }
                var filter = $('#responseFilter').val();
                if(!filter) {
                    return true;
                }
                var code = parseInt(data[6], 10);
                if(isNaN(code)) {
                    return false;
                }
                if(filter === 'success') return code >= 200 && code < 300;
                if(filter === 'client') return code >= 400 && code < 500;
                if(filter === 'server') return code >= 500 && code < 600;
                return true;
            });
            $('#responseFilter').on('change', function() {
                logTable.draw();
            });
            /* RESET */
            $('#resetFilters').on('click', function() {
                $('#integrationFilter').val('').trigger('change');
                $('#typeFilter').val('');
                $('#methodFilter').val('');
                $('#responseFilter').val('');
                $('#dateRange').val('7');
                $('#logSearch').val('');
                logTable.search('').columns().search('').draw();
            });
            /* CHARTS */
            Chart.defaults.font.size = 10;
            Chart.defaults.color = '#858b95';
            new Chart(document.getElementById('requestVolumeChart'), {
                type: 'line',
                data: {
                    labels: ['Oct 6', 'Oct 7', 'Oct 8', 'Oct 9', 'Oct 10', 'Oct 11', 'Oct 12'],
                    datasets: [{
                        label: 'Successful Requests',
                        data: [1072200, 1131600, 1200900, 1169800, 1280200, 1238900, 1259000],
                        borderColor: '#49ae9c',
                        backgroundColor: 'rgba(73,174,156,.1)',
                        fill: true,
                        tension: .35,
                        borderWidth: 2,
                        pointRadius: 3,
                        yAxisID: 'y'
                    }, {
                        label: 'Failed Requests',
                        data: [7800, 8400, 9100, 10200, 9800, 11100, 11000],
                        borderColor: '#e05260',
                        backgroundColor: 'transparent',
                        tension: .35,
                        borderWidth: 2,
                        pointRadius: 3,
                        yAxisID: 'y1'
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
                            beginAtZero: true,
                            position: 'left',
                            ticks: {
                                callback: function(value) {
                                    return(value / 1000000).toFixed(1) + 'M';
                                }
                            }
                        },
                        y1: {
                            beginAtZero: true,
                            position: 'right',
                            grid: {
                                drawOnChartArea: false
                            },
                            ticks: {
                                callback: function(value) {
                                    return(value / 1000).toFixed(0) + 'K';
                                }
                            }
                        },
                        x: {
                            grid: {
                                display: false
                            }
                        }
                    }
                }
            });
            new Chart(document.getElementById('responseDistributionChart'), {
                type: 'doughnut',
                data: {
                    labels: ['2xx Success', '4xx Client Error', '5xx Server Error'],
                    datasets: [{
                        data: [99.2, 0.5, 0.3],
                        backgroundColor: ['#49ae9c', '#e3b10e', '#e05260'],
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
            /* DEMO LOG METADATA
            Only sanitized metadata is used.
            Do not place credentials or full respondent payloads here. */
            var logMetadata = {
                'LOG-00984211': {
                    transactionId: null,
                    endpointId: 'EP-000411',
                    errorCode: null,
                    requestTimestamp: '2026-10-12T10:42:18Z',
                    responseTimestamp: '2026-10-12T10:42:18.184Z'
                },
                'LOG-00984210': {
                    transactionId: 'TXN-20261012-884102',
                    endpointId: 'EP-000812',
                    errorCode: null,
                    requestTimestamp: '2026-10-12T10:42:12Z',
                    responseTimestamp: '2026-10-12T10:42:12.212Z'
                },
                'LOG-00984209': {
                    transactionId: null,
                    endpointId: 'EP-000521',
                    errorCode: 'UPSTREAM_TIMEOUT',
                    requestTimestamp: '2026-10-12T10:41:48Z',
                    responseTimestamp: '2026-10-12T10:41:58Z'
                },
                'LOG-00984207': {
                    transactionId: null,
                    endpointId: 'EP-000631',
                    errorCode: 'AUTH_FAILED',
                    requestTimestamp: '2026-10-12T10:41:20Z',
                    responseTimestamp: '2026-10-12T10:41:20.420Z'
                }
            };
            /* VIEW LOG MODAL */
            $('#apiLogTable').on('click', '.view-log', function() {
                var $row = $(this).closest('tr');
                var cells = $row.find('td');
                var logId = $(this).data('log');
                var integration = $(cells[2]).text().replace(/\s+/g, ' ').trim();
                var endpoint = $(cells[4]).text().replace(/\s+/g, ' ').trim();
                var method = $(cells[5]).text().trim();
                var code = $(cells[6]).text().trim();
                var latency = $(cells[7]).text().trim();
                var retry = $(cells[9]).text().trim();
                var correlation = $(cells[10]).text().trim();
                var metadata = logMetadata[logId] || {};
                $('#modalLogId').text(logId);
                $('#modalIntegration').text(integration);
                $('#modalCorrelation').text(correlation);
                $('#modalMethod').text(method);
                $('#modalHttpCode').text(code);
                $('#modalLatency').text(latency);
                $('#modalRetry').text(retry);
                $('#modalEndpoint').text(endpoint);
                var request = {
                    apiLogId: logId,
                    correlationId: correlation,
                    integration: integration,
                    endpointId: metadata.endpointId || null,
                    httpMethod: method,
                    requestTimestamp: metadata.requestTimestamp || null,
                    transactionId: metadata.transactionId || null,
                    authorization: '[REDACTED]',
                    requestBody: '[NOT DISPLAYED]'
                };
                var response = {
                    apiLogId: logId,
                    httpStatus: Number(code),
                    latencyMs: parseInt(latency, 10),
                    retryCount: Number(retry),
                    responseTimestamp: metadata.responseTimestamp || null,
                    errorCode: metadata.errorCode || null,
                    responseBody: '[NOT DISPLAYED]'
                };
                $('#requestPreview').text(JSON.stringify(request, null, 2));
                $('#responsePreview').text(JSON.stringify(response, null, 2));
                $('#apiLogModal').modal('show');
            });
            /* CSV EXPORT */
            $('#exportActivity').on('click', function() {
                var rows = [
                    ['API Log ID', 'Date / Time', 'Integration', 'Type', 'Endpoint', 'Method', 'HTTP Code', 'Latency', 'Result', 'Retry', 'Correlation ID']
                ];
                logTable.rows({
                    search: 'applied'
                }).every(function() {
                    var row = [];
                    $(this.node()).find('td').slice(0, 11).each(function() {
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
                link.download = 'hbg-api-activity.csv';
                document.body.appendChild(link);
                link.click();
                link.remove();
                setTimeout(function() {
                    URL.revokeObjectURL(url);
                }, 1000);
            });
            /* REFRESH - DEMO ONLY */
            $('#refreshActivity').on('click', function() {
                alert('Demo mode: connect the API logging endpoint to refresh activity.');
            });
        });
    </script>

<?php include("../footer.php") ?>