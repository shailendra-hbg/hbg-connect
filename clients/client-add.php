<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Client Add</h3>
                </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>dashboard.php">Home</a></li>
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>clients/index.php">Clients</a></li>
                        <li class="breadcrumb-item active">Client Add</li>
                    </ol>
                </div>
            </div>
        </section>
        <div class="content client-add">
            <form id="clientForm">
                <div class="row">
                    <div class="col-xl-9">
                        <div class="card payslip-card position-relative flex-fill p-0 form-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon"> <i class="far fa-building"></i> </div>
                                    <div>
                                        <h3 class="card-title">Company Information</h3>
                                        <div class="section-subtitle"> Basic details about the client organization. </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label> Client / Company Name <span class="required">*</span> </label>
                                            <input id="companyName" type="text" class="form-control" placeholder="e.g. Acme Corporation" required> 
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label>Client Code</label>
                                            <input id="clientCode" type="text" class="form-control" placeholder="Auto generated"> 
                                            <small class="form-text">Leave blank to generate automatically.</small> 
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label> Status <span class="required">*</span> </label>
                                            <select id="clientStatus" class="custom-select" required>
                                                <option value="Active"> Active </option>
                                                <option value="Inactive"> Inactive </option>
                                                <option value="Pending"> Pending </option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label>Industry</label>
                                            <select class="custom-select select2">
                                                <option value=""> Select industry </option>
                                                <option>Market Research</option>
                                                <option>Technology</option>
                                                <option>Healthcare</option>
                                                <option>Retail</option>
                                                <option>Finance</option>
                                                <option>Education</option>
                                                <option>Other</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label>Website</label>
                                            <div class="input-group">
                                                <div class="input-group-prepend">
                                                    <span class="input-group-text"><i class="fas fa-globe"></i></span> 
                                                </div>
                                                <input type="url" class="form-control" placeholder="https://example.com">
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label>Account Manager</label>
                                            <select class="custom-select select2">
                                                <option value="">Select manager</option>
                                                <option>Alex R.</option>
                                                <option>Priya K.</option>
                                                <option>Mark T.</option>
                                                <option>Sarah L.</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="card payslip-card position-relative flex-fill p-0 form-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="far fa-user"></i> </div>
                                    <div>
                                        <h3 class="card-title">Primary Contact</h3>
                                        <div class="section-subtitle"> Main administrative and technical contact. </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label> Contact Name <span class="required">*</span> </label>
                                            <input type="text" class="form-control" placeholder="Full name" required> 
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label>Job Title</label>
                                            <input type="text" class="form-control" placeholder="e.g. Integration Manager"> 
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label> Email Address <span class="required">*</span> </label>
                                            <div class="input-group">
                                                <div class="input-group-prepend"> 
                                                    <span class="input-group-text"><i class="far fa-envelope"></i></span> 
                                                </div>
                                                <input id="contactEmail" type="email" class="form-control" placeholder="name@company.com" required> 
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label>Phone Number</label>
                                            <div class="input-group">
                                                <div class="input-group-prepend"> 
                                                    <span class="input-group-text"><i class="fas fa-phone"></i></span> 
                                                </div>
                                                <input type="text" class="form-control" placeholder="+1 000 000 0000"> 
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="card payslip-card position-relative flex-fill p-0 form-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon purple"> <i class="fas fa-map-marker-alt"></i> </div>
                                    <div>
                                        <h3 class="card-title">Address</h3>
                                        <div class="section-subtitle"> Client's registered business address.</div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-12">
                                        <div class="form-group">
                                            <label>Address Line</label>
                                            <input type="text" class="form-control" placeholder="Street address, building, suite"> 
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label>Country</label>
                                            <select class="custom-select select2">
                                                <option value="">Select country</option>
                                                <option>United States</option>
                                                <option>United Kingdom</option>
                                                <option>India</option>
                                                <option>Canada</option>
                                                <option>Australia</option>
                                                <option>Germany</option>
                                                <option>France</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label>State / Region</label>
                                            <input type="text" class="form-control" placeholder="State"> 
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label>City</label>
                                            <input type="text" class="form-control" placeholder="City"> 
                                        </div>
                                    </div>
                                    <div class="col-md-2">
                                        <div class="form-group">
                                            <label>Postal Code</label>
                                            <input type="text" class="form-control" placeholder="ZIP"> 
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="card payslip-card position-relative flex-fill p-0 form-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon"> <i class="fas fa-code-branch"></i> </div>
                                    <div>
                                        <h3 class="card-title">API & Integration Settings</h3>
                                        <div class="section-subtitle"> Configure API access, environment and limits. </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row mb-3">
                                    <div class="col-md-4 mb-3 mb-md-0">
                                        <div class="option-box">
                                            <div class="custom-control custom-switch">
                                                <input type="checkbox" class="custom-control-input" id="apiAccess" checked>
                                                <label class="custom-control-label option-title" for="apiAccess"> Enable API Access </label>
                                            </div>
                                            <div class="option-description"> Allow this client to authenticate and use API endpoints. </div>
                                        </div>
                                    </div>
                                    <div class="col-md-4 mb-3 mb-md-0">
                                        <div class="option-box">
                                            <div class="custom-control custom-switch">
                                                <input type="checkbox" class="custom-control-input" id="webhookEnabled" checked>
                                                <label class="custom-control-label option-title" for="webhookEnabled"> Enable Webhooks </label>
                                            </div>
                                            <div class="option-description"> Deliver status and transaction updates to the client. </div>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="option-box">
                                            <div class="custom-control custom-switch">
                                                <input type="checkbox" class="custom-control-input" id="ipRestriction">
                                                <label class="custom-control-label option-title" for="ipRestriction"> IP Restriction </label>
                                            </div>
                                            <div class="option-description"> Accept API requests only from approved IP addresses. </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="row">
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label>Environment</label>
                                            <select id="environment" class="custom-select">
                                                <option value="Production"> Production </option>
                                                <option value="Sandbox"> Sandbox </option>
                                                <option value="Both"> Production + Sandbox </option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label>API Rate Limit / Minute</label>
                                            <input type="number" min="1" class="form-control" value="1000"> 
                                        </div>
                                    </div>
                                    <div class="col-md-4">
                                        <div class="form-group">
                                            <label>Monthly Request Limit</label>
                                            <input type="number" min="0" class="form-control" value="1000000"> 
                                            <small class="form-text">Enter 0 for unlimited.</small> 
                                        </div>
                                    </div>
                                    <div class="col-md-12">
                                        <div class="form-group">
                                            <label>Webhook / Callback URL</label>
                                            <div class="input-group">
                                                <div class="input-group-prepend"> 
                                                    <span class="input-group-text"><i class="fas fa-link"></i></span> 
                                                </div>
                                                <input type="url" class="form-control" placeholder="https://client.com/api/callback"> 
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <div class="info-note">
                                    <i class="fas fa-info-circle"></i>
                                    <p class="mb-0">API credentials will be generated after the client is created. Credentials can then be managed from <strong>Clients → API Credentials</strong>.</p>
                                </div>
                            </div>
                        </div>
                        <div class="card payslip-card position-relative flex-fill p-0 form-card" id="ipSection" style="display:none;">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon red"> <i class="fas fa-shield-alt"></i> </div>
                                    <div>
                                        <h3 class="card-title">IP Whitelist</h3>
                                        <div class="section-subtitle"> Only requests originating from these IP addresses will be accepted. </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div id="ipContainer">
                                    <div class="ip-row">
                                        <input type="text" class="form-control ip-input" placeholder="e.g. 203.0.113.10">
                                        <button type="button" class="btn btn-light-custom btn-remove-ip"> <i class="fas fa-trash-alt p-0"></i> </button>
                                    </div>
                                </div>
                                <button type="button" id="addIp" class="btn btn-light-custom btn-sm mt-2"> <i class="fas fa-plus mr-1"></i> Add IP Address </button>
                            </div>
                        </div>
                        <div class="card payslip-card position-relative flex-fill p-0 form-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon orange"> <i class="fas fa-file-invoice-dollar"></i> </div>
                                    <div>
                                        <h3 class="card-title">Billing Information</h3>
                                        <div class="section-subtitle"> Default billing and financial configuration. </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label>Currency</label>
                                            <select class="custom-select">
                                                <option>USD</option>
                                                <option>EUR</option>
                                                <option>GBP</option>
                                                <option>INR</option>
                                                <option>CAD</option>
                                                <option>AUD</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label>Payment Terms</label>
                                            <select class="custom-select">
                                                <option>Net 30</option>
                                                <option>Net 15</option>
                                                <option>Net 45</option>
                                                <option>Net 60</option>
                                                <option>Prepaid</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label>Tax / VAT ID</label>
                                            <input type="text" class="form-control" placeholder="Tax ID"> 
                                        </div>
                                    </div>
                                    <div class="col-md-3">
                                        <div class="form-group">
                                            <label>Credit Limit</label>
                                            <div class="input-group">
                                                <div class="input-group-prepend"> <span class="input-group-text">$</span> </div>
                                                <input type="number" class="form-control" value="10000"> 
                                            </div>
                                        </div>
                                    </div>
                                    <div class="col-md-6">
                                        <div class="form-group">
                                            <label>Billing Email</label>
                                            <input type="email" class="form-control" placeholder="billing@company.com"> 
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="card payslip-card position-relative flex-fill p-0 form-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon purple"> <i class="far fa-sticky-note"></i> </div>
                                    <div>
                                        <h3 class="card-title">Internal Notes</h3>
                                        <div class="section-subtitle"> Visible only to administrators and internal users. </div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <textarea class="form-control" rows="4" placeholder="Add internal notes about this client..."></textarea>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-xl-3">
                        <div class="card payslip-card flex-fill p-0 summary-card">
                            <div class="card-header">
                                <h3 class="card-title">Client Summary</h3>
                            </div>
                            <div class="card-body">
                                <div class="text-center mb-3">
                                    <div class="summary-avatar" id="summaryAvatar"> NC </div>
                                    <div class="summary-name" id="summaryName"> New Client </div>
                                    <div class="text-muted small" id="summaryEmail"> No email provided </div>
                                </div>
                                <div class="summary-line"> 
                                    <span>Status</span> 
                                    <span id="summaryStatus" class="text-success">Active</span> 
                                </div>
                                <div class="summary-line"> 
                                    <span>Environment</span> 
                                    <span id="summaryEnvironment">Production</span> 
                                </div>
                                <div class="summary-line"> 
                                    <span>API Access</span> 
                                    <span id="summaryApi" class="text-success">Enabled</span> 
                                </div>
                                <div class="summary-line"> 
                                    <span>Webhooks</span> 
                                    <span id="summaryWebhook" class="text-success">Enabled</span> 
                                </div>
                                <div class="summary-line"> 
                                    <span>IP Restriction</span> 
                                    <span id="summaryIp">Disabled</span> 
                                </div>
                                <div class="info-note mt-3"> <i class="fas fa-lightbulb"></i>
                                    <div> Review the information before creating the client. API credentials can be generated immediately afterward. </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
        <div class="footer-actions">
            <div class="d-flex justify-content-between align-items-center">
                <a href="<?php echo $base_url; ?>clients/index.php" class="btn btn-outline-primary"><i class="fas fa-arrow-left"></i> Cancel</a>
                <div>
                    <button type="button" id="saveDraft" class="btn btn-warning mr-2">
                        <i class="far fa-save"></i> Save Draft
                    </button>
                    <button type="submit" form="clientForm" class="btn btn-primary">
                        <i class="fas fa-plus"></i> Create Client
                    </button>
                </div>
            </div>
        </div>
    </div>

    <div class="modal fade" id="successModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content" style="border:0;border-radius:12px;">
                <div class="modal-body text-center p-4">
                    <div style=" width:62px; height:62px; margin:0 auto 15px; background:#e7f8ef; color:#19a963; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:26px;"> <i class="fas fa-check"></i> </div>
                    <h5 style="color:var(--theme_color);font-weight:700;">Client Created Successfully</h5>
                    <p class="text-muted"> The client account has been created. You can now generate API credentials or view the client profile. </p>
                    <div class="mt-4"> 
                        <a href="<?php echo $base_url; ?>clients/index.php" class="btn btn-light-custom">Client List</a> 
                        <a href="<?php echo $base_url; ?>clients/client-credentials.php" class="btn btn-theme ml-2">Generate API Credentials</a> 
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function () {

            function getInitials(name) {
                if (!name.trim()) {
                    return 'NC';
                }
                var parts = name.trim().split(/\s+/);
                if (parts.length === 1) {
                    return parts[0].substring(0, 2).toUpperCase();
                }
                return (
                    parts[0].charAt(0) + parts[1].charAt(0)
                ).toUpperCase();
            }

            $('#companyName').on('input', function () {
                var name = $(this).val();
                $('#summaryName').text(
                    name || 'New Client'
                );
                $('#summaryAvatar').text(
                    getInitials(name)
                );
            });

            $('#contactEmail').on('input', function () {
                $('#summaryEmail').text(
                    $(this).val() || 'No email provided'
                );
            });

            $('#clientStatus').on('change', function () {
                var status = $(this).val();
                $('#summaryStatus').text(status);
                if (status === 'Active') {
                    $('#summaryStatus')
                        .removeClass('text-danger text-warning')
                        .addClass('text-success');
                }
                else if (status === 'Pending') {
                    $('#summaryStatus')
                        .removeClass('text-danger text-success')
                        .addClass('text-warning');
                }
                else {
                    $('#summaryStatus')
                        .removeClass('text-success text-warning')
                        .addClass('text-danger');
                }
            });

            $('#environment').on('change', function () {
                $('#summaryEnvironment')
                    .text($(this).val());
            });

            $('#apiAccess').on('change', function () {
                $('#summaryApi')
                    .text(this.checked ? 'Enabled' : 'Disabled')
                    .toggleClass('text-success', this.checked)
                    .toggleClass('text-muted', !this.checked);
            });

            $('#webhookEnabled').on('change', function () {
                $('#summaryWebhook')
                    .text(this.checked ? 'Enabled' : 'Disabled')
                    .toggleClass('text-success', this.checked)
                    .toggleClass('text-muted', !this.checked);
            });

            $('#ipRestriction').on('change', function () {
                var checked = this.checked;
                $('#ipSection')
                    .stop(true, true)
                    .slideToggle(200);
                $('#summaryIp')
                    .text(checked ? 'Enabled' : 'Disabled')
                    .toggleClass('text-success', checked)
                    .toggleClass('text-muted', !checked);
            });

            $('#addIp').on('click', function () {
                var html = `
                    <div class="ip-row pt-2">
                        <input type="text" class="form-control ip-input" placeholder="e.g. 203.0.113.10">
                        <button type="button" class="btn btn-light-custom btn-remove-ip">
                            <i class="fas fa-trash-alt p-0"></i>
                        </button>
                    </div>
                `;
                $('#ipContainer').append(html);
            });

            $(document).on('click', '.btn-remove-ip', function () {
                var rows = $('#ipContainer .ip-row');
                if (rows.length > 1) {
                    $(this).closest('.ip-row').remove();
                }
                else {
                    $(this).siblings('.ip-input').val('');
                }
            });

            $('#companyName').on('blur', function () {
                if ($('#clientCode').val().trim()) {
                    return;
                }
                var randomNumber = Math.floor(1000 + Math.random() * 9000);
                $('#clientCode').val(
                    'CLI-' + randomNumber
                );
            });

            $('#saveDraft').on('click', function () {
                var draft = {
                    company: $('#companyName').val(),
                    code: $('#clientCode').val(),
                    email: $('#contactEmail').val(),
                    environment: $('#environment').val()
                };
                localStorage.setItem(
                    'clientDraft',
                    JSON.stringify(draft)
                );
                $(this).html('<i class="fas fa-check mr-1"></i> Draft Saved');
                var button = $(this);
                setTimeout(function () {
                    button.html('<i class="far fa-save mr-1"></i> Save Draft');
                }, 2000);
            });

            $('#clientForm').on('submit', function (event) {
                event.preventDefault();
                var form = this;
                if (!form.checkValidity()) {
                    form.reportValidity();
                    return;
                }

                /*
                * Replace this section with your AJAX request.
                *
                * Example:
                *
                * $.ajax({
                *     url: '/clients',
                *     type: 'POST',
                *     data: $(form).serialize(),
                *     success: function(response) {
                *         $('#successModal').modal('show');
                *     }
                * });
                */
                $('#successModal').modal('show');
            });
        });
    </script>
    

<?php include("../footer.php") ?>