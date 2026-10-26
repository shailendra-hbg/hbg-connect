<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>
    
    <div class="content-wrapper">
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Add API Integration</h3> </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>dashboard.php">Home</a></li>
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>api-integrations/integration-list.php">API Integrations</a></li>
                        <li class="breadcrumb-item active">Add Integration</li>
                    </ol>
                </div>
            </div>
        </section>
        <div class="content">
            <!-- CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-3 integration-context">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="d-flex align-items-center">
                        <div class="section-icon purple"><i class="fas fa-plug"></i></div>
                        <div>
                            <h6 class="page-context-title mb-0">New Partner Integration</h6>
                            <div class="page-context-meta"> Configure a standardized HBG connection to an external demand or supply partner. </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <a href="<?php echo $base_url; ?>api-integrations/integration-list.php" class="btn btn-light-custom btn-sm"> <i class="fas fa-arrow-left"></i> Integration List </a>
                    </div>
                </div>
            </div>
            <form id="integrationForm" novalidate>
                <div class="row">
                    <div class="col-xl-8">
                        <!-- GENERAL -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon"><i class="fas fa-network-wired"></i></div>
                                    <div>
                                        <h3 class="card-title">Integration Information</h3>
                                        <div class="section-subtitle">Partner association and integration identity</div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-6 form-group">
                                        <label class="form-label">Integration Name <span class="required">*</span></label>
                                        <input type="text" id="integrationName" class="form-control" placeholder="e.g. Insight Research Demand API" required> </div>
                                    <div class="col-md-3 form-group">
                                        <label class="form-label">Integration Direction <span class="required">*</span></label>
                                        <select id="integrationDirection" class="custom-select" required>
                                            <option value="">Select Direction</option>
                                            <option value="Demand">Demand</option>
                                            <option value="Supply">Supply</option>
                                        </select>
                                    </div>
                                    <div class="col-md-3 form-group">
                                        <label class="form-label">Partner Type</label>
                                        <input id="partnerType" class="form-control readonly-field" readonly placeholder="Auto-selected"> </div>
                                    <div class="col-md-6 form-group">
                                        <label class="form-label">Partner <span class="required">*</span></label>
                                        <select id="partnerId" class="form-control select2" required>
                                            <option value="">Select direction first</option>
                                        </select>
                                    </div>
                                    <div class="col-md-3 form-group">
                                        <label class="form-label">API Version <span class="required">*</span></label>
                                        <input type="text" id="apiVersion" class="form-control" placeholder="e.g. v2.4" required> </div>
                                    <div class="col-md-3 form-group">
                                        <label class="form-label">Environment <span class="required">*</span></label>
                                        <select id="environment" class="custom-select" required>
                                            <option value="Sandbox" selected>Sandbox</option>
                                            <option value="Production">Production</option>
                                        </select>
                                    </div>
                                    <div class="col-md-8 form-group">
                                        <label class="form-label">Base URL <span class="required">*</span></label>
                                        <input type="url" id="baseUrl" class="form-control" placeholder="https://sandbox.partner-example.com/api/v2" required> <small class="form-help">Use HTTPS. Production URLs require separate approval.</small> </div>
                                    <div class="col-md-4 form-group">
                                        <label class="form-label">Initial Integration Status</label>
                                        <select id="integrationStatus" class="custom-select">
                                            <option value="Draft" selected>Draft</option>
                                            <option value="Setup">Setup</option>
                                            <option value="Testing">Testing</option>
                                        </select>
                                    </div>
                                    <div class="col-12 form-group mb-0">
                                        <label class="form-label">Integration Description</label>
                                        <textarea id="description" class="form-control textarea-control" rows="3" placeholder="Integration scope, partner capabilities and operational notes"></textarea>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <!-- AUTH -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"><i class="fas fa-lock"></i></div>
                                    <div>
                                        <h3 class="card-title">Authentication Configuration</h3>
                                        <div class="section-subtitle">Authentication method and secure credential references</div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-6 form-group">
                                        <label class="form-label">Authentication Type <span class="required">*</span></label>
                                        <select id="authType" class="custom-select" required>
                                            <option value="">Select Authentication</option>
                                            <option>API Key</option>
                                            <option>Bearer Token</option>
                                            <option>OAuth 2.0</option>
                                            <option>Basic Authentication</option>
                                            <option>HMAC / Signature</option>
                                            <option>Certificate</option>
                                        </select>
                                    </div>
                                    <div class="col-md-6 form-group">
                                        <label class="form-label">Credential Reference</label>
                                        <input type="text" id="credentialReference" class="form-control" placeholder="e.g. CRED-000125"> <small class="form-help">Reference to a credential stored in an approved secret manager.</small> </div>
                                    <div class="col-md-6 form-group">
                                        <label class="form-label">Credential Environment</label>
                                        <input id="credentialEnvironment" class="form-control readonly-field" value="Sandbox" readonly> </div>
                                    <div class="col-md-6 form-group">
                                        <label class="form-label">Credential Expiry Date</label>
                                        <input type="date" id="credentialExpiry" class="form-control"> </div>
                                </div>
                                <div class="alert alert-warning"> <i class="fas fa-shield-alt"></i> API keys, passwords, tokens, private keys and other secrets must not be stored as visible application data. Only approved credential references and metadata should appear here. </div>
                            </div>
                        </div>
                        <!-- ENDPOINTS -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="d-flex justify-content-between align-items-center">
                                    <div class="section-heading d-flex">
                                        <div class="section-icon purple"><i class="fas fa-code"></i></div>
                                        <div>
                                            <h3 class="card-title">API Endpoints</h3>
                                            <div class="section-subtitle">Partner-specific callable interfaces</div>
                                        </div>
                                    </div>
                                    <button type="button" id="addEndpoint" class="btn btn-light-custom btn-sm"> <i class="fas fa-plus"></i> Add Endpoint </button>
                                </div>
                            </div>
                            <div class="table-responsive">
                                <table class="table custom-table mb-0" id="endpointTable">
                                    <thead>
                                        <tr>
                                            <th>Endpoint Name</th>
                                            <th>Method</th>
                                            <th>Path</th>
                                            <th>Timeout (ms)</th>
                                            <th>Active</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td>
                                                <input class="form-control endpoint-name" placeholder="Survey List">
                                            </td>
                                            <td>
                                                <select class="custom-select endpoint-method">
                                                    <option>GET</option>
                                                    <option>POST</option>
                                                    <option>PUT</option>
                                                    <option>PATCH</option>
                                                    <option>DELETE</option>
                                                </select>
                                            </td>
                                            <td>
                                                <input class="form-control endpoint-path" placeholder="/surveys">
                                            </td>
                                            <td>
                                                <input type="number" class="form-control endpoint-timeout" value="10000" min="100">
                                            </td>
                                            <td>
                                                <div class="custom-control custom-switch">
                                                    <input type="checkbox" class="custom-control-input endpoint-active" id="endpointActive1" checked>
                                                    <label class="custom-control-label" for="endpointActive1"></label>
                                                </div>
                                            </td>
                                            <td>
                                                <button type="button" class="btn btn-sm action-btn remove-endpoint" title="Remove endpoint"> <i class="fas fa-trash-alt"></i> </button>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <div class="card-body border-top">
                                <div class="info-message"> <i class="fas fa-info-circle"></i> Demand integrations may expose survey inventory, qualifications, quotas, feasibility and reconciliation. Supply integrations may expose survey availability, eligibility, respondent entry, outcomes and reporting. </div>
                            </div>
                        </div>
                        <!-- TECHNICAL CONTROLS -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon orange"><i class="fas fa-sliders-h"></i></div>
                                    <div>
                                        <h3 class="card-title">Technical Controls</h3>
                                        <div class="section-subtitle">Rate limiting, timeout and retry configuration</div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-4 form-group">
                                        <label class="form-label">Requests / Minute</label>
                                        <input type="number" id="rateMinute" class="form-control" value="100" min="1"> </div>
                                    <div class="col-md-4 form-group">
                                        <label class="form-label">Requests / Hour</label>
                                        <input type="number" id="rateHour" class="form-control" value="5000" min="1"> </div>
                                    <div class="col-md-4 form-group">
                                        <label class="form-label">Default Timeout (ms)</label>
                                        <input type="number" id="defaultTimeout" class="form-control" value="10000" min="100"> </div>
                                    <div class="col-md-4 form-group">
                                        <label class="form-label">Retry Count</label>
                                        <input type="number" id="retryCount" class="form-control" value="3" min="0" max="10"> </div>
                                    <div class="col-md-4 form-group">
                                        <label class="form-label">Retry Delay (ms)</label>
                                        <input type="number" id="retryDelay" class="form-control" value="1000" min="0"> </div>
                                    <div class="col-md-4 form-group">
                                        <label class="form-label">Retry Strategy</label>
                                        <select id="retryStrategy" class="custom-select">
                                            <option>Exponential Backoff</option>
                                            <option>Fixed Delay</option>
                                            <option>None</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <!-- WEBHOOKS -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"><i class="fas fa-exchange-alt"></i></div>
                                    <div>
                                        <h3 class="card-title">Webhook / Postback Configuration</h3>
                                        <div class="section-subtitle">Asynchronous partner notification settings</div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-4 form-group">
                                        <label class="form-label">Webhook Direction</label>
                                        <select id="webhookDirection" class="custom-select">
                                            <option value="Disabled">Disabled</option>
                                            <option>Incoming</option>
                                            <option>Outgoing</option>
                                            <option>Bidirectional</option>
                                        </select>
                                    </div>
                                    <div class="col-md-4 form-group">
                                        <label class="form-label">Event Type</label>
                                        <select id="webhookEvent" class="custom-select">
                                            <option>Survey Outcome</option>
                                            <option>Survey Status</option>
                                            <option>Quota Update</option>
                                            <option>Reconciliation</option>
                                            <option>Other</option>
                                        </select>
                                    </div>
                                    <div class="col-md-4 form-group">
                                        <label class="form-label">Webhook Timeout (ms)</label>
                                        <input type="number" id="webhookTimeout" class="form-control" value="10000" min="100"> </div>
                                    <div class="col-12 form-group mb-0">
                                        <label class="form-label">Webhook URL</label>
                                        <input type="url" id="webhookUrl" class="form-control" placeholder="https://partner-example.com/webhook"> </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <!-- RIGHT SIDEBAR -->
                    <div class="col-xl-4">
                        <!-- IDENTIFIER -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon purple"><i class="fas fa-fingerprint"></i></div>
                                    <div>
                                        <h3 class="card-title">Integration Control</h3>
                                        <div class="section-subtitle">Identity and ownership</div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="form-group">
                                    <label class="form-label">Integration ID</label>
                                    <div class="generated-id">Generated after save</div> <small class="form-help">Example: INT-000151</small> </div>
                                <div class="form-group">
                                    <label class="form-label">Technical Owner <span class="required">*</span></label>
                                    <select id="technicalOwner" class="form-control select2" required>
                                        <option value="">Select Technical Owner</option>
                                        <option>Ryan Brooks</option>
                                        <option>Maya Singh</option>
                                        <option>Chris Taylor</option>
                                    </select>
                                </div>
                                <div class="form-group mb-0">
                                    <label class="form-label">Integration Documentation</label>
                                    <input type="url" id="documentationUrl" class="form-control" placeholder="https://docs.partner-example.com"> </div>
                            </div>
                        </div>
                        <!-- READINESS -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"><i class="fas fa-clipboard-check"></i></div>
                                    <div>
                                        <h3 class="card-title">Configuration Readiness</h3>
                                        <div class="section-subtitle">Required setup information</div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body" id="readinessList">
                                <div class="requirement-row" data-check="name"> <i class="far fa-circle requirement-icon"></i> Integration name </div>
                                <div class="requirement-row" data-check="partner"> <i class="far fa-circle requirement-icon"></i> Direction and partner </div>
                                <div class="requirement-row" data-check="version"> <i class="far fa-circle requirement-icon"></i> API version </div>
                                <div class="requirement-row" data-check="url"> <i class="far fa-circle requirement-icon"></i> HTTPS base URL </div>
                                <div class="requirement-row" data-check="auth"> <i class="far fa-circle requirement-icon"></i> Authentication method </div>
                                <div class="requirement-row" data-check="owner"> <i class="far fa-circle requirement-icon"></i> Technical owner </div>
                                <div class="requirement-row" data-check="endpoint"> <i class="far fa-circle requirement-icon"></i> At least one valid endpoint </div>
                                <div class="readiness-progress mt-3">
                                    <div class="d-flex justify-content-between mb-1"> <span>Setup Completion</span> <strong id="readinessPercent">0%</strong> </div>
                                    <div class="progress progress-xs">
                                        <div class="progress-bar progress-good" id="readinessBar" style="width:0%"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <!-- MAPPING -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon orange"><i class="fas fa-random"></i></div>
                                    <div>
                                        <h3 class="card-title">Mapping Readiness</h3>
                                        <div class="section-subtitle">HBG standardized data model</div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="health-row"> <span>Country / Language</span> <span class="status-badge badge-neutral">Not Configured</span> </div>
                                <div class="health-row"> <span>Qualification / Answers</span> <span class="status-badge badge-neutral">Not Configured</span> </div>
                                <div class="health-row"> <span>Status / Termination</span> <span class="status-badge badge-neutral">Not Configured</span> </div>
                                <div class="health-row"> <span>Survey / Quota</span> <span class="status-badge badge-neutral">Not Configured</span> </div>
                                <div class="info-message mt-3"> <i class="fas fa-info-circle"></i> Partner mappings can be configured after the integration record is created. </div>
                            </div>
                        </div>
                        <!-- ACTIVATION -->
                        <div class="card payslip-card p-0 custom-card">
                            <div class="card-header">
                                <div class="section-heading d-flex">
                                    <div class="section-icon orange"><i class="fas fa-rocket"></i></div>
                                    <div>
                                        <h3 class="card-title">Production Activation</h3>
                                        <div class="section-subtitle">Go-live governance</div>
                                    </div>
                                </div>
                            </div>
                            <div class="card-body">
                                <div class="requirement-row"> <i class="far fa-circle requirement-icon"></i> Sandbox integration tested </div>
                                <div class="requirement-row"> <i class="far fa-circle requirement-icon"></i> Mapping validation passed </div>
                                <div class="requirement-row"> <i class="far fa-circle requirement-icon"></i> Authentication verified </div>
                                <div class="requirement-row"> <i class="far fa-circle requirement-icon"></i> UAT / certification approved </div>
                                <div class="requirement-row"> <i class="far fa-circle requirement-icon"></i> Production approval recorded </div>
                                <div class="alert alert-warning mt-3"> <i class="fas fa-lock mr-1"></i> Production activation is a separate controlled workflow. Creating an integration does not automatically activate it. </div>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- SAVE BAR -->
                 <div class="footer-actions card payslip-card p-3">
                    <div class="d-flex justify-content-between align-items-center">
                        <a href="<?php echo $base_url; ?>api-integrations/integration-list.php" class="btn btn-outline-primary"><i class="fas fa-arrow-left"></i> Cancel</a>
                        <div>
                            <button type="button" id="saveDraft" class="btn btn-warning mr-1"> <i class="far fa-save"></i> Save Draft </button>
                            <button type="submit" class="btn btn-primary"> <i class="fas fa-check"></i> Create Integration </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    </div>
    
    <script>
        $(function() {
            'use strict';
            var partnerOptions = {
                Demand: [{
                    id: 'CL-000142',
                    text: 'Insight Research Group'
                }, {
                    id: 'CL-000118',
                    text: 'Global Consumer Insights'
                }, {
                    id: 'CL-000091',
                    text: 'NorthStar Research'
                }, {
                    id: 'CL-000156',
                    text: 'MarketEdge Analytics'
                }, {
                    id: 'CL-000164',
                    text: 'Digital Research Co'
                }],
                Supply: [{
                    id: 'SUP-000001',
                    text: 'Panel Network Global'
                }, {
                    id: 'SUP-000014',
                    text: 'SampleConnect'
                }, {
                    id: 'SUP-000026',
                    text: 'Insight Panels'
                }, {
                    id: 'SUP-000037',
                    text: 'Global Respondent Hub'
                }]
            };
            $('.select2').select2({
                width: '100%',
                placeholder: 'Select an option'
            });
            $('#integrationDirection').on('change', function() {
                var direction = $(this).val();
                var $partner = $('#partnerId');
                $partner.empty().append(new Option('Select Partner', '', true, true));
                (partnerOptions[direction] || []).forEach(function(item) {
                    $partner.append(new Option(item.text, item.id));
                });
                $('#partnerType').val(direction === 'Demand' ? 'Client' : direction === 'Supply' ? 'Supplier' : '');
                $partner.val('').trigger('change');
                updateReadiness();
            });
            $('#environment').on('change', function() {
                $('#credentialEnvironment').val($(this).val());
            });
            var endpointCounter = 1;

            function endpointRow() {
                endpointCounter++;
                var id = 'endpointActive' + endpointCounter;
                return '<tr>' + '<td><input class="form-control endpoint-name" placeholder="Endpoint Name"></td>' + '<td><select class="custom-select endpoint-method">' + '<option>GET</option><option>POST</option><option>PUT</option>' + '<option>PATCH</option><option>DELETE</option>' + '</select></td>' + '<td><input class="form-control endpoint-path" placeholder="/endpoint/path"></td>' + '<td><input type="number" class="form-control endpoint-timeout" value="10000" min="100"></td>' + '<td><div class="custom-control custom-switch">' + '<input type="checkbox" class="custom-control-input endpoint-active" id="' + id + '" checked>' + '<label class="custom-control-label" for="' + id + '"></label>' + '</div></td>' + '<td><button type="button" class="btn btn-sm action-btn remove-endpoint">' + '<i class="fas fa-trash-alt"></i></button></td>' + '</tr>';
            }
            $('#addEndpoint').on('click', function() {
                $('#endpointTable tbody').append(endpointRow());
                updateReadiness();
            });
            $('#endpointTable').on('click', '.remove-endpoint', function() {
                $(this).closest('tr').remove();
                updateReadiness();
            });

            function validHttpsUrl(value) {
                try {
                    return new URL(value).protocol === 'https:';
                } catch(e) {
                    return false;
                }
            }

            function hasValidEndpoint() {
                var found = false;
                $('#endpointTable tbody tr').each(function() {
                    var name = $.trim($(this).find('.endpoint-name').val());
                    var path = $.trim($(this).find('.endpoint-path').val());
                    var timeout = Number($(this).find('.endpoint-timeout').val());
                    if(name && path.startsWith('/') && timeout >= 100) {
                        found = true;
                    }
                });
                return found;
            }

            function updateReadiness() {
                var checks = {
                    name: !!$.trim($('#integrationName').val()),
                    partner: !!$('#integrationDirection').val() && !!$('#partnerId').val(),
                    version: !!$.trim($('#apiVersion').val()),
                    url: validHttpsUrl($.trim($('#baseUrl').val())),
                    auth: !!$('#authType').val(),
                    owner: !!$('#technicalOwner').val(),
                    endpoint: hasValidEndpoint()
                };
                var count = 0;
                var total = Object.keys(checks).length;
                $.each(checks, function(key, passed) {
                    var $row = $('[data-check="' + key + '"]');
                    var $icon = $row.find('i');
                    $row.toggleClass('complete', passed);
                    $icon.toggleClass('fas fa-check-circle', passed).toggleClass('far fa-circle', !passed);
                    if(passed) count++;
                });
                var percentage = Math.round((count / total) * 100);
                $('#readinessPercent').text(percentage + '%');
                $('#readinessBar').css('width', percentage + '%');
            }
            $('#integrationForm').on('input change', 'input, select, textarea', updateReadiness);
            $('#endpointTable').on('input change', 'input, select', updateReadiness);

            function validateIntegration() {
                var valid = true;
                var requiredFields = ['#integrationName', '#integrationDirection', '#partnerId', '#apiVersion', '#environment', '#baseUrl', '#authType', '#technicalOwner'];
                $('.is-invalid').removeClass('is-invalid');
                $('.select2-container').removeClass('select2-invalid');
                requiredFields.forEach(function(selector) {
                    var $field = $(selector);
                    if(!$.trim($field.val() || '')) {
                        valid = false;
                        $field.addClass('is-invalid');
                        if($field.hasClass('select2-hidden-accessible')) {
                            $field.next('.select2-container').addClass('select2-invalid');
                        }
                    }
                });
                if(!validHttpsUrl($.trim($('#baseUrl').val()))) {
                    $('#baseUrl').addClass('is-invalid');
                    valid = false;
                }
                if(!hasValidEndpoint()) {
                    $('#endpointTable .endpoint-name, #endpointTable .endpoint-path').each(function() {
                        if(!$.trim($(this).val())) $(this).addClass('is-invalid');
                    });
                    valid = false;
                }
                if($('#webhookDirection').val() !== 'Disabled' && !validHttpsUrl($.trim($('#webhookUrl').val()))) {
                    $('#webhookUrl').addClass('is-invalid');
                    valid = false;
                }
                return valid;
            }

            function collectFormData(status) {
                var endpoints = [];
                $('#endpointTable tbody tr').each(function() {
                    endpoints.push({
                        name: $.trim($(this).find('.endpoint-name').val()),
                        method: $(this).find('.endpoint-method').val(),
                        path: $.trim($(this).find('.endpoint-path').val()),
                        timeout: Number($(this).find('.endpoint-timeout').val()),
                        active: $(this).find('.endpoint-active').is(':checked')
                    });
                });
                return {
                    integrationName: $.trim($('#integrationName').val()),
                    direction: $('#integrationDirection').val(),
                    partnerId: $('#partnerId').val(),
                    partnerType: $('#partnerType').val(),
                    apiVersion: $.trim($('#apiVersion').val()),
                    environment: $('#environment').val(),
                    baseUrl: $.trim($('#baseUrl').val()),
                    status: status,
                    description: $.trim($('#description').val()),
                    authenticationType: $('#authType').val(),
                    credentialReference: $.trim($('#credentialReference').val()),
                    credentialExpiry: $('#credentialExpiry').val(),
                    technicalOwner: $('#technicalOwner').val(),
                    documentationUrl: $.trim($('#documentationUrl').val()),
                    rateLimitMinute: Number($('#rateMinute').val()),
                    rateLimitHour: Number($('#rateHour').val()),
                    defaultTimeout: Number($('#defaultTimeout').val()),
                    retryCount: Number($('#retryCount').val()),
                    retryDelay: Number($('#retryDelay').val()),
                    retryStrategy: $('#retryStrategy').val(),
                    webhookDirection: $('#webhookDirection').val(),
                    webhookEvent: $('#webhookEvent').val(),
                    webhookTimeout: Number($('#webhookTimeout').val()),
                    webhookUrl: $.trim($('#webhookUrl').val()),
                    endpoints: endpoints
                };
            }
            $('#integrationForm').on('submit', function(event) {
                event.preventDefault();
                if(!validateIntegration()) {
                    alert('Please complete the required integration fields and correct invalid values.');
                    return;
                }
                var payload = collectFormData($('#integrationStatus').val());
                console.log('Integration payload (prototype):', payload);
                alert('Integration validation passed. Connect this form to your backend creation API.');
            });
            $('#saveDraft').on('click', function() {
                var payload = collectFormData('Draft');
                if(!payload.integrationName || !payload.direction || !payload.partnerId) {
                    alert('Integration name, direction and partner are required to save a draft.');
                    return;
                }
                console.log('Draft integration payload (prototype):', payload);
                alert('Draft is ready for backend submission.');
            });
            updateReadiness();
        });
    </script>

<?php include("../footer.php") ?>