<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

<div class="content-wrapper">
	<!-- CONTENT HEADER -->
	<section class="content-header p-2">
		<div class="row align-items-center px-2">
			<div class="col-sm-6">
				<h3 class="card-title mb-0">Projects</h3> </div>
			<div class="col-sm-6">
				<ol class="breadcrumb float-sm-right">
					<li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>dashboard.php">Home</a> </li>
					<li class="breadcrumb-item active">Projects</li>
				</ol>
			</div>
		</div>
	</section>

	<div class="content">
		<!-- PAGE CONTEXT / ACTION -->
		<div class="card payslip-card position-relative flex-fill p-3 project-context">
			<div class="d-flex justify-content-between align-items-center">
				<div class="d-flex align-items-center">
					<div class="section-icon purple"> <i class="fas fa-briefcase"></i> </div>
					<div>
						<h6 class="client-title mb-0">Project Management</h6>
						<div class="client-meta"> Manage API and manually created research projects, delivery, surveys, supply and commercials. </div>
					</div>
				</div>
				<div class="context-actions">
					<button type="button" id="exportProjects" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-download"></i> Export </button>
					<a href="<?php echo $base_url; ?>projects/create-project.php" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-plus"></i> Create Project </a>
				</div>
			</div>
		</div>

		<!-- KPI SUMMARY -->
		<div class="row">
			<div class="col-xl-3 col-md-6">
				<div class="card payslip-card position-relative flex-fill p-3 summary-card">
					<div class="card-body p-0">
						<div class="summary-label"> Total Projects </div>
						<div class="summary-value"> 186 </div>
						<div class="summary-change text-purple"> 142 active lifecycle records </div>
						<div class="summary-icon purple"> <i class="fas fa-briefcase"></i> </div>
					</div>
				</div>
			</div>
			<div class="col-xl-3 col-md-6">
				<div class="card payslip-card position-relative flex-fill p-3 summary-card">
					<div class="card-body p-0">
						<div class="summary-label"> Live Projects </div>
						<div class="summary-value"> 64 </div>
						<div class="summary-change green"> <i class="fas fa-arrow-up"></i> 7 started this month </div>
						<div class="summary-icon green"> <i class="fas fa-play"></i> </div>
					</div>
				</div>
			</div>
			<div class="col-xl-3 col-md-6">
				<div class="card payslip-card position-relative flex-fill p-3 summary-card">
					<div class="card-body p-0">
						<div class="summary-label"> Live Surveys </div>
						<div class="summary-value"> 138 </div>
						<div class="summary-change"> Across 64 live projects </div>
						<div class="summary-icon"> <i class="fas fa-poll"></i> </div>
					</div>
				</div>
			</div>
			<div class="col-xl-3 col-md-6">
				<div class="card payslip-card position-relative flex-fill p-3 summary-card">
					<div class="card-body p-0">
						<div class="summary-label"> Delivery Risk </div>
						<div class="summary-value"> 9 </div>
						<div class="summary-change warning"> Projects need attention </div>
						<div class="summary-icon warning"> <i class="fas fa-exclamation-triangle"></i> </div>
					</div>
				</div>
			</div>
		</div>

		<!-- FILTERS -->
		<div class="card payslip-card position-relative flex-fill p-3 filter-card">
			<div class="card-body p-0">
				<div class="row align-items-end">
					<!-- SEARCH -->
					<div class="col-xl-3 col-lg-4 col-md-6 mb-3 mb-xl-0">
						<label class="filter-label"> Search Project </label>
						<div class="input-group input-group-md search-box">
							<input type="text" id="projectSearch" class="form-control" placeholder="Project ID, name, client..."> 
                            <span class="input-group-append">
                                <button type="button" id="projectSearchBtn" class="btn btn-outline-theme btn-sm">
                                    <i class="fas fa-search"></i>
                                </button>
                            </span> 
                        </div>
					</div>
					<!-- STATUS -->
					<div class="col-xl-2 col-lg-2 col-md-3 mb-3 mb-xl-0">
						<label class="filter-label"> Status </label>
						<select id="statusFilter" class="custom-select">
							<option value="">All Statuses</option>
							<option value="Draft">Draft</option>
							<option value="Setup">Setup</option>
							<option value="Live">Live</option>
							<option value="Paused">Paused</option>
							<option value="Closed">Closed</option>
							<option value="Reconciliation">Reconciliation</option>
							<option value="Archived">Archived</option>
						</select>
					</div>
					<!-- CLIENT -->
					<div class="col-xl-2 col-lg-3 col-md-3 mb-3 mb-xl-0">
						<label class="filter-label"> Client </label>
						<select id="clientFilter" class="custom-select">
							<option value="">All Clients</option>
							<option value="Insight Research Group">Insight Research Group</option>
							<option value="Global Consumer Insights">Global Consumer Insights</option>
							<option value="NorthStar Research">NorthStar Research</option>
							<option value="MarketEdge Analytics">MarketEdge Analytics</option>
							<option value="Digital Research Co">Digital Research Co</option>
						</select>
					</div>
					<!-- COUNTRY -->
					<div class="col-xl-2 col-lg-3 col-md-4 mb-3 mb-xl-0">
						<label class="filter-label"> Country </label>
						<select id="countryFilter" class="custom-select">
							<option value="">All Countries</option>
							<option value="United States">United States</option>
							<option value="United Kingdom">United Kingdom</option>
							<option value="Canada">Canada</option>
							<option value="Germany">Germany</option>
							<option value="Australia">Australia</option>
							<option value="India">India</option>
							<option value="Multi-market">Multi-market</option>
						</select>
					</div>
					<!-- SOURCE -->
					<div class="col-xl-1 col-lg-2 col-md-4 mb-3 mb-xl-0">
						<label class="filter-label"> Source </label>
						<select id="sourceFilter" class="custom-select">
							<option value="">All</option>
							<option value="API">API</option>
							<option value="Manual">Manual</option>
						</select>
					</div>
					<!-- DATE -->
					<div class="col-xl-2 col-lg-3 col-md-4">
						<label class="filter-label"> Date Range </label>
						<select id="dateFilter" class="custom-select">
							<option value="">All Dates</option>
							<option>Last 7 Days</option>
							<option selected>Last 30 Days</option>
							<option>Last 90 Days</option>
							<option>This Year</option>
						</select>
					</div>
				</div>
				<!-- ACTIVE FILTER / RESET -->
				<div class="filter-footer d-flex justify-content-between align-items-center mt-3 border-top pt-2">
					<div class="text-muted" style="font-size:10px;"> <i class="fas fa-filter mr-1"></i> Use filters to narrow the operational project inventory. </div>
					<button type="button" id="resetFilters" class="btn btn-link btn-sm reset-filter-btn"> <i class="fas fa-undo mr-1"></i> Reset Filters </button>
				</div>
			</div>
		</div>

		<!-- PROJECT DIRECTORY -->
		<div class="card payslip-card position-relative flex-fill p-0 custom-card">
			<div class="card-header">
				<div class="d-flex align-items-center justify-content-between">
					<div class="section-heading d-flex">
						<div class="section-icon"> <i class="fas fa-list"></i> </div>
						<div>
							<h3 class="card-title">Project Directory</h3>
							<div class="section-subtitle"> Project lifecycle, survey delivery and commercial overview </div>
						</div>
					</div>
					<div class="table-header-meta"> 
                        <span class="status-pill badge-info-soft mr-1">
                            <i class="fas fa-sync-alt mr-1"></i>
                            Last sync 8 min ago
                        </span> 
                    </div>
				</div>
			</div>
			<div class="table-responsive">
				<table id="projectTable" class="table custom-table" style="width:100%;">
					<thead>
						<tr>
							<th>Project</th>
							<th>Client</th>
							<th>Market</th>
							<th>Surveys</th>
							<th>Required</th>
							<th>Completes</th>
							<th>Delivery</th>
							<th>Dates</th>
							<th>Project Manager</th>
							<th>Source</th>
							<th>Status</th>
							<th>Commercials</th>
							<th>Action</th>
						</tr>
					</thead>
					<tbody>
						<!-- PROJECT 1 -->
						<tr>
							<td> 
								<a href="<?php echo $base_url; ?>projects/project-details.php?id=PRJ-2026-000184" class="table-title">
                                    Consumer Technology Q4
                                </a>
								<div class="sub-value"> PRJ-2026-000184 </div>
							</td>
							<td data-search="Insight Research Group">
								<div class="table-title"> Insight Research Group </div>
								<div class="sub-value"> CL-000142 </div>
							</td>
							<td data-search="United States">
								<div class="table-title"> United States </div>
								<div class="sub-value"> English </div>
							</td>
							<td> <strong>3</strong>
								<div class="sub-value"> 2 live </div>
							</td>
							<td data-order="5000"> 5,000 </td>
							<td data-order="3824"> 3,824 </td>
							<td data-order="76.5">
								<div class="delivery-cell">
									<div class="d-flex justify-content-between"> <span>76.5%</span> <span class="positive">On Track</span> </div>
									<div class="progress progress-xs">
										<div class="progress-bar progress-good" style="width:76.5%"> </div>
									</div>
								</div>
							</td>
							<td data-order="2026-09-12">
								<div class="table-title"> Sep 12, 2026 </div>
								<div class="sub-value"> Oct 18, 2026 </div>
							</td>
							<td>
								<div class="user-cell">
									<div class="table-title"> Alex Morgan </div>
									<div class="sub-value"> Operations </div>
								</div>
							</td>
							<td data-search="API"> 
								<span class="status-badge source-api">
                                    <i class="fas fa-plug mr-1"></i> API
                                </span> 
							</td>
							<td data-search="Live"> 
								<span class="status-badge status-active">Live</span> 
							</td>
							<td>
								<div class="commercial-primary"> $42.8K </div>
								<div class="sub-value"> 31.8% margin </div>
							</td>
							<td>
								<div class="dropdown">
									<button type="button" class="btn btn-sm action-btn" data-toggle="dropdown"> <i class="fas fa-ellipsis-v"></i> </button>
									<div class="dropdown-menu dropdown-menu-right">
										<a class="dropdown-item" href="<?php echo $base_url; ?>projects/project-details.php?id=PRJ-2026-000184"> <i class="far fa-eye"></i> View Details </a>
										<a class="dropdown-item" href="<?php echo $base_url; ?>projects/project-configuration.php?id=PRJ-2026-000184"> <i class="fas fa-cog"></i> Configuration </a>
										<a class="dropdown-item" href="<?php echo $base_url; ?>projects/supplier-allocation.php?id=PRJ-2026-000184"> <i class="fas fa-random"></i> Supplier Allocation </a>
										<div class="dropdown-divider"></div>
										<a class="dropdown-item" href="<?php echo $base_url; ?>projects/project-reports.php?id=PRJ-2026-000184"> <i class="fas fa-chart-bar"></i> Project Report </a>
									</div>
								</div>
							</td>
						</tr>
						<!-- PROJECT 2 -->
						<tr>
							<td> 
								<a href="#" class="table-title">Global Brand Awareness</a>
								<div class="sub-value"> PRJ-2026-000183 </div>
							</td>
							<td data-search="Global Consumer Insights">
								<div class="table-title"> Global Consumer Insights </div>
								<div class="sub-value"> CL-000118 </div>
							</td>
							<td data-search="Multi-market">
								<div class="table-title"> Multi-market </div>
								<div class="sub-value"> 6 countries </div>
							</td>
							<td> <strong>8</strong>
								<div class="sub-value"> 6 live </div>
							</td>
							<td data-order="12000"> 12,000 </td>
							<td data-order="6915"> 6,915 </td>
							<td data-order="57.6">
								<div class="delivery-cell">
									<div class="d-flex justify-content-between"> <span>57.6%</span> <span>On Track</span> </div>
									<div class="progress progress-xs">
										<div class="progress-bar progress-good" style="width:57.6%"> </div>
									</div>
								</div>
							</td>
							<td data-order="2026-09-15">
								<div class="table-title"> Sep 15, 2026 </div>
								<div class="sub-value"> Oct 30, 2026 </div>
							</td>
							<td>
								<div class="user-cell"> 
									<div class="table-title"> Sarah Jones </div>
									<div class="sub-value"> Operations </div>
								</div>
							</td>
							<td data-search="API"> 
								<span class="status-badge source-api">
                                    <i class="fas fa-plug mr-1"></i> API
                                </span> 
							</td>
							<td data-search="Live"> 
								<span class="status-badge status-active">Live</span> 
							</td>
							<td>
								<div class="commercial-primary"> $96.4K </div>
								<div class="sub-value"> 29.7% margin </div>
							</td>
							<td>
								<button class="btn btn-sm action-btn"> <i class="fas fa-ellipsis-v"></i> </button>
							</td>
						</tr>
						<!-- PROJECT 3 - RISK -->
						<tr>
							<td> 
								<a href="#" class="table-title">Auto Ownership 2026</a>
								<div class="sub-value"> PRJ-2026-000179 </div>
							</td>
							<td data-search="NorthStar Research">
								<div class="table-title"> NorthStar Research </div>
								<div class="sub-value"> CL-000091 </div>
							</td>
							<td data-search="Germany">
								<div class="table-title"> Germany </div>
								<div class="sub-value"> German </div>
							</td>
							<td> 
								<strong>2</strong>
								<div class="sub-value"> 2 live </div>
							</td>
							<td data-order="2800"> 2,800 </td>
							<td data-order="1146"> 1,146 </td>
							<td data-order="40.9">
								<div class="delivery-cell">
									<div class="d-flex justify-content-between"> 
										<span>40.9%</span> 
										<span class="warning">At Risk</span> 
									</div>
									<div class="progress progress-xs">
										<div class="progress-bar progress-warning" style="width:40.9%"> </div>
									</div>
								</div>
							</td>
							<td data-order="2026-09-06">
								<div class="table-title"> Sep 06, 2026 </div>
								<div class="sub-value text-danger"> Oct 07, 2026 </div>
							</td>
							<td>
								<div class="user-cell"> 
									<div class="table-title"> Daniel Kim </div>
									<div class="sub-value"> Operations </div>
								</div>
							</td>
							<td data-search="Manual"> 
								<span class="status-badge event-expired">
                                    <i class="far fa-user mr-1"></i>Manual
                                </span> 
							</td>
							<td data-search="Live"> 
								<span class="status-badge status-active">Live</span> 
							</td>
							<td>
								<div class="commercial-primary"> $27.2K </div>
								<div class="sub-value warning"> 22.7% margin </div>
							</td>
							<td>
								<button class="btn btn-sm action-btn"> <i class="fas fa-ellipsis-v"></i> </button>
							</td>
						</tr>
						<!-- PROJECT 4 - SETUP -->
						<tr>
							<td> 
								<a href="#" class="table-title">Retail Purchase Behavior</a>
								<div class="sub-value"> PRJ-2026-000177 </div>
							</td>
							<td data-search="MarketEdge Analytics">
								<div class="table-title"> MarketEdge Analytics </div>
								<div class="sub-value"> CL-000156 </div>
							</td>
							<td data-search="India">
								<div class="table-title"> India </div>
								<div class="sub-value"> English / Hindi </div>
							</td>
							<td> <strong>3</strong>
								<div class="sub-value"> Setup </div>
							</td>
							<td data-order="6000"> 6,000 </td>
							<td data-order="0"> — </td>
							<td data-order="0">
								<div class="delivery-cell">
									<div class="d-flex justify-content-between"> 
										<span>0%</span> 
										<span class="text-muted">Not started</span> 
									</div>
									<div class="progress progress-xs">
										<div class="progress-bar" style="width:0%"> </div>
									</div>
								</div>
							</td>
							<td data-order="2026-10-08">
								<div class="table-title"> Oct 08, 2026 </div>
								<div class="sub-value"> Nov 03, 2026 </div>
							</td>
							<td>
								<div class="user-cell"> 
									<div class="table-title"> Riya Patel </div>
									<div class="sub-value"> Operations </div>
								</div>
							</td>
							<td data-search="API"> 
								<span class="status-badge source-api">
                                    <i class="fas fa-plug mr-1"></i> API
								</span>
							 </td>
							<td data-search="Setup"> 
								<span class="status-badge event-warning">Setup</span> 
							</td>
							<td>
								<div class="commercial-primary"> $51.0K </div>
								<div class="sub-value"> Estimated </div>
							</td>
							<td>
								<button class="btn btn-sm action-btn"> <i class="fas fa-ellipsis-v"></i> </button>
							</td>
						</tr>
						<!-- PROJECT 5 - PAUSED -->
						<tr>
							<td> <a href="#" class="table-title">
                                    Digital Banking Experience
                                </a>
								<div class="sub-value"> PRJ-2026-000168 </div>
							</td>
							<td data-search="Digital Research Co">
								<div class="table-title"> Digital Research Co </div>
								<div class="sub-value"> CL-000164 </div>
							</td>
							<td data-search="Canada">
								<div class="table-title"> Canada </div>
								<div class="sub-value"> English / French </div>
							</td>
							<td> <strong>2</strong>
								<div class="sub-value"> Paused </div>
							</td>
							<td data-order="4200"> 4,200 </td>
							<td data-order="2310"> 2,310 </td>
							<td data-order="55">
								<div class="delivery-cell">
									<div class="d-flex justify-content-between"> <span>55.0%</span> <span class="text-muted">
                                            Paused
                                        </span> </div>
									<div class="progress progress-xs">
										<div class="progress-bar progress-paused" style="width:55%"> </div>
									</div>
								</div>
							</td>
							<td data-order="2026-08-28">
								<div class="table-title"> Aug 28, 2026 </div>
								<div class="sub-value"> Oct 22, 2026 </div>
							</td>
							<td>
								<div class="user-cell"> 
									<div class="table-title"> Laura Chen </div>
									<div class="sub-value"> Operations </div>
								</div>
							</td>
							<td data-search="API"> 
								<span class="status-badge source-api">
                                    <i class="fas fa-plug mr-1"></i> API
                                </span> 
							</td>
							<td data-search="Paused"> 
								<span class="status-badge event-failed">Paused</span> 
							</td>
							<td>
								<div class="commercial-primary"> $39.8K </div>
								<div class="sub-value"> 30.2% margin </div>
							</td>
							<td>
								<button class="btn btn-sm action-btn"> <i class="fas fa-ellipsis-v"></i> </button>
							</td>
						</tr>
						<!-- PROJECT 6 - RECONCILIATION -->
						<tr>
							<td> 
								<a href="#" class="table-title">
                                    Streaming Services Study
                                </a>
								<div class="sub-value"> PRJ-2026-000151 </div>
							</td>
							<td data-search="Insight Research Group">
								<div class="table-title"> Insight Research Group </div>
								<div class="sub-value"> CL-000142 </div>
							</td>
							<td data-search="Australia">
								<div class="table-title"> Australia </div>
								<div class="sub-value"> English </div>
							</td>
							<td> <strong>1</strong>
								<div class="sub-value"> Closed </div>
							</td>
							<td data-order="2000"> 2,000 </td>
							<td data-order="2012"> 2,012 </td>
							<td data-order="100">
								<div class="delivery-cell">
									<div class="d-flex justify-content-between"> <span>100%</span> <span class="positive">
                                            Delivered
                                        </span> </div>
									<div class="progress progress-xs">
										<div class="progress-bar progress-good" style="width:100%"> </div>
									</div>
								</div>
							</td>
							<td data-order="2026-08-01">
								<div class="table-title"> Aug 01, 2026 </div>
								<div class="sub-value"> Sep 14, 2026 </div>
							</td>
							<td>
								<div class="user-cell">
									<div class="table-title"> Sarah Jones </div>
									<div class="sub-value"> Operations </div>
								</div>
							</td>
							<td data-search="Manual"> 
								<span class="status-badge event-expired">
                                    <i class="far fa-user mr-1"></i> Manual
                                </span> 
							</td>
							<td data-search="Reconciliation"> 
								<span class="status-badge event-info-badge">Reconciliation</span> 
							</td>
							<td>
								<div class="commercial-primary"> $18.9K </div>
								<div class="sub-value"> 32.4% margin </div>
							</td>
							<td>
								<button class="btn btn-sm action-btn"> <i class="fas fa-ellipsis-v"></i> </button>
							</td>
						</tr>
						<!-- PROJECT 7 - DRAFT -->
						<tr>
							<td> <a href="#" class="table-title">
                                    Healthcare Decision Makers
                                </a>
								<div class="sub-value"> PRJ-2026-000190 </div>
							</td>
							<td data-search="NorthStar Research">
								<div class="table-title"> NorthStar Research </div>
								<div class="sub-value"> CL-000091 </div>
							</td>
							<td data-search="United States">
								<div class="table-title"> United States </div>
								<div class="sub-value"> English </div>
							</td>
							<td> <strong>0</strong>
								<div class="sub-value"> Not configured </div>
							</td>
							<td data-order="1500"> 1,500 </td>
							<td data-order="0"> — </td>
							<td data-order="0"> 
								<span class="text-muted">—</span> 
							</td>
							<td data-order="2026-10-15">
								<div class="table-title"> Oct 15, 2026 </div>
								<div class="sub-value"> Nov 15, 2026 </div>
							</td>
							<td>
								<div class="user-cell">
									<div class="table-title"> Daniel Kim </div>
									<div class="sub-value"> Operations </div>
								</div>
							</td>
							<td data-search="Manual"> 
								<span class="status-badge event-expired">
                                    <i class="far fa-user mr-1"></i> Manual
                                </span> 
							</td>
							<td data-search="Draft"> 
								<span class="status-badge event-expired">Draft</span> 
							</td>
							<td>
								<div class="commercial-primary"> $16.2K </div>
								<div class="sub-value"> Estimated </div>
							</td>
							<td>
								<button class="btn btn-sm action-btn"> <i class="fas fa-ellipsis-v"></i> </button>
							</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>
	</div>
