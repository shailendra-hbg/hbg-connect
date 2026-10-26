<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Supplier Performance</h3>
                </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>dashboard.php">Home</a></li>
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>suppliers/suppliers.php">Supplier</a></li>
                        <li class="breadcrumb-item active"><a href="<?php echo $base_url; ?>suppliers/supplier-details.php?id=000001">SUP-000001</a></li>
                        <li class="breadcrumb-item active">Performance</li>
                    </ol>
                </div>
            </div>
        </section>

        <div class="content client-dredentials">

            <!-- CLIENT CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="client-info d-flex">
                        <div class="section-icon purple">PN</div>
                        <div>
                            <div> <h6 class="client-name mb-0">Panel Network Global <span class="status-pill success ml-2">Active</span></h6> </div>
                            <div class="client-meta"> SUP-000001 • API Supplier • 28 Markets • Quality 96.8 • Low Risk </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <a href="supplier-details.php?id=2001" class="btn btn-light-custom btn-sm mr-1">
                            <i class="fas fa-arrow-left"></i> Supplier Details
                        </a>
                        <button id="exportPerformance" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-download"></i> Export Performance
                        </button>
                    </div>
                </div>
            </div>

            <!-- FILTERS -->
            <div class="card payslip-card position-relative flex-fill p-3 filter-card">
                <div class="card-body p-0">
                    <div class="row align-items-end">
                        <div class="col-lg-3 col-md-4 mb-3 mb-lg-0">
                            <label class="filter-label"> Date Range </label>
                            <select id="dateRange" class="custom-select">
                                <option value="7d"> Last 7 Days </option>
                                <option value="30d" selected> Last 30 Days </option>
                                <option value="90d"> Last 90 Days </option>
                            </select>
                        </div>
                        <div class="col-lg-3 col-md-4 mb-3 mb-lg-0">
                            <label class="filter-label"> Country </label>
                            <select id="countryFilter" class="custom-select">
                                <option value=""> All Countries </option>
                                <option>United States</option>
                                <option>United Kingdom</option>
                                <option>Canada</option>
                                <option>Australia</option>
                                <option>Germany</option>
                                <option>India</option>
                            </select>
                        </div>
                        <div class="col-lg-3 col-md-4 mb-3 mb-lg-0">
                            <label class="filter-label"> Project </label>
                            <select id="projectFilter" class="custom-select">
                                <option value=""> All Projects </option>
                                <option>Consumer Technology</option>
                                <option>Brand Awareness Q4</option>
                                <option>Digital Banking</option>
                                <option>Retail Purchase Behavior</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            <!-- KPI Cards -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Traffic</div>
                            <div class="summary-value">182.4K</div>
                            <div class="summary-change green"><i class="fas fa-arrow-up"></i> 8.7% vs prior period</div>
                            <div class="summary-icon"><i class="fas fa-sign-in-alt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Starts</div>
                            <div class="summary-value">154.8K</div>
                            <div class="summary-change">84.9% of incoming traffic</div>
                            <div class="summary-icon green"><i class="fas fa-play"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Completes</div>
                            <div class="summary-value">61,240</div>
                            <div class="summary-change green">33.6% traffic conversion</div>
                            <div class="summary-icon warning"><i class="fas fa-check-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Observed IR</div>
                            <div class="summary-value">54.7%</div>
                            <div class="summary-change">Expected IR: 56.0%</div>
                            <div class="summary-icon purple"><i class="fas fa-percentage"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Observed LOI</div>
                            <div class="summary-value">11.8 min</div>
                            <div class="summary-change">Expected: 12.1 min</div>
                            <div class="summary-icon orange"><i class="far fa-clock"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Quality Score</div>
                            <div class="summary-value">96.8</div>
                            <div class="summary-change">Good • Low risk</div>
                            <div class="summary-icon green"><i class="fas fa-shield-alt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Client Rejection</div>
                            <div class="summary-value">1.8%</div>
                            <div class="summary-change">1,102 rejected completes</div>
                            <div class="summary-icon danger"><i class="fas fa-times-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Gross Margin</div>
                            <div class="summary-value">31.4%</div>
                            <div class="summary-change">$79.9K contribution</div>
                            <div class="summary-icon purple"><i class="fas fa-chart-line"></i></div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- NEW REQUEST -->
            <div class="row">

                <div class="col-xl-8">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon"> <i class="fas fa-chart-line"></i> </div>
                                <div>
                                    <h3 class="card-title">Traffic & Completes Trend</h3>
                                    <div class="section-subtitle"> Incoming traffic, starts and completes </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="chart-container">
                                <canvas id="trafficChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- REQUEST SUMMARY -->
                <div class="col-xl-4">
                    <div class="card payslip-card flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-filter"></i> </div>
                                <div>
                                    <h3 class="card-title">Respondent Funnel</h3>
                                    <div class="section-subtitle"> Current selected period </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="funnel">
                                <div class="funnel-step funnel-traffic"> 
                                    <span class="funnel-label">Traffic</span> 
                                    <span class="funnel-value">182,400</span> 
                                </div>
                                <div class="funnel-step funnel-starts"> 
                                    <span class="funnel-label">Starts</span> 
                                    <span class="funnel-value">154,800</span> 
                                </div>
                                <div class="funnel-step funnel-qualified"> 
                                    <span class="funnel-label">Qualified / Survey Entry</span> 
                                    <span class="funnel-value">109,420</span> 
                                </div>
                                <div class="funnel-step funnel-completes"> 
                                    <span class="funnel-label">Completes</span> 
                                    <span class="funnel-value">61,240</span> 
                                </div>
                            </div>
                            <div class="text-muted mt-2" style="font-size:10px;line-height:1.6"> A Session may create multiple survey Transactions through quota-full, termination or fallback routing before the respondent ultimately completes. </div>
                        </div>
                    </div>
                </div>

            </div>

            <!-- CONVERSION + OUTCOME -->
            <div class="row">
                <div class="col-lg-7 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon purple"> <i class="fas fa-percentage"></i> </div>
                                <div>
                                    <h3 class="card-title">Conversion & Incidence Trend</h3>
                                    <div class="section-subtitle"> Conversion rate vs observed and expected IR </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="chart-container">
                                <canvas id="conversionChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-5 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon orange"> <i class="fas fa-chart-pie"></i> </div>
                                <div>
                                    <h3 class="card-title">Transaction Outcomes</h3>
                                    <div class="section-subtitle"> Standardized HBG outcome distribution </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="doughnut-chart">
                                <canvas id="outcomeChart"></canvas>
                            </div>
                            <div class="mt-2">
                                <div class="legend-row"> 
                                    <span><i class="legend-dot" style="background:#19b66a"></i> Complete</span>
                                    <strong>61,240</strong> 
                                </div>
                                <div class="legend-row"> 
                                    <span><i class="legend-dot" style="background:#1677ff"></i> Terminate</span>
                                    <strong>45,860</strong> 
                                </div>
                                <div class="legend-row"> 
                                    <span><i class="legend-dot" style="background:#f5a623"></i> Quota Full</span>
                                    <strong>27,280</strong> 
                                </div>
                                <div class="legend-row"> 
                                    <span><i class="legend-dot" style="background:#ff4055"></i> Security Terminate</span>
                                    <strong>2,186</strong> 
                                </div>
                                <div class="legend-row"> 
                                    <span><i class="legend-dot" style="background:#7950df"></i> Dropout / Other</span>
                                    <strong>18,234</strong> 
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- QUALITY + COMMERCIAL -->
            <div class="row">
                <div class="col-lg-6 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-shield-alt"></i> </div>
                                <div>
                                    <h3 class="card-title">Quality Performance</h3>
                                    <div class="section-subtitle"> Supplier quality score and rejection indicators </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="row align-items-center">
                                <div class="col-md-3">
                                    <div class="score-circle"> <strong class="score-number">96.8</strong> </div>
                                    <div class="text-center mt-2"> <span class="status-badge status-active">Good</span> </div>
                                </div>
                                <div class="col-md-9">
                                    <div class="row">
                                        <div class="col-6 mb-3">
                                            <div class="mini-stat"> 
                                                <div class="mini-stat-value">0.7%</div> 
                                                <div class="mini-stat-label">Fraud Rate</div> 
                                            </div>
                                        </div>
                                        <div class="col-6 mb-3">
                                            <div class="mini-stat"> 
                                                <div class="mini-stat-value">0.3%</div> 
                                                <div class="mini-stat-label">Duplicate Rate</div> 
                                            </div>
                                        </div>
                                        <div class="col-6">
                                            <div class="mini-stat"> 
                                                <div class="mini-stat-value">1.2%</div> 
                                                <div class="mini-stat-label">Security Termination</div> 
                                            </div>
                                        </div>
                                        <div class="col-6">
                                            <div class="mini-stat"> 
                                                <div class="mini-stat-value">1.8%</div> 
                                                <div class="mini-stat-label">Client Rejection</div> 
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div class="small-chart mt-3">
                                <canvas id="qualityChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-6 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon orange"> <i class="fas fa-dollar-sign"></i> </div>
                                <div>
                                    <h3 class="card-title">Commercial Performance</h3>
                                    <div class="section-subtitle"> Supplier cost, revenue contribution and margin </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="row">
                                <div class="col-md-4 mb-3">
                                    <div class="endpoint-box">
                                        <div class="endpoint-label"> Supplier Cost </div>
                                        <div class="mini-stat-value"> $174.5K </div>
                                        <div class="commercial-note small"> Payable estimate </div>
                                    </div>
                                </div>
                                <div class="col-md-4 mb-3">
                                    <div class="endpoint-box">
                                        <div class="endpoint-label"> Revenue Contribution </div>
                                        <div class="mini-stat-value"> $254.4K </div>
                                        <div class="commercial-note small"> Client revenue </div>
                                    </div>
                                </div>
                                <div class="col-md-4 mb-3">
                                    <div class="endpoint-box">
                                        <div class="endpoint-label"> Gross Margin </div>
                                        <div class="mini-stat-value text-success"> $79.9K </div>
                                        <div class="commercial-note small"> 31.4% margin </div>
                                    </div>
                                </div>
                            </div>
                            <div class="chart-container" style="height:235px">
                                <canvas id="commercialChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- COUNTRY PERFORMANCE -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="section-heading d-flex">
                        <div class="section-icon orange"> <i class="fas fa-globe-americas"></i> </div>
                        <div>
                            <h3 class="card-title">Performance by Country</h3>
                            <div class="section-subtitle"> Supply performance across primary markets </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table custom-table" id="countryPerformanceTable">
                        <thead>
                            <tr>
                                <th>Country</th>
                                <th>Traffic</th>
                                <th>Starts</th>
                                <th>Completes</th>
                                <th>Conversion</th>
                                <th>Observed IR</th>
                                <th>LOI</th>
                                <th>Quality</th>
                                <th>Avg CPI</th>
                                <th>Cost</th>
                                <th>Margin</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <div class="table-title"> United States </div>
                                </td>
                                <td>72,480</td>
                                <td>61,920</td>
                                <td>25,268</td>
                                <td class="positive">34.9%</td>
                                <td>56.8%</td>
                                <td>11.4 min</td>
                                <td class="positive">97.4</td>
                                <td>$3.20</td>
                                <td>$80,858</td>
                                <td class="positive">33.8%</td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title"> United Kingdom </div>
                                </td>
                                <td>34,560</td>
                                <td>29,480</td>
                                <td>12,614</td>
                                <td class="positive">36.5%</td>
                                <td>55.1%</td>
                                <td>12.0 min</td>
                                <td class="positive">97.1</td>
                                <td>$3.05</td>
                                <td>$38,473</td>
                                <td class="positive">32.1%</td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title"> Canada </div>
                                </td>
                                <td>22,420</td>
                                <td>18,782</td>
                                <td>7,511</td>
                                <td class="positive">33.5%</td>
                                <td>53.9%</td>
                                <td>11.8 min</td>
                                <td class="positive">96.6</td>
                                <td>$3.15</td>
                                <td>$23,660</td>
                                <td class="positive">30.4%</td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title"> Australia </div>
                                </td>
                                <td>16,640</td>
                                <td>14,006</td>
                                <td>5,308</td>
                                <td>31.9%</td>
                                <td>52.8%</td>
                                <td>12.4 min</td>
                                <td class="positive">96.1</td>
                                <td>$3.40</td>
                                <td>$18,047</td>
                                <td>29.1%</td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title"> Germany </div>
                                </td>
                                <td>14,890</td>
                                <td>12,284</td>
                                <td>4,110</td>
                                <td class="warning">27.6%</td>
                                <td>48.5%</td>
                                <td>13.2 min</td>
                                <td>94.8</td>
                                <td>$3.90</td>
                                <td>$16,029</td>
                                <td class="warning">24.6%</td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title"> India </div>
                                </td>
                                <td>21,410</td>
                                <td>18,328</td>
                                <td>6,429</td>
                                <td>30.0%</td>
                                <td>54.2%</td>
                                <td>10.1 min</td>
                                <td>95.9</td>
                                <td>$1.80</td>
                                <td>$11,572</td>
                                <td class="positive">38.7%</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- SURVEY PERFORMANCE DATATABLE -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon purple"> <i class="fas fa-poll"></i> </div>
                            <div>
                                <h3 class="card-title">Survey Performance</h3>
                                <div class="section-subtitle"> Supplier performance by allocated survey </div>
                            </div>
                        </div>
                        <span class="text-muted" style="font-size:10px">Current selected period</span> 
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-5 mb-2 mb-lg-0">
                            <div class="input-group input-group-md search-box">
                                <input id="surveySearch" class="form-control" placeholder="Search survey, project, country...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="surveyCountryFilter" class="custom-select">
                                <option value=""> All Countries </option>
                                <option>United States</option>
                                <option>United Kingdom</option>
                                <option>Canada</option>
                                <option>Australia</option>
                                <option>Germany</option>
                                <option>India</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-4">
                            <select id="healthFilter" class="custom-select">
                                <option value=""> All Performance </option>
                                <option>Good</option>
                                <option>Watch</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="surveyTable" class="table custom-table">
                        <thead>
                            <tr>
                                <th>Survey</th>
                                <th>Project</th>
                                <th>Country</th>
                                <th>Traffic</th>
                                <th>Completes</th>
                                <th>Conversion</th>
                                <th>IR</th>
                                <th>LOI</th>
                                <th>Quality</th>
                                <th>Supplier CPI</th>
                                <th>Cost</th>
                                <th>Margin</th>
                                <th>Performance</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <div class="table-title"> Consumer Technology Study </div>
                                    <div class="sub-value"> SUR-004812 </div>
                                </td>
                                <td>Consumer Technology</td>
                                <td>United States</td>
                                <td>28,420</td>
                                <td>10,408</td>
                                <td class="positive">36.6%</td>
                                <td>58.4%</td>
                                <td>11.2 min</td>
                                <td class="positive">97.8</td>
                                <td>$3.10</td>
                                <td>$32,265</td>
                                <td class="positive">34.1%</td>
                                <td> <span class="status-badge status-active">Good</span> </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title"> Brand Awareness Q4 </div>
                                    <div class="sub-value"> SUR-004826 </div>
                                </td>
                                <td>Brand Awareness Q4</td>
                                <td>United Kingdom</td>
                                <td>19,840</td>
                                <td>7,502</td>
                                <td class="positive">37.8%</td>
                                <td>56.1%</td>
                                <td>12.4 min</td>
                                <td class="positive">97.2</td>
                                <td>$2.95</td>
                                <td>$22,131</td>
                                <td class="positive">33.4%</td>
                                <td> <span class="status-badge status-active">Good</span> </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title"> Digital Banking Research </div>
                                    <div class="sub-value"> SUR-004851 </div>
                                </td>
                                <td>Digital Banking</td>
                                <td>Canada</td>
                                <td>14,360</td>
                                <td>4,708</td>
                                <td>32.8%</td>
                                <td>53.2%</td>
                                <td>13.0 min</td>
                                <td class="positive">96.6</td>
                                <td>$3.25</td>
                                <td>$15,301</td>
                                <td>30.1%</td>
                                <td> <span class="status-badge status-active">Good</span> </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title"> Auto Ownership 2026 </div>
                                    <div class="sub-value"> SUR-004872 </div>
                                </td>
                                <td>Automotive Study</td>
                                <td>Germany</td>
                                <td>9,640</td>
                                <td>2,486</td>
                                <td class="warning">25.8%</td>
                                <td>46.9%</td>
                                <td>14.4 min</td>
                                <td>93.8</td>
                                <td>$4.10</td>
                                <td>$10,193</td>
                                <td class="warning">22.7%</td>
                                <td> <span class="status-badge event-warning">Watch</span> </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title"> Mobile Purchase Behavior </div>
                                    <div class="sub-value"> SUR-004895 </div>
                                </td>
                                <td>Retail Purchase Behavior</td>
                                <td>India</td>
                                <td>17,780</td>
                                <td>5,720</td>
                                <td>32.2%</td>
                                <td>55.4%</td>
                                <td>9.6 min</td>
                                <td>96.3</td>
                                <td>$1.75</td>
                                <td>$10,010</td>
                                <td class="positive">40.1%</td>
                                <td> <span class="status-badge status-active">Good</span> </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title"> Streaming Services </div>
                                    <div class="sub-value"> SUR-004901 </div>
                                </td>
                                <td>Media Consumption</td>
                                <td>Australia</td>
                                <td>11,240</td>
                                <td>3,476</td>
                                <td>30.9%</td>
                                <td>51.7%</td>
                                <td>12.8 min</td>
                                <td>95.7</td>
                                <td>$3.35</td>
                                <td>$11,645</td>
                                <td>28.6%</td>
                                <td> <span class="status-badge status-active">Good</span> </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            
        </div>
    </div>

    <script>
        $(function() {
            /* =========================================================
            CLIENT CONTEXT
            ========================================================= */
            var supplierId = new URLSearchParams(window.location.search).get('id') || '2001';
            /* =========================================================
            CHART DATA
            ========================================================= */
            var performanceData = {
                '7d': {
                    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                    traffic: [
                        6100,
                        6800,
                        7200,
                        6500,
                        7600,
                        5900,
                        6400
                    ],
                    starts: [
                        5100,
                        5700,
                        6100,
                        5500,
                        6500,
                        5000,
                        5400
                    ],
                    completes: [
                        2050,
                        2290,
                        2520,
                        2190,
                        2730,
                        1890,
                        2140
                    ],
                    conversion: [
                        33.6,
                        33.7,
                        35.0,
                        33.7,
                        35.9,
                        32.0,
                        33.4
                    ],
                    ir: [
                        54.2,
                        55.1,
                        56.4,
                        53.8,
                        56.7,
                        52.4,
                        54.6
                    ],
                    expectedIr: [
                        56,
                        56,
                        56,
                        56,
                        56,
                        56,
                        56
                    ],
                    quality: [
                        96.2,
                        96.5,
                        96.9,
                        96.7,
                        97.1,
                        96.4,
                        96.8
                    ],
                    rejection: [
                        1.9,
                        1.7,
                        1.6,
                        1.8,
                        1.5,
                        2.0,
                        1.8
                    ],
                    cost: [
                        17.1,
                        19.0,
                        20.5,
                        18.4,
                        22.1,
                        15.8,
                        17.4
                    ],
                    revenue: [
                        25.1,
                        27.5,
                        30.2,
                        26.5,
                        32.3,
                        22.5,
                        25.4
                    ]
                },
                '30d': {
                    labels: ['W1', 'W2', 'W3', 'W4'],
                    traffic: [
                        42100,
                        44800,
                        46900,
                        48600
                    ],
                    starts: [
                        35700,
                        37900,
                        39800,
                        41400
                    ],
                    completes: [
                        13820,
                        14760,
                        15810,
                        16850
                    ],
                    conversion: [
                        32.8,
                        32.9,
                        33.7,
                        34.7
                    ],
                    ir: [
                        53.1,
                        54.2,
                        55.0,
                        56.4
                    ],
                    expectedIr: [
                        56,
                        56,
                        56,
                        56
                    ],
                    quality: [
                        96.1,
                        96.4,
                        96.7,
                        96.8
                    ],
                    rejection: [
                        2.1,
                        1.9,
                        1.8,
                        1.8
                    ],
                    cost: [
                        39.4,
                        42.1,
                        44.7,
                        48.3
                    ],
                    revenue: [
                        57.0,
                        61.2,
                        65.9,
                        70.3
                    ]
                },
                '90d': {
                    labels: ['Jul', 'Aug', 'Sep'],
                    traffic: [
                        498000,
                        521000,
                        547000
                    ],
                    starts: [
                        420000,
                        442000,
                        465000
                    ],
                    completes: [
                        158000,
                        169000,
                        183000
                    ],
                    conversion: [
                        31.7,
                        32.4,
                        33.5
                    ],
                    ir: [
                        52.2,
                        53.7,
                        54.7
                    ],
                    expectedIr: [
                        56,
                        56,
                        56
                    ],
                    quality: [
                        95.8,
                        96.3,
                        96.8
                    ],
                    rejection: [
                        2.3,
                        2.0,
                        1.8
                    ],
                    cost: [
                        431,
                        469,
                        511
                    ],
                    revenue: [
                        616,
                        677,
                        744
                    ]
                }
            };
            /* =========================================================
            CHART DEFAULTS
            ========================================================= */
            Chart.defaults.font.family = "'Source Sans Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif";
            Chart.defaults.color = '#69748c';
            /* =========================================================
            TRAFFIC
            ========================================================= */
            var trafficChart = new Chart(document.getElementById('trafficChart'), {
                type: 'line',
                data: {
                    labels: performanceData['30d'].labels,
                    datasets: [{
                        label: 'Traffic',
                        data: performanceData['30d'].traffic,
                        borderColor: '#1677ff',
                        backgroundColor: 'rgba(22,119,255,.08)',
                        borderWidth: 2,
                        pointRadius: 3,
                        tension: .35,
                        fill: false
                    }, {
                        label: 'Starts',
                        data: performanceData['30d'].starts,
                        borderColor: '#ad7300',
                        backgroundColor: 'rgba(73,174,156,.08)',
                        borderWidth: 2,
                        pointRadius: 3,
                        tension: .35,
                        fill: false
                    }, {
                        label: 'Completes',
                        data: performanceData['30d'].completes,
                        borderColor: '#19b66a',
                        backgroundColor: 'rgba(25,182,106,.08)',
                        borderWidth: 2,
                        pointRadius: 3,
                        tension: .35,
                        fill: false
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
                            grid: {
                                display: false
                            }
                        },
                        y: {
                            beginAtZero: true,
                            grid: {
                                color: 'rgba(32,38,84,.07)'
                            }
                        }
                    }
                }
            });
            /* =========================================================
            CONVERSION / IR
            ========================================================= */
            var conversionChart = new Chart(document.getElementById('conversionChart'), {
                type: 'line',
                data: {
                    labels: performanceData['30d'].labels,
                    datasets: [{
                        label: 'Conversion %',
                        data: performanceData['30d'].conversion,
                        borderColor: '#1677ff',
                        backgroundColor: 'rgba(22,119,255,.08)',
                        borderWidth: 2,
                        pointRadius: 3,
                        tension: .35
                    }, {
                        label: 'Observed IR %',
                        data: performanceData['30d'].ir,
                        borderColor: '#49ae9c',
                        borderWidth: 2,
                        pointRadius: 3,
                        tension: .35
                    }, {
                        label: 'Expected IR %',
                        data: performanceData['30d'].expectedIr,
                        borderColor: '#f5a623',
                        borderWidth: 2,
                        borderDash: [6, 4],
                        pointRadius: 0,
                        tension: 0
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
                            labels: {
                                usePointStyle: true,
                                boxWidth: 7,
                                boxHeight: 7,
                                padding: 20,
                            }
                        },
                        tooltip: {
                            callbacks: {
                                label: function(context) {
                                    return(context.dataset.label + ': ' + context.parsed.y + '%');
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
                            max: 70,
                            grid: {
                                color: 'rgba(32,38,84,.07)'
                            },
                            ticks: {
                                callback: function(value) {
                                    return value + '%';
                                }
                            }
                        }
                    }
                }
            });
            /* =========================================================
            OUTCOME
            ========================================================= */
            var outcomeChart = new Chart(document.getElementById('outcomeChart'), {
                type: 'doughnut',
                data: {
                    labels: ['Complete', 'Terminate', 'Quota Full', 'Security Terminate', 'Dropout / Other'],
                    datasets: [{
                        data: [
                            61240,
                            45860,
                            27280,
                            2186,
                            18234
                        ],
                        backgroundColor: ['#19b66a', '#1677ff', '#f5a623', '#ff4055', '#7950df'],
                        borderWidth: 2,
                        borderColor: '#fff'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '70%',
                    plugins: {
                        legend: {
                            display: false
                        }
                    }
                }
            });
            /* =========================================================
            QUALITY TREND
            ========================================================= */
            var qualityChart = new Chart(document.getElementById('qualityChart'), {
                type: 'line',
                data: {
                    labels: performanceData['30d'].labels,
                    datasets: [{
                        label: 'Quality Score',
                        data: performanceData['30d'].quality,
                        borderColor: '#19b66a',
                        backgroundColor: 'rgba(25,182,106,.08)',
                        borderWidth: 2,
                        pointRadius: 3,
                        tension: .35,
                        yAxisID: 'y'
                    }, {
                        label: 'Client Rejection %',
                        data: performanceData['30d'].rejection,
                        borderColor: '#ff4055',
                        borderWidth: 2,
                        pointRadius: 3,
                        tension: .35,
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
                            grid: {
                                display: false
                            }
                        },
                        y: {
                            position: 'left',
                            min: 90,
                            max: 100,
                            grid: {
                                color: 'rgba(32,38,84,.07)'
                            }
                        },
                        y1: {
                            position: 'right',
                            beginAtZero: true,
                            max: 5,
                            grid: {
                                drawOnChartArea: false
                            },
                            ticks: {
                                callback: function(value) {
                                    return value + '%';
                                }
                            }
                        }
                    }
                }
            });
            /* =========================================================
            COMMERCIAL CHART
            ========================================================= */
            var commercialChart = new Chart(document.getElementById('commercialChart'), {
                type: 'bar',
                data: {
                    labels: performanceData['30d'].labels,
                    datasets: [{
                        label: 'Revenue ($K)',
                        data: performanceData['30d'].revenue,
                        backgroundColor: '#1677ff',
                        borderRadius: 4,
                        maxBarThickness: 10
                    }, {
                        label: 'Supplier Cost ($K)',
                        data: performanceData['30d'].cost,
                        backgroundColor: '#7950df',
                        borderRadius: 4,
                        maxBarThickness: 10
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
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
                                    return '$' + value + 'K';
                                }
                            }
                        }
                    }
                }
            });
            /* =========================================================
            UPDATE CHART RANGE
            ========================================================= */
            $('#dateRange').on('change', function() {
                var range = $(this).val();
                var data = performanceData[range];
                trafficChart.data.labels = data.labels;
                trafficChart.data.datasets[0].data = data.traffic;
                trafficChart.data.datasets[1].data = data.starts;
                trafficChart.data.datasets[2].data = data.completes;
                trafficChart.update();
                conversionChart.data.labels = data.labels;
                conversionChart.data.datasets[0].data = data.conversion;
                conversionChart.data.datasets[1].data = data.ir;
                conversionChart.data.datasets[2].data = data.expectedIr;
                conversionChart.update();
                qualityChart.data.labels = data.labels;
                qualityChart.data.datasets[0].data = data.quality;
                qualityChart.data.datasets[1].data = data.rejection;
                qualityChart.update();
                commercialChart.data.labels = data.labels;
                commercialChart.data.datasets[0].data = data.revenue;
                commercialChart.data.datasets[1].data = data.cost;
                commercialChart.update();
                updateKpis(data);
            });
            /* =========================================================
            KPI UPDATE
            ========================================================= */
            function sum(values) {
                return values.reduce(function(a, b) {
                    return a + b;
                }, 0);
            }

            function average(values) {
                if(!values.length) {
                    return 0;
                }
                return(sum(values) / values.length);
            }

            function compact(value) {
                if(value >= 1000000) {
                    return(value / 1000000).toFixed(1) + 'M';
                }
                if(value >= 1000) {
                    return(value / 1000).toFixed(1) + 'K';
                }
                return value.toLocaleString();
            }

            function updateKpis(data) {
                var traffic = sum(data.traffic);
                var starts = sum(data.starts);
                var completes = sum(data.completes);
                var averageIr = average(data.ir);
                var averageQuality = average(data.quality);
                var rejection = average(data.rejection);
                var revenue = sum(data.revenue);
                var cost = sum(data.cost);
                var margin = revenue ? (
                    (revenue - cost) / revenue * 100) : 0;
                $('#trafficKpi').text(compact(traffic));
                $('#startsKpi').text(compact(starts));
                $('#completesKpi').text(compact(completes));
                $('#irKpi').text(averageIr.toFixed(1) + '%');
                $('#qualityKpi').text(averageQuality.toFixed(1));
                $('#rejectionKpi').text(rejection.toFixed(1) + '%');
                $('#marginKpi').text(margin.toFixed(1) + '%');
            }
            /* =========================================================
            SURVEY DATATABLE
            ========================================================= */
            var countryPerformanceTable = $('#countryPerformanceTable').DataTable({
                pageLength: 5,
                lengthChange: false,
                autoWidth: false,
                scrollX: true,
                order: [
                    [3, 'desc']
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No survey performance data available.',
                    zeroRecords: 'No surveys match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ surveys',
                    infoEmpty: 'Showing 0 surveys',
                    paginate: {
                        previous: '<i class="fas fa-chevron-left"></i>',
                        next: '<i class="fas fa-chevron-right"></i>'
                    }
                }
            });


            var surveyTable = $('#surveyTable').DataTable({
                pageLength: 5,
                lengthChange: false,
                autoWidth: false,
                scrollX: true,
                order: [
                    [3, 'desc']
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No survey performance data available.',
                    zeroRecords: 'No surveys match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ surveys',
                    infoEmpty: 'Showing 0 surveys',
                    paginate: {
                        previous: '<i class="fas fa-chevron-left"></i>',
                        next: '<i class="fas fa-chevron-right"></i>'
                    }
                }
            });
            /* =========================================================
            TABLE SEARCH
            ========================================================= */
            var searchTimer;
            $('#surveySearch').on('input', function() {
                var value = this.value;
                clearTimeout(searchTimer);
                searchTimer = setTimeout(function() {
                    surveyTable.search(value).draw();
                }, 250);
            });
            /* Country column = 2 */
            $('#surveyCountryFilter').on('change', function() {
                var value = $.fn.dataTable.util.escapeRegex($(this).val());
                surveyTable.column(2).search(value ? '^' + value + '$' : '', true, false).draw();
            });
            /* Performance column = 12 */
            $('#healthFilter').on('change', function() {
                var value = $.fn.dataTable.util.escapeRegex($(this).val());
                surveyTable.column(12).search(value ? '^' + value + '$' : '', true, false).draw();
            });
            /* =========================================================
            GLOBAL COUNTRY FILTER

            Demo behavior:
            synchronize the detailed table filter.

            In production this should also request new aggregated
            chart/KPI data from your backend.
            ========================================================= */
            $('#countryFilter').on('change', function() {
                var value = $(this).val();
                $('#surveyCountryFilter').val(value).trigger('change');
            });
            /* =========================================================
            PROJECT FILTER

            Project = column 1
            ========================================================= */
            $('#projectFilter').on('change', function() {
                var value = $.fn.dataTable.util.escapeRegex($(this).val());
                surveyTable.column(1).search(value ? '^' + value + '$' : '', true, false).draw();
            });
            /* =========================================================
            EXPORT

            Exports currently filtered survey performance.
            Large production exports should be generated server-side.
            ========================================================= */
            $('#exportPerformance').on('click', function() {
                var data = surveyTable.rows({
                    search: 'applied'
                }).data();
                var rows = [
                    ['Survey', 'Project', 'Country', 'Traffic', 'Completes', 'Conversion', 'IR', 'LOI', 'Quality', 'Supplier CPI', 'Cost', 'Margin', 'Performance']
                ];
                data.each(function(row) {
                    var clean = [];
                    for(var i = 0; i < 13; i++) {
                        clean.push($('<div>').html(row[i]).text().replace(/\s+/g, ' ').trim());
                    }
                    rows.push(clean);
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
                link.download = 'supplier-performance.csv';
                document.body.appendChild(link);
                link.click();
                link.remove();
                URL.revokeObjectURL(url);
            });
        });
    </script>

<?php include("../footer.php") ?>