<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>
    
	<div class="content-wrapper">

		<!-- CONTENT HEADER -->
		<section class="content-header p-2">
			<div class="row align-items-center px-2">
				<div class="col-sm-6">
					<h3 class="card-title mb-0">Project Reports</h3> 
				</div>
				<div class="col-sm-6">
					<ol class="breadcrumb float-sm-right">
						<li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>dashboard.php">Home</a> </li>
						<li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>projects/projects.php">Projects</a> </li>
						<li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>projects/project-details.php?id=PRJ-2026-000184">PRJ-2026-000184</a> </li>
						<li class="breadcrumb-item active">Reports</li>
					</ol>
				</div>
			</div>
		</section>

		<div class="content">
			
			<!-- PROJECT CONTEXT -->
			<div class="card payslip-card position-relative flex-fill p-3 project-context">
				<div class="d-flex justify-content-between align-items-center">
					<div class="project-info d-flex align-items-center">
						<div class="section-icon purple">CT</div>
						<div>
							<h6 class="project-name mb-0">Consumer Technology Q4<span class="status-pill success ml-2">Live</span></h6>
							<div class="client-meta"> PRJ-2026-000184 • Insight Research Group • United States • Sep 12 – Oct 18, 2026 </div>
						</div>
					</div>
					<div class="context-actions">
						<a href="<?php echo $base_url; ?>projects/project-details.php?id=PRJ-2026-000184" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-arrow-left"></i> Project Details </a>
						<div class="btn-group">
							<button type="button" class="btn btn-primary border-radius btn-sm dropdown-toggle" data-toggle="dropdown"> <i class="fas fa-download"></i> Export </button>
							<div class="dropdown-menu dropdown-menu-right">
								<a class="dropdown-item export-option" href="#" data-type="summary"> <i class="fas fa-file-alt"></i> Project Summary </a>
								<a class="dropdown-item export-option" href="#" data-type="survey"> <i class="fas fa-poll"></i> Survey Performance </a>
								<a class="dropdown-item export-option" href="#" data-type="supplier"> <i class="fas fa-users"></i> Supplier Performance </a>
								<a class="dropdown-item export-option" href="#" data-type="transaction"> <i class="fas fa-exchange-alt"></i> Transaction Detail </a>
								<div class="dropdown-divider"></div>
								<a class="dropdown-item export-option" href="#" data-type="finance"> <i class="fas fa-dollar-sign"></i> Financial Report </a>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- FILTERS -->
			<div class="card payslip-card position-relative flex-fill p-3 filter-card">
				<div class="card-body p-0">
					<div class="row align-items-end">
						<div class="col-xl-2 col-md-4 mb-3 mb-xl-0">
							<label class="filter-label"> Date Range </label>
							<select id="dateRange" class="custom-select">
								<option value="7">Last 7 Days</option>
								<option value="30" selected>Last 30 Days</option>
								<option value="all">Project To Date</option>
							</select>
						</div>
						<div class="col-xl-3 col-md-4 mb-3 mb-xl-0">
							<label class="filter-label"> Survey </label>
							<select id="reportSurveyFilter" class="form-control select2">
								<option value="">All Surveys</option>
								<option value="SUR-004812">SUR-004812 — Consumer Technology Study</option>
								<option value="SUR-004819">SUR-004819 — Smart Home Adoption</option>
								<option value="SUR-004824">SUR-004824 — Emerging Technology Wave</option>
							</select>
						</div>
						<div class="col-xl-3 col-md-4 mb-3 mb-xl-0">
							<label class="filter-label"> Supplier </label>
							<select id="reportSupplierFilter" class="form-control select2">
								<option value="">All Suppliers</option>
								<option>Panel Network Global</option>
								<option>SampleConnect</option>
								<option>Insight Panels</option>
								<option>Global Respondent Hub</option>
							</select>
						</div>
						<div class="col-xl-2 col-md-6 mb-3 mb-xl-0">
							<label class="filter-label"> Status </label>
							<select id="reportStatusFilter" class="custom-select">
								<option value="">All Outcomes</option>
								<option>Complete</option>
								<option>Terminate</option>
								<option>Quota Full</option>
								<option>Security Terminate</option>
							</select>
						</div>
						<div class="col-xl-2 col-md-6">
							<button type="button" id="applyReportFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-filter"></i> Apply </button>
						</div>
					</div>
				</div>
			</div>

			<!-- KPI SUMMARY -->
			<div class="row">
				<div class="col-xl-3 col-md-6">
					<div class="card payslip-card position-relative flex-fill p-3 summary-card">
						<div class="card-body p-0">
							<div class="summary-label">Traffic</div>
							<div class="summary-value">46.2K</div>
							<div class="summary-change green"> <i class="fas fa-arrow-up"></i> 6.4% vs prior period </div>
							<div class="summary-icon"> <i class="fas fa-sign-in-alt"></i> </div>
						</div>
					</div>
				</div>
				<div class="col-xl-3 col-md-6">
					<div class="card payslip-card position-relative flex-fill p-3 summary-card">
						<div class="card-body p-0">
							<div class="summary-label">Completes</div>
							<div class="summary-value">3,824</div>
							<div class="summary-change"> 76.5% of required </div>
							<div class="summary-icon green"> <i class="fas fa-check-circle"></i> </div>
						</div>
					</div>
				</div>
				<div class="col-xl-3 col-md-6">
					<div class="card payslip-card position-relative flex-fill p-3 summary-card">
						<div class="card-body p-0">
							<div class="summary-label">Conversion</div>
							<div class="summary-value">8.3%</div>
							<div class="summary-change"> Traffic to complete </div>
							<div class="summary-icon purple"> <i class="fas fa-percentage"></i> </div>
						</div>
					</div>
				</div>
				<div class="col-xl-3 col-md-6">
					<div class="card payslip-card position-relative flex-fill p-3 summary-card">
						<div class="card-body p-0">
							<div class="summary-label">Gross Margin</div>
							<div class="summary-value">31.8%</div>
							<div class="summary-change"> $13.6K contribution </div>
							<div class="summary-icon warning"> <i class="fas fa-chart-line"></i> </div>
						</div>
					</div>
				</div>
				<div class="col-xl-3 col-md-6">
					<div class="card payslip-card position-relative flex-fill p-3 summary-card">
						<div class="card-body p-0">
							<div class="summary-label">Observed IR</div>
							<div class="summary-value">54.7%</div>
							<div class="summary-change"> Expected: 56.0% </div>
							<div class="summary-icon"> <i class="fas fa-bullseye"></i> </div>
						</div>
					</div>
				</div>
				<div class="col-xl-3 col-md-6">
					<div class="card payslip-card position-relative flex-fill p-3 summary-card">
						<div class="card-body p-0">
							<div class="summary-label">Observed LOI</div>
							<div class="summary-value">11.8 min</div>
							<div class="summary-change"> Expected: 12.1 min </div>
							<div class="summary-icon purple"> <i class="far fa-clock"></i> </div>
						</div>
					</div>
				</div>
				<div class="col-xl-3 col-md-6">
					<div class="card payslip-card position-relative flex-fill p-3 summary-card">
						<div class="card-body p-0">
							<div class="summary-label">Quality Rate</div>
							<div class="summary-value">97.2</div>
							<div class="summary-change green"> 1.8% client rejection </div>
							<div class="summary-icon green"> <i class="fas fa-shield-alt"></i> </div>
						</div>
					</div>
				</div>
				<div class="col-xl-3 col-md-6">
					<div class="card payslip-card position-relative flex-fill p-3 summary-card">
						<div class="card-body p-0">
							<div class="summary-label">Revenue</div>
							<div class="summary-value">$42.8K</div>
							<div class="summary-change"> Cost $29.2K </div>
							<div class="summary-icon warning"> <i class="fas fa-dollar-sign"></i> </div>
						</div>
					</div>
				</div>
			</div>

			<!-- DELIVERY TREND + OUTCOMES -->
			<div class="row">

				<div class="col-xl-8 mb-3">
					<div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
						<div class="card-header">
							<div class="section-heading d-flex">
								<div class="section-icon"> <i class="fas fa-chart-line"></i> </div>
								<div>
									<h3 class="card-title">Delivery Trend</h3>
									<div class="section-subtitle"> Daily traffic, starts and completes </div>
								</div>
							</div>
						</div>
						<div class="card-body">
							<div class="chart-container">
								<canvas id="deliveryTrendChart"></canvas>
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
									<h3 class="card-title">Transaction Outcomes</h3>
									<div class="section-subtitle"> Standardized HBG statuses </div>
								</div>
							</div>
						</div>
						<div class="card-body">
							<div class="doughnut-chart">
								<canvas id="outcomeChart"></canvas>
							</div>
							<div class="mt-3">
								<div class="legend-row"> 
									<span><i class="legend-dot" style="background:#19b66a"></i>Complete</span> 
									<strong>3,824</strong> 
								</div>
								<div class="legend-row"> 
									<span><i class="legend-dot" style="background:#1677ff"></i> Terminate</span>
									<strong>22,410</strong> 
								</div>
								<div class="legend-row"> 
									<span><i class="legend-dot" style="background:#f5a623"></i> Quota Full</span>
									<strong>14,280</strong> 
								</div>
								<div class="legend-row"> 
									<span><i class="legend-dot" style="background:#ff4055"></i> Security Terminate</span> 
									<strong>842</strong> 
								</div>
								<div class="legend-row"> 
									<span><i class="legend-dot" style="background:#7950df"></i>Dropout / Other</span>
									<strong>4,844</strong> 
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- SURVEY PERFORMANCE -->
			<div class="card payslip-card position-relative flex-fill p-0 custom-card">
				<div class="card-header">
					<div class="section-heading d-flex">
						<div class="section-icon purple"> <i class="fas fa-poll"></i> </div>
						<div>
							<h3 class="card-title">Survey Performance</h3>
							<div class="section-subtitle"> Delivery and commercial performance by survey </div>
						</div>
					</div>
				</div>
				<div class="table-responsive">
					<table id="surveyReportTable" class="table custom-table" style="width:100%;">
						<thead>
							<tr>
								<th>Survey</th>
								<th>Status</th>
								<th>Traffic</th>
								<th>Starts</th>
								<th>Completes</th>
								<th>Required</th>
								<th>Delivery</th>
								<th>Conversion</th>
								<th>IR</th>
								<th>LOI</th>
								<th>Revenue</th>
								<th>Cost</th>
								<th>Margin</th>
							</tr>
						</thead>
						<tbody>
							<tr>
								<td>
									<div class="table-title"> Consumer Technology Study </div>
									<div class="sub-value"> SUR-004812 </div>
								</td>
								<td> <span class="status-badge status-active">Live</span> </td>
								<td>24,180</td>
								<td>20,842</td>
								<td>2,108</td>
								<td>2,500</td>
								<td data-order="84.3"> <span class="positive">84.3%</span> </td>
								<td class="positive">8.7%</td>
								<td>58.4%</td>
								<td>11.2 min</td>
								<td>$10,013</td>
								<td>$6,535</td>
								<td class="positive">34.7%</td>
							</tr>
							<tr>
								<td>
									<div class="table-title"> Smart Home Adoption </div>
									<div class="sub-value"> SUR-004819 </div>
								</td>
								<td> <span class="status-badge status-active">Live</span> </td>
								<td>14,920</td>
								<td>12,684</td>
								<td>1,104</td>
								<td>1,500</td>
								<td data-order="73.6"> 73.6% </td>
								<td>7.4%</td>
								<td>50.8%</td>
								<td>13.1 min</td>
								<td>$5,741</td>
								<td>$3,974</td>
								<td>30.8%</td>
							</tr>
							<tr>
								<td>
									<div class="table-title"> Emerging Technology Wave </div>
									<div class="sub-value"> SUR-004824 </div>
								</td>
								<td> <span class="status-badge status-testing">Testing</span> </td>
								<td>7,100</td>
								<td>5,962</td>
								<td>612</td>
								<td>1,000</td>
								<td data-order="61.2"> <span class="warning">61.2%</span> </td>
								<td>8.6%</td>
								<td>52.1%</td>
								<td>12.5 min</td>
								<td>$3,733</td>
								<td>$2,632</td>
								<td>29.5%</td>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
			<!-- SUPPLIER PERFORMANCE -->
			<div class="card payslip-card position-relative flex-fill p-0 custom-card">
				<div class="card-header">
					<div class="section-heading d-flex">
						<div class="section-icon green"> <i class="fas fa-users"></i> </div>
						<div>
							<h3 class="card-title">Supplier Performance</h3>
							<div class="section-subtitle"> Supply contribution within this project </div>
						</div>
					</div>
				</div>
				<div class="table-responsive">
					<table id="supplierReportTable" class="table custom-table" style="width:100%;">
						<thead>
							<tr>
								<th>Supplier</th>
								<th>Traffic</th>
								<th>Completes</th>
								<th>Share</th>
								<th>Conversion</th>
								<th>IR</th>
								<th>Quality</th>
								<th>Rejections</th>
								<th>Supplier CPI</th>
								<th>Cost</th>
								<th>Margin</th>
							</tr>
						</thead>
						<tbody>
							<tr>
								<td>
									<div class="table-title"> Panel Network Global </div>
									<div class="sub-value"> SUP-000001 </div>
								</td>
								<td>16,842</td>
								<td>1,428</td>
								<td>37.3%</td>
								<td class="positive">8.5%</td>
								<td>56.2%</td>
								<td class="positive">96.8</td>
								<td>1.6%</td>
								<td>$3.10</td>
								<td>$4,427</td>
								<td class="positive">33.1%</td>
							</tr>
							<tr>
								<td>
									<div class="table-title"> SampleConnect </div>
									<div class="sub-value"> SUP-000014 </div>
								</td>
								<td>13,920</td>
								<td>1,186</td>
								<td>31.0%</td>
								<td class="positive">8.5%</td>
								<td>55.4%</td>
								<td class="positive">97.4</td>
								<td>1.4%</td>
								<td>$2.95</td>
								<td>$3,499</td>
								<td class="positive">34.2%</td>
							</tr>
							<tr>
								<td>
									<div class="table-title"> Insight Panels </div>
									<div class="sub-value"> SUP-000026 </div>
								</td>
								<td>9,240</td>
								<td>742</td>
								<td>19.4%</td>
								<td>8.0%</td>
								<td>53.1%</td>
								<td>95.2</td>
								<td>2.1%</td>
								<td>$3.20</td>
								<td>$2,374</td>
								<td>29.8%</td>
							</tr>
							<tr>
								<td>
									<div class="table-title"> Global Respondent Hub </div>
									<div class="sub-value"> SUP-000037 </div>
								</td>
								<td>6,198</td>
								<td>468</td>
								<td>12.3%</td>
								<td class="warning">7.6%</td>
								<td>51.8%</td>
								<td>94.6</td>
								<td class="warning">2.8%</td>
								<td>$3.05</td>
								<td>$1,427</td>
								<td>27.4%</td>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
			<!-- QUALITY + FINANCIAL -->
			<div class="row">
				<div class="col-lg-6 mb-3">
					<div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
						<div class="card-header">
							<div class="section-heading d-flex">
								<div class="section-icon green"> <i class="fas fa-shield-alt"></i> </div>
								<div>
									<h3 class="card-title">Quality Summary</h3>
									<div class="section-subtitle"> Project quality and security outcomes </div>
								</div>
							</div>
						</div>
						<div class="card-body">
							<div class="row">
								<div class="col-6 mb-3">
									<div class="mini-stat">
										<div class="mini-stat-value">842</div>
										<div class="mini-stat-label"> Security Terminates </div>
									</div>
								</div>
								<div class="col-6 mb-3">
									<div class="mini-stat">
										<div class="mini-stat-value">68</div>
										<div class="mini-stat-label"> Client Rejections </div>
									</div>
								</div>
								<div class="col-6">
									<div class="mini-stat">
										<div class="mini-stat-value">214</div>
										<div class="mini-stat-label"> Duplicates Blocked </div>
									</div>
								</div>
								<div class="col-6">
									<div class="mini-stat">
										<div class="mini-stat-value">1.8%</div>
										<div class="mini-stat-label"> Rejection Rate </div>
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
									<h3 class="card-title">Financial Summary</h3>
									<div class="section-subtitle"> Revenue, cost and margin performance </div>
								</div>
							</div>
						</div>
						<div class="card-body">
							<div class="row">
								<div class="col-md-4 mb-3">
									<div class="endpoint-box">
										<div class="endpoint-label"> Revenue </div>
										<div class="mini-stat-value"> $42.8K </div>
										<div class="commercial-note small"> Client billable </div>
									</div>
								</div>
								<div class="col-md-4 mb-3">
									<div class="endpoint-box">
										<div class="endpoint-label"> Supplier Cost </div>
										<div class="mini-stat-value"> $29.2K </div>
										<div class="commercial-note small"> Payable estimate </div>
									</div>
								</div>
								<div class="col-md-4 mb-3">
									<div class="endpoint-box">
										<div class="endpoint-label"> Gross Margin </div>
										<div class="mini-stat-value text-success"> $13.6K </div>
										<div class="commercial-note small"> 31.8% margin </div>
									</div>
								</div>
							</div>
							<div class="chart-container" style="height:215px">
								<canvas id="financialChart"></canvas>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- TRANSACTION DETAIL -->
			<div class="card payslip-card position-relative flex-fill p-0 custom-card">
				<div class="card-header">
					<div class="d-flex align-items-center justify-content-between">
						<div class="section-heading d-flex">
							<div class="section-icon"> <i class="fas fa-exchange-alt"></i> </div>
							<div>
								<h3 class="card-title">Transaction Detail</h3>
								<div class="section-subtitle"> Transaction-level drill-down for this project </div>
							</div>
						</div> 
						<span class="text-muted" style="font-size:10px;">Most recent transactions</span> 
					</div>
				</div>
				<div class="filter-row">
					<div class="row">
						<div class="col-lg-5">
							<div class="input-group input-group-md search-box">
								<input type="text" id="transactionSearch" class="form-control" placeholder="Search transaction, supplier or survey..."> 
								<span class="input-group-append">
									<button type="button" id="transactionSearchBtn" class="btn btn-outline-theme btn-sm">
										<i class="fas fa-search"></i>
									</button>
								</span> 
							</div>
						</div>
					</div>
				</div>
				<div class="table-responsive">
					<table id="transactionTable" class="table custom-table" style="width:100%;">
						<thead>
							<tr>
								<th>Transaction ID</th>
								<th>Date / Time</th>
								<th>Survey</th>
								<th>Supplier</th>
								<th>HBG Status</th>
								<th>Termination Reason</th>
								<th>LOI</th>
								<th>Client CPI</th>
								<th>Supplier CPI</th>
								<th>Margin</th>
								<th>Reconciliation</th>
							</tr>
						</thead>
						<tbody>
							<tr>
								<td>
									<div class="table-title"> TXN-20260930-884102 </div>
								</td>
								<td data-order="2026-09-30 10:42"> Sep 30, 2026
									<div class="sub-value">10:42 AM</div>
								</td>
								<td>SUR-004812</td>
								<td>Panel Network Global</td>
								<td data-search="Complete"> <span class="status-badge status-active">Complete</span> </td>
								<td>—</td>
								<td>11.4 min</td>
								<td>$4.75</td>
								<td>$3.10</td>
								<td class="positive">$1.65</td>
								<td> <span class="status-badge status-pending">Pending</span> </td>
							</tr>
							<tr>
								<td>
									<div class="table-title"> TXN-20260930-884098 </div>
								</td>
								<td data-order="2026-09-30 10:38"> Sep 30, 2026
									<div class="sub-value">10:38 AM</div>
								</td>
								<td>SUR-004812</td>
								<td>SampleConnect</td>
								<td data-search="Terminate"> <span class="status-badge badge-neutral">Terminate</span> </td>
								<td>Qualification Failure</td>
								<td>2.1 min</td>
								<td>—</td>
								<td>—</td>
								<td>—</td>
								<td> <span class="status-badge badge-neutral">N/A</span> </td>
							</tr>
							<tr>
								<td>
									<div class="table-title"> TXN-20260930-884091 </div>
								</td>
								<td data-order="2026-09-30 10:31"> Sep 30, 2026
									<div class="sub-value">10:31 AM</div>
								</td>
								<td>SUR-004819</td>
								<td>Insight Panels</td>
								<td data-search="Quota Full"> <span class="status-badge event-warning">Quota Full</span> </td>
								<td>Quota Full</td>
								<td>1.4 min</td>
								<td>—</td>
								<td>—</td>
								<td>—</td>
								<td> <span class="status-badge badge-neutral">N/A</span> </td>
							</tr>
							<tr>
								<td>
									<div class="table-title"> TXN-20260930-884085 </div>
								</td>
								<td data-order="2026-09-30 10:24"> Sep 30, 2026
									<div class="sub-value">10:24 AM</div>
								</td>
								<td>SUR-004819</td>
								<td>Global Respondent Hub</td>
								<td data-search="Security Terminate"> <span class="status-badge badge-danger-soft">Security Terminate</span> </td>
								<td>VPN / Proxy</td>
								<td>0.3 min</td>
								<td>—</td>
								<td>—</td>
								<td>—</td>
								<td> <span class="status-badge badge-neutral">N/A</span> </td>
							</tr>
							<tr>
								<td>
									<div class="table-title"> TXN-20260930-884077 </div>
								</td>
								<td data-order="2026-09-30 10:12"> Sep 30, 2026
									<div class="sub-value">10:12 AM</div>
								</td>
								<td>SUR-004812</td>
								<td>Panel Network Global</td>
								<td data-search="Complete"> <span class="status-badge status-active">Complete</span> </td>
								<td>—</td>
								<td>10.8 min</td>
								<td>$4.75</td>
								<td>$3.10</td>
								<td class="positive">$1.65</td>
								<td> <span class="status-badge status-active">Approved</span> </td>
							</tr>
						</tbody>
					</table>
				</div>
			</div>
		</div>
	</div>

	<script>
		$(document).ready(function() {

			/* DELIVERY TREND */
			new Chart(document.getElementById('deliveryTrendChart'), {
				type: 'line',
				data: {
					labels: ['Sep 20', 'Sep 21', 'Sep 22', 'Sep 23', 'Sep 24', 'Sep 25', 'Sep 26', 'Sep 27', 'Sep 28', 'Sep 29', 'Sep 30'],
					datasets: [{
						label: 'Traffic',
						data: [
							3820, 4120, 4480, 3960,
							4310, 3890, 4020, 4580,
							4220, 4410, 4390
						],
						borderColor: '#202654',
						backgroundColor: 'rgba(32,38,84,.08)',
						tension: .35,
						fill: true,
						borderWidth: 2,
						pointRadius: 2
					}, {
						label: 'Starts',
						data: [
							3240, 3480, 3810, 3360,
							3680, 3310, 3420, 3890,
							3580, 3760, 3730
						],
						borderColor: '#49ae9c',
						backgroundColor: 'transparent',
						tension: .35,
						borderWidth: 2,
						pointRadius: 2
					}, {
						label: 'Completes',
						data: [
							312, 346, 381, 318,
							364, 302, 328, 402,
							356, 374, 368
						],
						borderColor: '#f5c518',
						backgroundColor: 'transparent',
						tension: .35,
						borderWidth: 2,
						pointRadius: 2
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
								boxWidth: 10,
								font: {
									size: 10
								}
							}
						}
					},
					scales: {
						y: {
							beginAtZero: true,
							ticks: {
								font: {
									size: 10
								}
							}
						},
						x: {
							grid: {
								display: false
							},
							ticks: {
								font: {
									size: 10
								}
							}
						}
					}
				}
			});

			/* OUTCOME DOUGHNUT */
			new Chart(document.getElementById('outcomeChart'), {
				type: 'doughnut',
				data: {
					labels: ['Complete', 'Terminate', 'Quota Full', 'Security Terminate', 'Dropout / Other'],
					datasets: [{
						data: [
							3824,
							22410,
							14280,
							842,
							4844
						],
						backgroundColor: ['#19b66a', '#1677ff', '#f5a623', '#ff4055', '#7950df'],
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

			/* QUALITY TREND */
			new Chart(document.getElementById('qualityChart'), {
				type: 'line',
				data: {
					labels: ['W1', 'W2', 'W3', 'W4'],
					datasets: [{
						label: 'Quality Score',
						data: [
							96.4,
							96.9,
							97.1,
							97.2
						],
						borderColor: '#49ae9c',
						backgroundColor: 'rgba(73,174,156,.12)',
						tension: .35,
						fill: true,
						borderWidth: 2,
						pointRadius: 3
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
							min: 90,
							max: 100,
							ticks: {
								font: {
									size: 9
								}
							}
						},
						x: {
							grid: {
								display: false
							},
							ticks: {
								font: {
									size: 9
								}
							}
						}
					}
				}
			});

			/* FINANCIAL CHART */
			new Chart(document.getElementById('financialChart'), {
				type: 'bar',
				data: {
					labels: ['SUR-004812', 'SUR-004819', 'SUR-004824'],
					datasets: [{
						label: 'Revenue',
						data: [10013,5741,3733],
						backgroundColor: '#202654',
						borderRadius: 4,
						maxBarThickness: 14
					}, {
						label: 'Cost',
						data: [6535,3974,2632],
						backgroundColor: '#49ae9c',
						borderRadius: 4,
						maxBarThickness: 14
					}]
				},
				options: {
					responsive: true,
					maintainAspectRatio: false,
					plugins: {
						legend: {
							position: 'bottom',
							labels: {
								boxWidth: 10,
								font: {
									size: 10
								}
							}
						}
					},
					scales: {
						y: {
							beginAtZero: true,
							ticks: {
								font: {
									size: 10
								},
								callback: function(value) {
									return '$' + (value / 1000) + 'K';
								}
							}
						},
						x: {
							grid: {
								display: false
							},
							ticks: {
								font: {
									size: 10
								}
							}
						}
					}
				}
			});

			/* TABLES */
			$('#surveyReportTable').DataTable({
				paging: false,
				searching: false,
				info: false,
				scrollY: true,
				autoWidth: false,
				order: [
					[6, 'desc']
				]
			});
			var supplierTable = $('#supplierReportTable').DataTable({
				pageLength: 5,
				searching: false,
				scrollX: true,
				autoWidth: false,
				order: [
					[3, 'desc']
				],
				dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
				language: {
					lengthMenu: 'Show _MENU_ suppliers',
					info: 'Showing _START_ to _END_ of _TOTAL_ suppliers'
				}
			});
			var transactionTable = $('#transactionTable').DataTable({
				pageLength: 5,
				autoWidth: false,
				scrollX: true,
				order: [
					[1, 'desc']
				],
				dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
				language: {
					lengthMenu: 'Show _MENU_ transactions',
					info: 'Showing _START_ to _END_ of _TOTAL_ transactions',
					zeroRecords: 'No matching transactions found'
				}
			});

			/* TRANSACTION SEARCH */
			$('#transactionSearch').on('keyup', function() {
				transactionTable.search(this.value).draw();
			});
			$('#transactionSearchBtn').on('click', function() {
				transactionTable.search($('#transactionSearch').val()).draw();
			});

			/* REPORT FILTERS */
			$('#applyReportFilters').on('click', function() {
				var survey = $('#reportSurveyFilter').val();
				var supplier = $('#reportSupplierFilter').val();
				var status = $('#reportStatusFilter').val();
				/*
				* Transaction drill-down filtering.
				* In production these filters should also
				* reload aggregated KPI and chart data.
				*/
				transactionTable.column(2).search(survey).column(3).search(supplier).column(4).search(status).draw();
				supplierTable.column(0).search(supplier).draw();
			});

			/* EXPORT */
			function exportTable(table, filename, columnCount) {
				var rows = [];
				var header = [];
				$(table.table().header()).find('th').slice(0, columnCount).each(function() {
					header.push($(this).text().trim());
				});
				rows.push(header);
				table.rows({
					search: 'applied'
				}).every(function() {
					var row = [];
					$(this.node()).find('td').slice(0, columnCount).each(function() {
						row.push($(this).text().replace(/\s+/g, ' ').trim());
					});
					rows.push(row);
				});
				var csv = rows.map(function(row) {
					return row.map(function(value) {
						return '"' + String(value).replace(/"/g, '""') + '"';
					}).join(',');
				}).join('\n');
				var blob = new Blob(
					[csv], {
						type: 'text/csv;charset=utf-8;'
					});
				var url = window.URL.createObjectURL(blob);
				var link = document.createElement('a');
				link.href = url;
				link.download = filename;
				document.body.appendChild(link);
				link.click();
				document.body.removeChild(link);
				window.URL.revokeObjectURL(url);
			}

			$('.export-option').on('click', function(e) {
				e.preventDefault();
				var type = $(this).data('type');
				if(type === 'supplier') {
					exportTable(supplierTable, 'PRJ-2026-000184-supplier-performance.csv', 11);
					return;
				}
				if(type === 'transaction') {
					exportTable(transactionTable, 'PRJ-2026-000184-transactions.csv', 11);
					return;
				}
				/*
				* Summary / survey / finance exports should be
				* generated server-side so they reflect the full
				* dataset rather than the current page only.
				*/
				alert('Requesting ' + type + ' export from server.');
			});

		});
	</script>

<?php include("../footer.php") ?>
