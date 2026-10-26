<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">
        <!-- CONTENT HEADER -->

        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Supplier Allocation</h3> </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>dashboard.php">Home</a> </li>
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>projects/projects.php">Projects</a> </li>
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>projects/project-details.php?id=PRJ-2026-000184">PRJ-2026-000184</a> </li>
                        <li class="breadcrumb-item active"> Supplier Allocation </li>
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
                            <h6 class="client-name mb-0">Consumer Technology Q4<span class="status-pill success ml-2">Live</span></h6>
                            <div class="client-meta"> PRJ-2026-000184 • Insight Research Group • United States • 3 Surveys • 5,000 Required Completes </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <a href="<?php echo $base_url; ?>projects/project-details.php?id=PRJ-2026-000184" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-arrow-left"></i> Project Details </a>
                        <button type="button" id="openAllocationModal" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-plus"></i> Allocate Supplier </button>
                    </div>
                </div>
            </div>

            <!-- KPI SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Allocated Suppliers </div>
                            <div class="summary-value"> 6 </div>
                            <div class="summary-change text-purple"> Across 3 project surveys </div>
                            <div class="summary-icon purple"> <i class="fas fa-users"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Active Allocations </div>
                            <div class="summary-value"> 9 </div>
                            <div class="summary-change green"> Currently eligible for traffic </div>
                            <div class="summary-icon green"> <i class="fas fa-check-circle"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Daily Traffic Capacity </div>
                            <div class="summary-value"> 42.5K </div>
                            <div class="summary-change"> Combined configured daily caps </div>
                            <div class="summary-icon"> <i class="fas fa-tachometer-alt"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Allocation Warnings </div>
                            <div class="summary-value"> 2 </div>
                            <div class="summary-change warning"> Quality / capacity restrictions </div>
                            <div class="summary-icon warning"> <i class="fas fa-exclamation-triangle"></i> </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- SURVEY SELECTION -->
            <div class="card payslip-card position-relative flex-fill p-3 filter-card">
                <div class="card-body p-0">
                    <div class="row align-items-end">
                        <div class="col-lg-4 col-md-6 mb-3 mb-lg-0">
                            <label class="filter-label"> Survey </label>
                            <select id="surveyFilter" class="form-control select2">
                                <option value=""> All Project Surveys </option>
                                <option value="SUR-004812"> SUR-004812 — Consumer Technology Study </option>
                                <option value="SUR-004819"> SUR-004819 — Smart Home Adoption </option>
                                <option value="SUR-004824"> SUR-004824 — Emerging Technology Wave </option>
                            </select>
                        </div>
                        <div class="col-lg-3 col-md-6 mb-3 mb-lg-0">
                            <label class="filter-label"> Allocation Status </label>
                            <select id="allocationStatusFilter" class="custom-select">
                                <option value=""> All Statuses </option>
                                <option value="Active"> Active </option>
                                <option value="Paused"> Paused </option>
                                <option value="Restricted"> Restricted </option>
                                <option value="Pending"> Pending </option>
                            </select>
                        </div>
                        <div class="col-lg-3 col-md-6 mb-3 mb-lg-0">
                            <label class="filter-label"> Supplier </label>
                            <select id="supplierFilter" class="form-control select2">
                                <option value=""> All Suppliers </option>
                                <option>Panel Network Global</option>
                                <option>SampleConnect</option>
                                <option>Insight Panels</option>
                                <option>Global Respondent Hub</option>
                                <option>Research Audience Network</option>
                                <option>SurveySource Media</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-6">
                            <button type="button" id="resetAllocationFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-undo"></i> Reset Filters </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- ALLOCATION DISTRIBUTION -->
            <div class="row">
                <div class="col-xl-8 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon purple"> <i class="fas fa-chart-pie"></i> </div>
                                <div>
                                    <h3 class="card-title">Traffic Allocation Distribution</h3>
                                    <div class="section-subtitle"> Configured supplier traffic shares for Consumer Technology Study </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="chart-container">
                                <canvas id="allocationChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="col-xl-4 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-clipboard-check"></i> </div>
                                <div>
                                    <h3 class="card-title">Allocation Health</h3>
                                    <div class="section-subtitle"> Eligibility and allocation checks </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="health-row">
                                <div>
                                    <div class="health-title"> Supplier Eligibility </div>
                                    <div class="health-subtitle"> Approved suppliers only </div>
                                </div> 
                                <span class="status-badge status-active">Passed</span> 
                            </div>
                            <div class="health-row">
                                <div>
                                    <div class="health-title"> Allocation Distribution </div>
                                    <div class="health-subtitle"> Active shares total 100% </div>
                                </div> 
                                <span class="status-badge status-active">Passed</span> 
                            </div>
                            <div class="health-row">
                                <div>
                                    <div class="health-title"> Quality Threshold </div>
                                    <div class="health-subtitle"> 1 supplier under monitoring </div>
                                </div> 
                                <span class="status-badge event-warning">Warning</span> 
                            </div>
                            <div class="health-row">
                                <div>
                                    <div class="health-title"> Daily Capacity </div>
                                    <div class="health-subtitle"> Capacity sufficient for pacing </div>
                                </div> 
                                <span class="status-badge status-active">Passed</span> 
                            </div>
                            <div class="info-message mt-3"> <i class="fas fa-info-circle"></i> Allocation percentages apply to eligible suppliers for the selected survey. Routing still checks quotas, targeting, quality rules and traffic caps. </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- ALLOCATION TABLE -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon"> <i class="fas fa-random"></i> </div>
                            <div>
                                <h3 class="card-title">Supplier Allocations</h3>
                                <div class="section-subtitle"> Survey-level supplier eligibility, CPI, caps and priority </div>
                            </div>
                        </div> 
                        <span class="text-muted" style="font-size:10px;">Supplier access is survey-specific</span> 
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-5">
                            <div class="input-group input-group-md search-box">
                                <input type="text" id="allocationSearch" class="form-control" placeholder="Search supplier, survey or allocation ID..."> <span class="input-group-append">
                                    <button type="button" id="allocationSearchBtn" class="btn btn-outline-theme btn-sm">
                                        <i class="fas fa-search"></i>
                                    </button>
                                </span> 
                            </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="allocationTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>Supplier</th>
                                <th>Survey</th>
                                <th>Status</th>
                                <th>Supplier CPI</th>
                                <th>Allocation %</th>
                                <th>Priority</th>
                                <th>Daily Cap</th>
                                <th>Total Cap</th>
                                <th>Quality Threshold</th>
                                <th>Start / End</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <div class="table-title"> Panel Network Global </div>
                                    <div class="sub-value"> SUP-000001 • ALL-000412 </div>
                                </td>
                                <td>
                                    <div class="table-title"> Consumer Technology Study </div>
                                    <div class="sub-value"> SUR-004812 </div>
                                </td>
                                <td data-search="Active"> <span class="status-badge status-active">Active</span> </td>
                                <td>$3.10</td>
                                <td> <strong>35%</strong> </td>
                                <td> <span class="priority-badge high">High</span> </td>
                                <td>8,000</td>
                                <td>50,000</td>
                                <td> 95.0 </td>
                                <td> Sep 12, 2026 <div class="sub-value"> Oct 18, 2026 </div></td>
                                <td>
                                    <button class="btn btn-sm action-btn edit-allocation" data-id="ALL-000412"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit Icon" width="12"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title"> SampleConnect </div>
                                    <div class="sub-value"> SUP-000014 • ALL-000413 </div>
                                </td>
                                <td>
                                    <div class="table-title"> Consumer Technology Study </div>
                                    <div class="sub-value"> SUR-004812 </div>
                                </td>
                                <td data-search="Active"> <span class="status-badge status-active">Active</span> </td>
                                <td>$2.95</td>
                                <td> <strong>30%</strong> </td>
                                <td> <span class="priority-badge high">High</span> </td>
                                <td>6,000</td>
                                <td>40,000</td>
                                <td>94.0</td>
                                <td> Sep 12, 2026 <div class="sub-value"> Oct 18, 2026 </div></td>
                                <td>
                                    <button class="btn btn-sm action-btn edit-allocation" data-id="ALL-000413"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit Icon" width="12"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title"> Insight Panels </div>
                                    <div class="sub-value"> SUP-000026 • ALL-000414 </div>
                                </td>
                                <td>
                                    <div class="table-title"> Consumer Technology Study </div>
                                    <div class="sub-value"> SUR-004812 </div>
                                </td>
                                <td data-search="Active"> <span class="status-badge status-active">Active</span> </td>
                                <td>$3.20</td>
                                <td> <strong>20%</strong> </td>
                                <td> <span class="priority-badge medium">Medium</span> </td>
                                <td>4,500</td>
                                <td>25,000</td>
                                <td>95.0</td>
                                <td> Sep 15, 2026 <div class="sub-value"> Oct 18, 2026 </div>
                                </td>
                                <td>
                                    <button class="btn btn-sm action-btn edit-allocation" data-id="ALL-000414"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit Icon" width="12"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title"> Global Respondent Hub </div>
                                    <div class="sub-value"> SUP-000037 • ALL-000415 </div>
                                </td>
                                <td>
                                    <div class="table-title"> Consumer Technology Study </div>
                                    <div class="sub-value"> SUR-004812 </div>
                                </td>
                                <td data-search="Active"> <span class="status-badge status-active">Active</span> </td>
                                <td>$3.05</td>
                                <td> <strong>15%</strong> </td>
                                <td> <span class="priority-badge medium">Medium</span> </td>
                                <td>3,500</td>
                                <td>20,000</td>
                                <td>94.0</td>
                                <td> Sep 15, 2026 <div class="sub-value"> Oct 18, 2026 </div>
                                </td>
                                <td>
                                    <button class="btn btn-sm action-btn edit-allocation" data-id="ALL-000415"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit Icon" width="12"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title"> Research Audience Network </div>
                                    <div class="sub-value"> SUP-000042 • ALL-000416 </div>
                                </td>
                                <td>
                                    <div class="table-title"> Smart Home Adoption </div>
                                    <div class="sub-value"> SUR-004819 </div>
                                </td>
                                <td data-search="Restricted"> <span class="status-badge event-warning">Restricted</span> </td>
                                <td>$3.45</td>
                                <td> <strong>0%</strong> </td>
                                <td> <span class="priority-badge low">Low</span> </td>
                                <td>2,000</td>
                                <td>15,000</td>
                                <td class="warning"> 96.0 </td>
                                <td> Sep 18, 2026 <div class="sub-value"> Oct 18, 2026 </div>
                                </td>
                                <td>
                                    <button class="btn btn-sm action-btn edit-allocation" data-id="ALL-000416"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit Icon" width="12"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title"> SurveySource Media </div>
                                    <div class="sub-value"> SUP-000058 • ALL-000417 </div>
                                </td>
                                <td>
                                    <div class="table-title"> Emerging Technology Wave </div>
                                    <div class="sub-value"> SUR-004824 </div>
                                </td>
                                <td data-search="Pending"> <span class="status-badge status-pending">Pending</span> </td>
                                <td>$3.80</td>
                                <td> <strong>0%</strong> </td>
                                <td> <span class="priority-badge low">Low</span> </td>
                                <td>1,500</td>
                                <td>10,000</td>
                                <td> 95.0 </td>
                                <td> Oct 01, 2026 <div class="sub-value"> Oct 18, 2026 </div>
                                </td>
                                <td>
                                    <button class="btn btn-sm action-btn edit-allocation" data-id="ALL-000417"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit Icon" width="12"> </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- ALLOCATION HISTORY -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"> <i class="fas fa-history"></i> </div>
                        <div>
                            <h3 class="card-title">
                                Recent Allocation Changes
                            </h3>
                            <div class="section-subtitle"> Supplier allocation and traffic-rule change history </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="allocationHistoryTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>Date / Time</th>
                                <th>Supplier</th>
                                <th>Survey</th>
                                <th>Change</th>
                                <th>Previous</th>
                                <th>New</th>
                                <th>Changed By</th>
                                <th>Reason</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td data-order="2026-09-30 10:42"> Sep 30, 2026
                                    <div class="sub-value"> 10:42 AM </div>
                                </td>
                                <td>Panel Network Global</td>
                                <td>SUR-004812</td>
                                <td>Allocation %</td>
                                <td>25%</td>
                                <td class="positive">35%</td>
                                <td>Supply Manager</td>
                                <td>Improved conversion performance</td>
                            </tr>
                            <tr>
                                <td data-order="2026-09-27 14:11"> Sep 27, 2026
                                    <div class="sub-value"> 02:11 PM </div>
                                </td>
                                <td>Research Audience Network</td>
                                <td>SUR-004819</td>
                                <td>Allocation Status</td>
                                <td>Active</td>
                                <td class="warning">Restricted</td>
                                <td>Quality Analyst</td>
                                <td>Quality threshold review</td>
                            </tr>
                            <tr>
                                <td data-order="2026-09-22 10:15"> Sep 22, 2026
                                    <div class="sub-value"> 10:15 AM </div>
                                </td>
                                <td>SampleConnect</td>
                                <td>SUR-004812</td>
                                <td>Daily Cap</td>
                                <td>5,000</td>
                                <td class="positive">6,000</td>
                                <td>Supply Manager</td>
                                <td>Additional supply capacity approved</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <!-- ADD / EDIT ALLOCATION MODAL -->
    <div class="modal fade" id="allocationModal" tabindex="-1">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="allocationModalTitle">Allocate Supplier</h5>
                        <div class="modal-subtitle"> Configure survey-level supplier traffic access </div>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <form id="allocationForm">
                        <input type="hidden" id="allocationId">
                        <div class="row">
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="form-label"> Survey <span class="required">*</span> </label>
                                    <select id="allocationSurvey" class="form-control select2" style="width:100%;">
                                        <option value=""> Select Survey </option>
                                        <option value="SUR-004812"> Consumer Technology Study </option>
                                        <option value="SUR-004819"> Smart Home Adoption </option>
                                        <option value="SUR-004824"> Emerging Technology Wave </option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="form-label"> Supplier <span class="required">*</span> </label>
                                    <select id="allocationSupplier" class="form-control select2" style="width:100%;">
                                        <option value=""> Select Supplier </option>
                                        <option value="SUP-000001"> Panel Network Global </option>
                                        <option value="SUP-000014"> SampleConnect </option>
                                        <option value="SUP-000026"> Insight Panels </option>
                                        <option value="SUP-000037"> Global Respondent Hub </option>
                                        <option value="SUP-000042"> Research Audience Network </option>
                                        <option value="SUP-000058"> SurveySource Media </option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="form-group">
                                    <label class="form-label"> Allocation Status </label>
                                    <select id="allocationStatus" class="custom-select">
                                        <option>Pending</option>
                                        <option selected>Active</option>
                                        <option>Paused</option>
                                        <option>Restricted</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="form-group">
                                    <label class="form-label"> Supplier CPI </label>
                                    <div class="input-group">
                                        <div class="input-group-prepend"> <span class="input-group-text">$</span> </div>
                                        <input type="number" id="supplierCpi" class="form-control" min="0" step=".01" placeholder="0.00"> 
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="form-group">
                                    <label class="form-label"> Allocation Percentage </label>
                                    <div class="input-group">
                                        <input type="number" id="allocationPercentage" class="form-control" min="0" max="100" step=".1" placeholder="0">
                                        <div class="input-group-append"> <span class="input-group-text">%</span> </div>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="form-group">
                                    <label class="form-label"> Priority </label>
                                    <select id="allocationPriority" class="custom-select">
                                        <option value="1">High</option>
                                        <option value="2" selected>Medium</option>
                                        <option value="3">Low</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="form-group">
                                    <label class="form-label"> Daily Traffic Cap </label>
                                    <input type="number" id="dailyCap" class="form-control" min="0" placeholder="e.g. 5000"> 
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="form-group">
                                    <label class="form-label"> Total Traffic Cap </label>
                                    <input type="number" id="totalCap" class="form-control" min="0" placeholder="e.g. 30000"> 
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="form-group">
                                    <label class="form-label"> Quality Threshold </label>
                                    <input type="number" id="qualityThreshold" class="form-control" min="0" max="100" step=".1" value="95"> 
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="form-group">
                                    <label class="form-label"> Start Date </label>
                                    <input type="date" id="allocationStartDate" class="form-control"> 
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="form-group">
                                    <label class="form-label"> End Date </label>
                                    <input type="date" id="allocationEndDate" class="form-control"> 
                                </div>
                            </div>
                            <div class="col-12">
                                <div class="form-group">
                                    <label class="form-label"> Restrictions / Notes </label>
                                    <textarea id="allocationNotes" class="form-control textarea-control" rows="3" placeholder="Supplier-specific restrictions or operational notes"></textarea>
                                </div>
                            </div>
                            <div class="col-12">
                                <div class="form-group mb-0">
                                    <label class="form-label"> Change Reason </label>
                                    <input type="text" id="allocationReason" class="form-control" placeholder="Reason for allocation configuration"> 
                                </div>
                            </div>
                        </div>
                    </form>
                    <div class="info-message mt-3"> <i class="fas fa-info-circle"></i> Supplier allocation does not override survey status, quota availability, qualifications, client restrictions or quality/security rules. </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="button" id="saveAllocation" class="btn btn-primary border-radius btn-sm"> <i class="far fa-save"></i> Save Allocation </button>
                </div>
            </div>
        </div>
    </div>
    
    <script>
        $(document).ready(function() {
            /* =====================================================
            ALLOCATION DATATABLE
            ====================================================== */
            var allocationTable = $('#allocationTable').DataTable({
                pageLength: 10,
                scrollX: true,
                autoWidth: false,
                responsive: false,
                order: [
                    [0, 'asc']
                ],
                columnDefs: [{
                    targets: 10,
                    orderable: false,
                    searchable: false
                }],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    lengthMenu: 'Show _MENU_ allocations',
                    info: 'Showing _START_ to _END_ of _TOTAL_ allocations',
                    zeroRecords: 'No matching allocations found'
                }
            });
            /* =====================================================
            HISTORY DATATABLE
            ====================================================== */
            $('#allocationHistoryTable').DataTable({
                pageLength: 5,
                scrollX: true,
                autoWidth: false,
                responsive: false,
                order: [
                    [0, 'desc']
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
            });
            /* =====================================================
            TABLE SEARCH
            ====================================================== */
            $('#allocationSearch').on('keyup', function() {
                allocationTable.search(this.value).draw();
            });
            $('#allocationSearchBtn').on('click', function() {
                allocationTable.search($('#allocationSearch').val()).draw();
            });
            /* =====================================================
            FILTERS
            ====================================================== */
            $('#surveyFilter').on('change', function() {
                allocationTable.column(1).search($(this).val()).draw();
            });
            $('#allocationStatusFilter').on('change', function() {
                allocationTable.column(2).search($(this).val()).draw();
            });
            $('#supplierFilter').on('change', function() {
                allocationTable.column(0).search($(this).val()).draw();
            });
            $('#resetAllocationFilters').on('click', function() {
                $('#surveyFilter').val('').trigger('change');
                $('#allocationStatusFilter').val('');
                $('#supplierFilter').val('').trigger('change');
                $('#allocationSearch').val('');
                allocationTable.search('').columns().search('').draw();
            });
            /* =====================================================
            ALLOCATION CHART
            Chart.js 4.5.1
            ====================================================== */
            new Chart(document.getElementById('allocationChart'), {
                type: 'bar',
                data: {
                    labels: ['Panel Network Global', 'SampleConnect', 'Insight Panels', 'Global Respondent Hub'],
                    datasets: [{
                        label: 'Allocation %',
                        data: [35, 30, 20, 15],
                        backgroundColor: ['#202654', '#49ae9c', '#f5c518', '#7359d6'],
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
                            beginAtZero: true,
                            max: 100,
                            ticks: {
                                callback: function(value) {
                                    return value + '%';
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
            /* =====================================================
            ADD ALLOCATION
            ====================================================== */
            $('#openAllocationModal').on('click', function() {
                $('#allocationForm')[0].reset();
                $('#allocationId').val('');
                $('#allocationModalTitle').text('Allocate Supplier');
                $('#allocationModal').modal('show');
            });
            /* =====================================================
            EDIT ALLOCATION
            ====================================================== */
            $(document).on('click', '.edit-allocation', function() {
                var id = $(this).data('id');
                $('#allocationId').val(id);
                $('#allocationModalTitle').text('Edit Supplier Allocation');
                /*
                * Load allocation details from backend in production.
                */
                if(id === 'ALL-000412') {
                    $('#allocationSurvey').val('SUR-004812').trigger('change');
                    $('#allocationSupplier').val('SUP-000001').trigger('change');
                    $('#allocationStatus').val('Active');
                    $('#supplierCpi').val('3.10');
                    $('#allocationPercentage').val('35');
                    $('#allocationPriority').val('1');
                    $('#dailyCap').val('8000');
                    $('#totalCap').val('50000');
                    $('#qualityThreshold').val('95');
                    $('#allocationStartDate').val('2026-09-12');
                    $('#allocationEndDate').val('2026-10-18');
                }
                $('#allocationModal').modal('show');
            });
            /* =====================================================
            SAVE ALLOCATION
            ====================================================== */
            $('#saveAllocation').on('click', function() {
                var survey = $('#allocationSurvey').val();
                var supplier = $('#allocationSupplier').val();
                var percentage = parseFloat($('#allocationPercentage').val());
                var reason = $.trim($('#allocationReason').val());
                if(!survey || !supplier) {
                    alert('Please select a survey and supplier.');
                    return;
                }
                if(isNaN(percentage) || percentage < 0 || percentage > 100) {
                    alert('Allocation percentage must be between 0 and 100.');
                    return;
                }
                if(!reason) {
                    alert('Please provide a reason for the allocation change.');
                    return;
                }
                /*
                * Actual save should validate:
                *
                * 1. Supplier eligibility
                * 2. Survey status
                * 3. Existing allocations
                * 4. Percentage distribution
                * 5. Quality restrictions
                * 6. Traffic limits
                * 7. User permissions
                *
                * Then write allocation and audit records.
                */
                alert('Allocation validated and ready for backend submission.');
                $('#allocationModal').modal('hide');
            });
        });
    </script>

<?php include("../footer.php") ?>