<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list surveys-list">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="client-info d-flex align-items-center">
                        <div class="section-icon purple"> <i class="fas fa-poll-h"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Surveys</h6>
                            <div class="client-meta"> Manage survey opportunities from creation or API ingestion through live fieldwork, closure and reconciliation. </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <button id="exportSurveys" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <div class="btn-group">
                            <a href="create-survey.php" class="btn btn-primary border-radius btn-sm">
                                <i class="fas fa-plus"></i> Create Survey
                            </a>
                            <button type="button" class="btn btn-primary border-radius btn-sm dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"><span class="sr-only">More create options</span></button>
                            <div class="dropdown-menu dropdown-menu-right">
                                <a href="create-survey.php?mode=manual" class="dropdown-item"> <i class="fas fa-pen"></i> Manual </a>
                                <a href="create-survey.php?mode=api" class="dropdown-item"> <i class="fas fa-cloud-download-alt"></i> API Ingestion </a>
                                <a href="create-survey.php?mode=clone" class="dropdown-item"> <i class="far fa-copy"></i> Clone Existing </a>
                                <a href="create-survey.php?mode=template" class="dropdown-item"> <i class="far fa-file-alt"></i> From Template </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Total Surveys </div>
                            <div class="summary-value"> 18 </div>
                            <div class="summary-change"> Across 12 projects </div>
                            <div class="summary-icon primary"><i class="fas fa-poll-h"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Live Surveys </div>
                            <div class="summary-value"> 7 </div>
                            <div class="summary-change text-success"> 38.9% currently in field </div>
                            <div class="summary-icon green"><i class="fas fa-broadcast-tower"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Live Completes </div>
                            <div class="summary-value"> 1,162 </div>
                            <div class="summary-change text-warning"> of 2,020 required on live surveys </div>
                            <div class="summary-icon warning"><i class="fas fa-check-double"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Needs Attention </div>
                            <div class="summary-value"> 3 </div>
                            <div class="summary-change text-danger"> Paused or live with IR below 10% </div>
                            <div class="summary-icon danger"><i class="fas fa-exclamation-circle"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-list-alt"></i> </div>
                        <div>
                            <h3 class="card-title">Survey Directory</h3>
                            <div class="section-subtitle"> Client, project, market, specification, field progress and lifecycle status for every survey </div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="surveySearch" class="form-control" placeholder="Search survey, ID, external ID, project...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-3 mb-2 mb-lg-0">
                            <select id="clientFilter" class="custom-select">
                                <option value=""> All Clients </option>
                                <option>Cint</option>
                                <option>Dynata</option>
                                <option>Ipsos</option>
                                <option>Kantar</option>
                                <option>PureSpectrum</option>
                                <option>Toluna</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-3 mb-2 mb-lg-0">
                            <select id="countryFilter" class="custom-select">
                                <option value=""> All Countries </option>
                                <option>AU</option>
                                <option>CA</option>
                                <option>DE</option>
                                <option>FR</option>
                                <option>IN</option>
                                <option>JP</option>
                                <option>MX</option>
                                <option>SG</option>
                                <option>UK</option>
                                <option>US</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-3 mb-2 mb-lg-0">
                            <select id="statusFilter" class="custom-select">
                                <option value=""> All Status </option>
                                <option>Draft</option>
                                <option>Testing</option>
                                <option>Ready</option>
                                <option>Live</option>
                                <option>Paused</option>
                                <option>Closed</option>
                                <option>Reconciliation</option>
                                <option>Archived</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-3 mb-2 mb-lg-0">
                            <select id="sourceFilter" class="custom-select">
                                <option value=""> All Sources </option>
                                <option>API</option>
                                <option>Manual</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-1">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i> Reset </button>
                        </div>
                    </div>
                </div>
                <!-- TABLE -->
                <div class="table-responsive">
                    <table id="surveyTable" class="table custom-table">
                        <thead>
                            <tr>
                                <th>Survey</th>
                                <th>Client</th>
                                <th>Project</th>
                                <th>Market</th>
                                <th>Status</th>
                                <th>Source</th>
                                <th>CPI</th>
                                <th>LOI</th>
                                <th>IR</th>
                                <th>Completes</th>
                                <th>Device</th>
                                <th>Field Dates</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <!-- SURVEY 1 -->
                            <tr data-id="SUR-000018">
                                <td>
                                    <div class="survey-cell">
                                        <a href="survey-details.php?id=SUR-000018" class="project-name"> SMB Owners: Payroll Tools (B2B) </a>
                                        <div class="survey-id"> SUR-000018 <span class="survey-ext">· KAN-322-04</span> </div>
                                    </div>
                                </td>
                                <td> Kantar </td>
                                <td> <span class="project-name">SMB Payroll Software</span>
                                    <div class="sub-value"> PRJ-000012 </div>
                                </td>
                                <td> <span class="market-count">IN</span>
                                    <div class="sub-value"> English </div>
                                </td>
                                <td> <span class="status-badge badge-warning-soft">Reconciliation</span> </td>
                                <td> <span class="type-badge">Manual</span> <div class="sub-value"> Created in HBG </div>
                                </td>
                                <td data-order="9.50"> $9.50 <div class="sub-value">USD</div>
                                </td>
                                <td data-order="16"> 16 min </td>
                                <td data-order="10"> 10% </td>
                                <td data-order="100">
                                    <strong>150</strong> / 150 <span class="sub-value d-inline">(100%)</span>
                                    <div class="progress progress-xs progress-completes"><div class="progress-bar near" style="width:100%"></div></div>
                                </td>
                                <td> <div class="device-icons"><i class="fas fa-desktop on" title="Desktop"></i><i class="fas fa-mobile-alt" title="Mobile"></i><i class="fas fa-tablet-alt" title="Tablet"></i></div> </td>
                                <td> 10 Sep – 10 Oct </td>
                                <td class="text-right">
                                    <a href="survey-details.php?id=SUR-000018" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="survey-details.php?id=SUR-000018" class="dropdown-item"> <i class="far fa-id-card"></i> Survey Details </a>
                                            <a href="survey-configuration.php?id=SUR-000018" class="dropdown-item"> <i class="fas fa-sliders-h"></i> Survey Configuration </a>
                                            <a href="targeting-qualifications.php?id=SUR-000018" class="dropdown-item"> <i class="fas fa-bullseye"></i> Targeting &amp; Qualifications </a>
                                            <a href="quota-management.php?id=SUR-000018" class="dropdown-item"> <i class="fas fa-chart-pie"></i> Quota Management </a>
                                            <a href="supplier-eligibility.php?id=SUR-000018" class="dropdown-item"> <i class="fas fa-truck"></i> Supplier Eligibility </a>
                                            <a href="survey-performance.php?id=SUR-000018" class="dropdown-item"> <i class="fas fa-chart-line"></i> Survey Performance </a>
                                            <a href="survey-activity.php?id=SUR-000018" class="dropdown-item"> <i class="fas fa-history"></i> Survey Activity </a>
                                            <a href="create-survey.php?mode=clone&amp;from=SUR-000018" class="dropdown-item"> <i class="far fa-copy"></i> Clone Survey </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item text-muted change-status" data-id="SUR-000018" data-name="SMB Owners: Payroll Tools (B2B)" data-to="Archived"> <i class="fas fa-archive"></i> Move to Archived </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SURVEY 2 -->
                            <tr data-id="SUR-000017">
                                <td>
                                    <div class="survey-cell">
                                        <a href="survey-details.php?id=SUR-000017" class="project-name"> Retail Media Ad Recall </a>
                                        <div class="survey-id"> SUR-000017 <span class="survey-ext">· PS-0050018</span> </div>
                                    </div>
                                </td>
                                <td> PureSpectrum </td>
                                <td> <span class="project-name">Retail Media Study</span>
                                    <div class="sub-value"> PRJ-000011 </div>
                                </td>
                                <td> <span class="market-count">CA</span>
                                    <div class="sub-value"> French </div>
                                </td>
                                <td> <span class="status-badge badge-user">Testing</span> </td>
                                <td> <span class="type-badge">API</span> <div class="sub-value"> Synced 3 min ago </div>
                                </td>
                                <td data-order="3.10"> $3.10 <div class="sub-value">USD</div>
                                </td>
                                <td data-order="9"> 9 min </td>
                                <td data-order="26"> 26% </td>
                                <td data-order="0">
                                    <strong>0</strong> / 250 <span class="sub-value d-inline">(0%)</span>
                                    <div class="progress progress-xs progress-completes"><div class="progress-bar " style="width:0%"></div></div>
                                </td>
                                <td> <div class="device-icons"><i class="fas fa-desktop on" title="Desktop"></i><i class="fas fa-mobile-alt on" title="Mobile"></i><i class="fas fa-tablet-alt on" title="Tablet"></i></div> </td>
                                <td> 22 Oct – 12 Nov </td>
                                <td class="text-right">
                                    <a href="survey-details.php?id=SUR-000017" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="survey-details.php?id=SUR-000017" class="dropdown-item"> <i class="far fa-id-card"></i> Survey Details </a>
                                            <a href="survey-configuration.php?id=SUR-000017" class="dropdown-item"> <i class="fas fa-sliders-h"></i> Survey Configuration </a>
                                            <a href="targeting-qualifications.php?id=SUR-000017" class="dropdown-item"> <i class="fas fa-bullseye"></i> Targeting &amp; Qualifications </a>
                                            <a href="quota-management.php?id=SUR-000017" class="dropdown-item"> <i class="fas fa-chart-pie"></i> Quota Management </a>
                                            <a href="supplier-eligibility.php?id=SUR-000017" class="dropdown-item"> <i class="fas fa-truck"></i> Supplier Eligibility </a>
                                            <a href="survey-performance.php?id=SUR-000017" class="dropdown-item"> <i class="fas fa-chart-line"></i> Survey Performance </a>
                                            <a href="survey-activity.php?id=SUR-000017" class="dropdown-item"> <i class="fas fa-history"></i> Survey Activity </a>
                                            <a href="create-survey.php?mode=clone&amp;from=SUR-000017" class="dropdown-item"> <i class="far fa-copy"></i> Clone Survey </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item  change-status" data-id="SUR-000017" data-name="Retail Media Ad Recall" data-to="Ready"> <i class="fas fa-check"></i> Move to Ready </button>
                                            <button class="dropdown-item  change-status" data-id="SUR-000017" data-name="Retail Media Ad Recall" data-to="Draft"> <i class="fas fa-pen"></i> Move to Draft </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SURVEY 3 -->
                            <tr data-id="SUR-000016">
                                <td>
                                    <div class="survey-cell">
                                        <a href="survey-details.php?id=SUR-000016" class="project-name"> Type 2 Diabetes Patient Journey </a>
                                        <div class="survey-id"> SUR-000016 <span class="survey-ext">· IPS-PJ-1022</span> </div>
                                    </div>
                                </td>
                                <td> Ipsos </td>
                                <td> <span class="project-name">Pharma Patient Journey</span>
                                    <div class="sub-value"> PRJ-000010 </div>
                                </td>
                                <td> <span class="market-count">DE</span>
                                    <div class="sub-value"> German </div>
                                </td>
                                <td> <span class="status-badge survey-live">Live</span> </td>
                                <td> <span class="type-badge">Manual</span> <div class="sub-value"> Created in HBG </div>
                                </td>
                                <td data-order="22.00"> $22.00 <div class="sub-value">USD</div>
                                </td>
                                <td data-order="22"> 22 min </td>
                                <td data-order="7"> 7% </td>
                                <td data-order="45">
                                    <strong>54</strong> / 120 <span class="sub-value d-inline">(45%)</span>
                                    <div class="progress progress-xs progress-completes"><div class="progress-bar " style="width:45%"></div></div>
                                </td>
                                <td> <div class="device-icons"><i class="fas fa-desktop on" title="Desktop"></i><i class="fas fa-mobile-alt on" title="Mobile"></i><i class="fas fa-tablet-alt" title="Tablet"></i></div> </td>
                                <td> 6 Oct – 15 Nov </td>
                                <td class="text-right">
                                    <a href="survey-details.php?id=SUR-000016" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="survey-details.php?id=SUR-000016" class="dropdown-item"> <i class="far fa-id-card"></i> Survey Details </a>
                                            <a href="survey-configuration.php?id=SUR-000016" class="dropdown-item"> <i class="fas fa-sliders-h"></i> Survey Configuration </a>
                                            <a href="targeting-qualifications.php?id=SUR-000016" class="dropdown-item"> <i class="fas fa-bullseye"></i> Targeting &amp; Qualifications </a>
                                            <a href="quota-management.php?id=SUR-000016" class="dropdown-item"> <i class="fas fa-chart-pie"></i> Quota Management </a>
                                            <a href="supplier-eligibility.php?id=SUR-000016" class="dropdown-item"> <i class="fas fa-truck"></i> Supplier Eligibility </a>
                                            <a href="survey-performance.php?id=SUR-000016" class="dropdown-item"> <i class="fas fa-chart-line"></i> Survey Performance </a>
                                            <a href="survey-activity.php?id=SUR-000016" class="dropdown-item"> <i class="fas fa-history"></i> Survey Activity </a>
                                            <a href="create-survey.php?mode=clone&amp;from=SUR-000016" class="dropdown-item"> <i class="far fa-copy"></i> Clone Survey </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item text-warning change-status" data-id="SUR-000016" data-name="Type 2 Diabetes Patient Journey" data-to="Paused"> <i class="fas fa-pause"></i> Move to Paused </button>
                                            <button class="dropdown-item text-danger change-status" data-id="SUR-000016" data-name="Type 2 Diabetes Patient Journey" data-to="Closed"> <i class="fas fa-stop"></i> Move to Closed </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SURVEY 4 -->
                            <tr data-id="SUR-000015">
                                <td>
                                    <div class="survey-cell">
                                        <a href="survey-details.php?id=SUR-000015" class="project-name"> Holiday Travel Plans 2026 </a>
                                        <div class="survey-id"> SUR-000015 <span class="survey-ext">· TOL-201390</span> </div>
                                    </div>
                                </td>
                                <td> Toluna </td>
                                <td> <span class="project-name">Travel Recovery</span>
                                    <div class="sub-value"> PRJ-000009 </div>
                                </td>
                                <td> <span class="market-count">UK</span>
                                    <div class="sub-value"> English </div>
                                </td>
                                <td> <span class="status-badge badge-danger-soft">Closed</span> </td>
                                <td> <span class="type-badge">API</span> <div class="sub-value"> Synced 4 days ago </div>
                                </td>
                                <td data-order="1.95"> $1.95 <div class="sub-value">USD</div>
                                </td>
                                <td data-order="14"> 14 min </td>
                                <td data-order="38"> 38% </td>
                                <td data-order="100">
                                    <strong>500</strong> / 500 <span class="sub-value d-inline">(100%)</span>
                                    <div class="progress progress-xs progress-completes"><div class="progress-bar near" style="width:100%"></div></div>
                                </td>
                                <td> <div class="device-icons"><i class="fas fa-desktop on" title="Desktop"></i><i class="fas fa-mobile-alt on" title="Mobile"></i><i class="fas fa-tablet-alt on" title="Tablet"></i></div> </td>
                                <td> 15 Sep – 15 Oct </td>
                                <td class="text-right">
                                    <a href="survey-details.php?id=SUR-000015" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="survey-details.php?id=SUR-000015" class="dropdown-item"> <i class="far fa-id-card"></i> Survey Details </a>
                                            <a href="survey-configuration.php?id=SUR-000015" class="dropdown-item"> <i class="fas fa-sliders-h"></i> Survey Configuration </a>
                                            <a href="targeting-qualifications.php?id=SUR-000015" class="dropdown-item"> <i class="fas fa-bullseye"></i> Targeting &amp; Qualifications </a>
                                            <a href="quota-management.php?id=SUR-000015" class="dropdown-item"> <i class="fas fa-chart-pie"></i> Quota Management </a>
                                            <a href="supplier-eligibility.php?id=SUR-000015" class="dropdown-item"> <i class="fas fa-truck"></i> Supplier Eligibility </a>
                                            <a href="survey-performance.php?id=SUR-000015" class="dropdown-item"> <i class="fas fa-chart-line"></i> Survey Performance </a>
                                            <a href="survey-activity.php?id=SUR-000015" class="dropdown-item"> <i class="fas fa-history"></i> Survey Activity </a>
                                            <a href="create-survey.php?mode=clone&amp;from=SUR-000015" class="dropdown-item"> <i class="far fa-copy"></i> Clone Survey </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item  change-status" data-id="SUR-000015" data-name="Holiday Travel Plans 2026" data-to="Reconciliation"> <i class="fas fa-balance-scale"></i> Move to Reconciliation </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SURVEY 5 -->
                            <tr data-id="SUR-000014">
                                <td>
                                    <div class="survey-cell">
                                        <a href="survey-details.php?id=SUR-000014" class="project-name"> Smart Speaker Ownership (MX) </a>
                                        <div class="survey-id"> SUR-000014 <span class="survey-ext">· DYN-5541871</span> </div>
                                    </div>
                                </td>
                                <td> Dynata </td>
                                <td> <span class="project-name">Smart Home Devices</span>
                                    <div class="sub-value"> PRJ-000008 </div>
                                </td>
                                <td> <span class="market-count">MX</span>
                                    <div class="sub-value"> Spanish </div>
                                </td>
                                <td> <span class="status-badge survey-live">Live</span> </td>
                                <td> <span class="type-badge">API</span> <div class="sub-value"> Synced 2 min ago </div>
                                </td>
                                <td data-order="1.85"> $1.85 <div class="sub-value">USD</div>
                                </td>
                                <td data-order="11"> 11 min </td>
                                <td data-order="12"> 12% </td>
                                <td data-order="15">
                                    <strong>46</strong> / 300 <span class="sub-value d-inline">(15%)</span>
                                    <div class="progress progress-xs progress-completes"><div class="progress-bar " style="width:15%"></div></div>
                                </td>
                                <td> <div class="device-icons"><i class="fas fa-desktop on" title="Desktop"></i><i class="fas fa-mobile-alt on" title="Mobile"></i><i class="fas fa-tablet-alt" title="Tablet"></i></div> </td>
                                <td> 10 Oct – 10 Nov </td>
                                <td class="text-right">
                                    <a href="survey-details.php?id=SUR-000014" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="survey-details.php?id=SUR-000014" class="dropdown-item"> <i class="far fa-id-card"></i> Survey Details </a>
                                            <a href="survey-configuration.php?id=SUR-000014" class="dropdown-item"> <i class="fas fa-sliders-h"></i> Survey Configuration </a>
                                            <a href="targeting-qualifications.php?id=SUR-000014" class="dropdown-item"> <i class="fas fa-bullseye"></i> Targeting &amp; Qualifications </a>
                                            <a href="quota-management.php?id=SUR-000014" class="dropdown-item"> <i class="fas fa-chart-pie"></i> Quota Management </a>
                                            <a href="supplier-eligibility.php?id=SUR-000014" class="dropdown-item"> <i class="fas fa-truck"></i> Supplier Eligibility </a>
                                            <a href="survey-performance.php?id=SUR-000014" class="dropdown-item"> <i class="fas fa-chart-line"></i> Survey Performance </a>
                                            <a href="survey-activity.php?id=SUR-000014" class="dropdown-item"> <i class="fas fa-history"></i> Survey Activity </a>
                                            <a href="create-survey.php?mode=clone&amp;from=SUR-000014" class="dropdown-item"> <i class="far fa-copy"></i> Clone Survey </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item text-warning change-status" data-id="SUR-000014" data-name="Smart Speaker Ownership (MX)" data-to="Paused"> <i class="fas fa-pause"></i> Move to Paused </button>
                                            <button class="dropdown-item text-danger change-status" data-id="SUR-000014" data-name="Smart Speaker Ownership (MX)" data-to="Closed"> <i class="fas fa-stop"></i> Move to Closed </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SURVEY 6 -->
                            <tr data-id="SUR-000013">
                                <td>
                                    <div class="survey-cell">
                                        <a href="survey-details.php?id=SUR-000013" class="project-name"> Smart Speaker Ownership </a>
                                        <div class="survey-id"> SUR-000013 <span class="survey-ext">· DYN-5541870</span> </div>
                                    </div>
                                </td>
                                <td> Dynata </td>
                                <td> <span class="project-name">Smart Home Devices</span>
                                    <div class="sub-value"> PRJ-000008 </div>
                                </td>
                                <td> <span class="market-count">US</span>
                                    <div class="sub-value"> Spanish </div>
                                </td>
                                <td> <span class="status-badge survey-live">Live</span> </td>
                                <td> <span class="type-badge">API</span> <div class="sub-value"> Synced 2 min ago </div>
                                </td>
                                <td data-order="2.75"> $2.75 <div class="sub-value">USD</div>
                                </td>
                                <td data-order="11"> 11 min </td>
                                <td data-order="33"> 33% </td>
                                <td data-order="57">
                                    <strong>198</strong> / 350 <span class="sub-value d-inline">(57%)</span>
                                    <div class="progress progress-xs progress-completes"><div class="progress-bar " style="width:57%"></div></div>
                                </td>
                                <td> <div class="device-icons"><i class="fas fa-desktop on" title="Desktop"></i><i class="fas fa-mobile-alt on" title="Mobile"></i><i class="fas fa-tablet-alt on" title="Tablet"></i></div> </td>
                                <td> 10 Oct – 10 Nov </td>
                                <td class="text-right">
                                    <a href="survey-details.php?id=SUR-000013" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="survey-details.php?id=SUR-000013" class="dropdown-item"> <i class="far fa-id-card"></i> Survey Details </a>
                                            <a href="survey-configuration.php?id=SUR-000013" class="dropdown-item"> <i class="fas fa-sliders-h"></i> Survey Configuration </a>
                                            <a href="targeting-qualifications.php?id=SUR-000013" class="dropdown-item"> <i class="fas fa-bullseye"></i> Targeting &amp; Qualifications </a>
                                            <a href="quota-management.php?id=SUR-000013" class="dropdown-item"> <i class="fas fa-chart-pie"></i> Quota Management </a>
                                            <a href="supplier-eligibility.php?id=SUR-000013" class="dropdown-item"> <i class="fas fa-truck"></i> Supplier Eligibility </a>
                                            <a href="survey-performance.php?id=SUR-000013" class="dropdown-item"> <i class="fas fa-chart-line"></i> Survey Performance </a>
                                            <a href="survey-activity.php?id=SUR-000013" class="dropdown-item"> <i class="fas fa-history"></i> Survey Activity </a>
                                            <a href="create-survey.php?mode=clone&amp;from=SUR-000013" class="dropdown-item"> <i class="far fa-copy"></i> Clone Survey </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item text-warning change-status" data-id="SUR-000013" data-name="Smart Speaker Ownership" data-to="Paused"> <i class="fas fa-pause"></i> Move to Paused </button>
                                            <button class="dropdown-item text-danger change-status" data-id="SUR-000013" data-name="Smart Speaker Ownership" data-to="Closed"> <i class="fas fa-stop"></i> Move to Closed </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SURVEY 7 -->
                            <tr data-id="SUR-000012">
                                <td>
                                    <div class="survey-cell">
                                        <a href="survey-details.php?id=SUR-000012" class="project-name"> Gen Z Apparel Shopping </a>
                                        <div class="survey-id"> SUR-000012 <span class="survey-ext">· CNT-88399120</span> </div>
                                    </div>
                                </td>
                                <td> Cint </td>
                                <td> <span class="project-name">Gen Z Fashion</span>
                                    <div class="sub-value"> PRJ-000007 </div>
                                </td>
                                <td> <span class="market-count">US</span>
                                    <div class="sub-value"> English </div>
                                </td>
                                <td> <span class="status-badge survey-archived">Archived</span> </td>
                                <td> <span class="type-badge">API</span> <div class="sub-value"> Synced 2 Aug 2026 </div>
                                </td>
                                <td data-order="2.10"> $2.10 <div class="sub-value">USD</div>
                                </td>
                                <td data-order="8"> 8 min </td>
                                <td data-order="40"> 40% </td>
                                <td data-order="100">
                                    <strong>800</strong> / 800 <span class="sub-value d-inline">(100%)</span>
                                    <div class="progress progress-xs progress-completes"><div class="progress-bar near" style="width:100%"></div></div>
                                </td>
                                <td> <div class="device-icons"><i class="fas fa-desktop" title="Desktop"></i><i class="fas fa-mobile-alt on" title="Mobile"></i><i class="fas fa-tablet-alt on" title="Tablet"></i></div> </td>
                                <td> 1 Jul – 31 Jul </td>
                                <td class="text-right">
                                    <a href="survey-details.php?id=SUR-000012" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="survey-details.php?id=SUR-000012" class="dropdown-item"> <i class="far fa-id-card"></i> Survey Details </a>
                                            <a href="survey-configuration.php?id=SUR-000012" class="dropdown-item"> <i class="fas fa-sliders-h"></i> Survey Configuration </a>
                                            <a href="targeting-qualifications.php?id=SUR-000012" class="dropdown-item"> <i class="fas fa-bullseye"></i> Targeting &amp; Qualifications </a>
                                            <a href="quota-management.php?id=SUR-000012" class="dropdown-item"> <i class="fas fa-chart-pie"></i> Quota Management </a>
                                            <a href="supplier-eligibility.php?id=SUR-000012" class="dropdown-item"> <i class="fas fa-truck"></i> Supplier Eligibility </a>
                                            <a href="survey-performance.php?id=SUR-000012" class="dropdown-item"> <i class="fas fa-chart-line"></i> Survey Performance </a>
                                            <a href="survey-activity.php?id=SUR-000012" class="dropdown-item"> <i class="fas fa-history"></i> Survey Activity </a>
                                            <a href="create-survey.php?mode=clone&amp;from=SUR-000012" class="dropdown-item"> <i class="far fa-copy"></i> Clone Survey </a>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SURVEY 8 -->
                            <tr data-id="SUR-000011">
                                <td>
                                    <div class="survey-cell">
                                        <a href="survey-details.php?id=SUR-000011" class="project-name"> Digital Wallet Usage Study (JP) </a>
                                        <div class="survey-id"> SUR-000011 <span class="survey-ext">· KAN-310-78</span> </div>
                                    </div>
                                </td>
                                <td> Kantar </td>
                                <td> <span class="project-name">Fintech Adoption</span>
                                    <div class="sub-value"> PRJ-000006 </div>
                                </td>
                                <td> <span class="market-count">JP</span>
                                    <div class="sub-value"> Japanese </div>
                                </td>
                                <td> <span class="status-badge badge-neutral">Draft</span> </td>
                                <td> <span class="type-badge">Manual</span> <div class="sub-value"> Created in HBG </div>
                                </td>
                                <td data-order="6.20"> $6.20 <div class="sub-value">USD</div>
                                </td>
                                <td data-order="18"> 18 min </td>
                                <td data-order="18"> 18% </td>
                                <td data-order="0">
                                    <strong>0</strong> / 200 <span class="sub-value d-inline">(0%)</span>
                                    <div class="progress progress-xs progress-completes"><div class="progress-bar " style="width:0%"></div></div>
                                </td>
                                <td> <div class="device-icons"><i class="fas fa-desktop" title="Desktop"></i><i class="fas fa-mobile-alt on" title="Mobile"></i><i class="fas fa-tablet-alt" title="Tablet"></i></div> </td>
                                <td> 28 Oct – 30 Nov </td>
                                <td class="text-right">
                                    <a href="survey-details.php?id=SUR-000011" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="survey-details.php?id=SUR-000011" class="dropdown-item"> <i class="far fa-id-card"></i> Survey Details </a>
                                            <a href="survey-configuration.php?id=SUR-000011" class="dropdown-item"> <i class="fas fa-sliders-h"></i> Survey Configuration </a>
                                            <a href="targeting-qualifications.php?id=SUR-000011" class="dropdown-item"> <i class="fas fa-bullseye"></i> Targeting &amp; Qualifications </a>
                                            <a href="quota-management.php?id=SUR-000011" class="dropdown-item"> <i class="fas fa-chart-pie"></i> Quota Management </a>
                                            <a href="supplier-eligibility.php?id=SUR-000011" class="dropdown-item"> <i class="fas fa-truck"></i> Supplier Eligibility </a>
                                            <a href="survey-performance.php?id=SUR-000011" class="dropdown-item"> <i class="fas fa-chart-line"></i> Survey Performance </a>
                                            <a href="survey-activity.php?id=SUR-000011" class="dropdown-item"> <i class="fas fa-history"></i> Survey Activity </a>
                                            <a href="create-survey.php?mode=clone&amp;from=SUR-000011" class="dropdown-item"> <i class="far fa-copy"></i> Clone Survey </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item  change-status" data-id="SUR-000011" data-name="Digital Wallet Usage Study (JP)" data-to="Testing"> <i class="fas fa-vial"></i> Move to Testing </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SURVEY 9 -->
                            <tr data-id="SUR-000010">
                                <td>
                                    <div class="survey-cell">
                                        <a href="survey-details.php?id=SUR-000010" class="project-name"> Digital Wallet Usage Study </a>
                                        <div class="survey-id"> SUR-000010 <span class="survey-ext">· KAN-310-77</span> </div>
                                    </div>
                                </td>
                                <td> Kantar </td>
                                <td> <span class="project-name">Fintech Adoption</span>
                                    <div class="sub-value"> PRJ-000006 </div>
                                </td>
                                <td> <span class="market-count">SG</span>
                                    <div class="sub-value"> English </div>
                                </td>
                                <td> <span class="status-badge badge-neutral">Draft</span> </td>
                                <td> <span class="type-badge">Manual</span> <div class="sub-value"> Created in HBG </div>
                                </td>
                                <td data-order="4.75"> $4.75 <div class="sub-value">USD</div>
                                </td>
                                <td data-order="18"> 18 min </td>
                                <td data-order="22"> 22% </td>
                                <td data-order="0">
                                    <strong>0</strong> / 250 <span class="sub-value d-inline">(0%)</span>
                                    <div class="progress progress-xs progress-completes"><div class="progress-bar " style="width:0%"></div></div>
                                </td>
                                <td> <div class="device-icons"><i class="fas fa-desktop" title="Desktop"></i><i class="fas fa-mobile-alt on" title="Mobile"></i><i class="fas fa-tablet-alt" title="Tablet"></i></div> </td>
                                <td> 28 Oct – 30 Nov </td>
                                <td class="text-right">
                                    <a href="survey-details.php?id=SUR-000010" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="survey-details.php?id=SUR-000010" class="dropdown-item"> <i class="far fa-id-card"></i> Survey Details </a>
                                            <a href="survey-configuration.php?id=SUR-000010" class="dropdown-item"> <i class="fas fa-sliders-h"></i> Survey Configuration </a>
                                            <a href="targeting-qualifications.php?id=SUR-000010" class="dropdown-item"> <i class="fas fa-bullseye"></i> Targeting &amp; Qualifications </a>
                                            <a href="quota-management.php?id=SUR-000010" class="dropdown-item"> <i class="fas fa-chart-pie"></i> Quota Management </a>
                                            <a href="supplier-eligibility.php?id=SUR-000010" class="dropdown-item"> <i class="fas fa-truck"></i> Supplier Eligibility </a>
                                            <a href="survey-performance.php?id=SUR-000010" class="dropdown-item"> <i class="fas fa-chart-line"></i> Survey Performance </a>
                                            <a href="survey-activity.php?id=SUR-000010" class="dropdown-item"> <i class="fas fa-history"></i> Survey Activity </a>
                                            <a href="create-survey.php?mode=clone&amp;from=SUR-000010" class="dropdown-item"> <i class="far fa-copy"></i> Clone Survey </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item  change-status" data-id="SUR-000010" data-name="Digital Wallet Usage Study" data-to="Testing"> <i class="fas fa-vial"></i> Move to Testing </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SURVEY 10 -->
                            <tr data-id="SUR-000009">
                                <td>
                                    <div class="survey-cell">
                                        <a href="survey-details.php?id=SUR-000009" class="project-name"> Video Streaming Subscriptions (FR) </a>
                                        <div class="survey-id"> SUR-000009 <span class="survey-ext">· PS-0049322</span> </div>
                                    </div>
                                </td>
                                <td> PureSpectrum </td>
                                <td> <span class="project-name">Streaming Habits</span>
                                    <div class="sub-value"> PRJ-000005 </div>
                                </td>
                                <td> <span class="market-count">FR</span>
                                    <div class="sub-value"> French </div>
                                </td>
                                <td> <span class="status-badge badge-info-soft">Ready</span> </td>
                                <td> <span class="type-badge">API</span> <div class="sub-value"> Synced 3 min ago </div>
                                </td>
                                <td data-order="2.90"> $2.90 <div class="sub-value">USD</div>
                                </td>
                                <td data-order="10"> 10 min </td>
                                <td data-order="30"> 30% </td>
                                <td data-order="0">
                                    <strong>0</strong> / 300 <span class="sub-value d-inline">(0%)</span>
                                    <div class="progress progress-xs progress-completes"><div class="progress-bar " style="width:0%"></div></div>
                                </td>
                                <td> <div class="device-icons"><i class="fas fa-desktop on" title="Desktop"></i><i class="fas fa-mobile-alt on" title="Mobile"></i><i class="fas fa-tablet-alt" title="Tablet"></i></div> </td>
                                <td> 20 Oct – 8 Nov </td>
                                <td class="text-right">
                                    <a href="survey-details.php?id=SUR-000009" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="survey-details.php?id=SUR-000009" class="dropdown-item"> <i class="far fa-id-card"></i> Survey Details </a>
                                            <a href="survey-configuration.php?id=SUR-000009" class="dropdown-item"> <i class="fas fa-sliders-h"></i> Survey Configuration </a>
                                            <a href="targeting-qualifications.php?id=SUR-000009" class="dropdown-item"> <i class="fas fa-bullseye"></i> Targeting &amp; Qualifications </a>
                                            <a href="quota-management.php?id=SUR-000009" class="dropdown-item"> <i class="fas fa-chart-pie"></i> Quota Management </a>
                                            <a href="supplier-eligibility.php?id=SUR-000009" class="dropdown-item"> <i class="fas fa-truck"></i> Supplier Eligibility </a>
                                            <a href="survey-performance.php?id=SUR-000009" class="dropdown-item"> <i class="fas fa-chart-line"></i> Survey Performance </a>
                                            <a href="survey-activity.php?id=SUR-000009" class="dropdown-item"> <i class="fas fa-history"></i> Survey Activity </a>
                                            <a href="create-survey.php?mode=clone&amp;from=SUR-000009" class="dropdown-item"> <i class="far fa-copy"></i> Clone Survey </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item text-success change-status" data-id="SUR-000009" data-name="Video Streaming Subscriptions (FR)" data-to="Live"> <i class="fas fa-play"></i> Move to Live </button>
                                            <button class="dropdown-item  change-status" data-id="SUR-000009" data-name="Video Streaming Subscriptions (FR)" data-to="Testing"> <i class="fas fa-vial"></i> Move to Testing </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SURVEY 11 -->
                            <tr data-id="SUR-000008">
                                <td>
                                    <div class="survey-cell">
                                        <a href="survey-details.php?id=SUR-000008" class="project-name"> Video Streaming Subscriptions </a>
                                        <div class="survey-id"> SUR-000008 <span class="survey-ext">· PS-0049321</span> </div>
                                    </div>
                                </td>
                                <td> PureSpectrum </td>
                                <td> <span class="project-name">Streaming Habits</span>
                                    <div class="sub-value"> PRJ-000005 </div>
                                </td>
                                <td> <span class="market-count">AU</span>
                                    <div class="sub-value"> English </div>
                                </td>
                                <td> <span class="status-badge survey-live">Live</span> </td>
                                <td> <span class="type-badge">API</span> <div class="sub-value"> Synced 3 min ago </div>
                                </td>
                                <td data-order="2.40"> $2.40 <div class="sub-value">USD</div>
                                </td>
                                <td data-order="10"> 10 min </td>
                                <td data-order="35"> 35% </td>
                                <td data-order="55">
                                    <strong>221</strong> / 400 <span class="sub-value d-inline">(55%)</span>
                                    <div class="progress progress-xs progress-completes"><div class="progress-bar " style="width:55%"></div></div>
                                </td>
                                <td> <div class="device-icons"><i class="fas fa-desktop on" title="Desktop"></i><i class="fas fa-mobile-alt on" title="Mobile"></i><i class="fas fa-tablet-alt on" title="Tablet"></i></div> </td>
                                <td> 8 Oct – 8 Nov </td>
                                <td class="text-right">
                                    <a href="survey-details.php?id=SUR-000008" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="survey-details.php?id=SUR-000008" class="dropdown-item"> <i class="far fa-id-card"></i> Survey Details </a>
                                            <a href="survey-configuration.php?id=SUR-000008" class="dropdown-item"> <i class="fas fa-sliders-h"></i> Survey Configuration </a>
                                            <a href="targeting-qualifications.php?id=SUR-000008" class="dropdown-item"> <i class="fas fa-bullseye"></i> Targeting &amp; Qualifications </a>
                                            <a href="quota-management.php?id=SUR-000008" class="dropdown-item"> <i class="fas fa-chart-pie"></i> Quota Management </a>
                                            <a href="supplier-eligibility.php?id=SUR-000008" class="dropdown-item"> <i class="fas fa-truck"></i> Supplier Eligibility </a>
                                            <a href="survey-performance.php?id=SUR-000008" class="dropdown-item"> <i class="fas fa-chart-line"></i> Survey Performance </a>
                                            <a href="survey-activity.php?id=SUR-000008" class="dropdown-item"> <i class="fas fa-history"></i> Survey Activity </a>
                                            <a href="create-survey.php?mode=clone&amp;from=SUR-000008" class="dropdown-item"> <i class="far fa-copy"></i> Clone Survey </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item text-warning change-status" data-id="SUR-000008" data-name="Video Streaming Subscriptions" data-to="Paused"> <i class="fas fa-pause"></i> Move to Paused </button>
                                            <button class="dropdown-item text-danger change-status" data-id="SUR-000008" data-name="Video Streaming Subscriptions" data-to="Closed"> <i class="fas fa-stop"></i> Move to Closed </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SURVEY 12 -->
                            <tr data-id="SUR-000007">
                                <td>
                                    <div class="survey-cell">
                                        <a href="survey-details.php?id=SUR-000007" class="project-name"> Oncologist Treatment Preferences </a>
                                        <div class="survey-id"> SUR-000007 <span class="survey-ext">· IPS-HC-7781</span> </div>
                                    </div>
                                </td>
                                <td> Ipsos </td>
                                <td> <span class="project-name">Healthcare HCP Panel</span>
                                    <div class="sub-value"> PRJ-000004 </div>
                                </td>
                                <td> <span class="market-count">US</span>
                                    <div class="sub-value"> English </div>
                                </td>
                                <td> <span class="status-badge badge-user">Testing</span> </td>
                                <td> <span class="type-badge">Manual</span> <div class="sub-value"> Created in HBG </div>
                                </td>
                                <td data-order="85.00"> $85.00 <div class="sub-value">USD</div>
                                </td>
                                <td data-order="25"> 25 min </td>
                                <td data-order="4"> 4% </td>
                                <td data-order="0">
                                    <strong>0</strong> / 60 <span class="sub-value d-inline">(0%)</span>
                                    <div class="progress progress-xs progress-completes"><div class="progress-bar " style="width:0%"></div></div>
                                </td>
                                <td> <div class="device-icons"><i class="fas fa-desktop on" title="Desktop"></i><i class="fas fa-mobile-alt" title="Mobile"></i><i class="fas fa-tablet-alt" title="Tablet"></i></div> </td>
                                <td> 21 Oct – 20 Nov </td>
                                <td class="text-right">
                                    <a href="survey-details.php?id=SUR-000007" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="survey-details.php?id=SUR-000007" class="dropdown-item"> <i class="far fa-id-card"></i> Survey Details </a>
                                            <a href="survey-configuration.php?id=SUR-000007" class="dropdown-item"> <i class="fas fa-sliders-h"></i> Survey Configuration </a>
                                            <a href="targeting-qualifications.php?id=SUR-000007" class="dropdown-item"> <i class="fas fa-bullseye"></i> Targeting &amp; Qualifications </a>
                                            <a href="quota-management.php?id=SUR-000007" class="dropdown-item"> <i class="fas fa-chart-pie"></i> Quota Management </a>
                                            <a href="supplier-eligibility.php?id=SUR-000007" class="dropdown-item"> <i class="fas fa-truck"></i> Supplier Eligibility </a>
                                            <a href="survey-performance.php?id=SUR-000007" class="dropdown-item"> <i class="fas fa-chart-line"></i> Survey Performance </a>
                                            <a href="survey-activity.php?id=SUR-000007" class="dropdown-item"> <i class="fas fa-history"></i> Survey Activity </a>
                                            <a href="create-survey.php?mode=clone&amp;from=SUR-000007" class="dropdown-item"> <i class="far fa-copy"></i> Clone Survey </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item  change-status" data-id="SUR-000007" data-name="Oncologist Treatment Preferences" data-to="Ready"> <i class="fas fa-check"></i> Move to Ready </button>
                                            <button class="dropdown-item  change-status" data-id="SUR-000007" data-name="Oncologist Treatment Preferences" data-to="Draft"> <i class="fas fa-pen"></i> Move to Draft </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SURVEY 13 -->
                            <tr data-id="SUR-000006">
                                <td>
                                    <div class="survey-cell">
                                        <a href="survey-details.php?id=SUR-000006" class="project-name"> Snack Brand Health Wave 7 (EN) </a>
                                        <div class="survey-id"> SUR-000006 <span class="survey-ext">· TOL-201146</span> </div>
                                    </div>
                                </td>
                                <td> Toluna </td>
                                <td> <span class="project-name">FMCG Snack Tracker</span>
                                    <div class="sub-value"> PRJ-000003 </div>
                                </td>
                                <td> <span class="market-count">IN</span>
                                    <div class="sub-value"> English </div>
                                </td>
                                <td> <span class="status-badge badge-danger-soft">Closed</span> </td>
                                <td> <span class="type-badge">API</span> <div class="sub-value"> Synced 1 Oct 2026 </div>
                                </td>
                                <td data-order="1.10"> $1.10 <div class="sub-value">USD</div>
                                </td>
                                <td data-order="15"> 15 min </td>
                                <td data-order="52"> 52% </td>
                                <td data-order="100">
                                    <strong>600</strong> / 600 <span class="sub-value d-inline">(100%)</span>
                                    <div class="progress progress-xs progress-completes"><div class="progress-bar near" style="width:100%"></div></div>
                                </td>
                                <td> <div class="device-icons"><i class="fas fa-desktop on" title="Desktop"></i><i class="fas fa-mobile-alt on" title="Mobile"></i><i class="fas fa-tablet-alt on" title="Tablet"></i></div> </td>
                                <td> 1 Sep – 30 Sep </td>
                                <td class="text-right">
                                    <a href="survey-details.php?id=SUR-000006" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="survey-details.php?id=SUR-000006" class="dropdown-item"> <i class="far fa-id-card"></i> Survey Details </a>
                                            <a href="survey-configuration.php?id=SUR-000006" class="dropdown-item"> <i class="fas fa-sliders-h"></i> Survey Configuration </a>
                                            <a href="targeting-qualifications.php?id=SUR-000006" class="dropdown-item"> <i class="fas fa-bullseye"></i> Targeting &amp; Qualifications </a>
                                            <a href="quota-management.php?id=SUR-000006" class="dropdown-item"> <i class="fas fa-chart-pie"></i> Quota Management </a>
                                            <a href="supplier-eligibility.php?id=SUR-000006" class="dropdown-item"> <i class="fas fa-truck"></i> Supplier Eligibility </a>
                                            <a href="survey-performance.php?id=SUR-000006" class="dropdown-item"> <i class="fas fa-chart-line"></i> Survey Performance </a>
                                            <a href="survey-activity.php?id=SUR-000006" class="dropdown-item"> <i class="fas fa-history"></i> Survey Activity </a>
                                            <a href="create-survey.php?mode=clone&amp;from=SUR-000006" class="dropdown-item"> <i class="far fa-copy"></i> Clone Survey </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item  change-status" data-id="SUR-000006" data-name="Snack Brand Health Wave 7 (EN)" data-to="Reconciliation"> <i class="fas fa-balance-scale"></i> Move to Reconciliation </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SURVEY 14 -->
                            <tr data-id="SUR-000005">
                                <td>
                                    <div class="survey-cell">
                                        <a href="survey-details.php?id=SUR-000005" class="project-name"> Snack Brand Health Wave 7 </a>
                                        <div class="survey-id"> SUR-000005 <span class="survey-ext">· TOL-201145</span> </div>
                                    </div>
                                </td>
                                <td> Toluna </td>
                                <td> <span class="project-name">FMCG Snack Tracker</span>
                                    <div class="sub-value"> PRJ-000003 </div>
                                </td>
                                <td> <span class="market-count">IN</span>
                                    <div class="sub-value"> Hindi </div>
                                </td>
                                <td> <span class="status-badge badge-warning-soft">Reconciliation</span> </td>
                                <td> <span class="type-badge">API</span> <div class="sub-value"> Synced 8 hrs ago </div>
                                </td>
                                <td data-order="1.10"> $1.10 <div class="sub-value">USD</div>
                                </td>
                                <td data-order="15"> 15 min </td>
                                <td data-order="45"> 45% </td>
                                <td data-order="100">
                                    <strong>1,000</strong> / 1,000 <span class="sub-value d-inline">(100%)</span>
                                    <div class="progress progress-xs progress-completes"><div class="progress-bar near" style="width:100%"></div></div>
                                </td>
                                <td> <div class="device-icons"><i class="fas fa-desktop on" title="Desktop"></i><i class="fas fa-mobile-alt on" title="Mobile"></i><i class="fas fa-tablet-alt on" title="Tablet"></i></div> </td>
                                <td> 1 Sep – 30 Sep </td>
                                <td class="text-right">
                                    <a href="survey-details.php?id=SUR-000005" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="survey-details.php?id=SUR-000005" class="dropdown-item"> <i class="far fa-id-card"></i> Survey Details </a>
                                            <a href="survey-configuration.php?id=SUR-000005" class="dropdown-item"> <i class="fas fa-sliders-h"></i> Survey Configuration </a>
                                            <a href="targeting-qualifications.php?id=SUR-000005" class="dropdown-item"> <i class="fas fa-bullseye"></i> Targeting &amp; Qualifications </a>
                                            <a href="quota-management.php?id=SUR-000005" class="dropdown-item"> <i class="fas fa-chart-pie"></i> Quota Management </a>
                                            <a href="supplier-eligibility.php?id=SUR-000005" class="dropdown-item"> <i class="fas fa-truck"></i> Supplier Eligibility </a>
                                            <a href="survey-performance.php?id=SUR-000005" class="dropdown-item"> <i class="fas fa-chart-line"></i> Survey Performance </a>
                                            <a href="survey-activity.php?id=SUR-000005" class="dropdown-item"> <i class="fas fa-history"></i> Survey Activity </a>
                                            <a href="create-survey.php?mode=clone&amp;from=SUR-000005" class="dropdown-item"> <i class="far fa-copy"></i> Clone Survey </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item text-muted change-status" data-id="SUR-000005" data-name="Snack Brand Health Wave 7" data-to="Archived"> <i class="fas fa-archive"></i> Move to Archived </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SURVEY 15 -->
                            <tr data-id="SUR-000004">
                                <td>
                                    <div class="survey-cell">
                                        <a href="survey-details.php?id=SUR-000004" class="project-name"> Cloud Security Buyers (B2B) DE </a>
                                        <div class="survey-id"> SUR-000004 <span class="survey-ext">· DYN-5530207</span> </div>
                                    </div>
                                </td>
                                <td> Dynata </td>
                                <td> <span class="project-name">IT Decision Makers 2026</span>
                                    <div class="sub-value"> PRJ-000002 </div>
                                </td>
                                <td> <span class="market-count">DE</span>
                                    <div class="sub-value"> German </div>
                                </td>
                                <td> <span class="status-badge badge-warning-soft">Paused</span> </td>
                                <td> <span class="type-badge">API</span> <div class="sub-value"> Synced 19 min ago </div>
                                </td>
                                <td data-order="16.00"> $16.00 <div class="sub-value">USD</div>
                                </td>
                                <td data-order="20"> 20 min </td>
                                <td data-order="6"> 6% </td>
                                <td data-order="37">
                                    <strong>37</strong> / 100 <span class="sub-value d-inline">(37%)</span>
                                    <div class="progress progress-xs progress-completes"><div class="progress-bar " style="width:37%"></div></div>
                                </td>
                                <td> <div class="device-icons"><i class="fas fa-desktop on" title="Desktop"></i><i class="fas fa-mobile-alt" title="Mobile"></i><i class="fas fa-tablet-alt" title="Tablet"></i></div> </td>
                                <td> 28 Sep – 25 Oct </td>
                                <td class="text-right">
                                    <a href="survey-details.php?id=SUR-000004" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="survey-details.php?id=SUR-000004" class="dropdown-item"> <i class="far fa-id-card"></i> Survey Details </a>
                                            <a href="survey-configuration.php?id=SUR-000004" class="dropdown-item"> <i class="fas fa-sliders-h"></i> Survey Configuration </a>
                                            <a href="targeting-qualifications.php?id=SUR-000004" class="dropdown-item"> <i class="fas fa-bullseye"></i> Targeting &amp; Qualifications </a>
                                            <a href="quota-management.php?id=SUR-000004" class="dropdown-item"> <i class="fas fa-chart-pie"></i> Quota Management </a>
                                            <a href="supplier-eligibility.php?id=SUR-000004" class="dropdown-item"> <i class="fas fa-truck"></i> Supplier Eligibility </a>
                                            <a href="survey-performance.php?id=SUR-000004" class="dropdown-item"> <i class="fas fa-chart-line"></i> Survey Performance </a>
                                            <a href="survey-activity.php?id=SUR-000004" class="dropdown-item"> <i class="fas fa-history"></i> Survey Activity </a>
                                            <a href="create-survey.php?mode=clone&amp;from=SUR-000004" class="dropdown-item"> <i class="far fa-copy"></i> Clone Survey </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item text-success change-status" data-id="SUR-000004" data-name="Cloud Security Buyers (B2B) DE" data-to="Live"> <i class="fas fa-play"></i> Move to Live </button>
                                            <button class="dropdown-item text-danger change-status" data-id="SUR-000004" data-name="Cloud Security Buyers (B2B) DE" data-to="Closed"> <i class="fas fa-stop"></i> Move to Closed </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SURVEY 16 -->
                            <tr data-id="SUR-000003">
                                <td>
                                    <div class="survey-cell">
                                        <a href="survey-details.php?id=SUR-000003" class="project-name"> Cloud Security Buyers (B2B) </a>
                                        <div class="survey-id"> SUR-000003 <span class="survey-ext">· DYN-5530192</span> </div>
                                    </div>
                                </td>
                                <td> Dynata </td>
                                <td> <span class="project-name">IT Decision Makers 2026</span>
                                    <div class="sub-value"> PRJ-000002 </div>
                                </td>
                                <td> <span class="market-count">UK</span>
                                    <div class="sub-value"> English </div>
                                </td>
                                <td> <span class="status-badge survey-live">Live</span> </td>
                                <td> <span class="type-badge">API</span> <div class="sub-value"> Synced 2 min ago </div>
                                </td>
                                <td data-order="14.50"> $14.50 <div class="sub-value">USD</div>
                                </td>
                                <td data-order="20"> 20 min </td>
                                <td data-order="8"> 8% </td>
                                <td data-order="95">
                                    <strong>143</strong> / 150 <span class="sub-value d-inline">(95%)</span>
                                    <div class="progress progress-xs progress-completes"><div class="progress-bar near" style="width:95%"></div></div>
                                </td>
                                <td> <div class="device-icons"><i class="fas fa-desktop on" title="Desktop"></i><i class="fas fa-mobile-alt" title="Mobile"></i><i class="fas fa-tablet-alt" title="Tablet"></i></div> </td>
                                <td> 28 Sep – 25 Oct </td>
                                <td class="text-right">
                                    <a href="survey-details.php?id=SUR-000003" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="survey-details.php?id=SUR-000003" class="dropdown-item"> <i class="far fa-id-card"></i> Survey Details </a>
                                            <a href="survey-configuration.php?id=SUR-000003" class="dropdown-item"> <i class="fas fa-sliders-h"></i> Survey Configuration </a>
                                            <a href="targeting-qualifications.php?id=SUR-000003" class="dropdown-item"> <i class="fas fa-bullseye"></i> Targeting &amp; Qualifications </a>
                                            <a href="quota-management.php?id=SUR-000003" class="dropdown-item"> <i class="fas fa-chart-pie"></i> Quota Management </a>
                                            <a href="supplier-eligibility.php?id=SUR-000003" class="dropdown-item"> <i class="fas fa-truck"></i> Supplier Eligibility </a>
                                            <a href="survey-performance.php?id=SUR-000003" class="dropdown-item"> <i class="fas fa-chart-line"></i> Survey Performance </a>
                                            <a href="survey-activity.php?id=SUR-000003" class="dropdown-item"> <i class="fas fa-history"></i> Survey Activity </a>
                                            <a href="create-survey.php?mode=clone&amp;from=SUR-000003" class="dropdown-item"> <i class="far fa-copy"></i> Clone Survey </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item text-warning change-status" data-id="SUR-000003" data-name="Cloud Security Buyers (B2B)" data-to="Paused"> <i class="fas fa-pause"></i> Move to Paused </button>
                                            <button class="dropdown-item text-danger change-status" data-id="SUR-000003" data-name="Cloud Security Buyers (B2B)" data-to="Closed"> <i class="fas fa-stop"></i> Move to Closed </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SURVEY 17 -->
                            <tr data-id="SUR-000002">
                                <td>
                                    <div class="survey-cell">
                                        <a href="survey-details.php?id=SUR-000002" class="project-name"> New Car Purchase Intent 2026 (CA) </a>
                                        <div class="survey-id"> SUR-000002 <span class="survey-ext">· CNT-88412044</span> </div>
                                    </div>
                                </td>
                                <td> Cint </td>
                                <td> <span class="project-name">Auto Intenders Q4</span>
                                    <div class="sub-value"> PRJ-000001 </div>
                                </td>
                                <td> <span class="market-count">CA</span>
                                    <div class="sub-value"> English </div>
                                </td>
                                <td> <span class="status-badge survey-live">Live</span> </td>
                                <td> <span class="type-badge">API</span> <div class="sub-value"> Synced 1 min ago </div>
                                </td>
                                <td data-order="3.60"> $3.60 <div class="sub-value">USD</div>
                                </td>
                                <td data-order="12"> 12 min </td>
                                <td data-order="24"> 24% </td>
                                <td data-order="44">
                                    <strong>88</strong> / 200 <span class="sub-value d-inline">(44%)</span>
                                    <div class="progress progress-xs progress-completes"><div class="progress-bar " style="width:44%"></div></div>
                                </td>
                                <td> <div class="device-icons"><i class="fas fa-desktop on" title="Desktop"></i><i class="fas fa-mobile-alt on" title="Mobile"></i><i class="fas fa-tablet-alt" title="Tablet"></i></div> </td>
                                <td> 5 Oct – 31 Oct </td>
                                <td class="text-right">
                                    <a href="survey-details.php?id=SUR-000002" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="survey-details.php?id=SUR-000002" class="dropdown-item"> <i class="far fa-id-card"></i> Survey Details </a>
                                            <a href="survey-configuration.php?id=SUR-000002" class="dropdown-item"> <i class="fas fa-sliders-h"></i> Survey Configuration </a>
                                            <a href="targeting-qualifications.php?id=SUR-000002" class="dropdown-item"> <i class="fas fa-bullseye"></i> Targeting &amp; Qualifications </a>
                                            <a href="quota-management.php?id=SUR-000002" class="dropdown-item"> <i class="fas fa-chart-pie"></i> Quota Management </a>
                                            <a href="supplier-eligibility.php?id=SUR-000002" class="dropdown-item"> <i class="fas fa-truck"></i> Supplier Eligibility </a>
                                            <a href="survey-performance.php?id=SUR-000002" class="dropdown-item"> <i class="fas fa-chart-line"></i> Survey Performance </a>
                                            <a href="survey-activity.php?id=SUR-000002" class="dropdown-item"> <i class="fas fa-history"></i> Survey Activity </a>
                                            <a href="create-survey.php?mode=clone&amp;from=SUR-000002" class="dropdown-item"> <i class="far fa-copy"></i> Clone Survey </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item text-warning change-status" data-id="SUR-000002" data-name="New Car Purchase Intent 2026 (CA)" data-to="Paused"> <i class="fas fa-pause"></i> Move to Paused </button>
                                            <button class="dropdown-item text-danger change-status" data-id="SUR-000002" data-name="New Car Purchase Intent 2026 (CA)" data-to="Closed"> <i class="fas fa-stop"></i> Move to Closed </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- SURVEY 18 -->
                            <tr data-id="SUR-000001">
                                <td>
                                    <div class="survey-cell">
                                        <a href="survey-details.php?id=SUR-000001" class="project-name"> New Car Purchase Intent 2026 </a>
                                        <div class="survey-id"> SUR-000001 <span class="survey-ext">· CNT-88412031</span> </div>
                                    </div>
                                </td>
                                <td> Cint </td>
                                <td> <span class="project-name">Auto Intenders Q4</span>
                                    <div class="sub-value"> PRJ-000001 </div>
                                </td>
                                <td> <span class="market-count">US</span>
                                    <div class="sub-value"> English </div>
                                </td>
                                <td> <span class="status-badge survey-live">Live</span> </td>
                                <td> <span class="type-badge">API</span> <div class="sub-value"> Synced 1 min ago </div>
                                </td>
                                <td data-order="3.25"> $3.25 <div class="sub-value">USD</div>
                                </td>
                                <td data-order="12"> 12 min </td>
                                <td data-order="28"> 28% </td>
                                <td data-order="82">
                                    <strong>412</strong> / 500 <span class="sub-value d-inline">(82%)</span>
                                    <div class="progress progress-xs progress-completes"><div class="progress-bar " style="width:82%"></div></div>
                                </td>
                                <td> <div class="device-icons"><i class="fas fa-desktop on" title="Desktop"></i><i class="fas fa-mobile-alt on" title="Mobile"></i><i class="fas fa-tablet-alt on" title="Tablet"></i></div> </td>
                                <td> 2 Oct – 31 Oct </td>
                                <td class="text-right">
                                    <a href="survey-details.php?id=SUR-000001" class="btn action-btn" title="View"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="survey-details.php?id=SUR-000001" class="dropdown-item"> <i class="far fa-id-card"></i> Survey Details </a>
                                            <a href="survey-configuration.php?id=SUR-000001" class="dropdown-item"> <i class="fas fa-sliders-h"></i> Survey Configuration </a>
                                            <a href="targeting-qualifications.php?id=SUR-000001" class="dropdown-item"> <i class="fas fa-bullseye"></i> Targeting &amp; Qualifications </a>
                                            <a href="quota-management.php?id=SUR-000001" class="dropdown-item"> <i class="fas fa-chart-pie"></i> Quota Management </a>
                                            <a href="supplier-eligibility.php?id=SUR-000001" class="dropdown-item"> <i class="fas fa-truck"></i> Supplier Eligibility </a>
                                            <a href="survey-performance.php?id=SUR-000001" class="dropdown-item"> <i class="fas fa-chart-line"></i> Survey Performance </a>
                                            <a href="survey-activity.php?id=SUR-000001" class="dropdown-item"> <i class="fas fa-history"></i> Survey Activity </a>
                                            <a href="create-survey.php?mode=clone&amp;from=SUR-000001" class="dropdown-item"> <i class="far fa-copy"></i> Clone Survey </a>
                                            <div class="dropdown-divider"></div>
                                            <button class="dropdown-item text-warning change-status" data-id="SUR-000001" data-name="New Car Purchase Intent 2026" data-to="Paused"> <i class="fas fa-pause"></i> Move to Paused </button>
                                            <button class="dropdown-item text-danger change-status" data-id="SUR-000001" data-name="New Car Purchase Intent 2026" data-to="Closed"> <i class="fas fa-stop"></i> Move to Closed </button>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        STATUS CONFIRMATION MODAL
    ========================================================= -->
    <div class="modal fade" id="statusModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="statusModalTitle">Change Survey Status</h5>
                        <small class="text-muted">Survey lifecycle changes are audited.</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <p id="statusMessage" class="mb-3"> </p>
                    <div class="form-group">
                        <label style="font-size:12px;color:#59637a;"> Reason </label>
                        <textarea id="statusReason" class="form-control" rows="3" style="height:auto" placeholder="Enter reason for this status change..."></textarea>
                    </div>
                    <div class="alert alert-warning mb-0" style="border:1px solid #e5eaf0;font-size:11px;"> <i class="fas fa-info-circle mr-1"></i> In production this action should check <strong>Survey.Activate</strong> / <strong>Survey.Edit</strong> permission and write an immutable audit record. </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button id="confirmStatusChange" class="btn btn-primary border-radius btn-sm"> Confirm </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SURVEY LIFECYCLE (PRD 11.8.1 Survey Status)
            Draft > Testing > Ready > Live > Paused > Closed > Reconciliation > Archived
            ===================================================== */
            var NEXT_STATUS = {
                'Draft': ['Testing'],
                'Testing': ['Ready', 'Draft'],
                'Ready': ['Live', 'Testing'],
                'Live': ['Paused', 'Closed'],
                'Paused': ['Live', 'Closed'],
                'Closed': ['Reconciliation'],
                'Reconciliation': ['Archived'],
                'Archived': []
            };
            var STATUS_ICON = {
                'Draft': 'fa-pen', 'Testing': 'fa-vial', 'Ready': 'fa-check', 'Live': 'fa-play',
                'Paused': 'fa-pause', 'Closed': 'fa-stop', 'Reconciliation': 'fa-balance-scale', 'Archived': 'fa-archive'
            };
            var STATUS_TEXT = { 'Live': 'text-success', 'Paused': 'text-warning', 'Closed': 'text-danger', 'Archived': 'text-muted' };

            /* =====================================================
            DATATABLE
            ===================================================== */
            var table = $('#surveyTable').DataTable({
                pageLength: 10,
                lengthChange: false,
                autoWidth: false,
                scrollX: true,
                order: [
                    [0, 'desc']
                ],
                columnDefs: [{
                    targets: [10, 12],
                    orderable: false
                }, {
                    targets: 12,
                    searchable: false
                }],
                /*
                * Default DataTables search field is hidden because
                * this page uses custom filters.
                */
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No surveys available.',
                    zeroRecords: 'No surveys match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ surveys',
                    infoEmpty: 'Showing 0 surveys',
                    infoFiltered: '',
                    paginate: {
                        previous: '<i class="fas fa-chevron-left"></i>',
                        next: '<i class="fas fa-chevron-right"></i>'
                    }
                }
            });
            /* =====================================================
            CUSTOM SEARCH
            ===================================================== */
            var searchTimer;
            $('#surveySearch').on('input', function() {
                var value = this.value;
                clearTimeout(searchTimer);
                searchTimer = setTimeout(function() {
                    table.search(value).draw();
                }, 250);
            });
            $('#searchBtn').on('click', function() {
                table.search($('#surveySearch').val()).draw();
            });
            /* =====================================================
            COLUMN FILTER HELPERS
            ===================================================== */
            function exactColumnFilter(column, value) {
                var safeValue = $.fn.dataTable.util.escapeRegex(value);
                table.column(column).search(safeValue ? '^' + safeValue + '$' : '', true, false).draw();
            }
            /*
            * Market and Source cells carry a second line
            * (language / sync time), so match the first word only.
            */
            function startsWithFilter(column, value) {
                var safeValue = $.fn.dataTable.util.escapeRegex(value);
                table.column(column).search(safeValue ? '^' + safeValue + '\\b' : '', true, false).draw();
            }
            /* Client = column 1 */
            $('#clientFilter').on('change', function() {
                exactColumnFilter(1, $(this).val());
            });
            /* Market = column 3 */
            $('#countryFilter').on('change', function() {
                startsWithFilter(3, $(this).val());
            });
            /* Status = column 4 */
            $('#statusFilter').on('change', function() {
                exactColumnFilter(4, $(this).val());
            });
            /* Source = column 5 */
            $('#sourceFilter').on('change', function() {
                startsWithFilter(5, $(this).val());
            });
            /* =====================================================
            RESET
            ===================================================== */
            $('#resetFilters').on('click', function() {
                clearTimeout(searchTimer);
                $('#surveySearch').val('');
                $('#clientFilter').val('');
                $('#countryFilter').val('');
                $('#statusFilter').val('');
                $('#sourceFilter').val('');
                table.search('');
                table.columns().search('');
                table.order([
                    [0, 'desc']
                ]).draw();
            });
            /* =====================================================
            SURVEY STATUS
            ===================================================== */
            var pendingStatus = null;
            $(document).on('click', '.change-status', function() {
                pendingStatus = {
                    id: $(this).data('id'),
                    name: $(this).data('name'),
                    to: $(this).data('to')
                };
                $('#statusModalTitle').text('Move Survey to ' + pendingStatus.to);
                $('#statusMessage').html('Are you sure you want to move <strong>' + $('<div>').text(pendingStatus.name).html() + '</strong> (' + pendingStatus.id + ') to <span class="status-badge survey-' + pendingStatus.to.toLowerCase() + '">' + pendingStatus.to + '</span>?');
                $('#statusReason').val('');
                $('#statusModal').modal('show');
            });
            $('#confirmStatusChange').on('click', function() {
                if(!pendingStatus) {
                    return;
                }
                var reason = $('#statusReason').val().trim();
                if(!reason) {
                    $('#statusReason').focus();
                    return;
                }
                /*
                * DEMO ONLY.
                *
                * In production call your backend:
                *
                * POST /api/surveys/{id}/status
                *
                * {
                *     status: "Live",
                *     reason: "..."
                * }
                *
                * Backend must:
                * - enforce RBAC (Survey.Activate / Survey.Edit)
                * - validate lifecycle rules (NEXT_STATUS above)
                * - update survey and notify allocated suppliers
                * - create audit record
                */
                var row = $('#surveyTable tbody tr[data-id="' + pendingStatus.id + '"]');
                var to = pendingStatus.to;
                row.find('td').eq(4).html('<span class="status-badge survey-' + to.toLowerCase() + '">' + to + '</span>');
                /*
                * Rebuild the lifecycle actions in the row menu
                * for the new status.
                */
                var menu = row.find('.dropdown-menu');
                menu.find('.change-status').remove();
                menu.find('.dropdown-divider').remove();
                if(NEXT_STATUS[to].length) {
                    menu.append('<div class="dropdown-divider"></div>');
                    $.each(NEXT_STATUS[to], function(i, next) {
                        var item = $('<button class="dropdown-item change-status"></button>')
                            .addClass(STATUS_TEXT[next] || '')
                            .attr({ 'data-id': pendingStatus.id, 'data-name': pendingStatus.name, 'data-to': next })
                            .html(' <i class="fas ' + STATUS_ICON[next] + '"></i> Move to ' + next + ' ');
                        menu.append(item);
                    });
                }
                /*
                * Tell DataTables that the DOM changed.
                */
                table.row(row).invalidate('dom').draw(false);
                $('#statusModal').modal('hide');
                pendingStatus = null;
            });
            /* =====================================================
            EXPORT FILTERED SURVEYS
            ===================================================== */
            $('#exportSurveys').on('click', function() {
                var data = table.rows({
                    search: 'applied'
                }).data();
                var rows = [
                    ['Survey', 'Client', 'Project', 'Market', 'Status', 'Source', 'CPI', 'LOI', 'IR', 'Completes', 'Device', 'Field Dates']
                ];
                data.each(function(row) {
                    var clean = [];
                    /*
                    * Do not export Actions column.
                    */
                    for(var i = 0; i < 12; i++) {
                        var value = $('<div>').html(row[i]).text().replace(/\s+/g, ' ').trim();
                        clean.push(value);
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
                link.download = 'hbg-survey-directory.csv';
                document.body.appendChild(link);
                link.click();
                link.remove();
                URL.revokeObjectURL(url);
            });
        });
    </script>

<?php include("../footer.php") ?>