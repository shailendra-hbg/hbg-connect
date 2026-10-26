<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Supplier API Configuration</h3>
                </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>dashboard.php">Home</a></li>
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>suppliers/suppliers.php">Supplier</a></li>
                        <li class="breadcrumb-item active"><a href="<?php echo $base_url; ?>suppliers/supplier-details.php?id=000001">SUP-000001</a></li>
                        <li class="breadcrumb-item active">API Configuration</li>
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
                            <div class="client-meta"> SUP-000001 • API Supplier • 28 Markets • Supply Manager: Priya K. </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <a href="supplier-details.php?id=2001" class="btn btn-light-custom btn-sm mr-1">
                            <i class="fas fa-arrow-left"></i> Supplier Details
                        </a>
                        <button class="btn btn-primary border-radius btn-sm" data-toggle="modal" data-target="#integrationModal">
                            <i class="fas fa-plus"></i> Add Integration
                        </button>
                    </div>
                </div>
            </div>

            <!-- INTEGRATION SWITCHER -->
            <div class="card payslip-card position-relative flex-fill p-3">
                <div class="row align-items-end">
                    <div class="col-lg-5">
                        <div class="field-label"> Selected Integration </div>
                        <select id="integrationSelector" class="form-control integration-option">
                            <option value="production"> INT-000121 — Supply API v1 — Production </option>
                            <option value="sandbox"> INT-000122 — Supply API v1 — Sandbox </option>
                        </select>
                    </div>
                    <div class="col-lg-3 mt-3 mt-lg-0">
                        <div class="field-label"> Environment </div>
                        <div> <span id="environmentBadge" class="soft-badge">Production</span> </div>
                    </div>
                    <div class="col-lg-4 mt-3 mt-lg-0 text-lg-right"> 
                        <span id="integrationStatus" class="status-badge status-active">Active</span>
                        <button class="btn btn-light-custom btn-sm ml-1" data-toggle="modal" data-target="#editIntegrationModal"> <i class="far fa-edit"></i> Edit </button>
                    </div>
                </div>
            </div>

            <!-- KPI Cards -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">API Health</div>
                            <div class="summary-value">Healthy</div>
                            <div class="summary-change green">99.97% successful</div>
                            <div class="summary-icon green"><i class="fas fa-heartbeat"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">P95 Latency</div>
                            <div class="summary-value">218 ms</div>
                            <div class="summary-change green">Within target</div>
                            <div class="summary-icon primary"><i class="far fa-clock"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Failed Calls (24h)</div>
                            <div class="summary-value">12</div>
                            <div class="summary-change green">0.03% of API calls</div>
                            <div class="summary-icon danger"><i class="fas fa-exclamation-triangle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Postback Delivery</div>
                            <div class="summary-value">31.4%</div>
                            <div class="summary-change">Last success 1 min ago</div>
                            <div class="summary-icon purple"><i class="fas fa-paper-plane"></i></div>
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- INTEGRATION + AUTH -->

            <div class="row">

                <!-- Configuration -->
                <div class="col-lg-6 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon"> <i class="fas fa-cogs"></i> </div>
                                <div>
                                    <h3 class="card-title">Integration Configuration</h3>
                                    <div class="section-subtitle"> Primary integration settings </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="detail-row">
                                <div class="detail-label">Integration ID</div>
                                <div class="detail-value" id="detailIntegrationId"> INT-000121 </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Integration Name</div>
                                <div class="detail-value"> Panel Network Supply API </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Direction</div>
                                <div class="detail-value"> Supply </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">API Version</div>
                                <div class="detail-value"> v1 </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Base URL</div>
                                <div class="detail-value" id="baseUrl"> https://api.panelnetwork.example/v1 </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Technical Owner</div>
                                <div class="detail-value"> Daniel M. </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Last Successful Call</div>
                                <div class="detail-value text-success"> 1 minute ago </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Last Error</div>
                                <div class="detail-value"> 18 hours ago </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Authentication -->
                <div class="col-lg-6 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="d-flex align-items-center justify-content-between">
                                <div class="section-heading d-flex">
                                    <div class="section-icon purple"> <i class="fas fa-key"></i> </div>
                                    <div>
                                        <h3 class="card-title">Authentication</h3>
                                        <div class="section-subtitle"> Secure credential reference </div>
                                    </div>
                                </div>
                                <button class="btn btn-light-custom btn-sm"> <i class="fas fa-sync-alt"></i> Rotate </button>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="detail-row">
                                <div class="detail-label">Authentication Type</div>
                                <div class="detail-value"> API Key + Signature </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Credential Reference</div>
                                <div class="detail-value"> CRD-000284 </div>
                            </div>
                            <div class="mt-3">
                                <div class="field-label"> API KEY </div>
                                <div class="credential-field">
                                    <div class="credential-value" id="apiKey"> hbg_supply_live_8b4d••••••A91F </div>
                                    <button class="field-action" id="copyKey" title="Copy masked reference"> <i class="far fa-copy"></i> </button>
                                </div>
                            </div>
                            <div class="mt-2">
                                <div class="field-label"> SECRET </div>
                                <div class="credential-field">
                                    <div class="credential-value"> Stored in secure secret manager </div>
                                    <button class="field-action" title="Secret unavailable"> <i class="fas fa-lock"></i> </button>
                                </div>
                            </div>
                            <div class="row mt-3">
                                <div class="col-md-6">
                                    <div class="detail-row">
                                        <div class="detail-label">Created</div>
                                        <div class="detail-value">12 Mar 2026</div>
                                    </div>
                                    <div class="detail-row">
                                        <div class="detail-label">Last Rotation</div>
                                        <div class="detail-value">20 Sep 2026</div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="detail-row">
                                        <div class="detail-label">Expires</div>
                                        <div class="detail-value">20 Dec 2026</div>
                                    </div>
                                    <div class="detail-row">
                                        <div class="detail-label">Status</div>
                                        <div class="detail-value text-success">Active</div>
                                    </div>
                                </div>
                            </div>
                            <div class="alert alert-warning mt-3 mb-0">
                                <div><i class="fas fa-shield-alt mr-1"></i> Existing raw secrets are not exposed by this page. New secrets should only be displayed once during secure generation or rotation. </div>
                            </div>
                        </div>
                    </div>
                </div>
                
            </div>

            <!-- ENDPOINTS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon green"> <i class="fas fa-code"></i> </div>
                            <div>
                                <h3 class="card-title">API Endpoints</h3>
                                <div class="section-subtitle"> Callable supplier integration interfaces </div>
                            </div>
                        </div>
                        <button class="btn btn-light-custom btn-sm" data-toggle="modal" data-target="#endpointModal"> <i class="fas fa-plus"></i> Add Endpoint </button>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table custom-table">
                        <thead>
                            <tr>
                                <th>Endpoint</th>
                                <th>Method</th>
                                <th>Path</th>
                                <th>Timeout</th>
                                <th>Rate Limit</th>
                                <th>Last Call</th>
                                <th>P95</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody id="endpointTable">
                            <tr>
                                <td>Survey Inventory</td>
                                <td><span class="method method-get">GET</span></td>
                                <td><span class="endpoint-path">/surveys</span></td>
                                <td>5 sec</td>
                                <td>1,000/min</td>
                                <td>1 min ago</td>
                                <td>182 ms</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td>
                                    <button class="btn btn-light-custom btn-sm test-endpoint" data-endpoint="Survey Inventory"> Test </button>
                                </td>
                            </tr>
                            <tr>
                                <td>Survey Detail</td>
                                <td><span class="method method-get">GET</span></td>
                                <td><span class="endpoint-path">/surveys/{id}</span></td>
                                <td>5 sec</td>
                                <td>1,000/min</td>
                                <td>3 min ago</td>
                                <td>206 ms</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td>
                                    <button class="btn btn-light-custom btn-sm test-endpoint" data-endpoint="Survey Detail"> Test </button>
                                </td>
                            </tr>
                            <tr>
                                <td>Eligibility</td>
                                <td><span class="method method-post">POST</span></td>
                                <td><span class="endpoint-path">/eligibility</span></td>
                                <td>5 sec</td>
                                <td>800/min</td>
                                <td>2 min ago</td>
                                <td>218 ms</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td>
                                    <button class="btn btn-light-custom btn-sm test-endpoint" data-endpoint="Eligibility"> Test </button>
                                </td>
                            </tr>
                            <tr>
                                <td>Respondent Entry</td>
                                <td><span class="method method-post">POST</span></td>
                                <td><span class="endpoint-path">/respondents/entry</span></td>
                                <td>5 sec</td>
                                <td>1,000/min</td>
                                <td>30 sec ago</td>
                                <td>194 ms</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td>
                                    <button class="btn btn-light-custom btn-sm test-endpoint" data-endpoint="Respondent Entry"> Test </button>
                                </td>
                            </tr>
                            <tr>
                                <td>Outcome</td>
                                <td><span class="method method-post">POST</span></td>
                                <td><span class="endpoint-path">/outcomes</span></td>
                                <td>8 sec</td>
                                <td>600/min</td>
                                <td>4 min ago</td>
                                <td>242 ms</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td>
                                    <button class="btn btn-light-custom btn-sm test-endpoint" data-endpoint="Outcome"> Test </button>
                                </td>
                            </tr>
                            <tr>
                                <td>Reporting</td>
                                <td><span class="method method-get">GET</span></td>
                                <td><span class="endpoint-path">/reports</span></td>
                                <td>10 sec</td>
                                <td>100/min</td>
                                <td>2 hours ago</td>
                                <td>384 ms</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td>
                                    <button class="btn btn-light-custom btn-sm test-endpoint" data-endpoint="Reporting"> Test </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="px-3 pb-3">
                    <div id="testResult" class="test-result"> <i class="fas fa-check-circle mr-1"></i> <strong id="testResultEndpoint"></strong> responded successfully. <span id="testResultTime"></span> </div>
                </div>
            </div>

            <!-- MAPPING + IP -->

            <div class="row">

                <!-- Mappings -->
                <div class="col-lg-7 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="d-flex align-items-center justify-content-between">
                                <div class="section-heading d-flex">
                                    <div class="section-icon purple"> <i class="fas fa-random"></i> </div>
                                    <div>
                                        <h3 class="card-title">Mapping Configuration</h3>
                                        <div class="section-subtitle"> Supplier values mapped to HBG standard entities </div>
                                    </div>
                                </div>
                                <a href="#" class="btn btn-light-custom btn-sm">Manage Mappings</a>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="row">
                                <div class="col-md-3 col-6 mb-3">
                                    <div class="endpoint-box text-center">
                                        <div class="summary-value">28</div>
                                        <div class="mapping-label">COUNTRIES</div>
                                    </div>
                                </div>
                                <div class="col-md-3 col-6 mb-3">
                                    <div class="endpoint-box text-center">
                                        <div class="summary-value">12</div>
                                        <div class="mapping-label">LANGUAGES</div>
                                    </div>
                                </div>
                                <div class="col-md-3 col-6 mb-3">
                                    <div class="endpoint-box text-center">
                                        <div class="summary-value">84</div>
                                        <div class="mapping-label">QUALIFICATIONS</div>
                                    </div>
                                </div>
                                <div class="col-md-3 col-6 mb-3">
                                    <div class="endpoint-box text-center">
                                        <div class="summary-value">426</div>
                                        <div class="mapping-label">ANSWERS</div>
                                    </div>
                                </div>
                                <div class="col-md-3 col-6">
                                    <div class="endpoint-box text-center">
                                        <div class="summary-value">9</div>
                                        <div class="mapping-label">STATUSES</div>
                                    </div>
                                </div>
                                <div class="col-md-3 col-6">
                                    <div class="endpoint-box text-center">
                                        <div class="summary-value">14</div>
                                        <div class="mapping-label">TERMINATIONS</div>
                                    </div>
                                </div>
                                <div class="col-md-3 col-6">
                                    <div class="endpoint-box text-center">
                                        <div class="summary-value">5</div>
                                        <div class="mapping-label">DEVICES</div>
                                    </div>
                                </div>
                                <div class="col-md-3 col-6">
                                    <div class="endpoint-box text-center">
                                        <div class="summary-value text-warning">3</div>
                                        <div class="mapping-label">UNMAPPED</div>
                                    </div>
                                </div>
                            </div>
                            <div class="alert alert-warning mt-3 mb-0">
                                <div><i class="fas fa-exclamation-circle mr-1"></i> Three external answer values are currently unmapped. Unmapped values should not silently enter core HBG qualification or routing logic. </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- IP whitelist -->
                <div class="col-lg-5 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="d-flex align-items-center justify-content-between">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="fas fa-network-wired"></i> </div>
                                    <div>
                                        <h3 class="card-title">IP Whitelist</h3>
                                        <div class="section-subtitle"> Approved supplier network origins </div>
                                    </div>
                                </div>
                                <button class="btn btn-light-custom btn-sm" data-toggle="modal" data-target="#ipModal"> <i class="fas fa-plus"></i> Add IP </button>
                            </div>
                        </div>
                        <div class="card-body">
                            <ul id="ipList" class="ip-list">
                                <li class="ip-item">
                                    <div>
                                        <div class="ip-address"> 203.0.113.24 </div>
                                        <div class="ip-meta"> Production Gateway • Active </div>
                                    </div>
                                    <button class="action-btn remove-ip"> <img src="<?php echo $base_url; ?>dist/img/delete.png" alt="Delete Icon" width="12"> </button>
                                </li>
                                <li class="ip-item">
                                    <div>
                                        <div class="ip-address"> 203.0.113.25 </div>
                                        <div class="ip-meta"> Secondary Gateway • Active </div>
                                    </div>
                                    <button class="action-btn remove-ip"> <img src="<?php echo $base_url; ?>dist/img/delete.png" alt="Delete Icon" width="12"> </button>
                                </li>
                                <li class="ip-item">
                                    <div>
                                        <div class="ip-address"> 198.51.100.40 </div>
                                        <div class="ip-meta"> Backup Gateway • Active </div>
                                    </div>
                                    <button class="action-btn remove-ip"> <img src="<?php echo $base_url; ?>dist/img/delete.png" alt="Delete Icon" width="12"> </button>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

            </div>

            <!-- WEBHOOK + RATE/RETRY -->
            <div class="row">

                <!-- Postback -->
                <div class="col-lg-7 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon"> <i class="fas fa-paper-plane"></i> </div>
                                <div>
                                    <h3 class="card-title">Webhooks & Postbacks</h3>
                                    <div class="section-subtitle"> Asynchronous supplier outcome notifications </div>
                                </div>
                            </div>
                        </div>
                        <div class="table-responsive">
                            <table class="table custom-table">
                                <thead>
                                    <tr>
                                        <th>Event</th>
                                        <th>Direction</th>
                                        <th>URL</th>
                                        <th>Last Delivery</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>survey.complete</td>
                                        <td>Outgoing</td>
                                        <td> <span class="endpoint-path">
                                                            /hbg/outcome
                                                        </span> </td>
                                        <td>1 min ago</td>
                                        <td> <span class="status-badge status-active">
                                                            Active
                                                        </span> </td>
                                    </tr>
                                    <tr>
                                        <td>survey.terminate</td>
                                        <td>Outgoing</td>
                                        <td> <span class="endpoint-path">
                                                            /hbg/outcome
                                                        </span> </td>
                                        <td>4 min ago</td>
                                        <td> <span class="status-badge status-active">
                                                            Active
                                                        </span> </td>
                                    </tr>
                                    <tr>
                                        <td>survey.quota_full</td>
                                        <td>Outgoing</td>
                                        <td> <span class="endpoint-path">
                                                            /hbg/outcome
                                                        </span> </td>
                                        <td>12 min ago</td>
                                        <td> <span class="status-badge status-active">
                                                            Active
                                                        </span> </td>
                                    </tr>
                                    <tr>
                                        <td>survey.security</td>
                                        <td>Outgoing</td>
                                        <td> <span class="endpoint-path">
                                                            /hbg/security
                                                        </span> </td>
                                        <td>38 min ago</td>
                                        <td> <span class="status-badge status-active">
                                                            Active
                                                        </span> </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <!-- Rate limit -->
                <div class="col-lg-5 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon orange"> <i class="fas fa-tachometer-alt"></i> </div>
                                <div>
                                    <h3 class="card-title">Rate Limit & Retry</h3>
                                    <div class="section-subtitle"> Throttling and failure recovery </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="detail-row">
                                <div class="detail-label">Requests / Minute</div>
                                <div class="detail-value">1,000</div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Requests / Hour</div>
                                <div class="detail-value">40,000</div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Default Timeout</div>
                                <div class="detail-value">5 seconds</div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Retry Count</div>
                                <div class="detail-value">3</div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Retry Delay</div>
                                <div class="detail-value">2 seconds</div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">Backoff</div>
                                <div class="detail-value">Exponential</div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label">429 Handling</div>
                                <div class="detail-value">Respect Retry-After</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- TESTING / DEPLOYMENT -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon green"> <i class="fas fa-vial"></i> </div>
                            <div>
                                <h3 class="card-title">Testing & Production Lifecycle</h3>
                                <div class="section-subtitle"> Sandbox, UAT, certification and production readiness </div>
                            </div>
                        </div>
                        <button id="runHealthTest" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-play"></i> Run Integration Test </button>
                    </div>
                </div>
                <div class="card-body">
                    <div class="deployment-flow">
                        <div class="deployment-step done">
                            <div class="step-icon"> <i class="fas fa-check"></i> </div>
                            <div class="step-label"> Sandbox </div>
                        </div>
                        <div class="deployment-step done">
                            <div class="step-icon"> <i class="fas fa-check"></i> </div>
                            <div class="step-label"> Integration Test </div>
                        </div>
                        <div class="deployment-step done">
                            <div class="step-icon"> <i class="fas fa-check"></i> </div>
                            <div class="step-label"> UAT </div>
                        </div>
                        <div class="deployment-step done">
                            <div class="step-icon"> <i class="fas fa-check"></i> </div>
                            <div class="step-label"> Certification </div>
                        </div>
                        <div class="deployment-step current">
                            <div class="step-icon"> <i class="fas fa-rocket"></i> </div>
                            <div class="step-label"> Production </div>
                        </div>
                    </div>
                    <div id="healthTestResult" class="test-result"> <i class="fas fa-check-circle mr-1"></i> Integration test completed: <strong>
                                            authentication, endpoints, mappings and postback connectivity passed.
                                        </strong> </div>
                </div>
            </div>

            <!-- CHANGE LOG -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon purple"> <i class="fas fa-history"></i></div>
                            <div>
                                <h3 class="card-title">Integration Change Log</h3>
                                <div class="section-subtitle"> Recent configuration and security changes </div>
                            </div>
                        </div>
                        <a href="supplier-activity.php?id=2001" class="btn btn-light-custom btn-sm">View Full Activity</a>
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table custom-table" id="changeLogTable">
                        <thead>
                            <tr>
                                <th>Date / Time</th>
                                <th>Change</th>
                                <th>Entity</th>
                                <th>Previous</th>
                                <th>New</th>
                                <th>Changed By</th>
                                <th>Correlation ID</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>20 Sep 2026, 15:42</td>
                                <td>Credential Rotated</td>
                                <td>CRD-000284</td>
                                <td>Previous secret</td>
                                <td>New secret reference</td>
                                <td>Daniel M.</td>
                                <td>COR-984122</td>
                            </tr>
                            <tr>
                                <td>18 Sep 2026, 12:10</td>
                                <td>IP Added</td>
                                <td>INT-000121</td>
                                <td>—</td>
                                <td>198.51.100.40</td>
                                <td>Daniel M.</td>
                                <td>COR-981372</td>
                            </tr>
                            <tr>
                                <td>12 Sep 2026, 09:28</td>
                                <td>Rate Limit Changed</td>
                                <td>INT-000121</td>
                                <td>750/min</td>
                                <td>1,000/min</td>
                                <td>Alex R.</td>
                                <td>COR-972844</td>
                            </tr>
                            <tr>
                                <td>05 Sep 2026, 16:05</td>
                                <td>Status Mapping Updated</td>
                                <td>MAP-000812</td>
                                <td>External 8 → OTHER</td>
                                <td>External 8 → QUOTA_FULL</td>
                                <td>Daniel M.</td>
                                <td>COR-963510</td>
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

    <!-- ADD INTEGRATION MODAL -->
    <div class="modal fade" id="integrationModal" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Add Supplier Integration</h5> 
                        <small class="text-muted">Create another technical integration for this supplier.</small> 
                    </div>
                    <button class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <form id="addIntegrationForm">
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label>Integration Name *</label>
                                    <input type="text" class="form-control" placeholder="e.g. Panel Network Supply API v2" required> 
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="form-group">
                                    <label>API Version *</label>
                                    <input type="text" class="form-control" placeholder="v2" required> 
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="form-group">
                                    <label>Environment *</label>
                                    <select class="custom-select" required>
                                        <option>Sandbox</option>
                                        <option>Production</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label>Base URL *</label>
                                    <input type="url" class="form-control" placeholder="https://api.supplier.com/v2" required>
                                 </div>
                            </div>
                            <div class="col-md-3">
                                <div class="form-group">
                                    <label>Authentication</label>
                                    <select class="custom-select">
                                        <option>API Key</option>
                                        <option>Bearer Token</option>
                                        <option>OAuth 2.0</option>
                                        <option>Basic Auth</option>
                                        <option>Signature</option>
                                        <option>Certificate</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="form-group">
                                    <label>Status</label>
                                    <select class="custom-select">
                                        <option>Setup</option>
                                        <option>Testing</option>
                                        <option>UAT</option>
                                        <option>Ready</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div class="alert alert-warning mb-0">
                            <div><i class="fas fa-shield-alt mr-1"></i> Creating an integration does not automatically activate it for production. Testing, UAT/certification and controlled production activation should be separate auditable actions. </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                        <button type="submit" class="btn btn-primary border-radius btn-sm"> Create Integration </button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <!-- EDIT INTEGRATION MODAL -->
    <div class="modal fade" id="editIntegrationModal" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Edit Integration</h5>
                    <button class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <form id="editIntegrationForm">
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label>Integration Name</label>
                                    <input class="form-control" value="Panel Network Supply API"> 
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="form-group">
                                    <label>API Version</label>
                                    <input class="form-control" value="v1"> 
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="form-group">
                                    <label>Status</label>
                                    <select class="custom-select">
                                        <option selected>Active</option>
                                        <option>Testing</option>
                                        <option>Inactive</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-8">
                                <div class="form-group">
                                    <label>Base URL</label>
                                    <input class="form-control" value="https://api.panelnetwork.example/v1"> 
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="form-group">
                                    <label>Technical Owner</label>
                                    <select class="custom-select">
                                        <option selected>Daniel M.</option>
                                        <option>Alex R.</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                        <button class="btn btn-primary border-radius btn-sm"> <i class="fas fa-save"></i> Save Changes </button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <!-- ADD ENDPOINT -->
    <div class="modal fade" id="endpointModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Add API Endpoint</h5>
                    <button class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <form id="endpointForm">
                    <div class="modal-body">
                        <div class="form-group">
                            <label>Endpoint Name *</label>
                            <input id="newEndpointName" class="form-control" placeholder="e.g. Feasibility" required> 
                        </div>
                        <div class="row">
                            <div class="col-4">
                                <div class="form-group">
                                    <label>Method</label>
                                    <select id="newEndpointMethod" class="custom-select">
                                        <option>GET</option>
                                        <option>POST</option>
                                        <option>PUT</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-8">
                                <div class="form-group">
                                    <label>Path *</label>
                                    <input id="newEndpointPath" class="form-control" placeholder="/feasibility" required> 
                                </div>
                            </div>
                        </div>
                        <div class="row">
                            <div class="col-6">
                                <div class="form-group">
                                    <label>Timeout (seconds)</label>
                                    <input id="newEndpointTimeout" type="number" class="form-control" value="5"> 
                                </div>
                            </div>
                            <div class="col-6">
                                <div class="form-group">
                                    <label>Rate Limit / Minute</label>
                                    <input id="newEndpointLimit" type="number" class="form-control" value="500"> 
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                        <button type="submit" class="btn btn-primary border-radius btn-sm"> Add Endpoint </button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <!-- IP MODAL -->
    <div class="modal fade" id="ipModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">Add Whitelisted IP</h5>
                    <button class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <form id="ipForm">
                    <div class="modal-body">
                        <div class="form-group">
                            <label>IP Address *</label>
                            <input id="newIp" class="form-control" placeholder="203.0.113.10" required> 
                        </div>
                        <div class="form-group">
                            <label>Description</label>
                            <input id="newIpDescription" class="form-control" placeholder="Production Gateway"> 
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
        $(function() {
            var params = new URLSearchParams(window.location.search);
            var supplierId = params.get('id') || '2001';
            /* =====================================================
            INTEGRATION SWITCHER
            ===================================================== */
            $('#integrationSelector').on('change', function() {
                var environment = $(this).val();
                if(environment === 'sandbox') {
                    $('#environmentBadge').text('Sandbox');
                    $('#integrationStatus').removeClass('status-active').addClass('status-testing').text('Testing');
                    $('#detailIntegrationId').text('INT-000122');
                    $('#baseUrl').text('https://sandbox-api.panelnetwork.example/v1');
                    $('#apiKey').text('hbg_supply_test_6c2f••••••21D4');
                } else {
                    $('#environmentBadge').text('Production');
                    $('#integrationStatus').removeClass('status-testing').addClass('status-active').text('Active');
                    $('#detailIntegrationId').text('INT-000121');
                    $('#baseUrl').text('https://api.panelnetwork.example/v1');
                    $('#apiKey').text('hbg_supply_live_8b4d••••••A91F');
                }
            });
            /* =====================================================
            COPY MASKED API KEY
            ===================================================== */
            $('#copyKey').on('click', function() {
                var value = $('#apiKey').text().trim();
                if(navigator.clipboard && window.isSecureContext) {
                    navigator.clipboard.writeText(value);
                }
                var button = $(this);
                button.html('<i class="fas fa-check text-success"></i>');
                setTimeout(function() {
                    button.html('<i class="far fa-copy"></i>');
                }, 1200);
            });
            /* =====================================================
            TEST INDIVIDUAL ENDPOINT
            ===================================================== */
            $(document).on('click', '.test-endpoint', function() {
                var endpoint = $(this).data('endpoint');
                var button = $(this);
                button.prop('disabled', true).html('<i class="fas fa-circle-notch fa-spin"></i>');
                /*
                * UI DEMO.
                *
                * Production should call a controlled backend
                * integration-test service instead of performing
                * partner calls directly from the browser.
                */
                setTimeout(function() {
                    var latency = Math.floor(130 + Math.random() * 180);
                    $('#testResultEndpoint').text(endpoint);
                    $('#testResultTime').text(' • ' + latency + ' ms');
                    $('#testResult').stop(true, true).fadeIn();
                    button.prop('disabled', false).text('Test');
                }, 700);
            });
            
            var supplierTable = $('#changeLogTable').DataTable({
				pageLength: 5,
				searching: false,
				scrollX: true,
				autoWidth: false,
				order: [
					[3, 'desc']
				],
				dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
				language: {
					lengthMenu: 'Show _MENU_ suppliers',
					info: 'Showing _START_ to _END_ of _TOTAL_ suppliers'
				}
			});

            /* =====================================================
            HEALTH TEST
            ===================================================== */
            $('#runHealthTest').on('click', function() {
                var button = $(this);
                button.prop('disabled', true).html('<i class="fas fa-circle-notch fa-spin mr-1"></i> Testing...');
                setTimeout(function() {
                    $('#healthTestResult').slideDown();
                    button.prop('disabled', false).html('<i class="fas fa-play mr-1"></i> Run Integration Test');
                }, 1200);
            });
            /* =====================================================
            ADD ENDPOINT
            ===================================================== */
            $('#endpointForm').on('submit', function(e) {
                e.preventDefault();
                if(!this.checkValidity()) {
                    this.reportValidity();
                    return;
                }
                var name = $('#newEndpointName').val().trim();
                var method = $('#newEndpointMethod').val();
                var path = $('#newEndpointPath').val().trim();
                var timeout = $('#newEndpointTimeout').val();
                var limit = $('#newEndpointLimit').val();
                var methodClass = method === 'POST' ? 'method-post' : method === 'PUT' ? 'method-put' : 'method-get';
                var row = `
                        <tr>
                            <td>${$('<div>').text(name).html()}</td>
                            <td>
                                <span class="method ${methodClass}">
                                    ${method}
                                </span>
                            </td>
                            <td>
                                <span class="endpoint-path">
                                    ${$('<div>').text(path).html()}
                                </span>
                            </td>
                            <td>${timeout} sec</td>
                            <td>${limit}/min</td>
                            <td>Never</td>
                            <td>—</td>
                            <td>
                                <span class="status-badge status-testing">
                                    Testing
                                </span>
                            </td>
                            <td>
                                <button class="btn btn-light-custom btn-sm test-endpoint"
                                    data-endpoint="${$('<div>').text(name).html()}">
                                    Test
                                </button>
                            </td>
                        </tr>
                    `;
                $('#endpointTable').append(row);
                $('#endpointModal').modal('hide');
                this.reset();
            });
            /* =====================================================
            ADD IP
            ===================================================== */
            $('#ipForm').on('submit', function(e) {
                e.preventDefault();
                if(!this.checkValidity()) {
                    this.reportValidity();
                    return;
                }
                var ip = $('#newIp').val().trim();
                var description = $('#newIpDescription').val().trim() || 'Approved IP';
                var item = `
                        <li class="ip-item">
                            <div>
                                <div class="ip-address">
                                    ${$('<div>').text(ip).html()}
                                </div>
                                <div class="ip-meta">
                                    ${$('<div>').text(description).html()} • Active
                                </div>
                            </div>
                            <button class="action-btn remove-ip">
                                <img src="<?php echo $base_url; ?>dist/img/delete.png" alt="Delete Icon" width="12">
                            </button>
                        </li>
                    `;
                $('#ipList').append(item);
                $('#ipModal').modal('hide');
                this.reset();
            });
            /* =====================================================
            REMOVE IP
            ===================================================== */
            $(document).on('click', '.remove-ip', function() {
                if(!confirm('Remove this IP from the integration whitelist?')) {
                    return;
                }
                $(this).closest('.ip-item').fadeOut(150, function() {
                    $(this).remove();
                });
            });
            /* =====================================================
            ADD INTEGRATION
            ===================================================== */
            $('#addIntegrationForm').on('submit', function(e) {
                e.preventDefault();
                if(!this.checkValidity()) {
                    this.reportValidity();
                    return;
                }
                /*
                * Production:
                *
                * POST /api/suppliers/{supplierId}/integrations
                *
                * Required backend controls:
                *
                * API.Integration.Configure permission
                * validation
                * no raw secret in normal request payload
                * audit log
                * environment separation
                */
                $('#integrationModal').modal('hide');
                alert('Integration created in setup state.');
            });
            /* =====================================================
            EDIT INTEGRATION
            ===================================================== */
            $('#editIntegrationForm').on('submit', function(e) {
                e.preventDefault();
                $('#editIntegrationModal').modal('hide');
                /*
                * Production should write previous + new
                * values to Integration Change Log.
                */
                alert('Integration configuration updated.');
            });
        });
    </script>

<?php include("../footer.php") ?>