<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">API Credentials</h3>
                </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>dashboard.php">Home</a></li>
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>clients/index.php">Clients</a></li>
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>clients/client-details.php">CLI-1001</a></li>
                        <li class="breadcrumb-item active">API Credentials</li>
                    </ol>
                </div>
            </div>
        </section>
        <div class="content client-dredentials">
            <!-- CLIENT CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="client-info d-flex">
                        <div class="section-icon purple">AC</div>
                        <div>
                            <div> <h6 class="client-name mb-0">Acme Corporation <span class="status-pill success ml-2">Active</span></h6> </div>
                            <div class="client-meta"> CLI-1001 • Market Research • Production API enabled </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <a href="client-details.php?id=1001" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-arrow-left"></i> Client Details </a>
                        <button class="btn btn-primary border-radius btn-sm" data-toggle="modal" data-target="#generateModal"> <i class="fas fa-plus"></i> Generate Credential </button>
                    </div>
                </div>
            </div>
            <!-- SECURITY WARNING -->
            <div class="alert alert-warning shadow mb-3">
                <div><i class="fas fa-shield-alt mr-1"></i> <strong>Credential security:</strong> API secrets should be displayed only when they are generated. Store secrets securely and never expose them in client-side code, logs, URLs, or source control. </div>
            </div>
            <!-- MAIN CREDENTIAL -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon green"> <i class="fas fa-key"></i> </div>
                            <div>
                                <h3 class="card-title">API Credential</h3>
                                <div class="section-subtitle"> Active authentication credentials for this client </div>
                            </div>
                        </div>
                        <div class="environment-tabs mt-2 mt-md-0">
                            <button class="environment-btn active" data-env="production"> Production </button>
                            <button class="environment-btn" data-env="sandbox"> Sandbox </button>
                        </div> 
                    </div>
                </div>
                <div class="card-body">
                    <div class="credential-box">
                        <div class="credential-top">
                            <div class="d-flex align-items-center justify-content-between">
                                <div> 
                                    <span class="credential-title" id="credentialName">Primary Production Credential</span> 
                                    <span class="status-badge ml-2">Active</span> 
                                </div> 
                                <span class="text-muted" style="font-size:11px;">Created 12 Aug 2025</span> 
                            </div>
                        </div>
                        <div class="credential-body">
                            <div class="row">
                                <!-- API KEY -->
                                <div class="col-lg-6">
                                    <div class="field-label"> API Key / Client ID </div>
                                    <div class="credential-field">
                                        <div class="credential-value" id="apiKey"> pk_live_6f9c2d81e57471b7A82 </div>
                                        <button type="button" class="field-action copy-button" data-copy="apiKey" title="Copy API key"> <i class="far fa-copy"></i> </button>
                                    </div>
                                </div>
                                <!-- SECRET -->
                                <div class="col-lg-6 mt-3 mt-lg-0">
                                    <div class="field-label"> API Secret </div>
                                    <div class="credential-field">
                                        <div class="credential-value" id="apiSecret" data-secret="sk_test_DEMO_ONLY_NOT_A_REAL_KEY"> •••••••••••••••••••••••••••••••• </div>
                                        <button type="button" class="field-action" id="toggleSecret" title="Reveal/hide secret"> <i class="far fa-eye"></i> </button>
                                        <button type="button" class="field-action copy-secret" title="Copy secret"> <i class="far fa-copy"></i> </button>
                                    </div>
                                </div>
                            </div>
                            <div class="row mt-3">
                                <div class="col-md-6">
                                    <div class="credential-detail"> 
                                        <span>Environment</span> 
                                        <span id="credentialEnvironment">Production</span> 
                                    </div>
                                    <div class="credential-detail"> <span>Created by</span> <span>Sarah L.</span> </div>
                                    <div class="credential-detail"> <span>Created</span> <span>12 Aug 2025, 11:28</span> </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="credential-detail"> 
                                        <span>Last used</span> 
                                        <span class="text-success">2 minutes ago</span> 
                                    </div>
                                    <div class="credential-detail"> <span>Last rotation</span> <span>12 Aug 2025</span> </div>
                                    <div class="credential-detail"> <span>Expires</span> <span>Never</span> </div>
                                </div>
                            </div>
                            <hr>
                            <div class="d-flex justify-content-between align-items-center flex-wrap">
                                <div class="text-muted mb-2 mb-md-0" style="font-size:11px;"> <i class="fas fa-info-circle mr-1"></i> Last request originated from 203.0.113.24 </div>
                                <div>
                                    <button class="btn btn-light-custom btn-sm mr-1" data-toggle="modal" data-target="#rotateModal"> <i class="fas fa-sync-alt"></i> Rotate Secret </button>
                                    <button class="btn btn-outline-danger btn-sm border-radius" data-toggle="modal" data-target="#revokeModal"> <i class="fas fa-ban"></i> Revoke </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="row">
                <!-- API CONFIGURATION -->
                <div class="col-lg-7 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon"> <i class="fas fa-plug"></i> </div>
                                <div>
                                    <h3 class="card-title">API Configuration</h3>
                                    <div class="section-subtitle"> Endpoint and access configuration </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="row">
                                <div class="col-12">
                                    <div class="form-group">
                                        <div class="field-label"> Production Base URL </div>
                                        <div class="credential-field">
                                            <div class="credential-value" id="productionUrl"> https://api.example.com/v1 </div>
                                            <button type="button" class="field-action copy-button" data-copy="productionUrl" title="Copy Production URL"> <i class="far fa-copy"></i> </button>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-12">
                                    <div class="form-group">
                                        <div class="field-label"> Sandbox Base URL </div>
                                        <div class="credential-field">
                                            <div class="credential-value" id="sandboxUrl"> https://sandbox-api.example.com/v1 </div>
                                            <button type="button" class="field-action copy-button" data-copy="sandboxUrl" title="Copy Sandbox URL"> <i class="far fa-copy"></i> </button>
                                        </div>
                                    </div>
                                </div>
                                
                                <div class="col-md-6">
                                    <div class="endpoint-box">
                                        <div class="endpoint-label"> Rate Limit </div>
                                        <div style="color:var(--theme_color);font-weight:700;"> 1,000 </div> <small class="text-muted">requests / minute</small> 
                                    </div>
                                </div>
                                <div class="col-md-6 mt-3 mt-md-0">
                                    <div class="endpoint-box">
                                        <div class="endpoint-label"> Monthly Limit </div>
                                        <div style="color:var(--theme_color);font-weight:700;"> 1,000,000 </div> <small class="text-muted">requests / month</small> 
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- IP WHITELIST -->
                <div class="col-lg-5 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="d-flex align-items-center justify-content-between">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="fas fa-shield-alt"></i> </div>
                                    <div>
                                        <h3 class="card-title">IP Whitelist</h3>
                                        <div class="section-subtitle"> Approved API request origins </div>
                                    </div>
                                </div>
                                <button class="btn btn-light-custom btn-sm" data-toggle="modal" data-target="#ipModal"> <i class="fas fa-plus"></i> Add IP </button>
                            </div>
                        </div>
                        <div class="card-body">
                            <ul class="ip-list" id="ipList">
                                <li class="ip-item">
                                    <div>
                                        <div class="ip-address"> 203.0.113.24 </div>
                                        <div class="ip-description"> Production server • Last used 2 min ago </div>
                                    </div>
                                    <button class="delete-ip action-btn" title="Remove IP"> 
                                        <img src="<?php echo $base_url; ?>dist/img/delete.png" alt="Delete Icon" width="12">
                                    </button>
                                </li>
                                <li class="ip-item">
                                    <div>
                                        <div class="ip-address"> 203.0.113.25 </div>
                                        <div class="ip-description"> Secondary server </div>
                                    </div>
                                    <button class="delete-ip action-btn"> 
                                        <img src="<?php echo $base_url; ?>dist/img/delete.png" alt="Delete Icon" width="12">    
                                    </button>
                                </li>
                                <li class="ip-item">
                                    <div>
                                        <div class="ip-address"> 198.51.100.40 </div>
                                        <div class="ip-description"> Backup integration gateway </div>
                                    </div>
                                    <button class="delete-ip action-btn"> 
                                        <img src="<?php echo $base_url; ?>dist/img/delete.png" alt="Delete Icon" width="12">    
                                    </button>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
            <!-- WEBHOOK SECURITY -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon purple"> <i class="fas fa-paper-plane"></i> </div>
                            <div>
                                <h3 class="card-title">Webhook Security</h3>
                                <div class="section-subtitle"> Verify callbacks delivered to the client </div>
                            </div>
                        </div>
                        <span class="status-badge">Enabled</span> 
                    </div>
                </div>
                <div class="card-body">
                    <div class="row">
                        <div class="col-lg-7">
                            <div class="field-label"> Webhook Endpoint </div>
                            <div class="credential-field">
                                <div class="credential-value" id="webhookUrl"> https://api.acme.com/integrations/callback </div>
                                <button class="field-action copy-button" data-copy="webhookUrl"> <i class="far fa-copy"></i> </button>
                            </div>
                        </div>
                        <div class="col-lg-5 mt-3 mt-lg-0">
                            <div class="field-label"> Signing Secret </div>
                            <div class="credential-field">
                                <div class="credential-value" id="webhookSecret" data-secret="whsec_71b4ad82d9c4DemoSecret"> •••••••••••••••••••••• </div>
                                <button class="field-action" id="toggleWebhookSecret"> <i class="far fa-eye"></i> </button>
                                <button class="field-action copy-webhook-secret"> <i class="far fa-copy"></i> </button>
                            </div>
                        </div>
                    </div>
                    <div class="mt-3">
                        <button class="btn btn-light-custom btn-sm" id="rotateWebhook"> <i class="fas fa-sync-alt"></i> Rotate Signing Secret </button>
                    </div>
                </div>
            </div>
            <!-- CREDENTIAL HISTORY -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon orange"> <i class="fas fa-history"></i> </div>
                            <div>
                                <h3 class="card-title">Credential History</h3>
                                <div class="section-subtitle"> Credential security and administrative events </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table custom-table">
                        <thead>
                            <tr>
                                <th>Event</th>
                                <th>Environment</th>
                                <th>Credential</th>
                                <th>Performed By</th>
                                <th>IP Address</th>
                                <th>Date / Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td><span class="section-icon"><i class="fas fa-key"></i></span> Credential Created </td>
                                <td>Production</td>
                                <td> pk_live_••••7A82 </td>
                                <td>Sarah L.</td>
                                <td>10.10.4.15</td>
                                <td>12 Aug 2025, 11:28</td>
                            </tr>
                            <tr>
                                <td><span class="section-icon orange" style="background:#fff3dd;color:#e09a13;"><i class="fas fa-sync-alt"></i></span> Secret Rotated </td>
                                <td>Sandbox</td>
                                <td> pk_test_••••913C </td>
                                <td>Alex R.</td>
                                <td>10.10.4.21</td>
                                <td>02 Aug 2025, 15:42</td>
                            </tr>
                            <tr>
                                <td><span class="section-icon danger" style="background:#ffecef;color:#dc3545;"><i class="fas fa-ban"></i></span> Credential Revoked </td>
                                <td>Production</td>
                                <td> pk_live_••••42AF </td>
                                <td>Sarah L.</td>
                                <td>10.10.4.15</td>
                                <td>12 Jul 2025, 09:10</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <div class="copy-toast"id="copyToast">
        <i class="fas fa-check mr-1"></i> Copied to clipboard
    </div>

    <!-- GENERATE CREDENTIAL MODAL -->
    <div class="modal fade" id="generateModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Generate API Credential</h5> 
                        <small class="text-muted">Create a new credential for Acme Corporation.</small> 
                    </div>
                    <button class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <form id="generateForm">
                    <div class="modal-body">
                        <div class="form-group">
                            <label>Credential Name</label>
                            <input type="text" class="form-control" value="Primary API Credential" required> </div>
                        <div class="form-group">
                            <label>Environment</label>
                            <select id="newCredentialEnvironment" class="custom-select">
                                <option value="live"> Production </option>
                                <option value="test"> Sandbox </option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Expiration</label>
                            <select class="custom-select">
                                <option>Never</option>
                                <option>30 Days</option>
                                <option>90 Days</option>
                                <option>180 Days</option>
                                <option>1 Year</option>
                            </select>
                        </div>
                        <div class="alert alert-warning shadow mb-3"> 
                            <div><i class="fas fa-exclamation-triangle mr-1"></i>  The API secret will be shown once after generation. Copy it and store it securely. </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                        <button type="submit" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-key"></i> Generate </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
    <!-- NEW SECRET RESULT MODAL -->
    <div class="modal fade" id="secretResultModal" tabindex="-1" data-backdrop="static" data-keyboard="false">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Credential Generated</h5> 
                </div>
                <div class="modal-body">
                    <div class="alert alert-warning shadow mb-3"> 
                        <div><i class="fas fa-exclamation-triangle mr-1"></i> <strong>Copy this secret now.</strong> For security reasons, you may not be able to view it again. </div>
                    </div>
                    <div class="endpoint-box mb-2">
                        <div class="field-label"> API Key </div>
                        <div class="secret-value" id="generatedKey"> </div>
                        <button class="btn btn-light-custom btn-sm mt-2 copy-button" data-copy="generatedKey"> <i class="far fa-copy"></i> Copy API Key </button>
                    </div>
                    <div class="endpoint-box mb-2">
                        <div class="field-label"> API Secret </div>
                        <div class="secret-value" id="generatedSecret"> </div>
                        <button class="btn btn-primary border-radius btn-sm mt-2 copy-button" data-copy="generatedSecret"> <i class="far fa-copy"></i> Copy Secret </button>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-primary border-radius btn-sm" data-dismiss="modal"> I've Saved the Secret </button>
                </div>
            </div>
        </div>
    </div>
    <!-- ROTATE MODAL -->
    <div class="modal fade" id="rotateModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Rotate API Secret</h5> 
                        <small class="text-muted">Generate a replacement secret.</small> 
                    </div>
                    <button class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="alert alert-warning shadow mb-3">
                        <div> <i class="fas fa-exclamation-triangle mr-1"></i> Applications using the current secret may stop authenticating after it is revoked. Update the client integration immediately after rotation. </div>
                    </div>
                    <div class="form-group mt-3">
                        <label>Current secret behavior</label>
                        <select class="custom-select">
                            <option> Keep old secret active for 24 hours </option>
                            <option> Revoke old secret immediately </option>
                            <option> Keep old secret active for 7 days </option>
                        </select>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button class="btn btn-primary border-radius btn-sm" id="confirmRotate"> <i class="fas fa-sync-alt"></i> Rotate Secret </button>
                </div>
            </div>
        </div>
    </div>
    <!-- REVOKE MODAL -->
    <div class="modal fade" id="revokeModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Revoke Credential</h5>
                    <button class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="alert alert-warning shadow mb-3">
                        <i class="fas fa-exclamation-triangle mr-1"></i> Are you sure you want to revoke this API credential? Requests using this credential will no longer authenticate.
                    </div>
                    <div class="form-group">
                        <label> Type REVOKE to confirm </label>
                        <input type="text" id="revokeConfirm" class="form-control" autocomplete="off" placeholder="REVOKE"> 
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button class="btn btn-danger border-radius btn-sm" id="confirmRevoke" disabled> <i class="fas fa-ban"></i> Revoke Credential </button>
                </div>
            </div>
        </div>
    </div>
    <!-- ADD IP MODAL -->
    <div class="modal fade" id="ipModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Add IP Address</h5>
                    <button class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <form id="ipForm">
                    <div class="modal-body">
                        <div class="form-group">
                            <label>IP Address</label>
                            <input type="text" id="newIp" class="form-control" placeholder="203.0.113.10" required> 
                        </div>
                        <div class="form-group">
                            <label>Description</label>
                            <input type="text" id="ipDescription" class="form-control" placeholder="e.g. Production server"> 
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                        <button type="submit" class="btn btn-primary border-radius btn-sm"> Add IP </button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <script>
        $(function () {

            /* --------------------------------------
            CLIENT ID
            -------------------------------------- */

            var params = new URLSearchParams(window.location.search);
            var clientId = params.get('id') || '1001';

            console.log('Credential page client:', clientId);


            /* --------------------------------------
            COPY
            -------------------------------------- */

            function copyText(text) {

                if (navigator.clipboard && window.isSecureContext) {

                    navigator.clipboard
                        .writeText(text)
                        .then(showCopyToast);

                } else {

                    var textarea = $('<textarea>')
                        .val(text)
                        .css({
                            position: 'fixed',
                            opacity: 0
                        })
                        .appendTo('body');

                    textarea[0].select();

                    document.execCommand('copy');

                    textarea.remove();

                    showCopyToast();
                }
            }


            function showCopyToast() {

                $('#copyToast')
                    .stop(true, true)
                    .fadeIn(150)
                    .delay(1200)
                    .fadeOut(250);
            }


            $('.copy-button').on('click', function () {

                var id = $(this).data('copy');

                var text = $('#' + id).text().trim();

                copyText(text);
            });


            /* --------------------------------------
            SECRET VISIBILITY
            -------------------------------------- */

            function toggleSecret(element, button) {

                var hiddenText =
                    '••••••••••••••••••••••••••••••••';

                var visible = element.data('visible') === true;

                if (visible) {

                    element.text(hiddenText);
                    element.data('visible', false);

                    button.find('i')
                        .removeClass('fa-eye-slash')
                        .addClass('fa-eye');

                } else {

                    element.text(element.data('secret'));
                    element.data('visible', true);

                    button.find('i')
                        .removeClass('fa-eye')
                        .addClass('fa-eye-slash');
                }
            }


            $('#toggleSecret').on('click', function () {

                toggleSecret(
                    $('#apiSecret'),
                    $(this)
                );
            });


            $('#toggleWebhookSecret').on('click', function () {

                toggleSecret(
                    $('#webhookSecret'),
                    $(this)
                );
            });


            $('.copy-secret').on('click', function () {

                copyText(
                    $('#apiSecret').data('secret')
                );
            });


            $('.copy-webhook-secret').on('click', function () {

                copyText(
                    $('#webhookSecret').data('secret')
                );
            });


            /* --------------------------------------
            ENVIRONMENT TABS
            -------------------------------------- */

            $('.environment-btn').on('click', function () {

                $('.environment-btn')
                    .removeClass('active');

                $(this)
                    .addClass('active');

                var env = $(this).data('env');

                if (env === 'sandbox') {

                    $('#credentialName')
                        .text('Primary Sandbox Credential');

                    $('#apiKey')
                        .text('pk_test_d71c9e92af34913C');

                    $('#apiSecret')
                        .data('secret', 'sk_test_DemoSandboxSecret2913C')
                        .data('visible', false)
                        .text('••••••••••••••••••••••••••••••••');

                    $('#credentialEnvironment')
                        .text('Sandbox');

                } else {

                    $('#credentialName')
                        .text('Primary Production Credential');

                    $('#apiKey')
                        .text('pk_live_6f9c2d81e57471b7A82');

                    $('#apiSecret')
                        .data('secret', 'sk_test_DEMO_ONLY_NOT_A_REAL_KEY')
                        .data('visible', false)
                        .text('••••••••••••••••••••••••••••••••');

                    $('#credentialEnvironment')
                        .text('Production');
                }

                $('#toggleSecret i')
                    .removeClass('fa-eye-slash')
                    .addClass('fa-eye');
            });


            /* --------------------------------------
            GENERATE DEMO CREDENTIAL

            In production:
            DO NOT generate secrets in JavaScript.
            Request them from your secure backend.
            -------------------------------------- */

            function randomString(length) {

                var chars =
                    'ABCDEFGHIJKLMNOPQRSTUVWXYZ' +
                    'abcdefghijklmnopqrstuvwxyz' +
                    '0123456789';

                var value = '';

                for (var i = 0; i < length; i++) {

                    value += chars.charAt(
                        Math.floor(Math.random() * chars.length)
                    );
                }

                return value;
            }


            $('#generateForm').on('submit', function (e) {

                e.preventDefault();

                var env =
                    $('#newCredentialEnvironment').val();

                var apiKey =
                    'pk_' +
                    env +
                    '_' +
                    randomString(24);

                var apiSecret =
                    'sk_' +
                    env +
                    '_' +
                    randomString(40);

                $('#generatedKey')
                    .text(apiKey);

                $('#generatedSecret')
                    .text(apiSecret);

                $('#generateModal').modal('hide');

                setTimeout(function () {

                    $('#secretResultModal')
                        .modal('show');

                }, 300);

                /*
                * PRODUCTION EXAMPLE:
                *
                * $.ajax({
                *     url: '/api/clients/' + clientId + '/credentials',
                *     method: 'POST',
                *     contentType: 'application/json',
                *     data: JSON.stringify({
                *         environment: env
                *     }),
                *     success: function(response) {
                *         $('#generatedKey').text(response.api_key);
                *         $('#generatedSecret').text(response.secret);
                *         $('#secretResultModal').modal('show');
                *     }
                * });
                */
            });


            /* --------------------------------------
            ROTATE SECRET DEMO
            -------------------------------------- */

            $('#confirmRotate').on('click', function () {

                var newSecret =
                    'sk_live_' +
                    randomString(40);

                $('#generatedKey')
                    .text($('#apiKey').text());

                $('#generatedSecret')
                    .text(newSecret);

                $('#apiSecret')
                    .data('secret', newSecret)
                    .data('visible', false)
                    .text('••••••••••••••••••••••••••••••••');

                $('#rotateModal').modal('hide');

                setTimeout(function () {

                    $('#secretResultModal')
                        .modal('show');

                }, 300);
            });


            /* --------------------------------------
            REVOKE
            -------------------------------------- */

            $('#revokeConfirm').on('input', function () {

                $('#confirmRevoke')
                    .prop(
                        'disabled',
                        $(this).val() !== 'REVOKE'
                    );
            });


            $('#confirmRevoke').on('click', function () {

                $('#revokeModal').modal('hide');

                $('#revokeConfirm').val('');

                $(this).prop('disabled', true);

                alert('Credential revoked.');

                /*
                * Production:
                *
                * DELETE /api/clients/{clientId}/credentials/{credentialId}
                */
            });


            /* --------------------------------------
            ADD IP
            -------------------------------------- */

            $('#ipForm').on('submit', function (e) {

                e.preventDefault();

                var ip =
                    $('#newIp').val().trim();

                var description =
                    $('#ipDescription').val().trim() ||
                    'Approved IP address';

                if (!ip) {
                    return;
                }

                var html = `
                    <li class="ip-item">
                        <div>
                            <div class="ip-address"></div>
                            <div class="ip-description"></div>
                        </div>

                        <button class="delete-ip"
                                title="Remove IP">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </li>
                `;

                var item = $(html);

                item.find('.ip-address')
                    .text(ip);

                item.find('.ip-description')
                    .text(description);

                $('#ipList').append(item);

                $('#ipModal').modal('hide');

                this.reset();
            });


            /* --------------------------------------
            REMOVE IP
            -------------------------------------- */

            $(document).on('click', '.delete-ip', function () {

                var item = $(this).closest('.ip-item');

                if (confirm('Remove this IP address from the whitelist?')) {

                    item.fadeOut(150, function () {
                        item.remove();
                    });
                }
            });


            /* --------------------------------------
            ROTATE WEBHOOK SECRET
            -------------------------------------- */

            $('#rotateWebhook').on('click', function () {

                if (!confirm('Rotate the webhook signing secret?')) {
                    return;
                }

                var secret =
                    'whsec_' +
                    randomString(36);

                $('#webhookSecret')
                    .data('secret', secret)
                    .data('visible', false)
                    .text('•••••••••••••••••••••••');

                $('#generatedKey')
                    .text('Webhook Signing Secret');

                $('#generatedSecret')
                    .text(secret);

                $('#secretResultModal')
                    .modal('show');
            });

        });
    </script>

<?php include("../footer.php") ?>