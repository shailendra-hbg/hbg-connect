<?php include("header.php") ?>   
<?php include("sidebar.php") ?>  
     
    <div class="content-wrapper dashboard">
        <div class="content">
            <div class="card payslip-card position-relative flex-fill p-2">
                <div class="card-body p-0">
                    <form action="#.">
                        <div class="d-flex flex-wrap align-items-center dashboard-filters">
                            <div class="form-group mb-0">
                                <select class="form-control select2">
                                    <option selected="selected">Today</option>
                                    <option>Yesterday</option>
                                    <option>Last 7 Days</option>
                                    <option>This Month</option>
                                    <option>Last Month</option>
                                </select>
                            </div>
                            <div class="form-group mb-0">
                                <select class="form-control select2">
                                    <option selected="selected">All Partners</option>
                                    <option>Partner 1</option>
                                    <option>Partner 2</option>
                                    <option>Partner 3</option>
                                    <option>Partner 4</option>
                                </select>
                            </div>
                            <div class="form-group mb-0">
                                <select class="form-control select2">
                                    <option selected="selected">All Integration Types</option>
                                    <option>Partner 1</option>
                                    <option>Partner 2</option>
                                    <option>Partner 3</option>
                                    <option>Partner 4</option>
                                </select>
                            </div>
                            <div class="form-group mb-0">
                                <select class="form-control select2">
                                    <option selected="selected">All Environments</option>
                                    <option>Partner 1</option>
                                    <option>Partner 2</option>
                                    <option>Partner 3</option>
                                    <option>Partner 4</option>
                                </select>
                            </div>
                            <div class="form-group mb-0">
                                <select class="form-control select2">
                                    <option selected="selected">All Statuses</option>
                                    <option>Partner 1</option>
                                    <option>Partner 2</option>
                                    <option>Partner 3</option>
                                    <option>Partner 4</option>
                                </select>
                            </div>
                            <div class="form-group mb-0">
                                <select class="form-control select2">
                                    <option selected="selected">All Endpoints</option>
                                    <option>Partner 1</option>
                                    <option>Partner 2</option>
                                    <option>Partner 3</option>
                                    <option>Partner 4</option>
                                </select>
                            </div>
                            <div class="form-group1 mb-0">
                                <a href="#" class="btn btn-outline-primary btn-sm border-radius mr-1"><i class="fa fa-bookmark"></i> Save View</a>
                                <a href="#" class="btn btn-primary btn-sm border-radius"><i class="fa fa-download"></i> Export</a>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
            <div class="row">
                <div class="col d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="info-box p-0 shadow-none mb-0">
                            <span class="info-box-icon bg-primary elevation-1"><i class="fas fa-link"></i></span>
                            <div class="info-box-content">
                                <span class="info-box-text">Active Integrations</span>
                                <span class="info-box-number">28</span>
                                <span class="info-box-text text-green"><i class="fas fa-arrow-up"></i> 7.70%</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="info-box p-0 shadow-none mb-0">
                            <span class="info-box-icon bg-success elevation-1"><i class="fa fa-check"></i></span>
                            <div class="info-box-content">
                                <span class="info-box-text">Healthy Integrations</span>
                                <span class="info-box-number">24</span>
                                <span class="info-box-text text-green"><i class="fas fa-arrow-up"></i> 9.10%</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="info-box p-0 shadow-none mb-0">
                            <span class="info-box-icon bg-warning elevation-1"><i class="fas fa-exclamation-triangle"></i></span>
                            <div class="info-box-content">
                                <span class="info-box-text">Degraded Integrations</span>
                                <span class="info-box-number">03</span>
                                <span class="info-box-text text-danger"><i class="fas fa-arrow-down"></i> 25.00%</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="info-box p-0 shadow-none mb-0">
                            <span class="info-box-icon bg-danger elevation-1"><i class="fas fa-times"></i></span>
                            <div class="info-box-content">
                                <span class="info-box-text">Failed Integrations</span>
                                <span class="info-box-number">01</span>
                                <span class="info-box-text text-danger"><i class="fas fa-arrow-down"></i> 50.00%</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="info-box p-0 shadow-none mb-0">
                            <span class="info-box-icon bg-info elevation-1"><i class="fa fa-layer-group"></i></span>
                            <div class="info-box-content">
                                <span class="info-box-text">Total API Requests</span>
                                <span class="info-box-number">1.24M</span>
                                <span class="info-box-text text-green"><i class="fas fa-arrow-up"></i> 18.70%</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="info-box p-0 shadow-none mb-0">
                            <span class="info-box-icon bg-danger elevation-1"><i class="fas fa-exclamation-triangle"></i></span>
                            <div class="info-box-content">
                                <span class="info-box-text">Error Rate</span>
                                <span class="info-box-number">0.08%</span>
                                <span class="info-box-text text-green"><i class="fas fa-arrow-down"></i> 43.70%</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="info-box p-0 shadow-none mb-0">
                            <span class="info-box-icon bg-purple elevation-1"><i class="fas fa-clock"></i></span>
                            <div class="info-box-content">
                                <span class="info-box-text">P95 Latency</span>
                                <span class="info-box-number">320 ms</span>
                                <span class="info-box-text text-green"><i class="fas fa-arrow-down"></i> 15.70%</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="info-box p-0 shadow-none mb-0">
                            <span class="info-box-icon bg-orange elevation-1"><i class="fas fa-lock"></i></span>
                            <div class="info-box-content">
                                <span class="info-box-text">Authentication Failures</span>
                                <span class="info-box-number">12</span>
                                <span class="info-box-text text-danger"><i class="fas fa-arrow-down"></i> 60.00%</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="info-box p-0 shadow-none mb-0">
                            <span class="info-box-icon bg-info elevation-1"><i class="fas fa-file-alt"></i></span>
                            <div class="info-box-content">
                                <span class="info-box-text">Mapping Errors</span>
                                <span class="info-box-number">34</span>
                                <span class="info-box-text text-success"><i class="fas fa-arrow-down"></i> 47.00%</span>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="info-box p-0 shadow-none mb-0">
                            <span class="info-box-icon bg-pink elevation-1"><i class="fas fa-project-diagram"></i></span>
                            <div class="info-box-content">
                                <span class="info-box-text">Failed Webhooks</span>
                                <span class="info-box-number">07</span>
                                <span class="info-box-text text-success"><i class="fas fa-arrow-down"></i> 75.00%</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="row">
                <div class="col-xl-4 col-lg-6 d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="panel-head">
                            <div class="panel-title">
                                <i class="fas fa-chart-bar"></i>
                                <span>API Request Volume</span>
                            </div>
                            <select class="period-select chart-period" data-chart="requests">
                                <option>Hourly</option>
                                <option>Daily</option>
                                <option>Weekly</option>
                            </select>
                        </div>
                        <div class="chart-legend">
                            <span><span class="legend-dot" style="background:rgb(32 38 84 / 90%)"></span>Demand API</span>
                            <span><span class="legend-dot" style="background:#0c9c62"></span>Supply API</span>
                        </div>
                        <div class="chart-box"><canvas id="requestChart"></canvas></div>
                    </div>
                </div>
                <div class="col-xl-4 col-lg-6 d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="panel-head">
                            <div class="panel-title">
                                <i class="fas fa-exclamation-triangle"></i>
                                <span>API Error Rate Trend</span>
                            </div>
                            <select class="period-select chart-period" data-chart="errors">
                                <option>Hourly</option>
                                <option>Daily</option>
                                <option>Weekly</option>
                            </select>
                        </div>
                        <div class="chart-box" style="height:181px;">
                            <canvas id="errorChart"></canvas>
                        </div>
                    </div>
                </div>
                <div class="col-xl-4 col-lg-6 d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="panel-head">
                            <div class="panel-title">
                                <i class="fas fa-clock"></i>
                                <span>API Latency (P50 / P95)</span>
                            </div>
                            <select class="period-select chart-period" data-chart="latency">
                                <option>Hourly</option>
                                <option>Daily</option>
                                <option>Weekly</option>
                            </select>
                        </div>
                        <div class="chart-legend">
                            <span><span class="legend-dot" style="background:rgb(32 38 84 / 90%)"></span>P50 Latency</span>
                            <span><span class="legend-dot" style="background:#7537e7"></span>P95 Latency</span>
                        </div>
                        <div class="chart-box"><canvas id="latencyChart"></canvas></div>
                    </div>
                </div>
                <div class="col-xl-6 col-lg-12 d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="panel-head">
                            <div class="panel-title">
                                <i class="fas fa-life-ring"></i>
                                <span>Integration Health</span>
                            </div>
                            <a class="panel-link view-all" href="#">View All</a>
                        </div>
                        <div class="table-responsive">
                            <table class="dashboard-table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Partner</th>
                                        <th>Type</th>
                                        <th>Environment</th>
                                        <th>Status</th>
                                        <th>Success Rate</th>
                                        <th>P95 Latency</th>
                                        <th>Last Success</th>
                                        <th>Last Error</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>1</td>
                                        <td><a href="#">Client A</a></td>
                                        <td>Demand</td>
                                        <td>Production</td>
                                        <td><span class="status-pill success"><i class="fas fa-circle"></i>Healthy</span></td>
                                        <td>99.98%</td>
                                        <td>210 ms</td>
                                        <td>14:31</td>
                                        <td></td>
                                    </tr>
                                    <tr>
                                        <td>2</td>
                                        <td><a href="#">Client B</a></td>
                                        <td>Demand</td>
                                        <td>Production</td>
                                        <td><span class="status-pill warning"><i class="fas fa-circle"></i>Degraded</span></td>
                                        <td>98.12%</td>
                                        <td>520 ms</td>
                                        <td>14:28</td>
                                        <td>Timeout</td>
                                    </tr>
                                    <tr>
                                        <td>3</td>
                                        <td><a href="#">Supplier X</a></td>
                                        <td>Supply</td>
                                        <td>Production</td>
                                        <td><span class="status-pill success"><i class="fas fa-circle"></i>Healthy</span></td>
                                        <td>99.95%</td>
                                        <td>180 ms</td>
                                        <td>14:32</td>
                                        <td>-</td>
                                    </tr>
                                    <tr>
                                        <td>4</td>
                                        <td><a href="#">Supplier Y</a></td>
                                        <td>Supply</td>
                                        <td>Production</td>
                                        <td><span class="status-pill success"><i class="fas fa-circle"></i>Healthy</span></td>
                                        <td>99.87%</td>
                                        <td>260 ms</td>
                                        <td>14:32</td>
                                        <td>-</td>
                                    </tr>
                                    <tr>
                                        <td>5</td>
                                        <td><a href="#">Client C</a></td><td>Demand</td>
                                        <td>Sandbox</td>
                                        <td><span class="status-pill danger"><i class="fas fa-circle"></i>Failed</span></td>
                                        <td>72.40%</td>
                                        <td>1,240 ms</td>
                                        <td>13:05</td>
                                        <td style="color:#ef3340">Auth Error</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div class="col-xl-6 col-lg-12 d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="panel-head">
                            <div class="panel-title">
                                <i class="fas fa-th-large"></i>
                                <span>Top API Errors</span>
                            </div>
                            <a class="panel-link view-all" href="#">View All</a>
                        </div>
                        <div class="table-responsive">
                            <table class="dashboard-table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Error Type</th>
                                        <th>Count</th>
                                        <th>% of Total</th>
                                        <th>Trend</th>
                                        <th>Top Partner</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>1</td>
                                        <td>Timeout (504)</td>
                                        <td>642</td>
                                        <td>42.3%</td>
                                        <td><canvas class="tiny-trend" data-color="#f13a43" data-values="7,10,8,13,11,15"></canvas></td>
                                        <td>Client B</td>
                                    </tr>
                                    <tr>
                                        <td>2</td>
                                        <td>Bad Request (400)</td>
                                        <td>318</td>
                                        <td>21.0%</td>
                                        <td><canvas class="tiny-trend" data-color="#f2ae14" data-values="8,11,9,13,8,10"></canvas></td>
                                        <td>Client C</td>
                                    </tr>
                                    <tr>
                                        <td>3</td>
                                        <td>Unauthorized (401)</td>
                                        <td>162</td>
                                        <td>10.7%</td>
                                        <td><canvas class="tiny-trend" data-color="#19a96e" data-values="6,8,7,10,9,11"></canvas></td><td>Supplier Y</td>
                                    </tr>
                                    <tr>
                                        <td>4</td>
                                        <td>Mapping Error</td>
                                        <td>134</td>
                                        <td>8.8%</td>
                                        <td><canvas class="tiny-trend" data-color="#19a96e" data-values="5,8,6,9,7,10"></canvas></td><td>Client A</td>
                                    </tr>
                                    <tr>
                                        <td>5</td>
                                        <td>Internal Error (500)</td>
                                        <td>98</td>
                                        <td>6.5%</td>
                                        <td><canvas class="tiny-trend" data-color="#19a96e" data-values="4,7,6,8,7,9"></canvas></td>
                                        <td>Supplier Z</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div class="col-xl-4 col-lg-6 d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="panel-head">
                            <div class="panel-title">
                                <i class="fas fa-user-cog"></i>
                                <span>Webhook / Postback Delivery</span>
                            </div>
                            <a class="panel-link view-all" href="#">View All</a>
                        </div>
                        <div class="metric-row">
                            <div class="metric">
                                <div class="metric-label">Total Webhooks</div>
                                <div class="metric-value">8,420</div>
                                <div class="metric-change green"><i class="fas fa-arrow-up"></i> 12.4%</div>
                            </div>
                            <div class="metric">
                                <div class="metric-label">Delivered</div>
                                <div class="metric-value">8,344</div>
                                <div class="metric-change green"><i class="fas fa-circle"></i> 99.1%</div>
                            </div>
                            <div class="metric">
                                <div class="metric-label">Failed</div>
                                <div class="metric-value">54</div>
                                <div class="metric-change red"><i class="fas fa-dot-circle"></i> 0.6%</div>
                            </div>
                            <div class="metric">
                                <div class="metric-label">Pending Retry</div>
                                <div class="metric-value">18</div>
                                <div class="metric-change red"><i class="fas fa-dot-circle"></i> 0.2%</div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-4 col-lg-6 d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="panel-head">
                            <div class="panel-title">
                                <i class="fas fa-lock section-icon-orange"></i>
                                <span>Authentication Status</span>
                            </div>
                            <a class="panel-link view-all" href="#">View All</a>
                        </div>
                        <div class="metric-row">
                            <div class="metric">
                                <div class="metric-label">Successful Auth</div>
                                <div class="metric-value">1.23M</div>
                                <div class="metric-change green"><i class="fas fa-circle"></i> 99.0%</div>
                            </div>
                            <div class="metric">
                                <div class="metric-label">Failed Auth</div>
                                <div class="metric-value">12,340</div>
                                <div class="metric-change red"><i class="fas fa-arrow-down"></i> 1.0%</div>
                            </div>
                            <div class="metric">
                                <div class="metric-label">Expired Tokens</div>
                                <div class="metric-value">3</div>
                                <div class="metric-change green"><i class="fas fa-circle"></i> 0.0%</div>
                            </div>
                            <div class="metric">
                                <div class="metric-label">Expiring Soon</div>
                                <div class="metric-value">5</div>
                                <div class="metric-change blue"><i class="fas fa-dot-circle"></i> <u>View</u></div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-4 col-lg-6 d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="panel-head">
                            <div class="panel-title">
                                <i class="fas fa-file-alt section-icon-blue"></i>
                                <span>Mapping Status</span>
                            </div>
                            <a class="panel-link view-all" href="#">View All</a>
                        </div>
                        <div class="metric-row">
                            <div class="metric">
                                <div class="metric-label">Mapped Fields</div>
                                <div class="metric-value">1,248</div>
                                <div class="metric-change green"><i class="fas fa-circle"></i> 98.2%</div>
                            </div>
                            <div class="metric">
                                <div class="metric-label">Unmapped Fields</div>
                                <div class="metric-value">23</div>
                                <div class="metric-change red"><i class="fas fa-circle"></i> 1.8%</div>
                            </div>
                            <div class="metric">
                                <div class="metric-label">New Values (24h)</div>
                                <div class="metric-value">8</div>
                                <div class="metric-change blue"><u>Review</u></div>
                            </div>
                            <div class="metric">
                                <div class="metric-label">Mapping Errors</div>
                                <div class="metric-value">34</div>
                                <div class="metric-change red"><i class="fas fa-arrow-up"></i> 47.0%</div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-6 col-lg-12 d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="panel-head">
                            <div class="panel-title">
                                <i class="fas fa-exclamation-triangle section-icon-red"></i>
                                <span>Critical Alerts <span class="alert-count">(8)</span></span>
                            </div>
                        </div>
                        <div class="table-responsive">
                            <table class="dashboard-table alert-table">
                                <thead>
                                    <tr>
                                        <th>Time</th>
                                        <th>Severity</th>
                                        <th>Integration</th>
                                        <th>Issue</th>
                                        <th>Message</th>
                                        <th>Status</th>
                                        <th>Owner</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>14:25</td>
                                        <td><span class="text-danger"><i class="fas fa-exclamation-triangle"></i> Critical</span></td>
                                        <td><a href="#">Client C</a></td>
                                        <td>Authentication</td>
                                        <td>Production credentials invalid</td>
                                        <td><span class="status-pill danger">Open</span></td>
                                        <td>Alex R.</td>
                                    </tr>
                                    <tr>
                                        <td>12:10</td>
                                        <td><span class="text-warning"><i class="fas fa-exclamation-triangle"></i> High</span></td>
                                        <td><a href="#">Supplier Z</a></td>
                                        <td>High Error Rate</td>
                                        <td>Error rate above 5% (6.8%)</td>
                                        <td><span class="status-pill info">Investigating</span></td>
                                        <td>Priya K.</td>
                                    </tr>
                                    <tr>
                                        <td>10:35</td>
                                        <td><span class="text-warning"><i class="fas fa-exclamation-triangle"></i> High</span></td>
                                        <td><a href="#">Client B</a></td>
                                        <td>API Timeout</td>
                                        <td>Increased timeouts on survey endpoint</td>
                                        <td><span class="status-pill danger">Open</span></td>
                                        <td>Mark T.</td>
                                    </tr>
                                    <tr>
                                        <td>09:48</td>
                                        <td><span class="text-danger"><i class="fas fa-exclamation-triangle"></i> Critical</span></td>
                                        <td><a href="#">Supplier Y</a></td>
                                        <td>Mapping</td>
                                        <td>Required field mapping failed</td>
                                        <td><span class="status-pill info">Investigating</span></td>
                                        <td>Sam P.</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
                <div class="col-xl-6 col-lg-12 d-flex">
                    <div class="card payslip-card position-relative flex-fill p-2">
                        <div class="panel-head">
                            <div class="panel-title">
                                <i class="fas fa-clock section-icon-blue"></i>
                                <span>Recent API Activity</span>
                            </div>
                            <a class="panel-link view-all" href="#">View All</a>
                        </div>
                        <div class="table-responsive">
                            <table class="dashboard-table">
                                <thead>
                                    <tr>
                                        <th>Time</th>
                                        <th>Event</th>
                                        <th>Integration</th>
                                        <th>Endpoint</th>
                                        <th>Status</th>
                                        <th>Response Time</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>14:31</td>
                                        <td>Request</td>
                                        <td><a href="#">Supplier X</a></td>
                                        <td>/surveys</td>
                                        <td><span class="status-pill success"><i class="fas fa-circle"></i> Success</span></td>
                                        <td>220 ms</td>
                                    </tr>
                                    <tr>
                                        <td>14:30</td>
                                        <td>Webhook</td>
                                        <td><a href="#">Client A</a></td>
                                        <td>/callback</td>
                                        <td><span class="status-pill success"><i class="fas fa-circle"></i> Success</span></td>
                                        <td>180 ms</td>
                                    </tr>
                                    <tr>
                                        <td>14:28</td>
                                        <td>Request</td>
                                        <td><a href="#">Client B</a></td>
                                        <td>/survey/details</td>
                                        <td><span class="status-pill danger"><i class="fas fa-circle"></i> Timeout</span></td>
                                        <td>&gt; 5,000 ms</td>
                                    </tr>
                                    <tr>
                                        <td>14:27</td>
                                        <td>Auth</td>
                                        <td><a href="#">Client C</a></td>
                                        <td>/token</td>
                                        <td><span class="status-pill danger"><i class="fas fa-circle"></i> Failed</span></td>
                                        <td>-</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        (function () {
            const labels = [
                '00:00','01:00','02:00','03:00','04:00','05:00',
                '06:00','07:00','08:00','09:00','10:00','11:00',
                '12:00','13:00','14:00','15:00','16:00','17:00',
                '18:00','19:00','20:00','21:00','22:00','23:00'
            ];

            const common = {
                responsive: true,
                maintainAspectRatio: false,
                animation: { duration: 500 },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#123b68',
                        padding: 9,
                        displayColors: true
                    }
                },
                scales: {
                    x: {
                        grid: { color: '#edf3f8', drawBorder: false },
                        ticks: { color: '#68819b', font: { size: 10 }, maxTicksLimit: 7 }
                    },
                    y: {
                        grid: { color: '#edf3f8', drawBorder: false },
                        border: { display: false },
                        ticks: { color: '#68819b', font: { size: 10 } }
                    }
                }
            };

            const requestChart = new Chart(document.getElementById('requestChart'), {
                type: 'bar',
                data: {
                    labels,
                    datasets: [
                        {
                            label: 'Demand API',
                            data: [7,6,9,7,10,16,19,18,21,28,23,20,16,13,11,12,15,10,14,17,20,21,20,16],
                            backgroundColor: 'rgb(32 38 84 / 90%)',
                            borderRadius: 2,
                            barPercentage: .72,
                            categoryPercentage: .78
                        },
                        {
                            label: 'Supply API',
                            data: [5,5,5,4,6,7,8,8,7,9,8,7,7,5,5,6,6,5,7,8,9,9,10,8],
                            backgroundColor: '#0c9c62',
                            borderRadius: 2,
                            barPercentage: .72,
                            categoryPercentage: .78
                        }
                    ]
                },
                options: {
                    ...common,
                    scales: {
                        ...common.scales,
                        x: { ...common.scales.x, stacked: true },
                        y: {
                            ...common.scales.y,
                            stacked: true,
                            max: 40,
                            ticks: {
                                ...common.scales.y.ticks,
                                callback: v => v + 'K'
                            }
                        }
                    }
                }
            });

            const errorChart = new Chart(document.getElementById('errorChart'), {
                type: 'line',
                data: {
                    labels,
                    datasets: [{
                        data: [.16,.15,.18,.22,.19,.36,.28,.23,.22,.15,.13,.12,.07,.09,.13,.08,.07,.10,.06,.10,.12,.13,.16,.07],
                        borderColor: '#ee3340',
                        backgroundColor: 'rgba(238,51,64,.10)',
                        fill: true,
                        tension: .32,
                        pointRadius: 2.2,
                        pointHoverRadius: 4,
                        pointBackgroundColor: '#ee3340',
                        borderWidth: 2
                    }]
                },
                options: {
                    ...common,
                    scales: {
                        ...common.scales,
                        y: {
                            ...common.scales.y,
                            min: 0,
                            max: .4,
                            ticks: {
                                ...common.scales.y.ticks,
                                callback: v => v.toFixed(1) + '%'
                            }
                        }
                    }
                }
            });

            const latencyChart = new Chart(document.getElementById('latencyChart'), {
                type: 'line',
                data: {
                    labels,
                    datasets: [
                        {
                            label: 'P50 Latency',
                            data: [120,125,145,138,142,180,210,250,320,270,220,180,160,180,200,190,220,210,230,240,250,245,230,210],
                            borderColor: 'rgb(32 38 84 / 90%)',
                            backgroundColor: 'rgba(20,121,233,.05)',
                            tension: .3,
                            pointRadius: 2,
                            borderWidth: 2,
                            fill: false
                        },
                        {
                            label: 'P95 Latency',
                            data: [320,310,350,320,450,460,490,520,650,520,450,410,360,390,430,370,410,380,460,480,490,500,450,390],
                            borderColor: '#7537e7',
                            backgroundColor: 'rgba(117,55,231,.05)',
                            tension: .3,
                            pointRadius: 2,
                            borderWidth: 2,
                            fill: false
                        }
                    ]
                },
                options: {
                    ...common,
                    scales: {
                        ...common.scales,
                        y: {
                            ...common.scales.y,
                            min: 0,
                            max: 800,
                            ticks: {
                                ...common.scales.y.ticks,
                                callback: v => v + ' ms'
                            }
                        }
                    }
                }
            });

            // Mini trend charts in "Top API Errors".
            document.querySelectorAll('.tiny-trend').forEach(function (canvas) {
                const color = canvas.dataset.color || '#16a56b';
                const values = canvas.dataset.values.split(',').map(Number);
                new Chart(canvas, {
                    type: 'line',
                    data: {
                        labels: values.map((_, i) => i),
                        datasets: [{
                            data: values,
                            borderColor: color,
                            backgroundColor: color + '22',
                            borderWidth: 1.7,
                            pointRadius: 0,
                            tension: .3,
                            fill: true
                        }]
                    },
                    options: {
                        responsive: false,
                        animation: false,
                        plugins: { legend: { display: false }, tooltip: { enabled: false } },
                        scales: { x: { display: false }, y: { display: false } }
                    }
                });
            });

            // Period selector demonstrates JS interaction by changing the visible chart data.
            document.querySelectorAll('.chart-period').forEach(function (select) {
                select.addEventListener('change', function () {
                    const type = this.dataset.chart;

                    if (type === 'requests') {
                        requestChart.data.datasets[0].data =
                            this.value === 'Daily'
                                ? [18,24,31,27,20,22,28]
                                : this.value === 'Weekly'
                                    ? [110,145,132,158]
                                    : [7,6,9,7,10,16,19,18,21,28,23,20,16,13,11,12,15,10,14,17,20,21,20,16];
                        requestChart.data.labels =
                            this.value === 'Daily' ? ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] :
                            this.value === 'Weekly' ? ['W1','W2','W3','W4'] : labels;
                        requestChart.update();
                    }

                    if (type === 'errors') {
                        errorChart.data.labels =
                            this.value === 'Daily' ? ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] :
                            this.value === 'Weekly' ? ['W1','W2','W3','W4'] : labels;
                        errorChart.data.datasets[0].data =
                            this.value === 'Daily' ? [.11,.18,.12,.16,.09,.13,.07] :
                            this.value === 'Weekly' ? [.14,.12,.10,.09] :
                            [.16,.15,.18,.22,.19,.36,.28,.23,.22,.15,.13,.12,.07,.09,.13,.08,.07,.10,.06,.10,.12,.13,.16,.07];
                        errorChart.update();
                    }

                    if (type === 'latency') {
                        latencyChart.data.labels =
                            this.value === 'Daily' ? ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'] :
                            this.value === 'Weekly' ? ['W1','W2','W3','W4'] : labels;
                        latencyChart.data.datasets[0].data =
                            this.value === 'Daily' ? [190,220,250,210,230,205,240] :
                            this.value === 'Weekly' ? [210,245,230,260] :
                            [120,125,145,138,142,180,210,250,320,270,220,180,160,180,200,190,220,210,230,240,250,245,230,210];
                        latencyChart.data.datasets[1].data =
                            this.value === 'Daily' ? [390,460,510,430,480,420,500] :
                            this.value === 'Weekly' ? [430,480,455,510] :
                            [320,310,350,320,450,460,490,520,650,520,450,410,360,390,430,370,410,380,460,480,490,500,450,390];
                        latencyChart.update();
                    }
                });
            });

        })();
    </script>

<?php include("footer.php") ?>  