<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Client API Usage</h3>
                </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>dashboard.php">Home</a></li>
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>clients/index.php">Clients</a></li>
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>clients/client-details.php">CLI-1001</a></li>
                        <li class="breadcrumb-item active">API Usage</li>
                    </ol>
                </div>
            </div>
        </section>

        <div class="content client-details">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="client-info d-flex">
                        <div class="section-icon purple"> AC </div>
                        <div>
                            <div> 
                                <h6 class="client-name mb-0">Acme Corporation <span class="status-badge ml-2">Active</span></h6>
                            </div>
                            <div class="client-meta"> CLI-1001 • Production • Last active 2 minutes ago </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <a href="client-details.php?id=1001" class="btn btn-light-custom btn-sm mr-2"> <i class="fas fa-arrow-left mr-1"></i> Client Details </a>
                        <a href="client-activity.php?id=1001" data-page="client-activity.php" class="btn btn-light-custom btn-sm client-link">
                            <i class="fas fa-history"></i> Activity Log
                        </a>
                    </div>
                </div>
            </div>

            <!-- GLOBAL FILTERS -->
            <div class="card payslip-card position-relative flex-fill p-3 filter-card">
                <div class="card-body p-0">
                    <div class="row align-items-end">
                        <div class="col-lg-3 col-md-4 mb-3 mb-lg-0">
                            <label class="control-label" for="dateRange"> Date Range </label>
                            <select id="dateRange" class="custom-select">
                                <option value="24h" selected> Last 24 Hours </option>
                                <option value="7d"> Last 7 Days </option>
                                <option value="30d"> Last 30 Days </option>
                            </select>
                        </div>
                        <div class="col-lg-3 col-md-4 mb-3 mb-lg-0">
                            <label class="control-label" for="environmentFilter"> Environment </label>
                            <select id="environmentFilter" class="custom-select">
                                <option value="all" selected> All Environments </option>
                                <option value="production"> Production </option>
                                <option value="sandbox"> Sandbox </option>
                            </select>
                        </div>
                        <div class="col-lg-3 col-md-4 mb-3 mb-lg-0">
                            <label class="control-label"> API Version </label>
                            <select class="custom-select">
                                <option>API v1</option>
                                <option>All Versions</option>
                            </select>
                        </div>
                        <div class="col-lg-3 text-lg-right">
                            <button type="button" id="exportUsage" class="btn btn-primary border-radius"> <i class="fas fa-download"></i> Export Summary </button>
                        </div>
                    </div>
                </div>
            </div>
           
            <!-- KPI -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Total API Requests </div>
                            <div class="summary-value" id="totalRequests"> 142.6K </div>
                            <div class="summary-change text-success"> <i class="fas fa-arrow-up"></i> 12.8% vs previous period </div>
                            <div class="summary-icon"><i class="fas fa-exchange-alt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Success Rate </div>
                            <div class="summary-value" id="successRate"> 99.98% </div>
                            <div class="summary-change text-success"> Healthy </div>
                            <div class="summary-icon"><i class="fas fa-check"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Failed Requests </div>
                            <div class="summary-value" id="failedRequests"> 31 </div>
                            <div class="summary-change text-danger"> 4xx + 5xx responses </div>
                            <div class="summary-icon"><i class="fas fa-exclamation-triangle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> P95 Latency </div>
                            <div class="summary-value" id="p95Latency"> 210 ms </div>
                            <div class="summary-change"> Within 500 ms target </div>
                            <div class="summary-icon"><i class="fas fa-tachometer-alt"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- REQUEST + LATENCY CHARTS -->
            <div class="row">
                <div class="col-lg-6">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon"> <i class="fas fa-chart-bar"></i> </div>
                                <div>
                                    <h3 class="card-title">API Request Volume</h3>
                                    <div class="section-subtitle"> Successful and failed API requests </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="chart-container">
                                <canvas id="requestVolumeChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- STATUS -->
                <div class="col-lg-6">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-server"></i> </div>
                                <div>
                                    <h3 class="card-title">API Latency</h3>
                                    <div class="section-subtitle"> P50 and P95 latency per time bucket </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="chart-container">
                                <canvas id="latencyChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- RESPONSE / ENDPOINT -->
            <div class="row">
                <!-- LATENCY CHART -->
                <div class="col-lg-4">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon purple"> <i class="fas fa-chart-pie"></i> </div>
                                <div>
                                    <h3 class="card-title">Response Codes</h3>
                                    <div class="section-subtitle"> HTTP response distribution </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="doughnut-container">
                                <canvas id="responseChart"></canvas>
                            </div>
                            <div class="mt-2">
                                <div class="response-row"> 
                                    <span><span class="legend-dot" style="background:#19b66a"></span> 2xx Success </span> 
                                    <strong>142,609</strong> 
                                </div>
                                <div class="response-row"> 
                                    <span><span class="legend-dot" style="background:#f5a623"></span> 4xx Client Error </span> 
                                    <strong>22</strong> 
                                </div>
                                <div class="response-row"> 
                                    <span><span class="legend-dot" style="background:#ff4055"></span> 5xx Server Error </span> 
                                    <strong>9</strong> 
                                </div>
                            </div>
                            <div class="quota-box">
                                <div class="d-flex justify-content-between"> 
                                    <span class="quota-title">Monthly API Limit</span> <span class="quota-value">62.4%</span> 
                                </div>
                                <div class="progress">
                                    <div class="progress-bar" style="width:62.4%"> </div>
                                </div>
                                <div class="text-muted" style="font-size:11px"> 624,230 of 1,000,000 requests </div>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- RATE LIMIT -->
                <div class="col-lg-8">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="d-flex justify-content-between align-items-center">
                                <div class="section-heading d-flex">
                                    <div class="section-icon orange"> <i class="fas fa-list-ul"></i> </div>
                                    <div>
                                        <h3 class="card-title">Endpoint Performance</h3>
                                        <div class="section-subtitle"> Requests and success rate by endpoint </div>
                                    </div>
                                </div>
                                <span class="text-muted" style="font-size:11px;">5 endpoints</span>
                            </div>
                        </div>
                        <div class="table-responsive">
                            <table class="table custom-table">
                                <thead>
                                    <tr>
                                        <th>Endpoint</th>
                                        <th>Requests</th>
                                        <th>Traffic</th>
                                        <th>Success Rate</th>
                                        <th>P95</th>
                                        <th>Health</th>
                                    </tr>
                                </thead>
                                <tbody id="endpointTableBody">
                                    <!-- Populated by JavaScript -->
                                </tbody>
                            </table>
                        </div>
                        <div class="px-3 py-2 text-muted" style="font-size:10px;border-top:1px solid #edf0f4;">Endpoint figures are illustrative aggregates for the selected filters.</div>
                    </div>
                </div>
            </div>

            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon"> <i class="fas fa-history"></i> </div>
                            <div>
                                <h3 class="card-title">Recent API Requests</h3>
                                <div class="section-subtitle"> Search and inspect individual sample requests </div>
                            </div>
                        </div>
                        <a href="client-activity.php?id=1001" data-page="client-activity.php" class="btn btn-light-custom btn-sm client-link mt-sm-0">
                            View Full Activity <i class="fas fa-arrow-right ml-1"></i>
                        </a>
                    </div>
                </div>
                
                <!-- FILTER -->
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-5 col-md-6 mb-2 mb-md-0">
                            <div class="input-group input-group-md search-box"> 
                                <input type="text" id="requestSearch" class="form-control" placeholder="Search endpoint, request ID, IP..."> 
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-3 mb-2 mb-md-0">
                            <select id="methodFilter" class="custom-select">
                                <option value=""> All Methods </option>
                                <option value="GET"> GET </option>
                                <option value="POST"> POST </option>
                                <option value="PUT"> PUT </option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-3">
                            <select id="statusFilter" class="custom-select">
                                <option value=""> All Status </option>
                                <option value="Success"> Success </option>
                                <option value="Failed"> Failed </option>
                                <option value="Rate Limited"> Rate Limited </option>
                            </select>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="requestTable" class="table custom-table">
                        <thead>
                            <tr>
                                <th>Time</th>
                                <th>Method</th>
                                <th>Endpoint</th>
                                <th>Status</th>
                                <th>HTTP</th>
                                <th>Latency</th>
                                <th>Environment</th>
                                <th>IP Address</th>
                                <th>Request ID</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td data-order="20260924143142"> 14:31:42 </td>
                                <td> <span class="method text-success">POST</span> </td>
                                <td class="endpoint-name"> /v1/surveys/response </td>
                                <td> <span class="status-badge">Success</span> </td>
                                <td>201</td>
                                <td>184 ms</td>
                                <td>Production</td>
                                <td>203.0.113.24</td>
                                <td>req_9a83bd21</td>
                                <td>
                                    <button class="action-btn view-request" data-id="1"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td data-order="20260924143012"> 14:30:12 </td>
                                <td> <span class="method text-primary">GET</span> </td>
                                <td class="endpoint-name"> /v1/surveys </td>
                                <td> <span class="status-badge">Success</span> </td>
                                <td>200</td>
                                <td>138 ms</td>
                                <td>Production</td>
                                <td>203.0.113.24</td>
                                <td>req_892acd91</td>
                                <td>
                                    <button class="action-btn view-request" data-id="2"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td data-order="20260924142801"> 14:28:01 </td>
                                <td> <span class="method text-primary">GET</span> </td>
                                <td class="endpoint-name"> /v1/projects </td>
                                <td> <span class="status-badge event-warning">Rate Limited</span> </td>
                                <td>429</td>
                                <td>24 ms</td>
                                <td>Production</td>
                                <td>203.0.113.24</td>
                                <td>req_7321ef21</td>
                                <td>
                                    <button class="action-btn view-request" data-id="3"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td data-order="20260924142455"> 14:24:55 </td>
                                <td> <span class="method text-primary">GET</span> </td>
                                <td class="endpoint-name"> /v1/reports </td>
                                <td> <span class="status-badge event-failed">Failed</span> </td>
                                <td>504</td>
                                <td>5,000 ms</td>
                                <td>Production</td>
                                <td>203.0.113.25</td>
                                <td>req_62ac0192</td>
                                <td>
                                    <button class="action-btn view-request" data-id="4"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td data-order="20260924142139"> 14:21:39 </td>
                                <td> <span class="method text-primary">GET</span> </td>
                                <td class="endpoint-name"> /v1/projects/PRJ-2481 </td>
                                <td> <span class="status-badge status-success">Success</span> </td>
                                <td>200</td>
                                <td>220 ms</td>
                                <td>Production</td>
                                <td>203.0.113.24</td>
                                <td>req_419bd21a</td>
                                <td>
                                    <button class="action-btn view-request" data-id="5"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td data-order="20260924141821"> 14:18:21 </td>
                                <td> <span class="method text-success">POST</span> </td>
                                <td class="endpoint-name"> /v1/surveys/response </td>
                                <td> <span class="status-badge event-failed">Failed</span> </td>
                                <td>400</td>
                                <td>112 ms</td>
                                <td>Production</td>
                                <td>203.0.113.84</td>
                                <td>req_319ac18d</td>
                                <td>
                                    <button class="action-btn view-request" data-id="6"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td data-order="20260924141409"> 14:14:09 </td>
                                <td> <span class="method text-primary">GET</span> </td>
                                <td class="endpoint-name"> /v1/surveys </td>
                                <td> <span class="status-badge status-success">Success</span> </td>
                                <td>200</td>
                                <td>129 ms</td>
                                <td>Sandbox</td>
                                <td>203.0.113.25</td>
                                <td>req_271bd92a</td>
                                <td>
                                    <button class="action-btn view-request" data-id="7"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td data-order="20260924141018"> 14:10:18 </td>
                                <td> <span class="method text-purple">PUT</span> </td>
                                <td class="endpoint-name"> /v1/projects/PRJ-2481 </td>
                                <td> <span class="status-badge status-success">Success</span> </td>
                                <td>200</td>
                                <td>234 ms</td>
                                <td>Production</td>
                                <td>203.0.113.24</td>
                                <td>req_198ad19e</td>
                                <td>
                                    <button class="action-btn view-request" data-id="8"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <!-- ==================================================
        REQUEST MODAL
    ================================================== -->
    <div class="modal fade" id="requestModal" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">API Request Details</h5> 
                        <small class="text-muted">Request and response information</small> 
                    </div>
                    <button class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="row">
                        <div class="col-md-6">
                            <div class="detail-row">
                                <div class="detail-label"> Request ID </div>
                                <div class="detail-value" id="modalRequestId"> - </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label"> Method </div>
                                <div class="detail-value" id="modalMethod"> - </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label"> Endpoint </div>
                                <div class="detail-value" id="modalEndpoint"> - </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label"> HTTP Status </div>
                                <div class="detail-value" id="modalStatus"> - </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="detail-row">
                                <div class="detail-label"> Response Time </div>
                                <div class="detail-value" id="modalLatency"> - </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label"> IP Address </div>
                                <div class="detail-value" id="modalIp"> - </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label"> Environment </div>
                                <div class="detail-value" id="modalEnvironment"> - </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label"> Client </div>
                                <div class="detail-value"> Acme Corporation </div>
                            </div>
                        </div>
                    </div>
                    <h6 class="mt-4" style="font-size:11px;font-weight:700;color:#737d91">
                        REQUEST METADATA
                    </h6>
                    <div class="code-block" id="modalPayload"> </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-light-custom btn-sm" data-dismiss="modal"> Close </button>
                </div>
            </div>
        </div>
    </div>
    
    <script>
        $(function() {
            /* ==================================================
            CHART DATA
            ================================================== */
            var usageData = {
                '24h': {
                    labels: ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'],
                    success: [
                        120,
                        160,
                        290,
                        103,
                        142,
                        158,
                        127,
                        116,
                        122,
                        136,
                        151,
                        134
                    ],
                    failed: [
                        23, 79, 16, 34, 32, 12, 15, 45, 16, 82, 21, 12
                    ],
                    p50: [
                        122,
                        131,
                        128,
                        145,
                        168,
                        193,
                        174,
                        156,
                        162,
                        171,
                        184,
                        164
                    ],
                    p95: [
                        246,
                        258,
                        252,
                        281,
                        326,
                        381,
                        344,
                        296,
                        307,
                        328,
                        362,
                        312
                    ]
                },
                '7d': {
                    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                    success: [
                        121000,
                        132000,
                        128000,
                        145000,
                        151000,
                        119000,
                        138000
                    ],
                    failed: [
                        34,
                        29,
                        41,
                        31,
                        28,
                        38,
                        33
                    ],
                    p50: [
                        158,
                        163,
                        149,
                        174,
                        169,
                        155,
                        161
                    ],
                    p95: [
                        318,
                        329,
                        301,
                        347,
                        336,
                        309,
                        321
                    ]
                },
                '30d': {
                    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                    success: [
                        805000,
                        842000,
                        891000,
                        867000
                    ],
                    failed: [
                        143,
                        129,
                        151,
                        138
                    ],
                    p50: [
                        161,
                        156,
                        168,
                        159
                    ],
                    p95: [
                        321,
                        314,
                        339,
                        318
                    ]
                }
            };
            /* ==================================================
            REQUEST VOLUME
            ================================================== */
            var requestVolumeChart = new Chart(document.getElementById('requestVolumeChart'), {
                type: 'bar',
                data: {
                    labels: usageData['24h'].labels,
                    datasets: [{
                        label: 'Successful',
                        data: usageData['24h'].success,
                        backgroundColor: '#49ae9c',
                        borderRadius: 3,
                        maxBarThickness: 10
                    }, {
                        label: 'Failed',
                        data: usageData['24h'].failed,
                        backgroundColor: '#ff4055',
                        borderRadius: 3,
                        maxBarThickness: 10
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
                            position: 'top',
                            labels: {
                                usePointStyle: true,
                                boxWidth: 7,
                                boxHeight: 7,
                                padding: 20,
                            }
                        }
                    },
                    scales: {
                        x: {
                            stacked: true,
                            grid: {
                                display: false
                            }
                        },
                        y: {
                            stacked: true,
                            beginAtZero: true,
                            grid: {
                                color: 'rgba(32,38,84,.07)'
                            },
                            ticks: {
                                callback: function(value) {
                                    if(value >= 1000000) {
                                        return(value / 1000000) + 'M';
                                    }
                                    if(value >= 1000) {
                                        return(value / 1000) + 'K';
                                    }
                                    return value;
                                }
                            }
                        }
                    }
                }
            });
            /* ==================================================
            LATENCY
            ================================================== */
            var latencyChart = new Chart(document.getElementById('latencyChart'), {
                type: 'line',
                data: {
                    labels: usageData['24h'].labels,
                    datasets: [{
                        label: 'P50 Latency',
                        data: usageData['24h'].p50,
                        borderColor: '#1677ff',
                        backgroundColor: 'rgba(22,119,255,.08)',
                        borderWidth: 2,
                        pointRadius: 2,
                        pointBackgroundColor: '#1677ff',
                        tension: .35
                    }, {
                        label: 'P95 Latency',
                        data: usageData['24h'].p95,
                        borderColor: '#7950df',
                        backgroundColor: 'rgba(121,80,223,.08)',
                        borderWidth: 2,
                        pointRadius: 2,
                        pointBackgroundColor: '#7950df',
                        tension: .35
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
                            position: 'top',
                            labels: {
                                usePointStyle: true,
                                boxWidth: 6,
                                boxHeight: 6,
                                padding: 20,
                            }
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return(context.dataset.label + ': ' + context.parsed.y + ' ms');
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            grid: {
                                display: false
                            }
                        },
                        y: {
                            beginAtZero: true,
                            grid: {
                                color: 'rgba(32,38,84,.07)'
                            },
                            ticks: {
                                callback: function(value) {
                                    return(value + ' ms');
                                }
                            }
                        }
                    }
                }
            });
            /* ==================================================
            RESPONSE CODE CHART
            ================================================== */
            new Chart(document.getElementById('responseChart'), {
                type: 'doughnut',
                data: {
                    labels: ['2xx Success', '4xx Client Error', '5xx Server Error'],
                    datasets: [{
                        data: [
                            142609,
                            8426,
                            6420
                        ],
                        backgroundColor: ['#19b66a', '#f5a623', '#ff4055'],
                        borderColor: '#fff',
                        borderWidth: 2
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
            /* ==================================================
            DATE RANGE
            ================================================== */
            $('#dateRange').on('change', function() {
                var range = $(this).val();
                var data = usageData[range];
                /* Request volume */
                requestVolumeChart.data.labels = data.labels;
                requestVolumeChart.data.datasets[0].data = data.success;
                requestVolumeChart.data.datasets[1].data = data.failed;
                requestVolumeChart.update();
                /* Latency */
                latencyChart.data.labels = data.labels;
                latencyChart.data.datasets[0].data = data.p50;
                latencyChart.data.datasets[1].data = data.p95;
                latencyChart.update();
                /* KPIs */
                var success = data.success.reduce(function(a, b) {
                    return a + b;
                }, 0);
                var failed = data.failed.reduce(function(a, b) {
                    return a + b;
                }, 0);
                var total = success + failed;
                var successRate = total ? (success / total * 100).toFixed(2) : '0.00';
                var avgP95 = Math.round(data.p95.reduce(function(a, b) {
                    return a + b;
                }, 0) / data.p95.length);
                $('#totalRequests').text(total.toLocaleString());
                $('#failedRequests').text(failed.toLocaleString());
                $('#successRate').text(successRate + '%');
                $('#p95Latency').text(avgP95 + ' ms');
            });

            /* ==================================================
            ENDPOINT PERFORMANCE
            ================================================== */

            var endpointData = [
                {
                    endpoint: '/v1/surveys/response',
                    method: 'GET',
                    requests: 48260,
                    traffic: '18.4 GB',
                    successRate: 99.98,
                    p95: 184,
                    health: 'Healthy'
                },
                {
                    endpoint: '/v1/surveys',
                    method: 'POST',
                    requests: 38940,
                    traffic: '12.7 GB',
                    successRate: 99.95,
                    p95: 138,
                    health: 'Healthy'
                },
                {
                    endpoint: '/v1/projects',
                    method: 'GET',
                    requests: 27180,
                    traffic: '8.9 GB',
                    successRate: 99.82,
                    p95: 220,
                    health: 'Healthy'
                },
                {
                    endpoint: '/v1/reports',
                    method: 'GET',
                    requests: 18420,
                    traffic: '6.3 GB',
                    successRate: 98.74,
                    p95: 420,
                    health: 'Warning'
                },
                {
                    endpoint: '/v1/projects/{project_id}',
                    method: 'GET',
                    requests: 9800,
                    traffic: '3.8 GB',
                    successRate: 99.91,
                    p95: 234,
                    health: 'Healthy'
                }
            ];

            function renderEndpointPerformance() {

                var tbody = $('#endpointTableBody');

                tbody.empty();

                endpointData.forEach(function(item) {

                    var healthClass = 'text-success';
                    var healthIcon = 'fa-check-circle';

                    if (item.health === 'Warning') {
                        healthClass = 'text-warning';
                        healthIcon = 'fa-exclamation-triangle';
                    }

                    if (item.health === 'Critical') {
                        healthClass = 'text-danger';
                        healthIcon = 'fa-times-circle';
                    }

                    var successClass = 'text-success';

                    if (item.successRate < 99) {
                        successClass = 'text-warning';
                    }

                    if (item.successRate < 95) {
                        successClass = 'text-danger';
                    }

                    var row = `
                        <tr>
                            <td>
                                <div class="endpoint-name">
                                    ${item.endpoint}
                                </div>
                                <span class="method method-${item.method}">${item.method}</span>
                            </td>

                            <td>
                                ${item.requests.toLocaleString()}
                            </td>

                            <td>
                                ${item.traffic}
                            </td>

                            <td>
                                <span class="${successClass}" style="font-weight:600;">
                                    ${item.successRate.toFixed(2)}%
                                </span>
                            </td>

                            <td>
                                ${item.p95} ms
                            </td>

                            <td>
                                <span class="${healthClass}" style="font-weight:600;">
                                    <i class="fas ${healthIcon} mr-1"></i>
                                    ${item.health}
                                </span>
                            </td>
                        </tr>
                    `;

                    tbody.append(row);
                });
            }

            /* Initial render */
            renderEndpointPerformance();

            /* ==================================================
            DATATABLE
            ================================================== */
            var table = $('#requestTable').DataTable({
                pageLength: 5,
                lengthChange: false,
                autoWidth: false,
                order: [
                    [0, 'desc']
                ],
                columnDefs: [{
                    targets: 9,
                    orderable: false,
                    searchable: false
                }],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No API requests available.',
                    zeroRecords: 'No requests match your filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ requests',
                    infoEmpty: 'Showing 0 requests',
                    paginate: {
                        previous: '<i class="fas fa-chevron-left"></i>',
                        next: '<i class="fas fa-chevron-right"></i>'
                    }
                }
            });
            /* ==================================================
            SEARCH
            ================================================== */
            var searchTimer;
            $('#requestSearch').on('input', function() {
                var value = this.value;
                clearTimeout(searchTimer);
                searchTimer = setTimeout(function() {
                    table.search(value).draw();
                }, 250);
            });
            /* ==================================================
            METHOD FILTER
            ================================================== */
            $('#methodFilter').on('change', function() {
                var value = $.fn.dataTable.util.escapeRegex($(this).val());
                table.column(1).search(value ? '^' + value + '$' : '', true, false).draw();
            });
            /* ==================================================
            STATUS FILTER
            ================================================== */
            $('#statusFilter').on('change', function() {
                var value = $.fn.dataTable.util.escapeRegex($(this).val());
                table.column(3).search(value ? '^' + value + '$' : '', true, false).draw();
            });
            /* ==================================================
            ENVIRONMENT FILTER
            ================================================== */
            $('#environmentFilter').on('change', function() {
                var value = $.fn.dataTable.util.escapeRegex($(this).val());
                table.column(6).search(value ? '^' + value + '$' : '', true, false).draw();
            });
            /* ==================================================
            REQUEST DETAILS
            ================================================== */
            var requests = {
                1: {
                    requestId: 'req_9a83bd21',
                    method: 'POST',
                    endpoint: '/v1/surveys/response',
                    status: '201 Created',
                    latency: '184 ms',
                    environment: 'Production',
                    ip: '203.0.113.24'
                },
                2: {
                    requestId: 'req_892acd91',
                    method: 'GET',
                    endpoint: '/v1/surveys',
                    status: '200 OK',
                    latency: '138 ms',
                    environment: 'Production',
                    ip: '203.0.113.24'
                },
                3: {
                    requestId: 'req_7321ef21',
                    method: 'GET',
                    endpoint: '/v1/projects',
                    status: '429 Too Many Requests',
                    latency: '24 ms',
                    environment: 'Production',
                    ip: '203.0.113.24'
                },
                4: {
                    requestId: 'req_62ac0192',
                    method: 'GET',
                    endpoint: '/v1/reports',
                    status: '504 Gateway Timeout',
                    latency: '5,000 ms',
                    environment: 'Production',
                    ip: '203.0.113.25'
                },
                5: {
                    requestId: 'req_419bd21a',
                    method: 'GET',
                    endpoint: '/v1/projects/PRJ-2481',
                    status: '200 OK',
                    latency: '220 ms',
                    environment: 'Production',
                    ip: '203.0.113.24'
                },
                6: {
                    requestId: 'req_319ac18d',
                    method: 'POST',
                    endpoint: '/v1/surveys/response',
                    status: '400 Bad Request',
                    latency: '112 ms',
                    environment: 'Production',
                    ip: '203.0.113.84'
                },
                7: {
                    requestId: 'req_271bd92a',
                    method: 'GET',
                    endpoint: '/v1/surveys',
                    status: '200 OK',
                    latency: '129 ms',
                    environment: 'Sandbox',
                    ip: '203.0.113.25'
                },
                8: {
                    requestId: 'req_198ad19e',
                    method: 'PUT',
                    endpoint: '/v1/projects/PRJ-2481',
                    status: '200 OK',
                    latency: '234 ms',
                    environment: 'Production',
                    ip: '203.0.113.24'
                }
            };
            $(document).on('click', '.view-request', function() {
                var id = $(this).data('id');
                var request = requests[id];
                if(!request) {
                    return;
                }
                $('#modalRequestId').text(request.requestId);
                $('#modalMethod').text(request.method);
                $('#modalEndpoint').text(request.endpoint);
                $('#modalStatus').text(request.status);
                $('#modalLatency').text(request.latency);
                $('#modalIp').text(request.ip);
                $('#modalEnvironment').text(request.environment);
                $('#modalPayload').text(JSON.stringify({
                    request_id: request.requestId,
                    method: request.method,
                    endpoint: request.endpoint,
                    environment: request.environment.toLowerCase(),
                    source_ip: request.ip,
                    api_version: 'v1',
                    credential: request.environment === 'Production' ? 'pk_live_••••7A82' : 'pk_test_••••913C'
                }, null, 2));
                $('#requestModal').modal('show');
            });
            /* ==================================================
            EXPORT FILTERED TABLE
            ================================================== */
            $('#exportUsage').on('click', function() {
                var data = table.rows({
                    search: 'applied'
                }).data();
                var rows = [
                    ['Time', 'Method', 'Endpoint', 'Status', 'HTTP', 'Latency', 'Environment', 'IP Address', 'Request ID']
                ];
                data.each(function(row) {
                    var current = [];
                    for(var i = 0; i < 9; i++) {
                        current.push($('<div>').html(row[i]).text().replace(/\s+/g, ' ').trim());
                    }
                    rows.push(current);
                });
                var csv = rows.map(function(row) {
                    return row.map(function(value) {
                        return('"' + String(value).replace(/"/g, '""') + '"');
                    }).join(',');
                }).join('\n');
                var blob = new Blob(
                    [csv], {
                        type: 'text/csv;charset=utf-8;'
                    });
                var url = URL.createObjectURL(blob);
                var link = document.createElement('a');
                link.href = url;
                link.download = 'client-' + '1001-' + 'api-usage.csv';
                document.body.appendChild(link);
                link.click();
                link.remove();
                URL.revokeObjectURL(url);
            });
        });
    </script>

<?php include("../footer.php") ?>