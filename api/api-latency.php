<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">
        <!-- CONTENT HEADER -->
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">API Latency</h3> </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>dashboard.php">Home</a> </li>
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>api-integrations/integration-list.php">API Integrations</a> </li>
                        <li class="breadcrumb-item active">API Latency</li>
                    </ol>
                </div>
            </div>
        </section>
        <div class="content">
            <!-- PAGE CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-3 integration-context">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="d-flex align-items-center">
                        <div class="section-icon purple"> <i class="fas fa-stopwatch"></i> </div>
                        <div>
                            <h6 class="page-context-title mb-0">
                                API Response Time Monitoring
                                <span class="status-pill success ml-2">
                                    Monitoring Active
                                </span>
                            </h6>
                            <div class="page-context-meta"> Average Latency • P50 / P95 / P99 • Endpoint Performance • Slow Requests </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <button type="button" id="refreshLatency" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-sync-alt"></i> Refresh </button>
                        <button type="button" id="exportLatency" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-download"></i> Export Latency </button>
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
                            <label class="filter-label">Environment</label>
                            <select id="environmentFilter" class="custom-select">
                                <option value="">All Environments</option>
                                <option value="Production">Production</option>
                                <option value="Sandbox">Sandbox</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-4 mb-3 mb-xl-0">
                            <label class="filter-label">Latency Status</label>
                            <select id="latencyStatusFilter" class="custom-select">
                                <option value="">All Statuses</option>
                                <option value="Healthy">Healthy</option>
                                <option value="Warning">Warning</option>
                                <option value="Critical">Critical</option>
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
                            <button type="button" id="resetLatencyFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-undo"></i> Reset </button>
                        </div>
                    </div>
                </div>
            </div>
            <!-- KPI SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Average Latency</div>
                            <div class="summary-value">248 ms</div>
                            <div class="summary-change green"> <i class="fas fa-arrow-down"></i> 6.2% faster than prior period </div>
                            <div class="summary-icon green"> <i class="fas fa-stopwatch"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">P50 Latency</div>
                            <div class="summary-value">182 ms</div>
                            <div class="summary-change"> Median response time </div>
                            <div class="summary-icon"> <i class="fas fa-chart-area"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">P95 Latency</div>
                            <div class="summary-value">690 ms</div>
                            <div class="summary-change warning"> Tail latency requires monitoring </div>
                            <div class="summary-icon warning"> <i class="fas fa-chart-line"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">P99 Latency</div>
                            <div class="summary-value">1,420 ms</div>
                            <div class="summary-change warning"> Slowest 1% of requests </div>
                            <div class="summary-icon danger"> <i class="fas fa-tachometer-alt"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">API Requests</div>
                            <div class="summary-value">8.42M</div>
                            <div class="summary-change"> Selected period </div>
                            <div class="summary-icon purple"> <i class="fas fa-exchange-alt"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Slow Requests</div>
                            <div class="summary-value">42.8K</div>
                            <div class="summary-change warning"> Above 1,000 ms </div>
                            <div class="summary-icon warning"> <i class="fas fa-hourglass-half"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Latency Alerts</div>
                            <div class="summary-value">6</div>
                            <div class="summary-change warning"> 2 critical • 4 warning </div>
                            <div class="summary-icon danger"> <i class="fas fa-exclamation-triangle"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Healthy Endpoints</div>
                            <div class="summary-value">92.4%</div>
                            <div class="summary-change green"> Within configured latency thresholds </div>
                            <div class="summary-icon green"> <i class="fas fa-check-circle"></i> </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- LATENCY TREND -->
            <div class="row">
                <div class="col-xl-8 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon"> <i class="fas fa-chart-line"></i> </div>
                                <div>
                                    <h3 class="card-title">API Latency Trend</h3>
                                    <div class="section-subtitle"> Average, P95 and P99 response times </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="activity-chart-container">
                                <canvas id="latencyTrendChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-4 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-chart-pie"></i> </div>
                                <div>
                                    <h3 class="card-title">Latency Distribution</h3>
                                    <div class="section-subtitle"> Requests by response-time range </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="response-chart-container">
                                <canvas id="latencyDistributionChart"></canvas>
                            </div>
                            <div class="mt-3">
                                <div class="legend-row"> <span>
                                        <i class="legend-dot" style="background:#49ae9c"></i>
                                        Under 250 ms
                                    </span> <strong>68.2%</strong> </div>
                                <div class="legend-row"> <span>
                                        <i class="legend-dot" style="background:#202654"></i>
                                        250–500 ms
                                    </span> <strong>21.4%</strong> </div>
                                <div class="legend-row"> <span>
                                        <i class="legend-dot" style="background:#f5c518"></i>
                                        500–1,000 ms
                                    </span> <strong>9.9%</strong> </div>
                                <div class="legend-row"> <span>
                                        <i class="legend-dot" style="background:#e05260"></i>
                                        Over 1,000 ms
                                    </span> <strong>0.5%</strong> </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- PARTNER COMPARISON -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"> <i class="fas fa-chart-bar"></i> </div>
                        <div>
                            <h3 class="card-title">Integration Latency Comparison</h3>
                            <div class="section-subtitle"> Average and P95 response time by integration </div>
                        </div>
                    </div>
                </div>
                <div class="card-body">
                    <div class="activity-chart-container comparison-chart">
                        <canvas id="integrationLatencyChart"></canvas>
                    </div>
                </div>
            </div>
            <!-- ENDPOINT LATENCY TABLE -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex justify-content-between align-items-center">
                        <div class="section-heading d-flex">
                            <div class="section-icon"> <i class="fas fa-code"></i> </div>
                            <div>
                                <h3 class="card-title">Endpoint Latency Details</h3>
                                <div class="section-subtitle"> Technical response-time performance by endpoint </div>
                            </div>
                        </div> <span class="text-muted" style="font-size:10px;">
                            Sorted by P95 latency
                        </span> </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-5">
                            <div class="input-group input-group-md search-box">
                                <input type="text" id="endpointSearch" class="form-control" placeholder="Search endpoint, integration or path..."> <span class="input-group-append">
                                    <button type="button"
                                            id="endpointSearchBtn"
                                            class="btn btn-outline-theme btn-sm">
                                        <i class="fas fa-search"></i>
                                    </button>
                                </span> </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="endpointLatencyTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>Endpoint</th>
                                <th>Integration</th>
                                <th>Type</th>
                                <th>Environment</th>
                                <th>Requests</th>
                                <th>Avg</th>
                                <th>P50</th>
                                <th>P95</th>
                                <th>P99</th>
                                <th>Slow Requests</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <div class="table-title">Quota Availability</div>
                                    <div class="sub-value">/api/v3/quotas</div>
                                </td>
                                <td>
                                    <div class="table-title">Global Consumer Exchange</div>
                                    <div class="sub-value">INT-000052</div>
                                </td>
                                <td>Demand</td>
                                <td>Production</td>
                                <td data-order="428120">428,120</td>
                                <td data-order="840" class="warning">840 ms</td>
                                <td data-order="620">620 ms</td>
                                <td data-order="1840" class="warning">1,840 ms</td>
                                <td data-order="3280" class="text-danger">3,280 ms</td>
                                <td>12,840</td>
                                <td> <span class="status-badge event-warning">Warning</span> </td>
                                <td>
                                    <a href="<?php echo $base_url; ?>api-integrations/api-activity.php?id=INT-000052" class="btn btn-sm action-btn" title="View API Activity"> 
                                        <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Activity" width="12">    
                                    </a>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">Respondent Entry</div>
                                    <div class="sub-value">/api/v2/respondents/entry</div>
                                </td>
                                <td>
                                    <div class="table-title">Panel Network Supply API</div>
                                    <div class="sub-value">INT-000124</div>
                                </td>
                                <td>Supply</td>
                                <td>Production</td>
                                <td data-order="1284120">1,284,120</td>
                                <td data-order="212">212 ms</td>
                                <td data-order="180">180 ms</td>
                                <td data-order="480">480 ms</td>
                                <td data-order="960">960 ms</td>
                                <td>3,218</td>
                                <td> <span class="status-badge status-active">Healthy</span> </td>
                                <td>
                                    <a href="<?php echo $base_url; ?>api-integrations/api-activity.php?id=INT-000124" class="btn btn-sm action-btn" title="View API Activity"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Activity" width="12"> </a>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">Survey List</div>
                                    <div class="sub-value">/api/v2/surveys</div>
                                </td>
                                <td>
                                    <div class="table-title">Insight Research API</div>
                                    <div class="sub-value">INT-000041</div>
                                </td>
                                <td>Demand</td>
                                <td>Production</td>
                                <td data-order="842410">842,410</td>
                                <td data-order="142">142 ms</td>
                                <td data-order="118">118 ms</td>
                                <td data-order="310">310 ms</td>
                                <td data-order="620">620 ms</td>
                                <td>842</td>
                                <td> <span class="status-badge status-active">Healthy</span> </td>
                                <td>
                                    <a href="<?php echo $base_url; ?>api-integrations/api-activity.php?id=INT-000041" class="btn btn-sm action-btn" title="View API Activity"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Activity" width="12"> </a>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">Survey Availability</div>
                                    <div class="sub-value">/api/v2/available-surveys</div>
                                </td>
                                <td>
                                    <div class="table-title">SampleConnect API</div>
                                    <div class="sub-value">INT-000131</div>
                                </td>
                                <td>Supply</td>
                                <td>Production</td>
                                <td data-order="724180">724,180</td>
                                <td data-order="238">238 ms</td>
                                <td data-order="196">196 ms</td>
                                <td data-order="560">560 ms</td>
                                <td data-order="1180">1,180 ms</td>
                                <td>2,140</td>
                                <td> <span class="status-badge status-active">Healthy</span> </td>
                                <td>
                                    <a href="<?php echo $base_url; ?>api-integrations/api-activity.php?id=INT-000131" class="btn btn-sm action-btn" title="View API Activity"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Activity" width="12"> </a>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">Authentication</div>
                                    <div class="sub-value">/api/v1/auth/token</div>
                                </td>
                                <td>
                                    <div class="table-title">NorthStar Demand API</div>
                                    <div class="sub-value">INT-000063</div>
                                </td>
                                <td>Demand</td>
                                <td>Production</td>
                                <td data-order="84210">84,210</td>
                                <td data-order="1420" class="text-danger">1,420 ms</td>
                                <td data-order="980">980 ms</td>
                                <td data-order="4200" class="text-danger">4,200 ms</td>
                                <td data-order="10000" class="text-danger">10,000 ms</td>
                                <td>10,442</td>
                                <td> <span class="status-badge badge-danger-soft">Critical</span> </td>
                                <td>
                                    <a href="<?php echo $base_url; ?>api-integrations/api-errors.php?id=INT-000063" class="btn btn-sm action-btn" title="View Errors"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Activity" width="12"> </a>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <!-- SLOW REQUESTS + ALERTS -->
            <div class="row">
                <div class="col-lg-8 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon orange"> <i class="fas fa-hourglass-half"></i> </div>
                                <div>
                                    <h3 class="card-title">Slowest API Requests</h3>
                                    <div class="section-subtitle"> Recent requests exceeding latency thresholds </div>
                                </div>
                            </div>
                        </div>
                        <div class="table-responsive">
                            <table id="slowRequestTable" class="table custom-table" style="width:100%;">
                                <thead>
                                    <tr>
                                        <th>API Log ID</th>
                                        <th>Integration</th>
                                        <th>Endpoint</th>
                                        <th>Latency</th>
                                        <th>HTTP Code</th>
                                        <th>Time</th>
                                        <th>Correlation ID</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>
                                            <div class="table-title">LOG-00984209</div>
                                        </td>
                                        <td>Global Consumer Exchange</td>
                                        <td>Quota Availability</td>
                                        <td data-order="10000" class="text-danger">10,000 ms</td>
                                        <td>504</td>
                                        <td data-order="2026-10-12 10:41">10:41 AM</td>
                                        <td>COR-89F310</td>
                                    </tr>
                                    <tr>
                                        <td>
                                            <div class="table-title">LOG-00984185</div>
                                        </td>
                                        <td>NorthStar Demand API</td>
                                        <td>Authentication</td>
                                        <td data-order="8420" class="text-danger">8,420 ms</td>
                                        <td>504</td>
                                        <td data-order="2026-10-12 10:22">10:22 AM</td>
                                        <td>COR-89F281</td>
                                    </tr>
                                    <tr>
                                        <td>
                                            <div class="table-title">LOG-00984172</div>
                                        </td>
                                        <td>Global Consumer Exchange</td>
                                        <td>Quota Availability</td>
                                        <td data-order="4280" class="warning">4,280 ms</td>
                                        <td>200</td>
                                        <td data-order="2026-10-12 10:12">10:12 AM</td>
                                        <td>COR-89F264</td>
                                    </tr>
                                    <tr>
                                        <td>
                                            <div class="table-title">LOG-00984148</div>
                                        </td>
                                        <td>SampleConnect API</td>
                                        <td>Survey Availability</td>
                                        <td data-order="2180" class="warning">2,180 ms</td>
                                        <td>200</td>
                                        <td data-order="2026-10-12 09:58">09:58 AM</td>
                                        <td>COR-89F241</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div class="col-lg-4 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon orange"> <i class="fas fa-exclamation-triangle"></i> </div>
                                <div>
                                    <h3 class="card-title">Latency Alerts</h3>
                                    <div class="section-subtitle"> Threshold breaches requiring investigation </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body pt-1">
                            <div class="exception-item">
                                <div class="recent-icon badge-danger-soft"> <i class="fas fa-times-circle"></i> </div>
                                <div class="exception-content">
                                    <div class="alert-title"> NorthStar authentication latency </div>
                                    <div class="alert-text"> P95 latency reached 4,200 ms. </div>
                                    <div class="alert-meta"> INT-000063 • Critical </div>
                                </div>
                            </div>
                            <div class="exception-item">
                                <div class="recent-icon orange"> <i class="fas fa-clock"></i> </div>
                                <div class="exception-content">
                                    <div class="alert-title"> Global Consumer quota latency </div>
                                    <div class="alert-text"> Average response time exceeded 500 ms. </div>
                                    <div class="alert-meta"> INT-000052 • Warning </div>
                                </div>
                            </div>
                            <div class="exception-item">
                                <div class="recent-icon orange"> <i class="fas fa-chart-line"></i> </div>
                                <div class="exception-content">
                                    <div class="alert-title"> SampleConnect P99 increase </div>
                                    <div class="alert-text"> P99 latency increased to 1,180 ms. </div>
                                    <div class="alert-meta"> INT-000131 • Warning </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- THRESHOLD REFERENCE -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-sliders-h"></i> </div>
                        <div>
                            <h3 class="card-title">Latency Monitoring Thresholds</h3>
                            <div class="section-subtitle"> Reference thresholds for performance classification </div>
                        </div>
                    </div>
                </div>
                <div class="card-body">
                    <div class="row">
                        <div class="col-md-3">
                            <div class="threshold-box">
                                <div class="threshold-title">Healthy</div>
                                <div class="threshold-value positive"> &lt; 500 ms </div>
                                <div class="threshold-note"> Average latency </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="threshold-box">
                                <div class="threshold-title">Warning</div>
                                <div class="threshold-value warning"> 500–1,000 ms </div>
                                <div class="threshold-note"> Average latency </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="threshold-box">
                                <div class="threshold-title">Critical</div>
                                <div class="threshold-value text-danger"> &gt; 1,000 ms </div>
                                <div class="threshold-note"> Average latency </div>
                            </div>
                        </div>
                        <div class="col-md-3">
                            <div class="threshold-box">
                                <div class="threshold-title">Slow Request</div>
                                <div class="threshold-value"> &gt; 1,000 ms </div>
                                <div class="threshold-note"> Individual request </div>
                            </div>
                        </div>
                    </div>
                    <div class="info-message mt-3"> <i class="fas fa-info-circle"></i> These are sample monitoring thresholds. Actual limits should be configurable by integration and endpoint, with appropriate alert rules and environment-specific settings. </div>
                </div>
            </div>
        </div>
    </div>
    
    <script>
        $(document).ready(function() {            
            /* ENDPOINT DATATABLE */
            var endpointTable = $('#endpointLatencyTable').DataTable({
                pageLength: 10,
                autoWidth: false,
                scrollX: true,
                responsive: false,
                order: [
                    [7, 'desc']
                ],
                columnDefs: [{
                    targets: 11,
                    orderable: false,
                    searchable: false
                }],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    lengthMenu: 'Show _MENU_ endpoints',
                    info: 'Showing _START_ to _END_ of _TOTAL_ endpoints',
                    zeroRecords: 'No matching endpoints found'
                }
            });
            /* SLOW REQUEST DATATABLE */
            $('#slowRequestTable').DataTable({
                pageLength: 5,
                autoWidth: false,
                scrollX: true,
                responsive: false,
                order: [
                    [3, 'desc']
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    lengthMenu: 'Show _MENU_ slow requests',
                    info: 'Showing _START_ to _END_ of _TOTAL_ slow requests',
                    zeroRecords: 'No matching slow requests found'
                }
            });
            /* SEARCH */
            $('#endpointSearch').on('keyup', function() {
                endpointTable.search(this.value).draw();
            });
            $('#endpointSearchBtn').on('click', function() {
                endpointTable.search($('#endpointSearch').val()).draw();
            });
            /* COLUMN FILTERS */
            function exactFilter(column, value) {
                var escaped = $.fn.dataTable.util.escapeRegex(value);
                endpointTable.column(column).search(escaped ? '^' + escaped + '$' : '', true, false).draw();
            }
            $('#integrationFilter').on('change', function() {
                endpointTable.column(1).search($(this).val()).draw();
            });
            $('#typeFilter').on('change', function() {
                exactFilter(2, $(this).val());
            });
            $('#environmentFilter').on('change', function() {
                exactFilter(3, $(this).val());
            });
            $('#latencyStatusFilter').on('change', function() {
                exactFilter(10, $(this).val());
            });
            $('#resetLatencyFilters').on('click', function() {
                $('#integrationFilter').val('').trigger('change');
                $('#typeFilter').val('');
                $('#environmentFilter').val('');
                $('#latencyStatusFilter').val('');
                $('#dateRange').val('7');
                $('#endpointSearch').val('');
                endpointTable.search('').columns().search('').draw();
            });
            /* CHART DEFAULTS */
            Chart.defaults.font.size = 10;
            Chart.defaults.color = '#858b95';
            /* LATENCY TREND */
            new Chart(document.getElementById('latencyTrendChart'), {
                type: 'line',
                data: {
                    labels: ['Oct 6', 'Oct 7', 'Oct 8', 'Oct 9', 'Oct 10', 'Oct 11', 'Oct 12'],
                    datasets: [{
                        label: 'Average',
                        data: [224, 236, 242, 258, 246, 251, 248],
                        borderColor: '#49ae9c',
                        tension: .35,
                        borderWidth: 2,
                        pointRadius: 3
                    }, {
                        label: 'P95',
                        data: [520, 560, 610, 680, 640, 720, 690],
                        borderColor: '#202654',
                        tension: .35,
                        borderWidth: 2,
                        pointRadius: 3
                    }, {
                        label: 'P99',
                        data: [1180, 1240, 1380, 1490, 1360, 1510, 1420],
                        borderColor: '#e3b10e',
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
                            beginAtZero: true,
                            ticks: {
                                callback: function(value) {
                                    return value + ' ms';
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
            /* LATENCY DISTRIBUTION */
            new Chart(document.getElementById('latencyDistributionChart'), {
                type: 'doughnut',
                data: {
                    labels: ['Under 250 ms', '250–500 ms', '500–1,000 ms', 'Over 1,000 ms'],
                    datasets: [{
                        data: [68.2, 21.4, 9.9, 0.5],
                        backgroundColor: ['#49ae9c', '#202654', '#f5c518', '#e05260'],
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
            /* INTEGRATION COMPARISON */
            new Chart(document.getElementById('integrationLatencyChart'), {
                type: 'bar',
                data: {
                    labels: ['Insight Research', 'Panel Network', 'Global Consumer', 'SampleConnect', 'NorthStar'],
                    datasets: [{
                        label: 'Average Latency',
                        data: [184, 212, 840, 238, 1420],
                        backgroundColor: '#202654',
                        borderRadius: 4,
                        maxBarThickness: 20
                    }, {
                        label: 'P95 Latency',
                        data: [420, 480, 1840, 560, 4200],
                        backgroundColor: '#49ae9c',
                        borderRadius: 4,
                        maxBarThickness: 20
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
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
                            ticks: {
                                callback: function(value) {
                                    return value + ' ms';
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
            /* CSV EXPORT */
            $('#exportLatency').on('click', function() {
                var rows = [
                    ['Endpoint', 'Integration', 'Type', 'Environment', 'Requests', 'Average Latency', 'P50', 'P95', 'P99', 'Slow Requests', 'Status']
                ];
                endpointTable.rows({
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
                link.download = 'hbg-api-latency.csv';
                document.body.appendChild(link);
                link.click();
                link.remove();
                setTimeout(function() {
                    URL.revokeObjectURL(url);
                }, 1000);
            });
            /* REFRESH - DEMO */
            $('#refreshLatency').on('click', function() {
                alert('Demo mode: connect the monitoring API to refresh latency metrics.');
            });
        });
    </script>

<?php include("../footer.php") ?>