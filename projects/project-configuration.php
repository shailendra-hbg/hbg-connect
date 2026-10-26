<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <!-- CONTENT HEADER -->
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Project Configuration</h3> </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>dashboard.php">Home</a> </li>
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>projects/projects.php">Projects</a> </li>
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>projects/project-details.php?id=PRJ-2026-000184">PRJ-2026-000184</a> </li>
                        <li class="breadcrumb-item active">Configuration</li>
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
                            <div class="client-meta"> PRJ-2026-000184 • Insight Research Group • United States • 3 Surveys • API Source </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <a href="<?php echo $base_url; ?>projects/project-details.php?id=PRJ-2026-000184" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-arrow-left"></i> Project Details </a>
                        <button type="button" id="saveConfigurationTop" class="btn btn-primary border-radius btn-sm"> <i class="far fa-save"></i> Save Changes </button>
                    </div>
                </div>
            </div>
            
            <!-- CONFIGURATION NOTICE -->
            <div class="alert alert-warning d-flex align-items-start config-notice" role="alert">
                <div class="config-notice-icon mr-2"> <i class="fas fa-info-circle"></i> </div>
                <div>
                    <div class="config-notice-title"> Live Project Configuration </div>
                    <div class="config-notice-text"> This project is currently Live. Configuration changes may affect active surveys, routing, delivery and reporting. Material changes are recorded in the project audit history. </div>
                </div>
            </div>
            
            <form id="configurationForm">
                <div class="row">
                    <!-- LEFT / MAIN CONFIGURATION -->
                    <div class="col-xl-8">
                        <!-- GENERAL -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon"> <i class="fas fa-briefcase"></i> </div>
                                    <div>
                                        <h3 class="card-title">General Configuration</h3>
                                        <div class="section-subtitle"> Core project identification and client association </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-6 form-group">
                                        <label class="form-label"> HBG Project ID </label>
                                        <input type="text" class="form-control readonly-field" value="PRJ-2026-000184" readonly> <small class="form-help">
                                            HBG-controlled immutable identifier.
                                        </small> 
                                    </div>
                                    <div class="col-md-6 form-group">
                                        <label class="form-label"> External Client Project ID </label>
                                        <input type="text" id="externalProjectId" class="form-control" value="IRG-CTQ4-78412"> 
                                    </div>
                                    <div class="col-md-7 form-group">
                                        <label class="form-label"> Project Name <span class="required">*</span> </label>
                                        <input type="text" id="projectName" class="form-control" value="Consumer Technology Q4" required> 
                                    </div>
                                    <div class="col-md-5 form-group">
                                        <label class="form-label"> Project Type <span class="required">*</span> </label>
                                        <select id="projectType" class="custom-select" required>
                                            <option selected>Consumer Research</option>
                                            <option>B2B Research</option>
                                            <option>Healthcare</option>
                                            <option>Brand Tracking</option>
                                            <option>Ad Hoc</option>
                                            <option>Other</option>
                                        </select>
                                    </div>
                                    <div class="col-md-6 form-group">
                                        <label class="form-label"> Client </label>
                                        <select id="client" class="form-control select2">
                                            <option selected> Insight Research Group </option>
                                            <option> Global Consumer Insights </option>
                                            <option> NorthStar Research </option>
                                            <option> MarketEdge Analytics </option>
                                        </select> 
                                        <small class="form-help warning-help">
                                            Changing the client of a live project should
                                            require controlled approval.
                                        </small> 
                                    </div>
                                    <div class="col-md-6 form-group">
                                        <label class="form-label"> Created Source </label>
                                        <input type="text" class="form-control readonly-field" value="API" readonly> <small class="form-help">
                                            Original record source is preserved.
                                        </small> 
                                    </div>
                                    <div class="col-12 form-group mb-0">
                                        <label class="form-label"> Project Description </label>
                                        <textarea id="projectDescription" class="form-control textarea-control" rows="4">Multi-wave consumer technology research measuring device ownership, purchase consideration, brand preferences and emerging technology adoption among US consumers.</textarea>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <!-- MARKETS / TIMELINE -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="fas fa-globe-americas"></i> </div>
                                    <div>
                                        <h3 class="card-title">Markets & Timeline</h3>
                                        <div class="section-subtitle"> Project geography and lifecycle dates </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-6 form-group">
                                        <label class="form-label"> Countries <span class="required">*</span> </label>
                                        <select id="countries" class="form-control select2" multiple required>
                                            <option selected>United States</option>
                                            <option>United Kingdom</option>
                                            <option>Canada</option>
                                            <option>Australia</option>
                                            <option>Germany</option>
                                            <option>France</option>
                                            <option>India</option>
                                        </select>
                                    </div>
                                    <div class="col-md-6 form-group">
                                        <label class="form-label"> Languages </label>
                                        <select id="languages" class="form-control select2" multiple>
                                            <option selected>English</option>
                                            <option>German</option>
                                            <option>French</option>
                                            <option>Spanish</option>
                                            <option>Hindi</option>
                                        </select>
                                    </div>
                                    <div class="col-md-6 form-group">
                                        <label class="form-label"> Start Date </label>
                                        <input type="date" id="startDate" class="form-control" value="2026-09-12"> 
                                    </div>
                                    <div class="col-md-6 form-group">
                                        <label class="form-label"> End Date </label>
                                        <input type="date" id="endDate" class="form-control" value="2026-10-18"> 
                                    </div>
                                </div>
                                <div class="alert alert-warning d-flex align-items-start config-notice" role="alert">
                                    <i class="fas fa-exclamation-triangle mr-2"></i> Removing a market from a live project may affect linked surveys and supplier allocations. Existing transaction history must remain unchanged.
                                </div>
                            </div>
                        </div>
                        <!-- DELIVERY DEFAULTS -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon orange"> <i class="fas fa-bullseye"></i> </div>
                                    <div>
                                        <h3 class="card-title">Delivery Requirements</h3>
                                        <div class="section-subtitle"> Project-level sample and performance expectations </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-4 form-group">
                                        <label class="form-label"> Required Completes </label>
                                        <input type="number" id="requiredCompletes" class="form-control" min="0" value="5000"> </div>
                                    <div class="col-md-4 form-group">
                                        <label class="form-label"> Expected IR </label>
                                        <div class="input-group">
                                            <input type="number" id="expectedIR" class="form-control" value="56" step=".1" min="0" max="100">
                                            <div class="input-group-append"> <span class="input-group-text">%</span> </div>
                                        </div>
                                    </div>
                                    <div class="col-md-4 form-group">
                                        <label class="form-label"> Expected LOI </label>
                                        <div class="input-group">
                                            <input type="number" id="expectedLOI" class="form-control" value="12.1" step=".1" min="0">
                                            <div class="input-group-append"> <span class="input-group-text">min</span> </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="alert alert-info d-flex align-items-start config-notice" role="alert">
                                    <i class="fas fa-info-circle mr-2"></i> These values represent project-level expectations. Individual surveys may define their own CPI, LOI, IR, required completes, targeting and quotas.
                                </div>
                            </div>
                        </div>
                        <!-- OWNERSHIP -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon purple"> <i class="fas fa-users"></i> </div>
                                    <div>
                                        <h3 class="card-title">Team & Ownership</h3>
                                        <div class="section-subtitle"> Responsibility for project delivery </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-6 form-group">
                                        <label class="form-label"> Project Manager <span class="required">*</span> </label>
                                        <select id="projectManager" class="form-control select2">
                                            <option selected>Alex Morgan</option>
                                            <option>Sarah Jones</option>
                                            <option>Daniel Kim</option>
                                            <option>Riya Patel</option>
                                            <option>Laura Chen</option>
                                        </select>
                                    </div>
                                    <div class="col-md-6 form-group">
                                        <label class="form-label"> Account Owner </label>
                                        <select id="accountOwner" class="form-control select2">
                                            <option selected>Michael Reed</option>
                                            <option>Emma Thompson</option>
                                            <option>David Parker</option>
                                        </select>
                                    </div>
                                    <div class="col-md-4 form-group">
                                        <label class="form-label"> Supply Owner </label>
                                        <select id="supplyOwner" class="form-control select2">
                                            <option selected>James Wilson</option>
                                            <option>Olivia Carter</option>
                                        </select>
                                    </div>
                                    <div class="col-md-4 form-group">
                                        <label class="form-label"> API Owner </label>
                                        <select id="apiOwner" class="form-control select2">
                                            <option selected>Ryan Brooks</option>
                                            <option>Maya Singh</option>
                                        </select>
                                    </div>
                                    <div class="col-md-4 form-group">
                                        <label class="form-label"> Quality Owner </label>
                                        <select id="qualityOwner" class="form-control select2">
                                            <option selected>Sophia Clark</option>
                                            <option>Chris Taylor</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <!-- COMMERCIAL DEFAULT -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon orange"> <i class="fas fa-dollar-sign"></i> </div>
                                    <div>
                                        <h3 class="card-title">Commercial Configuration</h3>
                                        <div class="section-subtitle"> Project-level financial planning </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-4 form-group">
                                        <label class="form-label"> Currency </label>
                                        <select id="currency" class="custom-select">
                                            <option selected>USD</option>
                                            <option>GBP</option>
                                            <option>EUR</option>
                                            <option>CAD</option>
                                            <option>AUD</option>
                                        </select>
                                    </div>
                                    <div class="col-md-4 form-group">
                                        <label class="form-label"> Estimated Revenue </label>
                                        <div class="input-group">
                                            <div class="input-group-prepend"> <span class="input-group-text">$</span> </div>
                                            <input type="number" id="estimatedRevenue" class="form-control" value="42800" min="0" step=".01"> 
                                        </div>
                                    </div>
                                    <div class="col-md-4 form-group">
                                        <label class="form-label"> Minimum Target Margin </label>
                                        <div class="input-group">
                                            <input type="number" id="targetMargin" class="form-control" value="25" min="0" max="100" step=".1">
                                            <div class="input-group-append"> <span class="input-group-text">%</span> </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="commercial-note"> Project-level commercial values are planning controls. Transaction-level client revenue, supplier cost and margin should remain historically preserved for reconciliation. </div>
                            </div>
                        </div>
                    </div>

                    <!-- RIGHT CONFIGURATION -->
                    <div class="col-xl-4">
                        <!-- LIFECYCLE -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="fas fa-toggle-on"></i> </div>
                                    <div>
                                        <h3 class="card-title">Lifecycle</h3>
                                        <div class="section-subtitle"> Project status and availability </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="form-group">
                                    <label class="form-label"> Project Status </label>
                                    <select id="projectStatus" class="custom-select">
                                        <option>Draft</option>
                                        <option>Setup</option>
                                        <option selected>Live</option>
                                        <option>Paused</option>
                                        <option>Closed</option>
                                        <option>Reconciliation</option>
                                        <option>Archived</option>
                                    </select>
                                </div>
                                <div id="statusImpact" class="status-impact">
                                    <div class="status-impact-title"> Current Status: Live </div>
                                    <div class="status-impact-text"> Live projects may contain active surveys and receive traffic through configured supplier allocations. </div>
                                </div>
                                <div class="form-group mt-3 mb-0">
                                    <label class="form-label"> Change Reason </label>
                                    <textarea id="statusReason" class="form-control textarea-control" rows="3" placeholder="Required when changing project status"></textarea>
                                </div>
                            </div>
                        </div>
                        <!-- API SYNC -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon"> <i class="fas fa-sync-alt"></i> </div>
                                    <div>
                                        <h3 class="card-title">
                                            API Synchronization
                                        </h3>
                                        <div class="section-subtitle"> External source behavior </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="setting-row">
                                    <div>
                                        <div class="setting-title"> Project Synchronization </div>
                                        <div class="setting-text"> Accept updates from client API </div>
                                    </div>
                                    <div class="custom-control custom-switch">
                                        <input type="checkbox" class="custom-control-input" id="projectSync" checked>
                                        <label class="custom-control-label" for="projectSync"></label>
                                    </div>
                                </div>
                                <div class="setting-row">
                                    <div>
                                        <div class="setting-title"> Survey Synchronization </div>
                                        <div class="setting-text"> Synchronize linked surveys </div>
                                    </div>
                                    <div class="custom-control custom-switch">
                                        <input type="checkbox" class="custom-control-input" id="surveySync" checked>
                                        <label class="custom-control-label" for="surveySync"></label>
                                    </div>
                                </div>
                                <div class="setting-row">
                                    <div>
                                        <div class="setting-title"> Commercial Auto-Update </div>
                                        <div class="setting-text"> Accept commercial changes automatically </div>
                                    </div>
                                    <div class="custom-control custom-switch">
                                        <input type="checkbox" class="custom-control-input" id="commercialSync">
                                        <label class="custom-control-label" for="commercialSync"></label>
                                    </div>
                                </div>
                                <div class="setting-row">
                                    <div>
                                        <div class="setting-title"> Status Auto-Update </div>
                                        <div class="setting-text"> Accept client lifecycle changes </div>
                                    </div>
                                    <div class="custom-control custom-switch">
                                        <input type="checkbox" class="custom-control-input" id="statusSync" checked>
                                        <label class="custom-control-label" for="statusSync"></label>
                                    </div>
                                </div>
                                <div class="sync-info mt-3">
                                    <div> <span>Last Successful Sync</span> <strong>8 minutes ago</strong> </div>
                                    <div> <span>Integration</span> <strong>INT-000041</strong> </div>
                                    <div> <span>Sync Status</span> <strong class="positive">Healthy</strong> </div>
                                </div>
                            </div>
                        </div>
                        <!-- CHANGE GOVERNANCE -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon purple"> <i class="fas fa-shield-alt"></i> </div>
                                    <div>
                                        <h3 class="card-title">
                                            Change Governance
                                        </h3>
                                        <div class="section-subtitle"> Controls for live configuration </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="governance-row">
                                    <div class="governance-icon"> <i class="fas fa-history"></i> </div>
                                    <div>
                                        <div class="governance-title"> Change History </div>
                                        <div class="governance-text"> Previous and new values retained </div>
                                    </div>
                                </div>
                                <div class="governance-row">
                                    <div class="governance-icon"> <i class="fas fa-user"></i> </div>
                                    <div>
                                        <div class="governance-title"> User Attribution </div>
                                        <div class="governance-text"> User or system actor recorded </div>
                                    </div>
                                </div>
                                <div class="governance-row">
                                    <div class="governance-icon"> <i class="fas fa-clock"></i> </div>
                                    <div>
                                        <div class="governance-title"> Effective Dating </div>
                                        <div class="governance-text"> Commercial changes preserve history </div>
                                    </div>
                                </div>
                                <div class="governance-row">
                                    <div class="governance-icon"> <i class="fas fa-lock"></i> </div>
                                    <div>
                                        <div class="governance-title"> Audit Protection </div>
                                        <div class="governance-text"> Audit records are not editable </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <!-- RELATED CONFIG -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon orange"> <i class="fas fa-link"></i> </div>
                                    <div>
                                        <h3 class="card-title">Related Configuration</h3>
                                        <div class="section-subtitle"> Continue project setup </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body p-0">
                                <a href="<?php echo $base_url; ?>projects/survey-setup.php?id=PRJ-2026-000184" class="related-link"> 
                                    <span><i class="fas fa-poll"></i> Survey Setup</span> 
                                    <i class="fas fa-chevron-right"></i> 
                                </a>
                                <a href="<?php echo $base_url; ?>projects/supplier-allocation.php?id=PRJ-2026-000184" class="related-link"> 
                                    <span><i class="fas fa-random"></i> Supplier Allocation</span> 
                                    <i class="fas fa-chevron-right"></i> 
                                </a>
                                <a href="<?php echo $base_url; ?>projects/project-reports.php?id=PRJ-2026-000184" class="related-link"> 
                                    <span><i class="fas fa-chart-bar"></i> Project Reports</span> 
                                    <i class="fas fa-chevron-right"></i> 
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- SAVE BAR -->
                <div class="footer-actions card payslip-card p-3">
                    <div class="d-flex justify-content-between align-items-center">
                        <a href="<?php echo $base_url; ?>projects/projects.php" class="btn btn-outline-primary"><i class="fas fa-arrow-left"></i> Cancel</a>
                        <div>
                            <button type="button" id="resetConfiguration" class="btn btn-warning btn-sm mr-2">
                                <i class="fas fa-undo"></i> Reset
                            </button>
                            <button type="submit" class="btn btn-primary btn-sm">
                                <i class="far fa-save"></i> Save
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    </div>
    
    <script>
        $(document).ready(function() {
            /* Store initial status to detect lifecycle change. */
            var originalStatus = $('#projectStatus').val();
            /* =====================================================
            STATUS EXPLANATIONS
            ====================================================== */
            var statusContent = {
                'Draft': {
                    title: 'Current Status: Draft',
                    text: 'Project configuration can be prepared without allowing fieldwork.'
                },
                'Setup': {
                    title: 'Current Status: Setup',
                    text: 'Survey setup, targeting, quotas and supply configuration may be prepared.'
                },
                'Live': {
                    title: 'Current Status: Live',
                    text: 'Live projects may contain active surveys and receive traffic through configured supplier allocations.'
                },
                'Paused': {
                    title: 'Impact: Pause Project',
                    text: 'Pausing the project may prevent new traffic from entering linked live surveys.'
                },
                'Closed': {
                    title: 'Impact: Close Project',
                    text: 'Closing indicates fieldwork is complete. Historical transactions remain preserved.'
                },
                'Reconciliation': {
                    title: 'Current Status: Reconciliation',
                    text: 'Project delivery is complete and commercial records are being reconciled.'
                },
                'Archived': {
                    title: 'Impact: Archive Project',
                    text: 'Archived projects remain available for historical reporting and audit purposes.'
                }
            };
            $('#projectStatus').on('change', function() {
                var status = $(this).val();
                var content = statusContent[status];
                $('#statusImpact .status-impact-title').text(content.title);
                $('#statusImpact .status-impact-text').text(content.text);
                /*
                * Require status change explanation only when
                * status differs from current database value.
                */
                if(status !== originalStatus) {
                    $('#statusReason').addClass('status-reason-required').attr('placeholder', 'Required: explain the project status change');
                } else {
                    $('#statusReason').removeClass('status-reason-required').attr('placeholder', 'Required when changing project status');
                }
            });
            /* =====================================================
            END DATE VALIDATION
            ====================================================== */
            function validateDates() {
                var start = $('#startDate').val();
                var end = $('#endDate').val();
                $('#startDate, #endDate').removeClass('is-invalid');
                if(start && end && end < start) {
                    $('#endDate').addClass('is-invalid');
                    return false;
                }
                return true;
            }
            $('#startDate, #endDate').on('change', validateDates);
            /* =====================================================
            VALIDATION
            ====================================================== */
            function validateConfiguration() {
                var valid = true;
                $('.is-invalid').removeClass('is-invalid');
                if(!$.trim($('#projectName').val())) {
                    $('#projectName').addClass('is-invalid');
                    valid = false;
                }
                if(!$('#countries').val() || $('#countries').val().length === 0) {
                    $('#countries').next('.select2').find('.select2-selection').css('border-color', '#dc5964');
                    valid = false;
                }
                if(!validateDates()) {
                    valid = false;
                }
                /*
                * Status changes require a reason.
                */
                if($('#projectStatus').val() !== originalStatus && !$.trim($('#statusReason').val())) {
                    $('#statusReason').addClass('is-invalid');
                    valid = false;
                }
                return valid;
            }
            $('.select2').on('change', function() {
                $(this).next('.select2').find('.select2-selection').css('border-color', '');
            });
            /* =====================================================
            SAVE
            ====================================================== */
            $('#configurationForm').on('submit', function(e) {
                e.preventDefault();
                if(!validateConfiguration()) {
                    var target = $('.is-invalid').first();
                    if(target.length) {
                        $('html, body').animate({
                            scrollTop: target.offset().top - 120
                        }, 300);
                    }
                    return;
                }
                /*
                * Replace with backend AJAX/form submission.
                */
                alert('Project configuration validated and ready to save.');
            });
            $('#saveConfigurationTop').on('click', function() {
                $('#configurationForm').trigger('submit');
            });
            /* =====================================================
            RESET
            ====================================================== */
            $('#resetConfiguration').on('click', function() {
                if(!confirm('Reset unsaved configuration changes?')) {
                    return;
                }
                document.getElementById('configurationForm').reset();
                $('.select2').trigger('change');
                $('#projectStatus').trigger('change');
                $('.is-invalid').removeClass('is-invalid');
            });
        });
    </script>

<?php include("../footer.php") ?>