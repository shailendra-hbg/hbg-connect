<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <!-- CONTENT HEADER -->
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Create Project</h3> 
                </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>dashboard.php">Home</a> </li>
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>projects/projects.php">Projects</a> </li>
                        <li class="breadcrumb-item active">Create Project</li>
                    </ol>
                </div>
            </div>
        </section>

        <div class="content">
            <form id="projectForm">
                <div class="row">
                    <div class="col-xl-8">
                        <!-- BASIC INFORMATION -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon"> <i class="fas fa-briefcase"></i> </div>
                                    <div>
                                        <h3 class="card-title">Project Details</h3>
                                        <div class="section-subtitle"> Core project identity and client association </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label class="form-label"> Client <span class="required">*</span> </label>
                                            <select id="client" class="form-control select2" required>
                                                <option value="">Select Client</option>
                                                <option value="CL-000142">Insight Research Group</option>
                                                <option value="CL-000118">Global Consumer Insights</option>
                                                <option value="CL-000091">NorthStar Research</option>
                                                <option value="CL-000156">MarketEdge Analytics</option>
                                                <option value="CL-000164">Digital Research Co</option>
                                            </select> 
                                            <small class="form-help">
                                                Demand partner responsible for the project.
                                            </small> 
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label class="form-label"> External Client Project ID </label>
                                            <input type="text" class="form-control" id="externalProjectId" placeholder="e.g. EXT-PRJ-78412"> 
                                            <small class="form-help">
                                                Optional client-side project reference.
                                            </small> 
                                        </div>
                                    </div>
                                    <div class="col-md-8">
                                        <div class="form-group">
                                            <label class="form-label"> Project Name <span class="required">*</span> </label>
                                            <input type="text" class="form-control" id="projectName" placeholder="Enter project name" required> 
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label class="form-label"> Project Type <span class="required">*</span> </label>
                                            <select id="projectType" class="custom-select" required>
                                                <option value="">Select Type</option>
                                                <option>Consumer Research</option>
                                                <option>B2B Research</option>
                                                <option>Healthcare</option>
                                                <option>Brand Tracking</option>
                                                <option>Ad Hoc</option>
                                                <option>Other</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-12 form-group mb-0">
                                        <label class="form-label"> Project Description </label>
                                        <textarea id="description" class="form-control textarea-control" rows="4" placeholder="Enter project purpose, scope or operational notes..."></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <!-- MARKET & DATES -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="fas fa-globe-americas"></i> </div>
                                    <div>
                                        <h3 class="card-title">Markets & Timeline</h3>
                                        <div class="section-subtitle"> Project geography, languages and fieldwork period </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label class="form-label"> Countries <span class="required">*</span> </label>
                                            <select id="countries" class="form-control select2" multiple required>
                                                <option>United States</option>
                                                <option>United Kingdom</option>
                                                <option>Canada</option>
                                                <option>Australia</option>
                                                <option>Germany</option>
                                                <option>France</option>
                                                <option>India</option>
                                                <option>Singapore</option>
                                            </select> 
                                            <small class="form-help">
                                                A project may contain surveys across multiple markets.
                                            </small> 
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label class="form-label"> Languages </label>
                                            <select id="languages" class="form-control select2" multiple>
                                                <option>English</option>
                                                <option>German</option>
                                                <option>French</option>
                                                <option>Hindi</option>
                                                <option>Spanish</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label class="form-label"> Start Date <span class="required">*</span> </label>
                                            <input type="date" id="startDate" class="form-control" required> 
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label class="form-label"> End Date <span class="required">*</span> </label>
                                            <input type="date" id="endDate" class="form-control" required> 
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <!-- DELIVERY -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon orange"> <i class="fas fa-chart-line"></i> </div>
                                    <div>
                                        <h3 class="card-title">Delivery Requirements</h3>
                                        <div class="section-subtitle"> Initial sample and research specifications </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label class="form-label"> Required Completes </label>
                                            <input type="number" id="requiredCompletes" min="0" class="form-control" placeholder="e.g. 5000"> 
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label class="form-label"> Expected IR </label>
                                            <div class="input-group">
                                                <input type="number" id="expectedIr" min="0" max="100" step=".1" class="form-control" placeholder="e.g. 55">
                                                <div class="input-group-append"> <span class="input-group-text">%</span> </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label class="form-label"> Expected LOI </label>
                                            <div class="input-group">
                                                <input type="number" id="expectedLoi" min="0" step=".1" class="form-control" placeholder="e.g. 12">
                                                <div class="input-group-append"> <span class="input-group-text">min</span> </div>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-12">
                                        <div class="alert alert-warning">
                                            <div><i class="fas fa-exclamation-triangle mr-1"></i> Detailed qualifications, quotas, survey CPI/LOI/IR, supplier allocation and routing are configured at Survey Setup after the project is created.</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <!-- COMMERCIAL -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon orange"> <i class="fas fa-dollar-sign"></i> </div>
                                    <div>
                                        <h3 class="card-title">Commercial Overview</h3>
                                        <div class="section-subtitle"> Project-level commercial planning information </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label class="form-label"> Currency <span class="required">*</span> </label>
                                            <select id="currency" class="custom-select" required>
                                                <option value="USD">USD — US Dollar</option>
                                                <option value="GBP">GBP — Pound Sterling</option>
                                                <option value="EUR">EUR — Euro</option>
                                                <option value="CAD">CAD — Canadian Dollar</option>
                                                <option value="AUD">AUD — Australian Dollar</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label class="form-label"> Estimated Revenue </label>
                                            <div class="input-group">
                                                <div class="input-group-prepend"> 
                                                    <span class="input-group-text">$</span> 
                                                </div>
                                                <input type="number" id="estimatedRevenue" min="0" step=".01" class="form-control" placeholder="0.00"> 
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label class="form-label"> Commercial Notes </label>
                                            <input type="text" id="commercialNotes" class="form-control" placeholder="Optional reference"> 
                                        </div>
                                    </div>
                                </div>
                                <div class="commercial-warning"> Project-level revenue is an estimate. Client CPI, supplier CPI, cost and final margin should be preserved at the applicable survey/transaction level for financial traceability. </div>
                            </div>
                        </div>
                        <!-- TEAM -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon purple"> <i class="fas fa-users"></i> </div>
                                    <div>
                                        <h3 class="card-title">Team & Ownership</h3>
                                        <div class="section-subtitle"> Operational ownership of project delivery </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label class="form-label"> Project Manager <span class="required">*</span> </label>
                                            <select id="projectManager" class="form-control select2" required>
                                                <option value="">Select Project Manager</option>
                                                <option>Alex Morgan</option>
                                                <option>Sarah Jones</option>
                                                <option>Daniel Kim</option>
                                                <option>Riya Patel</option>
                                                <option>Laura Chen</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label class="form-label"> Account Owner </label>
                                            <select id="accountOwner" class="form-control select2">
                                                <option value="">Select Account Owner</option>
                                                <option>Michael Reed</option>
                                                <option>Emma Thompson</option>
                                                <option>David Parker</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label class="form-label"> Supply Owner </label>
                                            <select id="supplyOwner" class="form-control select2">
                                                <option value="">Select</option>
                                                <option>James Wilson</option>
                                                <option>Olivia Carter</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label class="form-label"> API Owner </label>
                                            <select id="apiOwner" class="form-control select2">
                                                <option value="">Select</option>
                                                <option>Ryan Brooks</option>
                                                <option>Maya Singh</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label class="form-label"> Quality Owner </label>
                                            <select id="qualityOwner" class="form-control select2">
                                                <option value="">Select</option>
                                                <option>Sophia Clark</option>
                                                <option>Chris Taylor</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <!-- =========================================
                        RIGHT COLUMN
                    ========================================== -->
                    <div class="col-xl-4">
                        <!-- PROJECT CONTROL -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="fas fa-sliders-h"></i> </div>
                                    <div>
                                        <h3 class="card-title">Project Control</h3>
                                        <div class="section-subtitle"> Initial lifecycle settings </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="form-group">
                                    <label class="form-label"> Project Status </label>
                                    <select id="projectStatus" class="custom-select">
                                        <option value="Draft" selected>Draft</option>
                                        <option value="Setup">Setup</option>
                                    </select> 
                                    <small class="form-help">
                                        New projects should normally begin as Draft or Setup.
                                    </small> 
                                </div>
                                <div class="form-group">
                                    <label class="form-label"> Created Source </label>
                                    <input type="text" class="form-control" value="Manual" readonly> 
                                    <small class="form-help">
                                        Automatically assigned for this creation workflow.
                                    </small> 
                                </div>
                                <div class="form-group">
                                    <label class="form-label"> HBG Project ID </label>
                                    <div class="generated-id"> Generated after save </div> 
                                    <small class="form-help">
                                        Example: PRJ-2026-000191
                                    </small> 
                                </div>
                            </div>
                        </div>
                        <!-- WORKFLOW -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon"> <i class="fas fa-project-diagram"></i> </div>
                                    <div>
                                        <h3 class="card-title">Next Steps</h3>
                                        <div class="section-subtitle"> Project setup workflow </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="workflow-step current">
                                    <div class="workflow-number">1</div>
                                    <div>
                                        <div class="workflow-title"> Create Project </div>
                                        <div class="workflow-text"> Core project record </div>
                                    </div>
                                </div>
                                <div class="workflow-step">
                                    <div class="workflow-number">2</div>
                                    <div>
                                        <div class="workflow-title"> Project Configuration </div>
                                        <div class="workflow-text"> Markets, ownership and requirements </div>
                                    </div>
                                </div>
                                <div class="workflow-step">
                                    <div class="workflow-number">3</div>
                                    <div>
                                        <div class="workflow-title"> Survey Setup </div>
                                        <div class="workflow-text"> Survey, targeting and quotas </div>
                                    </div>
                                </div>
                                <div class="workflow-step">
                                    <div class="workflow-number">4</div>
                                    <div>
                                        <div class="workflow-title"> Supplier Allocation </div>
                                        <div class="workflow-text"> Supply eligibility and caps </div>
                                    </div>
                                </div>
                                <div class="workflow-step">
                                    <div class="workflow-number">5</div>
                                    <div>
                                        <div class="workflow-title"> Validation & Launch </div>
                                        <div class="workflow-text"> Review before fieldwork </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <!-- VALIDATION -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon orange"> <i class="fas fa-clipboard-check"></i> </div>
                                    <div>
                                        <h3 class="card-title">Required for Creation</h3>
                                        <div class="section-subtitle"> Minimum project information </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="requirement-row"> <i class="far fa-circle requirement-icon"></i> Client </div>
                                <div class="requirement-row"> <i class="far fa-circle requirement-icon"></i> Project name </div>
                                <div class="requirement-row"> <i class="far fa-circle requirement-icon"></i> Project type </div>
                                <div class="requirement-row"> <i class="far fa-circle requirement-icon"></i> At least one country </div>
                                <div class="requirement-row"> <i class="far fa-circle requirement-icon"></i> Start and end dates </div>
                                <div class="requirement-row"> <i class="far fa-circle requirement-icon"></i> Project Manager </div>
                                <div class="requirement-row"> <i class="far fa-circle requirement-icon"></i> Currency </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- STICKY ACTION AREA -->
                <div class="footer-actions card payslip-card p-3">
                    <div class="d-flex justify-content-between align-items-center">
                        <a href="<?php echo $base_url; ?>projects/projects.php" class="btn btn-outline-primary"><i class="fas fa-arrow-left"></i> Cancel</a>
                        <div>
                            <button type="button" id="saveDraft" class="btn btn-warning mr-2">
                                <i class="far fa-save"></i> Save Draft
                            </button>
                            <button type="submit" class="btn btn-primary btn-sm">
                                <i class="fas fa-plus"></i> Create Project
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    </div>

    
    <script>
        $(document).ready(function() {
            /* =============================================
            DATE VALIDATION
            ============================================== */
            $('#startDate, #endDate').on('change', function() {
                var start = $('#startDate').val();
                var end = $('#endDate').val();
                $('#startDate, #endDate').removeClass('is-invalid');
                if(start && end && end < start) {
                    $('#endDate').addClass('is-invalid');
                }
                updateRequirements();
            });
            /* =============================================
            REQUIREMENT CHECKLIST
            ============================================== */
            function setRequirement(index, completed) {
                var row = $('.requirement-row').eq(index);
                var icon = row.find('.requirement-icon');
                row.toggleClass('complete', completed);
                if(completed) {
                    icon.removeClass('far fa-circle').addClass('fas fa-check-circle');
                } else {
                    icon.removeClass('fas fa-check-circle').addClass('far fa-circle');
                }
            }

            function updateRequirements() {
                setRequirement(0, $('#client').val() !== '');
                setRequirement(1, $.trim($('#projectName').val()) !== '');
                setRequirement(2, $('#projectType').val() !== '');
                setRequirement(3, $('#countries').val() && $('#countries').val().length > 0);
                setRequirement(4, $('#startDate').val() !== '' && $('#endDate').val() !== '' && $('#endDate').val() >= $('#startDate').val());
                setRequirement(5, $('#projectManager').val() !== '');
                setRequirement(6, $('#currency').val() !== '');
            }
            $('#client, #countries, #projectManager').on('change', updateRequirements);
            $('#projectType, #currency').on('change', updateRequirements);
            $('#projectName').on('keyup change', updateRequirements);
            updateRequirements();
            /* =============================================
            BASIC FORM VALIDATION
            ============================================== */
            function validateForm() {
                var valid = true;
                $('.is-invalid').removeClass('is-invalid');
                if(!$('#client').val()) {
                    $('#client').next('.select2').find('.select2-selection').css('border-color', '#dc5964');
                    valid = false;
                }
                if(!$.trim($('#projectName').val())) {
                    $('#projectName').addClass('is-invalid');
                    valid = false;
                }
                if(!$('#projectType').val()) {
                    $('#projectType').addClass('is-invalid');
                    valid = false;
                }
                if(!$('#countries').val() || $('#countries').val().length === 0) {
                    $('#countries').next('.select2').find('.select2-selection').css('border-color', '#dc5964');
                    valid = false;
                }
                if(!$('#startDate').val()) {
                    $('#startDate').addClass('is-invalid');
                    valid = false;
                }
                if(!$('#endDate').val() || ($('#startDate').val() && $('#endDate').val() < $('#startDate').val())) {
                    $('#endDate').addClass('is-invalid');
                    valid = false;
                }
                if(!$('#projectManager').val()) {
                    $('#projectManager').next('.select2').find('.select2-selection').css('border-color', '#dc5964');
                    valid = false;
                }
                if(!$('#currency').val()) {
                    $('#currency').addClass('is-invalid');
                    valid = false;
                }
                return valid;
            }
            /* Reset Select2 error when changed. */
            $('.select2').on('change', function() {
                $(this).next('.select2').find('.select2-selection').css('border-color', '');
            });
            /* =============================================
            CREATE PROJECT
            ============================================== */
            $('#projectForm').on('submit', function(e) {
                e.preventDefault();
                if(!validateForm()) {
                    $('html, body').animate({
                        scrollTop: $('.is-invalid, .select2-selection[style*="border-color"]').first().offset().top - 120
                    }, 300);
                    return;
                }
                /*
                * Replace with AJAX / normal form submission
                * when backend endpoint is ready.
                */
                alert('Project validation passed. Ready to submit to backend.');
            });
            /* =============================================
            SAVE DRAFT

            Draft allows incomplete project information.
            ============================================== */
            $('#saveDraft').on('click', function() {
                /*
                * Replace with backend draft save.
                */
                alert('Project draft is ready to be saved.');
            });
        });
    </script>

<?php include("../footer.php") ?>