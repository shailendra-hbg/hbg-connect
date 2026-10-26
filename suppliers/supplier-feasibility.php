<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Supplier Feasibility</h3>
                </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>dashboard.php">Home</a></li>
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>suppliers/suppliers.php">Supplier</a></li>
                        <li class="breadcrumb-item active"><a href="<?php echo $base_url; ?>suppliers/supplier-details.php?id=000001">SUP-000001</a></li>
                        <li class="breadcrumb-item active">Feasibility</li>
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
                            <div class="client-meta"> SUP-000001 • 28 Markets • API Integration Healthy • Quality 96.8 </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <a href="supplier-details.php?id=2001" class="btn btn-light-custom btn-sm mr-1">
                            <i class="fas fa-arrow-left"></i> Supplier Details
                        </a>
                        <button class="btn btn-primary border-radius btn-sm" id="scrollNewRequest">
                            <i class="fas fa-plus"></i> New Feasibility Request
                        </button>
                    </div>
                </div>
            </div>

            <!-- KPI Cards -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Requests (30d)</div>
                            <div class="summary-value">184</div>
                            <div class="summary-change">26 this week</div>
                            <div class="summary-icon"><i class="fas fa-search"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Feasible Rate</div>
                            <div class="summary-value">82.6%</div>
                            <div class="summary-change green">152 feasible responses</div>
                            <div class="summary-icon green"><i class="fas fa-check-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Avg. Response Time</div>
                            <div class="summary-value">428 ms</div>
                            <div class="summary-change green">Within 1 sec target</div>
                            <div class="summary-icon warning"><i class="far fa-clock"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Avg. Feasible CPI</div>
                            <div class="summary-value">$3.42</div>
                            <div class="summary-change">USD • last 30 days</div>
                            <div class="summary-icon purple"><i class="fas fa-dollar-sign"></i></div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- NEW REQUEST -->
            <div id="newRequestSection" class="row">

                <div class="col-xl-8">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon"> <i class="fas fa-search-plus"></i> </div>
                                <div>
                                    <h3 class="card-title">New Feasibility Request</h3>
                                    <div class="section-subtitle"> Define survey requirements and request supplier capacity. </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <form id="feasibilityForm">
                                <div class="form-section-title"> Survey Context </div>
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label> Project <span class="required">*</span> </label>
                                            <select id="project" class="custom-select" required>
                                                <option value=""> Select project </option>
                                                <option value="PRJ-2026-000184"> PRJ-2026-000184 — Consumer Technology </option>
                                                <option value="PRJ-2026-000192"> PRJ-2026-000192 — Digital Banking Study </option>
                                                <option value="PRJ-2026-000207"> PRJ-2026-000207 — Brand Awareness Q4 </option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label> Survey </label>
                                            <select id="survey" class="custom-select">
                                                <option value=""> New / Unassigned Survey </option>
                                                <option value="SUR-004812"> SUR-004812 — Consumer Technology Study </option>
                                                <option value="SUR-004851"> SUR-004851 — Digital Banking Research </option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div class="form-section-title mb-3"> Market & Audience </div>
                                <div class="row">
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label> Country <span class="required">*</span> </label>
                                            <select id="country" class="custom-select" required>
                                                <option value=""> Select country </option>
                                                <option selected> United States </option>
                                                <option> United Kingdom </option>
                                                <option> Canada </option>
                                                <option> Australia </option>
                                                <option> Germany </option>
                                                <option> India </option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label> Language </label>
                                            <select id="language" class="custom-select">
                                                <option selected> English </option>
                                                <option>German</option>
                                                <option>French</option>
                                                <option>Hindi</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label> Device </label>
                                            <select id="device" class="custom-select">
                                                <option selected> Any </option>
                                                <option> Desktop </option>
                                                <option> Mobile </option>
                                                <option> Tablet </option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Required N <span class="required">*</span> </label>
                                            <input id="requiredN" type="number" min="1" class="form-control" value="1500" required> 
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Expected IR </label>
                                            <div class="input-group">
                                                <input id="expectedIr" type="number" min="1" max="100" class="form-control" value="60">
                                                <div class="input-group-append"> <span class="input-group-text">%</span> </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Expected LOI </label>
                                            <div class="input-group">
                                                <input id="expectedLoi" type="number" min="1" class="form-control" value="12">
                                                <div class="input-group-append"> <span class="input-group-text">min</span> </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Client CPI </label>
                                            <div class="input-group">
                                                <div class="input-group-prepend"> <span class="input-group-text">$</span> </div>
                                                <input id="clientCpi" type="number" min="0" step=".01" class="form-control" value="5.50"> 
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="form-section-title mb-3"> Targeting & Qualifications </div>
                                <div class="criteria-area">
                                    <div id="criteriaContainer">
                                        <div class="criteria-row">
                                            <select class="custom-select qualification">
                                                <option>Age</option>
                                                <option>Gender</option>
                                                <option>Region</option>
                                                <option>Employment</option>
                                                <option>Industry</option>
                                                <option>Job Title</option>
                                                <option>Income</option>
                                            </select>
                                            <select class="custom-select operator">
                                                <option>Between</option>
                                                <option>Equals</option>
                                                <option>In</option>
                                                <option>Not In</option>
                                            </select>
                                            <input class="form-control criteria-value" value="25 - 44">
                                            <button type="button" class="criteria-delete remove-criteria"> <i class="fas fa-times"></i> </button>
                                        </div>
                                        <div class="criteria-row">
                                            <select class="custom-select qualification">
                                                <option>Gender</option>
                                                <option>Age</option>
                                                <option>Region</option>
                                                <option>Employment</option>
                                                <option>Industry</option>
                                            </select>
                                            <select class="custom-select operator">
                                                <option>Any Of</option>
                                                <option>Equals</option>
                                                <option>Not In</option>
                                            </select>
                                            <input class="form-control criteria-value" value="Male, Female">
                                            <button type="button" class="criteria-delete remove-criteria"> <i class="fas fa-times"></i> </button>
                                        </div>
                                    </div>
                                    <button type="button" id="addCriteria" class="btn btn-light-custom btn-sm mt-2"> <i class="fas fa-plus mr-1"></i> Add Qualification </button>
                                </div>
                                <div class="row mt-3">
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label> Requested By </label>
                                            <select class="custom-select">
                                                <option>Priya K.</option>
                                                <option>Mark T.</option>
                                                <option>Alex R.</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label> Response Validity </label>
                                            <select id="validity" class="custom-select">
                                                <option value="1"> 1 Hour </option>
                                                <option value="4" selected> 4 Hours </option>
                                                <option value="24"> 24 Hours </option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                                <div class="text-right">
                                    <button type="submit" id="submitFeasibility" class="btn btn-primary border-radius"> <i class="fas fa-paper-plane"></i> Request Feasibility </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>

                <!-- REQUEST SUMMARY -->
                <div class="col-xl-4">
                    <div class="card payslip-card flex-fill p-0 custom-card request-summary">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon purple"> <i class="fas fa-clipboard-check"></i> </div>
                                <div>
                                    <h3 class="card-title">Request Summary</h3>
                                    <div class="section-subtitle"> Current feasibility criteria </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="summary-line"> <span>Supplier</span> <span>Panel Network Global</span> </div>
                            <div class="summary-line"> <span>Country</span> <span id="summaryCountry">United States</span> </div>
                            <div class="summary-line"> <span>Language</span> <span id="summaryLanguage">English</span> </div>
                            <div class="summary-line"> <span>Required N</span> <span id="summaryN">1,500</span> </div>
                            <div class="summary-line"> <span>Expected IR</span> <span id="summaryIr">60%</span> </div>
                            <div class="summary-line"> <span>Expected LOI</span> <span id="summaryLoi">12 min</span> </div>
                            <div class="summary-line"> <span>Device</span> <span id="summaryDevice">Any</span> </div>
                            <div class="summary-line"> <span>Qualifications</span> <span id="summaryQualifications">2</span> </div>
                            <div class="summary-line"> <span>Client CPI</span> <span id="summaryCpi">$5.50</span> </div>
                            <div class="info-note mt-3"> <i class="fas fa-info-circle"></i>
                                <div> A feasibility response represents estimated capacity at a point in time. It does not reserve sample or create a Supplier Allocation automatically. </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            <!-- NEW RESULT -->
            <div id="resultPanel" class="card payslip-card position-relative flex-fill p-0 custom-card result-panel">
                <div class="card-header">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-check"></i> </div>
                        <div>
                            <h3 class="card-title">Supplier Feasibility Response</h3>
                            <div class="section-subtitle"> Latest response for this request </div>
                        </div>
                    </div>
                </div>
                <div class="card-body">
                    <div class="result-hero">
                        <div class="d-flex align-items-center">
                            <div class="result-icon"> <i class="fas fa-check"></i> </div>
                            <div>
                                <div class="result-title"> Feasible </div>
                                <div class="result-desc"> Supplier capacity exceeds the requested sample requirement. </div>
                            </div>
                        </div>
                    </div>
                    <div class="row mt-3">
                        <div class="col-lg-2 col-md-4 mb-3">
                            <div class="endpoint-box">
                                <div class="result-label">Available N</div>
                                <div class="card-title">2,840</div>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-3">
                            <div class="endpoint-box">
                                <div class="result-label">Requested N</div>
                                <div class="card-title" id="resultRequestedN"> 1,500 </div>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-3">
                            <div class="endpoint-box">
                                <div class="result-label">Supplier CPI</div>
                                <div class="card-title">$3.75</div>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-3">
                            <div class="endpoint-box">
                                <div class="result-label">Est. Conversion</div>
                                <div class="card-title">34.2%</div>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-3">
                            <div class="endpoint-box">
                                <div class="result-label">Confidence</div>
                                <div class="card-title text-success"> High </div>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-3">
                            <div class="endpoint-box">
                                <div class="result-label">Response Time</div>
                                <div class="card-title">420 ms</div>
                            </div>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-md-4">
                            <div class="endpoint-box">
                                <div class="result-label"> Estimated Supplier Cost </div>
                                <div class="card-title"> $5,625 </div>
                            </div>
                        </div>
                        <div class="col-md-4 mt-3 mt-md-0">
                            <div class="endpoint-box">
                                <div class="result-label"> Expected Client Revenue </div>
                                <div class="card-title"> $8,250 </div>
                            </div>
                        </div>
                        <div class="col-md-4 mt-3 mt-md-0">
                            <div class="endpoint-box">
                                <div class="result-label"> Expected Gross Margin </div>
                                <div class="card-title text-success"> $2,625 • 31.8% </div>
                            </div>
                        </div>
                    </div>
                    <div class="text-right mt-3">
                        <button class="btn btn-light-custom mr-1"> <i class="fas fa-download"></i> Export Result </button>
                        <a href="routing-allocation.php?supplier=2001" class="btn btn-primary border-radius"> <i class="fas fa-project-diagram"></i> Create Allocation </a>
                    </div>
                </div>
            </div>

            <!-- HISTORY -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon orange"> <i class="fas fa-history"></i> </div>
                            <div>
                                <h3 class="card-title">Feasibility History</h3>
                                <div class="section-subtitle"> Previous capacity requests and supplier responsest </div>
                            </div>
                        </div>
                        <button id="exportHistory" class="btn btn-light-custom btn-sm"> <i class="fas fa-download mr-1"></i> Export </button>
                    </div>
                </div>
                <!-- FILTERS -->
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-5 mb-2 mb-lg-0">
                            <div class="input-group input-group-md search-box">
                                <input id="historySearch" class="form-control" placeholder="Search request, survey, country, project...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="historyStatus" class="custom-select">
                                <option value=""> All Status </option>
                                <option>Feasible</option>
                                <option>Partial</option>
                                <option>Not Feasible</option>
                                <option>Pending</option>
                                <option>Expired</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="historyCountry" class="custom-select">
                                <option value=""> All Countries </option>
                                <option>United States</option>
                                <option>United Kingdom</option>
                                <option>Canada</option>
                                <option>Germany</option>
                                <option>India</option>
                            </select>
                        </div>
                        <div class="col-lg-3 col-md-4">
                            <button id="resetHistory" class="btn btn-primary border-radius"> <i class="fas fa-redo"></i> Reset Filters </button>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="feasibilityTable" class="table custom-table">
                        <thead>
                            <tr>
                                <th>Request ID</th>
                                <th>Date</th>
                                <th>Project / Survey</th>
                                <th>Country</th>
                                <th>Required N</th>
                                <th>IR</th>
                                <th>LOI</th>
                                <th>Available N</th>
                                <th>Supplier CPI</th>
                                <th>Confidence</th>
                                <th>Response Time</th>
                                <th>Status</th>
                                <th>Expiry</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td> <span class="request-id">FEA-001842</span> </td>
                                <td data-order="20260924140500"> 24 Sep 2026
                                    <div class="sub-value">14:05</div>
                                </td>
                                <td>
                                    <div class="client-name"> Consumer Technology Study </div>
                                    <div class="sub-value"> PRJ-2026-000184 • SUR-004812 </div>
                                </td>
                                <td>United States</td>
                                <td>1,500</td>
                                <td>60%</td>
                                <td>12 min</td>
                                <td>2,840</td>
                                <td>$3.75</td>
                                <td class="text-success font-weight-bold">High</td>
                                <td>420 ms</td>
                                <td> <span class="status-badge status-feasible">Feasible</span> </td>
                                <td>24 Sep, 18:05</td>
                                <td>
                                    <button class="btn action-btn view-feasibility" data-id="FEA-001842"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td> <span class="request-id">FEA-001826</span> </td>
                                <td data-order="20260923112200"> 23 Sep 2026
                                    <div class="sub-value">11:22</div>
                                </td>
                                <td>
                                    <div class="client-name"> Brand Awareness Q4 </div>
                                    <div class="sub-value"> PRJ-2026-000207 • SUR-004826 </div>
                                </td>
                                <td>United Kingdom</td>
                                <td>2,000</td>
                                <td>45%</td>
                                <td>15 min</td>
                                <td>1,480</td>
                                <td>$4.20</td>
                                <td class="text-warning font-weight-bold"> Medium </td>
                                <td>512 ms</td>
                                <td> <span class="status-badge event-warning">Partial</span> </td>
                                <td>Expired</td>
                                <td>
                                    <button class="btn action-btn view-feasibility" data-id="FEA-001826"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td> <span class="request-id">FEA-001804</span> </td>
                                <td data-order="20260922101500"> 22 Sep 2026
                                    <div class="sub-value">10:15</div>
                                </td>
                                <td>
                                    <div class="client-name"> Digital Banking Research </div>
                                    <div class="sub-value"> PRJ-2026-000192 • SUR-004851 </div>
                                </td>
                                <td>Canada</td>
                                <td>800</td>
                                <td>35%</td>
                                <td>18 min</td>
                                <td>1,220</td>
                                <td>$4.85</td>
                                <td class="text-success font-weight-bold"> High </td>
                                <td>381 ms</td>
                                <td> <span class="status-badge status-feasible">Feasible</span> </td>
                                <td>Expired</td>
                                <td>
                                    <button class="btn action-btn view-feasibility" data-id="FEA-001804"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td> <span class="request-id">FEA-001771</span> </td>
                                <td data-order="20260920143000"> 20 Sep 2026
                                    <div class="sub-value">14:30</div>
                                </td>
                                <td>
                                    <div class="client-name"> IT Decision Makers </div>
                                    <div class="sub-value"> PRJ-2026-000171 </div>
                                </td>
                                <td>Germany</td>
                                <td>500</td>
                                <td>12%</td>
                                <td>20 min</td>
                                <td>96</td>
                                <td>$14.50</td>
                                <td class="text-danger font-weight-bold"> Low </td>
                                <td>604 ms</td>
                                <td> <span class="status-badge event-failed">Not Feasible</span> </td>
                                <td>Expired</td>
                                <td>
                                    <button class="btn action-btn view-feasibility" data-id="FEA-001771"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td> <span class="request-id">FEA-001744</span> </td>
                                <td data-order="20260918110900"> 18 Sep 2026
                                    <div class="sub-value">11:09</div>
                                </td>
                                <td>
                                    <div class="client-name"> Mobile Purchase Study </div>
                                    <div class="sub-value"> PRJ-2026-000160 </div>
                                </td>
                                <td>India</td>
                                <td>3,000</td>
                                <td>70%</td>
                                <td>8 min</td>
                                <td>7,450</td>
                                <td>$1.80</td>
                                <td class="text-success font-weight-bold"> High </td>
                                <td>308 ms</td>
                                <td> <span class="status-badge event-expired">Expired</span> </td>
                                <td>Expired</td>
                                <td>
                                    <button class="btn action-btn view-feasibility" data-id="FEA-001744"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                </td>
                            </tr>
                            <tr>
                                <td> <span class="request-id">FEA-001731</span> </td>
                                <td data-order="20260917173000"> 17 Sep 2026
                                    <div class="sub-value">17:30</div>
                                </td>
                                <td>
                                    <div class="client-name"> Consumer Finance </div>
                                    <div class="sub-value"> PRJ-2026-000154 </div>
                                </td>
                                <td>United States</td>
                                <td>1,200</td>
                                <td>55%</td>
                                <td>10 min</td>
                                <td>—</td>
                                <td>—</td>
                                <td>—</td>
                                <td>—</td>
                                <td> <span class="status-badge status-pending">Pending</span> </td>
                                <td>—</td>
                                <td>
                                    <button class="btn action-btn view-feasibility" data-id="FEA-001731"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            
        </div>
    </div>

    <!-- DETAILS MODAL -->
    <div class="modal fade" id="feasibilityModal" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Feasibility Details</h5> 
                        <small class="text-muted">Request and supplier response</small> 
                    </div>
                    <button class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="row">
                        <div class="col-md-6">
                            <div class="detail-row">
                                <div class="detail-label">Request ID</div>
                                <div class="detail-value" id="modalId">—</div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Project</div>
                                <div class="detail-value" id="modalProject">—</div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Survey</div>
                                <div class="detail-value" id="modalSurvey">—</div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Country</div>
                                <div class="detail-value" id="modalCountry">—</div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Required N</div>
                                <div class="detail-value" id="modalRequired">—</div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Expected IR</div>
                                <div class="detail-value" id="modalIr">—</div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="detail-row">
                                <div class="detail-label">Status</div>
                                <div class="detail-value" id="modalStatus">—</div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Available N</div>
                                <div class="detail-value" id="modalAvailable">—</div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Supplier CPI</div>
                                <div class="detail-value" id="modalCpi">—</div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Confidence</div>
                                <div class="detail-value" id="modalConfidence">—</div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Response Time</div>
                                <div class="detail-value" id="modalResponse">—</div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Validity</div>
                                <div class="detail-value" id="modalValidity">—</div>
                            </div>
                        </div>
                    </div>
                    <hr>
                    <div class="info-note"> <i class="fas fa-info-circle"></i>
                        <div id="modalNote"> Feasibility responses are estimates and do not automatically reserve capacity. </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-light-custom btn-sm" data-dismiss="modal"> Close </button> <a href="routing-allocation.php?supplier=2001" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-project-diagram"></i>
                        Create Allocation
                    </a> 
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            var supplierId = new URLSearchParams(window.location.search).get('id') || '2001';
            
            var table = $('#feasibilityTable').DataTable({
                pageLength: 5,
                lengthChange: false,
                autoWidth: false,
                scrollX: true,
                order: [
                    [1, 'desc']
                ],
                columnDefs: [{
                    targets: 13,
                    orderable: false,
                    searchable: false
                }],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No feasibility requests available.',
                    zeroRecords: 'No feasibility requests match your filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ requests',
                    infoEmpty: 'Showing 0 requests',
                    paginate: {
                        previous: '<i class="fas fa-chevron-left"></i>',
                        next: '<i class="fas fa-chevron-right"></i>'
                    }
                }
            });

            /* =====================================================
            SEARCH / FILTER
            ===================================================== */
            var searchTimer;
            $('#historySearch').on('input', function() {
                var value = this.value;
                clearTimeout(searchTimer);
                searchTimer = setTimeout(function() {
                    table.search(value).draw();
                }, 250);
            });

            function exactFilter(column, value) {
                var safe = $.fn.dataTable.util.escapeRegex(value);
                table.column(column).search(safe ? '^' + safe + '$' : '', true, false).draw();
            }
            $('#historyStatus').on('change', function() {
                exactFilter(11, $(this).val());
            });
            $('#historyCountry').on('change', function() {
                exactFilter(3, $(this).val());
            });
            $('#resetHistory').on('click', function() {
                $('#historySearch').val('');
                $('#historyStatus').val('');
                $('#historyCountry').val('');
                table.search('');
                table.columns().search('');
                table.order([
                    [1, 'desc']
                ]).draw();
            });
            /* =====================================================
            LIVE REQUEST SUMMARY
            ===================================================== */
            function updateSummary() {
                $('#summaryCountry').text($('#country').val() || '—');
                $('#summaryLanguage').text($('#language').val());
                $('#summaryDevice').text($('#device').val());
                var requiredN = parseInt($('#requiredN').val(), 10) || 0;
                $('#summaryN').text(requiredN.toLocaleString());
                $('#summaryIr').text(
                    ($('#expectedIr').val() || 0) + '%');
                $('#summaryLoi').text(
                    ($('#expectedLoi').val() || 0) + ' min');
                var cpi = parseFloat($('#clientCpi').val());
                $('#summaryCpi').text(isNaN(cpi) ? '—' : '$' + cpi.toFixed(2));
                $('#summaryQualifications').text($('#criteriaContainer .criteria-row').length);
            }
            $('#country,' + '#language,' + '#device,' + '#requiredN,' + '#expectedIr,' + '#expectedLoi,' + '#clientCpi').on('change input', updateSummary);
            /* =====================================================
            ADD CRITERIA
            ===================================================== */
            $('#addCriteria').on('click', function() {
                var html = `
                        <div class="criteria-row">
                            <select class="custom-select qualification">
                                <option>Age</option>
                                <option>Gender</option>
                                <option>Region</option>
                                <option>Employment</option>
                                <option>Industry</option>
                                <option>Job Title</option>
                                <option>Income</option>
                                <option>Education</option>
                                <option>Company Size</option>
                            </select>
                            <select class="custom-select operator">
                                <option>Equals</option>
                                <option>Between</option>
                                <option>In</option>
                                <option>Not In</option>
                            </select>
                            <input class="form-control criteria-value" placeholder="Enter allowed value(s)">
                            <button type="button" class="criteria-delete remove-criteria">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                    `;
                $('#criteriaContainer').append(html);
                updateSummary();
            });
            $(document).on('click', '.remove-criteria', function() {
                $(this).closest('.criteria-row').remove();
                updateSummary();
            });
            /* =====================================================
            SCROLL
            ===================================================== */
            $('#scrollNewRequest').on('click', function() {
                $('html,body').animate({
                    scrollTop: $('#newRequestSection').offset().top - 75
                }, 350);
            });
            /* =====================================================
            SEND FEASIBILITY
            ===================================================== */
            $('#feasibilityForm').on('submit', function(e) {
                e.preventDefault();
                if(!this.checkValidity()) {
                    this.reportValidity();
                    return;
                }
                var button = $('#submitFeasibility');
                button.prop('disabled', true).html('<i class="fas fa-circle-notch fa-spin mr-1"></i> Requesting...');
                /*
                * UI demo.
                *
                * Production:
                *
                * POST /api/suppliers/{supplierId}/feasibility
                *
                * Backend should:
                *
                * - validate HBG Country / Language IDs
                * - validate qualifications against master data
                * - send request via integration layer
                * - assign correlation ID
                * - persist request and response
                * - preserve request snapshot
                * - apply response expiry
                * - write API logs separately
                */
                setTimeout(function() {
                    var requestedN = parseInt($('#requiredN').val(), 10) || 0;
                    $('#resultRequestedN').text(requestedN.toLocaleString());
                    $('#resultPanel').slideDown();
                    button.prop('disabled', false).html('<i class="fas fa-paper-plane mr-1"></i> Request Feasibility');
                    $('html,body').animate({
                        scrollTop: $('#resultPanel').offset().top - 75
                    }, 350);
                }, 1000);
            });
            /* =====================================================
            HISTORY DETAILS
            ===================================================== */
            var feasibilityData = {
                'FEA-001842': {
                    project: 'PRJ-2026-000184',
                    survey: 'SUR-004812',
                    country: 'United States',
                    required: '1,500',
                    ir: '60%',
                    status: 'Feasible',
                    available: '2,840',
                    cpi: '$3.75',
                    confidence: 'High',
                    response: '420 ms',
                    validity: '4 hours'
                },
                'FEA-001826': {
                    project: 'PRJ-2026-000207',
                    survey: 'SUR-004826',
                    country: 'United Kingdom',
                    required: '2,000',
                    ir: '45%',
                    status: 'Partial',
                    available: '1,480',
                    cpi: '$4.20',
                    confidence: 'Medium',
                    response: '512 ms',
                    validity: 'Expired'
                },
                'FEA-001804': {
                    project: 'PRJ-2026-000192',
                    survey: 'SUR-004851',
                    country: 'Canada',
                    required: '800',
                    ir: '35%',
                    status: 'Feasible',
                    available: '1,220',
                    cpi: '$4.85',
                    confidence: 'High',
                    response: '381 ms',
                    validity: 'Expired'
                },
                'FEA-001771': {
                    project: 'PRJ-2026-000171',
                    survey: 'Unassigned',
                    country: 'Germany',
                    required: '500',
                    ir: '12%',
                    status: 'Not Feasible',
                    available: '96',
                    cpi: '$14.50',
                    confidence: 'Low',
                    response: '604 ms',
                    validity: 'Expired'
                },
                'FEA-001744': {
                    project: 'PRJ-2026-000160',
                    survey: 'Unassigned',
                    country: 'India',
                    required: '3,000',
                    ir: '70%',
                    status: 'Expired',
                    available: '7,450',
                    cpi: '$1.80',
                    confidence: 'High',
                    response: '308 ms',
                    validity: 'Expired'
                },
                'FEA-001731': {
                    project: 'PRJ-2026-000154',
                    survey: 'Unassigned',
                    country: 'United States',
                    required: '1,200',
                    ir: '55%',
                    status: 'Pending',
                    available: '—',
                    cpi: '—',
                    confidence: '—',
                    response: '—',
                    validity: 'Awaiting supplier'
                }
            };
            $(document).on('click', '.view-feasibility', function() {
                var id = $(this).data('id');
                var data = feasibilityData[id];
                if(!data) {
                    return;
                }
                $('#modalId').text(id);
                $('#modalProject').text(data.project);
                $('#modalSurvey').text(data.survey);
                $('#modalCountry').text(data.country);
                $('#modalRequired').text(data.required);
                $('#modalIr').text(data.ir);
                $('#modalStatus').text(data.status);
                $('#modalAvailable').text(data.available);
                $('#modalCpi').text(data.cpi);
                $('#modalConfidence').text(data.confidence);
                $('#modalResponse').text(data.response);
                $('#modalValidity').text(data.validity);
                $('#feasibilityModal').modal('show');
            });
            /* =====================================================
            EXPORT HISTORY
            ===================================================== */
            $('#exportHistory').on('click', function() {
                var data = table.rows({
                    search: 'applied'
                }).data();
                var rows = [
                    ['Request ID', 'Date', 'Project / Survey', 'Country', 'Required N', 'IR', 'LOI', 'Available N', 'Supplier CPI', 'Confidence', 'Response Time', 'Status', 'Expiry']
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
                link.download = 'supplier-feasibility.csv';
                document.body.appendChild(link);
                link.click();
                link.remove();
                URL.revokeObjectURL(url);
            });
            updateSummary();
        });
    </script>

<?php include("../footer.php") ?>