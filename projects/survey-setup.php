<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">
        <!-- CONTENT HEADER -->
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Survey Setup</h3> 
                </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>dashboard.php">Home</a> </li>
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>projects/projects.php">Projects</a> </li>
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>projects/project-details.php?id=PRJ-2026-000184">PRJ-2026-000184</a> </li>
                        <li class="breadcrumb-item active"> Survey Setup </li>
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
                            <h6 class="project-name mb-0">Consumer Technology Q4
                                <span class="status-pill success ml-2">Live</span>
                            </h6>
                            <div class="client-meta"> PRJ-2026-000184 • Insight Research Group • United States • 5,000 Required Completes </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <a href="<?php echo $base_url; ?>projects/project-details.php?id=PRJ-2026-000184" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-arrow-left"></i> Project Details </a>
                        <button type="button" id="openAddSurvey" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-plus"></i> Add Survey </button>
                    </div>
                </div>
            </div>

            <!-- KPI SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Total Surveys </div>
                            <div class="summary-value"> 3 </div>
                            <div class="summary-change text-purple"> Within this project </div>
                            <div class="summary-icon purple"> <i class="fas fa-poll"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Live Surveys </div>
                            <div class="summary-value"> 2 </div>
                            <div class="summary-change green"> Receiving supplier traffic </div>
                            <div class="summary-icon green"> <i class="fas fa-play"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Required Completes </div>
                            <div class="summary-value"> 5,000 </div>
                            <div class="summary-change"> Project requirement </div>
                            <div class="summary-icon"> <i class="fas fa-bullseye"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Setup Attention </div>
                            <div class="summary-value"> 1 </div>
                            <div class="summary-change warning"> Survey not production-ready </div>
                            <div class="summary-icon warning"> <i class="fas fa-exclamation-triangle"></i> </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- SURVEY DIRECTORY -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon"> <i class="fas fa-list"></i> </div>
                            <div>
                                <h3 class="card-title">Project Surveys</h3>
                                <div class="section-subtitle"> Survey configuration and fieldwork readiness </div>
                            </div>
                        </div> 
                        <span class="text-muted" style="font-size:10px;">Project PRJ-2026-000184</span> 
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-5 mb-2 mb-lg-0">
                            <div class="input-group input-group-md search-box">
                                <input type="text" id="surveySearch" class="form-control" placeholder="Search survey name or ID..."> 
                                <span class="input-group-append">
                                <button type="button" id="surveySearchBtn" class="btn btn-outline-theme btn-sm"><i class="fas fa-search"></i></button>
                                </span> 
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="surveyStatusFilter" class="custom-select">
                                <option value=""> All Statuses </option>
                                <option value="Draft"> Draft </option>
                                <option value="Testing"> Testing </option>
                                <option value="Ready"> Ready </option>
                                <option value="Live"> Live </option>
                                <option value="Paused"> Paused </option>
                                <option value="Closed"> Closed </option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="surveySourceFilter" class="custom-select">
                                <option value=""> All Sources </option>
                                <option value="API"> API </option>
                                <option value="Manual"> Manual </option>
                            </select>
                        </div>
                        <div class="col-lg-3 col-md-4">
                            <select id="readinessFilter" class="custom-select">
                                <option value=""> All Readiness </option>
                                <option value="Ready"> Ready </option>
                                <option value="Attention"> Needs Attention </option>
                            </select>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="surveySetupTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>Survey</th>
                                <th>Country</th>
                                <th>CPI</th>
                                <th>LOI</th>
                                <th>IR</th>
                                <th>Required</th>
                                <th>Qualifications</th>
                                <th>Quotas</th>
                                <th>Suppliers</th>
                                <th>Source</th>
                                <th>Status</th>
                                <th>Readiness</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <!-- SURVEY 1 -->
                            <tr>
                                <td>
                                    <div class="table-title"> Consumer Technology Study </div>
                                    <div class="sub-value"> SUR-004812 • EXT-US-81128 </div>
                                </td>
                                <td> United States <div class="sub-value"> English </div>
                                </td>
                                <td> $4.75 </td>
                                <td> 11.2 min </td>
                                <td> 58.0% </td>
                                <td> 2,500 </td>
                                <td> <span class="setup-count">8</span> </td>
                                <td> <span class="setup-count">12</span> </td>
                                <td> <span class="setup-count">4</span> </td>
                                <td data-search="API"> 
                                    <span class="status-badge source-api">
                                        <i class="fas fa-plug mr-1"></i> API
                                    </span> 
                                </td>
                                <td data-search="Live"> <span class="status-badge status-active">Live</span> </td>
                                <td data-search="Ready"> 
                                    <span class="status-badge status-active">
                                        <i class="fas fa-check mr-1"></i> Ready
                                    </span> 
                                </td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn edit-survey" data-survey="SUR-004812"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit Icon" width="12"> </button>
                                </td>
                            </tr>
                            <!-- SURVEY 2 -->
                            <tr>
                                <td>
                                    <div class="table-title"> Smart Home Adoption </div>
                                    <div class="sub-value"> SUR-004819 • EXT-US-81142 </div>
                                </td>
                                <td> United States <div class="sub-value"> English </div>
                                </td>
                                <td> $5.20 </td>
                                <td> 13.1 min </td>
                                <td> 52.0% </td>
                                <td> 1,500 </td>
                                <td> <span class="setup-count">6</span> </td>
                                <td> <span class="setup-count">8</span> </td>
                                <td> <span class="setup-count">3</span> </td>
                                <td data-search="API"> <span class="status-badge source-api">
                                        <i class="fas fa-plug mr-1"></i> API
                                    </span> 
                                </td>
                                <td data-search="Live"> <span class="status-badge status-active">Live</span> </td>
                                <td data-search="Ready"> 
                                    <span class="status-badge status-active">
                                        <i class="fas fa-check mr-1"></i> Ready
                                    </span> 
                                </td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn edit-survey" data-survey="SUR-004819"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit Icon" width="12"> </button>
                                </td>
                            </tr>
                            <!-- SURVEY 3 -->
                            <tr>
                                <td>
                                    <div class="table-title"> Emerging Technology Wave </div>
                                    <div class="sub-value"> SUR-004824 • Manual </div>
                                </td>
                                <td> United States <div class="sub-value"> English </div>
                                </td>
                                <td> $6.10 </td>
                                <td> 12.5 min </td>
                                <td> 54.0% </td>
                                <td> 1,000 </td>
                                <td> <span class="setup-count warning-count">4</span> </td>
                                <td> <span class="setup-count warning-count">0</span> </td>
                                <td> <span class="setup-count">2</span> </td>
                                <td data-search="Manual"> 
                                    <span class="status-badge source-manual">
                                        <i class="far fa-user mr-1"></i> Manual
                                    </span> 
                                </td>
                                <td data-search="Testing"> <span class="status-badge status-testing">Testing</span> </td>
                                <td data-search="Attention"> 
                                    <span class="status-badge event-warning">
                                        <i class="fas fa-exclamation-triangle mr-1"></i> Attention
                                    </span> 
                                </td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn edit-survey" data-survey="SUR-004824"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit Icon" width="12"> </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- SURVEY CONFIGURATION EDITOR -->
            <div id="surveyEditor" class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex justify-content-between align-items-center">
                        <div class="section-heading d-flex">
                            <div class="section-icon purple"> <i class="fas fa-poll-h"></i> </div>
                            <div>
                                <h3 class="card-title" id="editorTitle">Configure Survey — Consumer Technology Study</h3>
                                <div class="section-subtitle" id="editorSubtitle"> SUR-004812 • United States • API </div>
                            </div>
                        </div> 
                        <span class="status-badge status-active" id="editorStatus">Live</span> 
                    </div>
                </div>
                <div class="card-body">
                    <!-- TABS -->
                    <ul class="nav nav-tabs survey-tabs" id="surveyTabs" role="tablist">
                        <li class="nav-item"> 
                            <a class="nav-link active" data-toggle="tab" href="#generalTab">General</a> 
                        </li>
                        <li class="nav-item"> 
                            <a class="nav-link" data-toggle="tab" href="#targetingTab">Targeting & Qualifications</a> 
                        </li>
                        <li class="nav-item"> 
                            <a class="nav-link" data-toggle="tab" href="#quotaTab">Quotas</a> 
                        </li>
                        <li class="nav-item"> 
                            <a class="nav-link" data-toggle="tab" href="#urlTab">URLs & Redirects
                            </a> 
                        </li>
                        <li class="nav-item"> 
                            <a class="nav-link" data-toggle="tab" href="#validationTab">Validation</a> 
                        </li>
                    </ul>
                    <div class="tab-content pt-3">

                        <!-- GENERAL -->
                        <div class="tab-pane fade show active" id="generalTab">
                            <div class="row">
                                <div class="col-md-4 form-group">
                                    <label class="form-label"> HBG Survey ID </label>
                                    <input type="text" id="surveyId" class="form-control readonly-field" value="SUR-004812" readonly> 
                                </div>
                                <div class="col-md-4 form-group">
                                    <label class="form-label"> External Survey ID </label>
                                    <input type="text" id="externalSurveyId" class="form-control" value="EXT-US-81128"> 
                                </div>
                                <div class="col-md-4 form-group">
                                    <label class="form-label"> Source </label>
                                    <input type="text" id="surveySource" class="form-control readonly-field" value="API" readonly> 
                                </div>
                                <div class="col-md-6 form-group">
                                    <label class="form-label"> Survey Name <span class="required">*</span> </label>
                                    <input type="text" id="surveyName" class="form-control" value="Consumer Technology Study"> 
                                </div>
                                <div class="col-md-3 form-group">
                                    <label class="form-label"> Country </label>
                                    <select id="surveyCountry" class="form-control select2">
                                        <option selected> United States </option>
                                        <option> United Kingdom </option>
                                        <option> Canada </option>
                                        <option> Australia </option>
                                        <option> Germany </option>
                                        <option> India </option>
                                    </select>
                                </div>
                                <div class="col-md-3 form-group">
                                    <label class="form-label"> Language </label>
                                    <select id="surveyLanguage" class="form-control select2">
                                        <option selected>English</option>
                                        <option>German</option>
                                        <option>French</option>
                                        <option>Hindi</option>
                                    </select>
                                </div>
                                <div class="col-md-3 form-group">
                                    <label class="form-label"> Client CPI </label>
                                    <div class="input-group">
                                        <div class="input-group-prepend"> <span class="input-group-text">$</span> </div>
                                        <input type="number" id="clientCpi" class="form-control" value="4.75" step=".01"> 
                                    </div>
                                </div>
                                <div class="col-md-3 form-group">
                                    <label class="form-label"> Expected LOI </label>
                                    <div class="input-group">
                                        <input type="number" id="surveyLoi" class="form-control" value="11.2" step=".1">
                                        <div class="input-group-append"> <span class="input-group-text">min</span> </div>
                                    </div>
                                </div>
                                <div class="col-md-3 form-group">
                                    <label class="form-label"> Expected IR </label>
                                    <div class="input-group">
                                        <input type="number" id="surveyIr" class="form-control" value="58" step=".1">
                                        <div class="input-group-append"> <span class="input-group-text">%</span> </div>
                                    </div>
                                </div>
                                <div class="col-md-3 form-group">
                                    <label class="form-label"> Required Completes </label>
                                    <input type="number" id="surveyCompletes" class="form-control" value="2500"> 
                                </div>
                                <div class="col-md-4 form-group">
                                    <label class="form-label"> Start Date </label>
                                    <input type="date" id="surveyStartDate" class="form-control" value="2026-09-12"> 
                                </div>
                                <div class="col-md-4 form-group">
                                    <label class="form-label"> End Date </label>
                                    <input type="date" id="surveyEndDate" class="form-control" value="2026-10-18"> 
                                </div>
                                <div class="col-md-4 form-group">
                                    <label class="form-label"> Status </label>
                                    <select id="surveyStatus" class="custom-select">
                                        <option>Draft</option>
                                        <option>Testing</option>
                                        <option>Ready</option>
                                        <option selected>Live</option>
                                        <option>Paused</option>
                                        <option>Closed</option>
                                        <option>Reconciliation</option>
                                        <option>Archived</option>
                                    </select>
                                </div>
                                <div class="col-md-6 form-group">
                                    <label class="form-label"> Device Requirements </label>
                                    <select id="deviceRequirements" class="form-control select2" multiple>
                                        <option selected>Desktop</option>
                                        <option selected>Mobile</option>
                                        <option selected>Tablet</option>
                                    </select>
                                </div>
                                <div class="col-md-6 form-group">
                                    <label class="form-label"> Target Audience </label>
                                    <input type="text" id="targetAudience" class="form-control" value="US adults 18-64 who own or influence technology purchases"> 
                                </div>
                            </div>
                        </div>

                        <!-- TARGETING -->
                        <div class="tab-pane fade" id="targetingTab">
                            <div class="tab-section-head">
                                <div>
                                    <h6>Survey Qualifications</h6>
                                    <p> Standardized HBG qualification requirements applied to this survey. </p>
                                </div>
                                <button type="button" id="addQualification" class="btn btn-light-custom btn-sm"> <i class="fas fa-plus"></i> Add Qualification </button>
                            </div>
                            <div class="table-responsive">
                                <table class="table custom-table" id="qualificationTable">
                                    <thead>
                                        <tr>
                                            <th>Qualification</th>
                                            <th>Category</th>
                                            <th>Condition</th>
                                            <th>Allowed Value</th>
                                            <th>Required</th>
                                            <th>Source</th>
                                            <th></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td>
                                                <div class="table-title"> Age </div>
                                                <div class="sub-value"> QUAL-AGE </div>
                                            </td>
                                            <td> Demographic </td>
                                            <td> Between </td>
                                            <td> 18 – 64 </td>
                                            <td> <span class="status-badge status-active">Yes</span> </td>
                                            <td> Client API </td>
                                            <td><button type="button" class="btn btn-sm action-btn"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit Icon" width="12"> </button></td>
                                        </tr>
                                        <tr>
                                            <td>
                                                <div class="table-title"> Gender </div>
                                                <div class="sub-value"> QUAL-GENDER </div>
                                            </td>
                                            <td> Demographic </td>
                                            <td> In </td>
                                            <td> All </td>
                                            <td> <span class="status-badge status-active">Yes</span> </td>
                                            <td> Client API </td>
                                            <td><button type="button" class="btn btn-sm action-btn"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit Icon" width="12"> </button></td>
                                        </tr>
                                        <tr>
                                            <td>
                                                <div class="table-title"> Device </div>
                                                <div class="sub-value"> QUAL-DEVICE </div>
                                            </td>
                                            <td> Technology </td>
                                            <td> In </td>
                                            <td> Desktop, Mobile, Tablet </td>
                                            <td> <span class="status-badge status-active">Yes</span> </td>
                                            <td> HBG </td>
                                            <td><button type="button" class="btn btn-sm action-btn"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit Icon" width="12"> </button></td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <!-- QUOTAS -->
                        <div class="tab-pane fade" id="quotaTab">
                            <div class="tab-section-head">
                                <div>
                                    <h6>Survey Quotas</h6>
                                    <p> Total, demographic and interlocked quota controls. </p>
                                </div>
                                <button type="button" id="addQuota" class="btn btn-light-custom btn-sm"> <i class="fas fa-plus"></i> Add Quota </button>
                            </div>
                            <div class="table-responsive">
                                <table class="table custom-table">
                                    <thead>
                                        <tr>
                                            <th>Quota</th>
                                            <th>Type</th>
                                            <th>Target</th>
                                            <th>Current</th>
                                            <th>Remaining</th>
                                            <th>Hard / Soft</th>
                                            <th>Status</th>
                                            <th>Last Sync</th>
                                            <th></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td>
                                                <div class="table-title"> Total Completes </div>
                                                <div class="sub-value"> QTA-00412 </div>
                                            </td>
                                            <td>Total</td>
                                            <td>2,500</td>
                                            <td>2,108</td>
                                            <td>392</td>
                                            <td>Hard</td>
                                            <td> <span class="status-badge status-active">Open</span> </td>
                                            <td> 4 min ago </td>
                                            <td>
                                                <button class="btn btn-sm action-btn"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit Icon" width="12"> </button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>
                                                <div class="table-title"> Female 25–44 </div>
                                                <div class="sub-value"> QTA-00413 </div>
                                            </td>
                                            <td>Interlocked</td>
                                            <td>650</td>
                                            <td>608</td>
                                            <td>42</td>
                                            <td>Hard</td>
                                            <td> <span class="status-badge event-warning">Near Full</span> </td>
                                            <td> 4 min ago </td>
                                            <td><button class="btn btn-sm action-btn"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit Icon" width="12"> </button></td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <!-- URL / REDIRECT -->
                        <div class="tab-pane fade" id="urlTab">
                            <div class="row">
                                <div class="col-12 form-group">
                                    <label class="form-label"> Client Survey URL </label>
                                    <div class="input-group">
                                        <input type="text" id="surveyUrl" class="form-control" value="https://survey.client-example.com/start?pid={{transaction_id}}">
                                        <div class="input-group-append">
                                            <button type="button" class="btn btn-outline-theme"> <i class="fas fa-external-link-alt"></i> </button>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-6 form-group">
                                    <label class="form-label"> Entry Parameter </label>
                                    <input type="text" class="form-control" value="pid={{transaction_id}}"> 
                                </div>
                                <div class="col-md-6 form-group">
                                    <label class="form-label"> Test URL </label>
                                    <input type="text" class="form-control" value="https://sandbox.client-example.com/start"> 
                                    </div>
                            </div>
                            <div class="redirect-grid">
                                <div class="redirect-item">
                                    <div class="redirect-icon green"> <i class="fas fa-check"></i> </div>
                                    <div>
                                        <div class="redirect-title"> Complete </div>
                                        <div class="redirect-url"> /redirect/complete </div>
                                    </div>
                                </div>
                                <div class="redirect-item">
                                    <div class="redirect-icon blue"> <i class="fas fa-times"></i> </div>
                                    <div>
                                        <div class="redirect-title"> Terminate </div>
                                        <div class="redirect-url"> /redirect/terminate </div>
                                    </div>
                                </div>
                                <div class="redirect-item">
                                    <div class="redirect-icon orange"> <i class="fas fa-ban"></i> </div>
                                    <div>
                                        <div class="redirect-title"> Quota Full </div>
                                        <div class="redirect-url"> /redirect/quota-full </div>
                                    </div>
                                </div>
                                <div class="redirect-item">
                                    <div class="redirect-icon red"> <i class="fas fa-shield-alt"></i> </div>
                                    <div>
                                        <div class="redirect-title"> Security </div>
                                        <div class="redirect-url"> /redirect/security </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- VALIDATION -->
                        <div class="tab-pane fade" id="validationTab">
                            <div class="readiness-layout">
                                <div class="readiness-score">
                                    <div class="readiness-circle"> 92% </div>
                                    <div class="readiness-label"> Configuration Complete </div>
                                </div>
                                <div class="readiness-checks">
                                    <div class="validation-row success"> 
                                        <i class="fas fa-check-circle"></i>
                                        <div> 
                                            <strong>General configuration</strong> 
                                            <span>Required survey fields are configured.</span> 
                                        </div>
                                    </div>
                                    <div class="validation-row success"> 
                                        <i class="fas fa-check-circle"></i>
                                        <div> 
                                            <strong>Qualifications</strong> 
                                            <span>8 qualification rules validated.</span> 
                                        </div>
                                    </div>
                                    <div class="validation-row success"> 
                                        <i class="fas fa-check-circle"></i>
                                        <div> 
                                            <strong>Quotas</strong> 
                                            <span>12 active quotas configured.</span> 
                                        </div>
                                    </div>
                                    <div class="validation-row success"> 
                                        <i class="fas fa-check-circle"></i>
                                        <div> <strong>Supplier eligibility</strong> 
                                        <span>4 suppliers currently allocated.</span> 
                                    </div>
                                    </div>
                                    <div class="validation-row warning"> 
                                        <i class="fas fa-exclamation-triangle"></i>
                                        <div> 
                                            <strong>Test transaction</strong> 
                                            <span>Last pre-launch validation was 7 days ago.</span> 
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>

                <!-- SAVE -->
                <div class="card-footer bg-white">
                    <div class="d-flex justify-content-between align-items-center"> 
                        <span class="text-muted" style="font-size:10px;"><i class="fas fa-history mr-1"></i> Survey configuration changes are retained in version and audit history.</span>
                        <div>
                            <button type="button" id="discardSurveyChanges" class="btn btn-light-custom btn-sm mr-1"> Discard </button>
                            <button type="button" id="saveSurvey" class="btn btn-primary border-radius btn-sm"> <i class="far fa-save"></i> Save Survey </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- ADD SURVEY MODAL -->
    <div class="modal fade" id="addSurveyModal" tabindex="-1">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Add Survey</h5>
                        <div class="modal-subtitle"> Create a new survey under PRJ-2026-000184 </div>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="row">
                        <div class="col-md-8 form-group">
                            <label class="form-label"> Survey Name <span class="required">*</span> </label>
                            <input type="text" id="newSurveyName" class="form-control" placeholder="Enter survey name"> 
                        </div>
                        <div class="col-md-4 form-group">
                            <label class="form-label"> Creation Method </label>
                            <select id="newSurveyMethod" class="custom-select">
                                <option selected>Manual</option>
                                <option>Clone Existing</option>
                                <option>Template</option>
                            </select>
                        </div>
                        <div class="col-md-4 form-group">
                            <label class="form-label"> Country </label>
                            <select class="custom-select">
                                <option selected>United States</option>
                                <option>United Kingdom</option>
                                <option>Canada</option>
                                <option>Australia</option>
                                <option>Germany</option>
                                <option>India</option>
                            </select>
                        </div>
                        <div class="col-md-4 form-group">
                            <label class="form-label"> Language </label>
                            <select class="custom-select">
                                <option selected>English</option>
                                <option>German</option>
                                <option>French</option>
                                <option>Hindi</option>
                            </select>
                        </div>
                        <div class="col-md-4 form-group">
                            <label class="form-label"> Required Completes </label>
                            <input type="number" class="form-control" placeholder="e.g. 1000"> 
                        </div>
                    </div>
                    <div class="info-message"> <i class="fas fa-info-circle"></i> After creation, configure qualifications, quotas, survey URLs, supplier allocation and fieldwork validation before activating the survey. </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="button" id="createSurvey" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-plus"></i> Create Survey </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(document).ready(function() {
            /* =====================================================
            DATATABLE
            ====================================================== */
            var surveyTable = $('#surveySetupTable').DataTable({
                pageLength: 5,
                lengthChange: false,
                autoWidth: false,
                scrollX: true,
                order: [
                    [0, 'asc']
                ],
                columnDefs: [{
                    targets: 12,
                    orderable: false,
                    searchable: false
                }],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    lengthMenu: 'Show _MENU_ surveys',
                    info: 'Showing _START_ to _END_ of _TOTAL_ surveys',
                    zeroRecords: 'No matching surveys found',
                    paginate: {
                        previous: 'Previous',
                        next: 'Next'
                    }
                }
            });
            /* SEARCH */
            $('#surveySearch').on('keyup', function() {
                surveyTable.search(this.value).draw();
            });
            $('#surveySearchBtn').on('click', function() {
                surveyTable.search($('#surveySearch').val()).draw();
            });
            /* STATUS - column 10 */
            $('#surveyStatusFilter').on('change', function() {
                surveyTable.column(10).search($(this).val()).draw();
            });
            /* SOURCE - column 9 */
            $('#surveySourceFilter').on('change', function() {
                surveyTable.column(9).search($(this).val()).draw();
            });
            /* READINESS - column 11 */
            $('#readinessFilter').on('change', function() {
                surveyTable.column(11).search($(this).val()).draw();
            });
            /* =====================================================
            ADD SURVEY
            ====================================================== */
            $('#openAddSurvey').on('click', function() {
                $('#addSurveyModal').modal('show');
            });
            $('#createSurvey').on('click', function() {
                var name = $.trim($('#newSurveyName').val());
                if(!name) {
                    $('#newSurveyName').addClass('is-invalid');
                    return;
                }
                $('#newSurveyName').removeClass('is-invalid');
                /*
                * Replace with backend creation request.
                */
                alert('Survey creation validated and ready for backend submission.');
                $('#addSurveyModal').modal('hide');
            });
            /* =====================================================
            EDIT SURVEY SELECTION

            Example UI behavior for static prototype.
            ====================================================== */
            $('.edit-survey').on('click', function() {
                var id = $(this).data('survey');
                /*
                * In production, load survey from API/database.
                */
                if(id === 'SUR-004819') {
                    $('#editorTitle').text('Configure Survey — Smart Home Adoption');
                    $('#editorSubtitle').text('SUR-004819 • United States • API');
                    $('#surveyId').val('SUR-004819');
                    $('#surveyName').val('Smart Home Adoption');
                    $('#externalSurveyId').val('EXT-US-81142');
                    $('#clientCpi').val('5.20');
                    $('#surveyLoi').val('13.1');
                    $('#surveyIr').val('52');
                    $('#surveyCompletes').val('1500');
                    $('#surveyStatus').val('Live');
                    $('#editorStatus').removeClass('event-warning status-testing').addClass('status-active').text('Live');
                }
                if(id === 'SUR-004824') {
                    $('#editorTitle').text('Configure Survey — Emerging Technology Wave');
                    $('#editorSubtitle').text('SUR-004824 • United States • Manual');
                    $('#surveyId').val('SUR-004824');
                    $('#surveyName').val('Emerging Technology Wave');
                    $('#externalSurveyId').val('');
                    $('#surveySource').val('Manual');
                    $('#clientCpi').val('6.10');
                    $('#surveyLoi').val('12.5');
                    $('#surveyIr').val('54');
                    $('#surveyCompletes').val('1000');
                    $('#surveyStatus').val('Testing');
                    $('#editorStatus').removeClass('status-active').addClass('status-testing').text('Testing');
                }
                $('html, body').animate({
                    scrollTop: $('#surveyEditor').offset().top - 70
                }, 300);
            });
            /* =====================================================
            SAVE SURVEY
            ====================================================== */
            $('#saveSurvey').on('click', function() {
                if(!$.trim($('#surveyName').val())) {
                    $('#surveyName').addClass('is-invalid');
                    return;
                }
                $('#surveyName').removeClass('is-invalid');
                /*
                * Replace with AJAX/backend save.
                */
                alert('Survey configuration validated and ready to save.');
            });
            /* =====================================================
            DISCARD
            ====================================================== */
            $('#discardSurveyChanges').on('click', function() {
                if(confirm('Discard unsaved survey changes?')) {
                    window.location.reload();
                }
            });
            /* =====================================================
            PLACEHOLDER ACTIONS
            ====================================================== */
            $('#addQualification').on('click', function() {
                alert('Open qualification selector / configuration modal.');
            });
            $('#addQuota').on('click', function() {
                alert('Open quota configuration modal.');
            });
        });
    </script>

<?php include("../footer.php") ?>