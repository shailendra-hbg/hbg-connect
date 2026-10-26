<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">
        <!-- CONTENT HEADER -->
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Integration Health</h3> </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>dashboard.php">Home</a> </li>
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>api-integrations/integration-list.php">API Integrations</a> </li>
                        <li class="breadcrumb-item active">Integration Health</li>
                    </ol>
                </div>
            </div>
        </section>
        <div class="content">
            <!-- PAGE CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-3 integration-context">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="d-flex align-items-center">
                        <div class="section-icon purple"> <i class="fas fa-heartbeat"></i> </div>
                        <div>
                            <h6 class="page-context-title mb-0">
                                API Integration Health
                                <span class="status-pill success ml-2">
                                    Monitoring Active
                                </span>
                            </h6>
                            <div class="page-context-meta"> Demand & Supply APIs • Production & Sandbox • Technical Monitoring </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <button type="button" id="refreshHealth" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-sync-alt"></i> Refresh </button>
                        <button type="button" id="exportHealth" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-download"></i> Export Health </button>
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
                                <option value="INT-000145">Insight Panels Supply</option>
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
                            <label class="filter-label">Health Status</label>
                            <select id="healthFilter" class="custom-select">
                                <option value="">All Health</option>
                                <option value="Healthy">Healthy</option>
                                <option value="Degraded">Degraded</option>
                                <option value="Down">Down</option>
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
                            <button type="button" id="resetHealthFilters" class="btn btn-light-custom btn-sm btn-block"> <i class="fas fa-undo"></i> Reset </button>
                        </div>
                    </div>
                </div>
            </div>
            <!-- KPI SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">API Availability</div>
                            <div class="summary-value">99.82%</div>
                            <div class="summary-change green"> <i class="fas fa-check-circle"></i> Overall uptime </div>
                            <div class="summary-icon green"> <i class="fas fa-heartbeat"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">API Requests</div>
                            <div class="summary-value">8.42M</div>
                            <div class="summary-change"> Selected reporting period </div>
                            <div class="summary-icon"> <i class="fas fa-exchange-alt"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Average Latency</div>
                            <div class="summary-value">248 ms</div>
                            <div class="summary-change green"> Within target threshold </div>
                            <div class="summary-icon purple"> <i class="fas fa-stopwatch"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">API Error Rate</div>
                            <div class="summary-value">0.8%</div>
                            <div class="summary-change warning"> 67.4K failed requests </div>
                            <div class="summary-icon warning"> <i class="fas fa-exclamation-circle"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Healthy Integrations</div>
                            <div class="summary-value">34</div>
                            <div class="summary-change green"> 81% of integrations </div>
                            <div class="summary-icon green"> <i class="fas fa-check-double"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Degraded / Down</div>
                            <div class="summary-value">3</div>
                            <div class="summary-change warning"> 2 degraded • 1 down </div>
                            <div class="summary-icon danger"> <i class="fas fa-server"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Failed Webhooks</div>
                            <div class="summary-value">128</div>
                            <div class="summary-change warning"> 18 awaiting retry </div>
                            <div class="summary-icon warning"> <i class="fas fa-bell-slash"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Authentication Failures</div>
                            <div class="summary-value">342</div>
                            <div class="summary-change"> Across active integrations </div>
                            <div class="summary-icon danger"> <i class="fas fa-lock"></i> </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- HEALTH TREND -->
            <div class="row">
                <div class="col-xl-8">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon"> <i class="fas fa-chart-line"></i> </div>
                                <div>
                                    <h3 class="card-title">API Request & Error Trend</h3>
                                    <div class="section-subtitle"> Request volume and failed requests over time </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="health-chart">
                                <canvas id="requestTrendChart"></canvas>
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
                                    <h3 class="card-title">Integration Health Distribution</h3>
                                    <div class="section-subtitle"> Current technical health </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="health-doughnut">
                                <canvas id="healthDistributionChart"></canvas>
                            </div>
                            <div class="mt-3">
                                <div class="legend-row"> <span>
                                        <i class="legend-dot" style="background:#49ae9c"></i>
                                        Healthy
                                    </span> <strong>34</strong> </div>
                                <div class="legend-row"> <span>
                                        <i class="legend-dot" style="background:#e3b10e"></i>
                                        Degraded
                                    </span> <strong>2</strong> </div>
                                <div class="legend-row"> <span>
                                        <i class="legend-dot" style="background:#e05260"></i>
                                        Down
                                    </span> <strong>1</strong> </div>
                                <div class="legend-row"> <span>
                                        <i class="legend-dot" style="background:#a0a6af"></i>
                                        Not Monitored
                                    </span> <strong>5</strong> </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- LATENCY & ERROR -->
            <div class="row">
                <div class="col-lg-7">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon purple"> <i class="fas fa-stopwatch"></i> </div>
                                <div>
                                    <h3 class="card-title">API Latency Trend</h3>
                                    <div class="section-subtitle"> Average and P95 response time </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="health-chart">
                                <canvas id="latencyTrendChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-5">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon orange"> <i class="fas fa-exclamation-triangle"></i> </div>
                                <div>
                                    <h3 class="card-title">Error Categories</h3>
                                    <div class="section-subtitle"> Technical failures by category </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="health-chart">
                                <canvas id="errorCategoryChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- INTEGRATION HEALTH TABLE -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex justify-content-between align-items-center">
                        <div class="section-heading d-flex">
                            <div class="section-icon"> <i class="fas fa-server"></i> </div>
                            <div>
                                <h3 class="card-title">Integration Health Details</h3>
                                <div class="section-subtitle"> Integration-level monitoring and technical performance </div>
                            </div>
                        </div> <span class="text-muted" style="font-size:10px;">
                            Sample monitoring data
                        </span> </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-5">
                            <div class="input-group input-group-md search-box">
                                <input id="healthSearch" class="form-control" placeholder="Search integration, partner or ID..."> <span class="input-group-append">
                                    <button type="button" id="healthSearchBtn"
                                            class="btn btn-outline-theme btn-sm">
                                        <i class="fas fa-search"></i>
                                    </button>
                                </span> </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="healthTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>Integration</th>
                                <th>Partner</th>
                                <th>Type</th>
                                <th>Environment</th>
                                <th>Health</th>
                                <th>Uptime</th>
                                <th>Requests</th>
                                <th>Avg Latency</th>
                                <th>P95 Latency</th>
                                <th>Error Rate</th>
                                <th>Last Success</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <div class="table-title">Insight Research API</div>
                                    <div class="sub-value">INT-000041</div>
                                </td>
                                <td>Insight Research Group</td>
                                <td>Demand</td>
                                <td>Production</td>
                                <td> <span class="health-indicator healthy">
                                        <i class="fas fa-circle"></i> Healthy
                                    </span> </td>
                                <td class="positive">99.98%</td>
                                <td data-order="2840000">2.84M</td>
                                <td data-order="184">184 ms</td>
                                <td data-order="420">420 ms</td>
                                <td class="positive">0.2%</td>
                                <td data-order="2026-10-12 10:42">2 min ago</td>
                                <td>
                                    <a href="<?php echo $base_url; ?>api-integrations/api-activity.php?id=INT-000041" class="btn btn-sm action-btn" title="View API Activity"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View API Activity" width="12" > </a>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">Panel Network Supply API</div>
                                    <div class="sub-value">INT-000124</div>
                                </td>
                                <td>Panel Network Global</td>
                                <td>Supply</td>
                                <td>Production</td>
                                <td> <span class="health-indicator healthy">
                                        <i class="fas fa-circle"></i> Healthy
                                    </span> </td>
                                <td class="positive">99.96%</td>
                                <td data-order="1920000">1.92M</td>
                                <td data-order="212">212 ms</td>
                                <td data-order="480">480 ms</td>
                                <td>0.4%</td>
                                <td data-order="2026-10-12 10:41">3 min ago</td>
                                <td>
                                    <a href="<?php echo $base_url; ?>api-integrations/api-activity.php?id=INT-000124" class="btn btn-sm action-btn" title="View API Activity"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View API Activity" width="12" > </a>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">Global Consumer Exchange</div>
                                    <div class="sub-value">INT-000052</div>
                                </td>
                                <td>Global Consumer Insights</td>
                                <td>Demand</td>
                                <td>Production</td>
                                <td> <span class="health-indicator degraded">
                                        <i class="fas fa-circle"></i> Degraded
                                    </span> </td>
                                <td>98.42%</td>
                                <td data-order="1640000">1.64M</td>
                                <td data-order="840" class="warning">840 ms</td>
                                <td data-order="1840" class="warning">1,840 ms</td>
                                <td class="warning">2.8%</td>
                                <td data-order="2026-10-12 10:28">16 min ago</td>
                                <td>
                                    <a href="<?php echo $base_url; ?>api-integrations/api-errors.php?id=INT-000052" class="btn btn-sm action-btn" title="View Errors"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Errors" width="12" > </a>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">SampleConnect API</div>
                                    <div class="sub-value">INT-000131</div>
                                </td>
                                <td>SampleConnect</td>
                                <td>Supply</td>
                                <td>Production</td>
                                <td> <span class="health-indicator healthy">
                                        <i class="fas fa-circle"></i> Healthy
                                    </span> </td>
                                <td class="positive">99.91%</td>
                                <td data-order="1120000">1.12M</td>
                                <td data-order="238">238 ms</td>
                                <td data-order="560">560 ms</td>
                                <td>0.6%</td>
                                <td data-order="2026-10-12 10:39">5 min ago</td>
                                <td>
                                    <a href="<?php echo $base_url; ?>api-integrations/api-activity.php?id=INT-000131" class="btn btn-sm action-btn" title="View API Activity"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View API Activity" width="12" > </a>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">NorthStar Demand API</div>
                                    <div class="sub-value">INT-000063</div>
                                </td>
                                <td>NorthStar Research</td>
                                <td>Demand</td>
                                <td>Production</td>
                                <td> <span class="health-indicator down">
                                        <i class="fas fa-circle"></i> Down
                                    </span> </td>
                                <td class="warning">96.20%</td>
                                <td data-order="480000">480K</td>
                                <td data-order="0">—</td>
                                <td data-order="0">—</td>
                                <td class="text-danger">12.4%</td>
                                <td data-order="2026-10-12 08:14">2h 30m ago</td>
                                <td>
                                    <a href="<?php echo $base_url; ?>api-integrations/api-errors.php?id=INT-000063" class="btn btn-sm action-btn" title="View Errors"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Errors" width="12" > </a>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">Insight Panels Supply</div>
                                    <div class="sub-value">INT-000145</div>
                                </td>
                                <td>Insight Panels</td>
                                <td>Supply</td>
                                <td>Production</td>
                                <td> <span class="health-indicator healthy">
                                        <i class="fas fa-circle"></i> Healthy
                                    </span> </td>
                                <td class="positive">99.88%</td>
                                <td data-order="420000">420K</td>
                                <td data-order="265">265 ms</td>
                                <td data-order="610">610 ms</td>
                                <td>0.7%</td>
                                <td data-order="2026-10-12 10:37">7 min ago</td>
                                <td>
                                    <a href="<?php echo $base_url; ?>api-integrations/api-activity.php?id=INT-000145" class="btn btn-sm action-btn" title="View API Activity"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View API Activity" width="12" > </a>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <!-- ENDPOINT HEALTH -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-code"></i> </div>
                        <div>
                            <h3 class="card-title">Endpoint Health</h3>
                            <div class="section-subtitle"> Availability, response time and failures by API endpoint </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="endpointHealthTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>Endpoint</th>
                                <th>Integration</th>
                                <th>Method</th>
                                <th>Requests</th>
                                <th>Success Rate</th>
                                <th>Avg Latency</th>
                                <th>P95 Latency</th>
                                <th>HTTP Errors</th>
                                <th>Last Call</th>
                                <th>Status</th>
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
                                <td class="positive">99.9%</td>
                                <td>142 ms</td>
                                <td>310 ms</td>
                                <td>218</td>
                                <td>2 min ago</td>
                                <td><span class="status-badge status-active">Healthy</span></td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">Survey Detail</div>
                                    <div class="sub-value">/api/v2/surveys/{id}</div>
                                </td>
                                <td>INT-000041</td>
                                <td><span class="method-badge get">GET</span></td>
                                <td>512,840</td>
                                <td class="positive">99.8%</td>
                                <td>184 ms</td>
                                <td>420 ms</td>
                                <td>410</td>
                                <td>3 min ago</td>
                                <td><span class="status-badge status-active">Healthy</span></td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">Respondent Entry</div>
                                    <div class="sub-value">/api/v2/respondents/entry</div>
                                </td>
                                <td>INT-000124</td>
                                <td><span class="method-badge post">POST</span></td>
                                <td>1,284,120</td>
                                <td class="positive">99.6%</td>
                                <td>212 ms</td>
                                <td>480 ms</td>
                                <td>2,184</td>
                                <td>1 min ago</td>
                                <td><span class="status-badge status-active">Healthy</span></td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">Quota Availability</div>
                                    <div class="sub-value">/api/v3/quotas</div>
                                </td>
                                <td>INT-000052</td>
                                <td><span class="method-badge get">GET</span></td>
                                <td>428,120</td>
                                <td class="warning">96.8%</td>
                                <td class="warning">840 ms</td>
                                <td class="warning">1,840 ms</td>
                                <td>13,700</td>
                                <td>16 min ago</td>
                                <td><span class="status-badge event-warning">Degraded</span></td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">Authentication</div>
                                    <div class="sub-value">/api/v1/auth/token</div>
                                </td>
                                <td>INT-000063</td>
                                <td><span class="method-badge post">POST</span></td>
                                <td>84,210</td>
                                <td class="text-danger">87.6%</td>
                                <td>—</td>
                                <td>—</td>
                                <td>10,442</td>
                                <td>2h 30m ago</td>
                                <td><span class="status-badge badge-danger-soft">Down</span></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <!-- EXCEPTIONS -->
            <div class="row">
                <div class="col-lg-7">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="d-flex justify-content-between align-items-center">
                                <div class="section-heading d-flex">
                                    <div class="section-icon orange"> <i class="fas fa-exclamation-triangle"></i> </div>
                                    <div>
                                        <h3 class="card-title">Active Technical Exceptions</h3>
                                        <div class="section-subtitle"> Issues requiring investigation or resolution </div>
                                    </div>
                                </div> <a href="<?php echo $base_url; ?>api-integrations/api-errors.php" class="small-view-link">View All</a> </div>
                        </div>
                        <div class="card-body">
                            <div class="exception-item">
                                <div class="recent-icon badge-danger-soft"> <i class="fas fa-times-circle"></i> </div>
                                <div class="exception-content">
                                    <div class="exception-title"> NorthStar Demand API unavailable </div>
                                    <div class="exception-description"> Authentication endpoint is returning repeated timeout failures. </div>
                                    <div class="exception-meta"> INT-000063 • ERR-002841 • First detected 08:14 AM </div>
                                </div> <span class="status-badge badge-danger-soft">Critical</span> </div>
                            <div class="exception-item">
                                <div class="recent-icon orange"> <i class="fas fa-clock"></i> </div>
                                <div class="exception-content">
                                    <div class="exception-title"> Elevated latency on quota endpoint </div>
                                    <div class="exception-description"> Global Consumer Exchange P95 latency exceeds the configured threshold. </div>
                                    <div class="exception-meta"> INT-000052 • ERR-002817 • Detected 10:12 AM </div>
                                </div> <span class="status-badge event-warning">Warning</span> </div>
                            <div class="exception-item">
                                <div class="recent-icon orange"> <i class="fas fa-bell-slash"></i> </div>
                                <div class="exception-content">
                                    <div class="exception-title"> Webhook delivery retries pending </div>
                                    <div class="exception-description"> 18 outgoing postbacks are awaiting another delivery attempt. </div>
                                    <div class="exception-meta"> Multiple integrations • WEB-004192 </div>
                                </div> <span class="status-badge event-warning">Warning</span> </div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-5">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon purple"> <i class="fas fa-clipboard-check"></i> </div>
                                <div>
                                    <h3 class="card-title">Monitoring Configuration</h3>
                                    <div class="section-subtitle"> Reference thresholds for health indicators </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="legend-row"> <span>Uptime Target</span> <strong>99.9%</strong> </div>
                            <div class="legend-row"> <span>Average Latency Warning</span> <strong>500 ms</strong> </div>
                            <div class="legend-row"> <span>P95 Latency Warning</span> <strong>1,000 ms</strong> </div>
                            <div class="legend-row"> <span>Error Rate Warning</span> <strong>2.0%</strong> </div>
                            <div class="legend-row"> <span>API Health Check Interval</span> <strong>5 minutes</strong> </div>
                            <div class="legend-row"> <span>Monitoring Environment</span> <strong>Production</strong> </div>
                            <div class="info-message mt-2"> <i class="fas fa-info-circle"></i> These are example monitoring thresholds. Actual thresholds should be configurable by integration and governed through API Settings and alert rules. </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    
    <script>
        $(document).ready(function() {
            /* INTEGRATION HEALTH DATATABLE */
            var healthTable = $('#healthTable').DataTable({
                pageLength: 10,
                autoWidth: false,
                scrollX: true,
                responsive: false,
                order: [
                    [5, 'asc']
                ],
                columnDefs: [{
                    targets: 11,
                    orderable: false,
                    searchable: false
                }],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    lengthMenu: 'Show _MENU_ integrations',
                    info: 'Showing _START_ to _END_ of _TOTAL_ integrations',
                    zeroRecords: 'No matching integrations found'
                }
            });

            /* ENDPOINT HEALTH DATATABLE */
            var endpointTable = $('#endpointHealthTable').DataTable({
                pageLength: 10,
                autoWidth: false,
                scrollX: true,
                responsive: false,
                order: [
                    [7, 'desc']
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    lengthMenu: 'Show _MENU_ endpoints',
                    info: 'Showing _START_ to _END_ of _TOTAL_ endpoints',
                    zeroRecords: 'No matching endpoints found'
                }
            });

            /* SEARCH & FILTERS */
            $('#healthSearch').on('keyup', function() {
                healthTable.search(this.value).draw();
            });
            $('#healthSearchBtn').on('click', function() {
                healthTable.search($('#healthSearch').val()).draw();
            });

            function columnFilter(column, value) {
                var escaped = $.fn.dataTable.util.escapeRegex(value);
                healthTable.column(column).search(escaped ? '^' + escaped + '$' : '', true, false).draw();
            }
            $('#integrationFilter').on('change', function() {
                healthTable.column(0).search($(this).val()).draw();
            });
            $('#typeFilter').on('change', function() {
                columnFilter(2, $(this).val());
            });
            $('#environmentFilter').on('change', function() {
                columnFilter(3, $(this).val());
            });
            $('#healthFilter').on('change', function() {
                columnFilter(4, $(this).val());
            });
            $('#resetHealthFilters').on('click', function() {
                $('#integrationFilter').val('').trigger('change');
                $('#typeFilter').val('');
                $('#environmentFilter').val('');
                $('#healthFilter').val('');
                $('#healthSearch').val('');
                $('#dateRange').val('7');
                healthTable.search('').columns().search('').draw();
            });

            /* CHART CONFIGURATION */
            Chart.defaults.font.family = "'Source Sans Pro', sans-serif";
            Chart.defaults.font.size = 10;
            Chart.defaults.color = '#858b95';
            var chartInstances = [];

            function createChart(elementId, config) {
                var element = document.getElementById(elementId);
                if(!element) return;
                var chart = new Chart(element, config);
                chartInstances.push(chart);
                return chart;
            }

            /* REQUEST TREND */
            createChart('requestTrendChart', {
                type: 'line',
                data: {
                    labels: ['Oct 6', 'Oct 7', 'Oct 8', 'Oct 9', 'Oct 10', 'Oct 11', 'Oct 12'],
                    datasets: [{
                        label: 'Requests',
                        data: [1080000, 1140000, 1210000, 1180000, 1290000, 1250000, 1270000],
                        borderColor: '#202654',
                        backgroundColor: 'rgba(32,38,84,.08)',
                        fill: true,
                        tension: .35,
                        borderWidth: 2,
                        pointRadius: 3,
                        yAxisID: 'y'
                    }, {
                        label: 'Failed Requests',
                        data: [7800, 8400, 9100, 10200, 9800, 11100, 11000],
                        borderColor: '#e05260',
                        backgroundColor: 'rgba(224,82,96,.1)',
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
                            position: 'left',
                            beginAtZero: true,
                            ticks: {
                                callback: function(value) {
                                    return(value / 1000000).toFixed(1) + 'M';
                                }
                            }
                        },
                        y1: {
                            position: 'right',
                            beginAtZero: true,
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

            /* HEALTH DISTRIBUTION */
            createChart('healthDistributionChart', {
                type: 'doughnut',
                data: {
                    labels: ['Healthy', 'Degraded', 'Down', 'Not Monitored'],
                    datasets: [{
                        data: [34, 2, 1, 5],
                        backgroundColor: ['#49ae9c', '#e3b10e', '#e05260', '#a0a6af'],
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

            /* LATENCY TREND */
            createChart('latencyTrendChart', {
                type: 'line',
                data: {
                    labels: ['Oct 6', 'Oct 7', 'Oct 8', 'Oct 9', 'Oct 10', 'Oct 11', 'Oct 12'],
                    datasets: [{
                        label: 'Average Latency',
                        data: [224, 236, 242, 258, 246, 251, 248],
                        borderColor: '#49ae9c',
                        backgroundColor: 'rgba(73,174,156,.08)',
                        fill: true,
                        tension: .35,
                        borderWidth: 2,
                        pointRadius: 3
                    }, {
                        label: 'P95 Latency',
                        data: [520, 560, 610, 680, 640, 720, 690],
                        borderColor: '#e3b10e',
                        backgroundColor: 'transparent',
                        tension: .35,
                        borderWidth: 2,
                        pointRadius: 3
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

            /* ERROR CATEGORIES */
            createChart('errorCategoryChart', {
                type: 'bar',
                data: {
                    labels: ['Timeout', 'Authentication', 'Mapping', 'Webhook', 'Rate Limit'],
                    datasets: [{
                        label: 'Errors',
                        data: [24280, 18420, 12140, 8120, 4440],
                        backgroundColor: ['#202654', '#e05260', '#7359d6', '#49ae9c', '#f5c518'],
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

            /* CSV EXPORT */
            $('#exportHealth').on('click', function() {
                var headers = ['Integration', 'Partner', 'Type', 'Environment', 'Health', 'Uptime', 'Requests', 'Avg Latency', 'P95 Latency', 'Error Rate', 'Last Success'];
                var rows = [headers];
                healthTable.rows({
                    search: 'applied'
                }).every(function() {
                    var values = [];
                    $(this.node()).find('td').slice(0, 11).each(function() {
                        values.push($(this).text().replace(/\s+/g, ' ').trim());
                    });
                    rows.push(values);
                });

                function safeCsv(value) {
                    value = String(value);
                    // Prevent spreadsheet formula execution.
                    if(/^[\s]*[=+\-@]/.test(value)) {
                        value = "'" + value;
                    }
                    return '"' + value.replace(/"/g, '""') + '"';
                }
                var csv = rows.map(function(row) {
                    return row.map(safeCsv).join(',');
                }).join('\r\n');
                var blob = new Blob(['\uFEFF' + csv], {
                    type: 'text/csv;charset=utf-8;'
                });
                var url = URL.createObjectURL(blob);
                var link = document.createElement('a');
                link.href = url;
                link.download = 'hbg-integration-health.csv';
                document.body.appendChild(link);
                link.click();
                link.remove();
                setTimeout(function() {
                    URL.revokeObjectURL(url);
                }, 1000);
            });

            /* ============================================
            REFRESH

            Frontend prototype only.
            Replace with backend monitoring API calls.
            ============================================ */

            $('#refreshHealth').on('click', function() {
                var $button = $(this);
                $button.prop('disabled', true);
                $button.find('i').addClass('fa-spin');
                setTimeout(function() {
                    $button.prop('disabled', false);
                    $button.find('i').removeClass('fa-spin');
                    alert('Demo mode: connect the monitoring API to refresh health metrics.');
                }, 500);
            });

        });
    </script>

<?php include("../footer.php") ?>