</div>

<script>
    $(document).ready(function() {
        /* =====================================================
        DATATABLE
        ====================================================== */
        var projectTable = $('#projectTable').DataTable({
            processing: false,
            serverSide: false,
            responsive: false,
            autoWidth: false,
            scrollX: true,
            scrollCollapse: true,
            pageLength: 10,
            lengthMenu: [
                [10, 25, 50, 100],
                [10, 25, 50, 100]
            ],
            order: [
                [7, 'desc']
            ],
            columnDefs: [
                /*
                * Action column should not sort.
                */
                {
                    targets: 12,
                    orderable: false,
                    searchable: false
                }
            ],
            dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
            language: {
                lengthMenu: 'Show _MENU_ projects',
                info: 'Showing _START_ to _END_ of _TOTAL_ projects',
                infoEmpty: 'Showing 0 projects',
                emptyTable: 'No projects available',
                zeroRecords: 'No projects match the selected filters',
                paginate: {
                    previous: 'Previous',
                    next: 'Next'
                }
            }
        });
        /* =====================================================
        SEARCH
        ====================================================== */
        $('#projectSearch').on('keyup', function() {
            projectTable.search(this.value).draw();
        });
        $('#projectSearchBtn').on('click', function() {
            projectTable.search($('#projectSearch').val()).draw();
        });
        /* =====================================================
        EXACT COLUMN FILTER HELPER
        ====================================================== */
        function exactColumnFilter(column, value) {
            var escaped = $.fn.dataTable.util.escapeRegex(value);
            projectTable.column(column).search(escaped ? '^' + escaped + '$' : '', true, false).draw();
        }
        /* =====================================================
        STATUS

        Column 10
        ====================================================== */
        $('#statusFilter').on('change', function() {
            exactColumnFilter(10, $(this).val());
        });
        /* =====================================================
        CLIENT

        Column 1 contains client name + ID so exact regex is
        not suitable. Use a normal column search.
        ====================================================== */
        $('#clientFilter').on('change', function() {
            projectTable.column(1).search($(this).val()).draw();
        });
        /* =====================================================
        COUNTRY / MARKET

        Column 2
        ====================================================== */
        $('#countryFilter').on('change', function() {
            projectTable.column(2).search($(this).val()).draw();
        });
        /* =====================================================
        SOURCE

        Column 9
        ====================================================== */
        $('#sourceFilter').on('change', function() {
            exactColumnFilter(9, $(this).val());
        });
        /* =====================================================
        RESET FILTERS
        ====================================================== */
        $('#resetFilters').on('click', function() {
            $('#projectSearch').val('');
            $('#statusFilter').val('');
            $('#clientFilter').val('');
            $('#countryFilter').val('');
            $('#sourceFilter').val('');
            $('#dateFilter').val('Last 30 Days');
            projectTable.search('').columns().search('').draw();
        });
        /* =====================================================
        EXPORT FILTERED PROJECTS
        Uses the rows currently matching DataTables filters.
        ====================================================== */
        $('#exportProjects').on('click', function() {
            var exportRows = [];
            exportRows.push(['Project', 'Client', 'Market', 'Surveys', 'Required', 'Completes', 'Delivery', 'Dates', 'Project Manager', 'Source', 'Status', 'Commercials']);
            projectTable.rows({
                search: 'applied'
            }).every(function() {
                var cells = $(this.node()).find('td');
                var row = [];
                /*
                * Exclude final Action column.
                */
                cells.slice(0, 12).each(function() {
                    var value = $(this).text().replace(/\s+/g, ' ').trim();
                    row.push(value);
                });
                exportRows.push(row);
            });
            var csv = exportRows.map(function(row) {
                return row.map(function(value) {
                    value = String(value).replace(/"/g, '""');
                    return '"' + value + '"';
                }).join(',');
            }).join('\n');
            var blob = new Blob(
                [csv], {
                    type: 'text/csv;charset=utf-8;'
                });
            var url = window.URL.createObjectURL(blob);
            var link = document.createElement('a');
            link.href = url;
            link.download = 'hbg-project-list.csv';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        });
    });
</script>

<?php include("../footer.php") ?>