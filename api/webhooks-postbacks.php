<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Webhooks / Postbacks</h3>
                </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>dashboard.php">Home</a></li>
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>api-integrations/integration-list.php">API Integrations</a></li>
                        <li class="breadcrumb-item active">Webhooks / Postbacks</li>
                    </ol>
                </div>
            </div>
        </section>

        <div class="content">
            <!-- PAGE CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-3 webhook-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="d-flex align-items-center">
                        <div class="section-icon purple"><i class="fas fa-exchange-alt"></i></div>
                        <div>
                            <h6 class="page-context-title mb-0">Webhook & Postback Management<span class="status-pill success ml-2">Monitoring Active</span>
                            </h6>
                            <div class="page-context-meta"> Incoming & Outgoing Events • Delivery Attempts • Retries • Technical Monitoring </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <button type="button" id="refreshWebhooks" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-sync-alt"></i> Refresh </button>
                        <button type="button" id="exportWebhooks" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-download"></i> Export </button>
                        <button type="button" id="addWebhook" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-plus"></i> Add Webhook </button>
                    </div>
                </div>
            </div>
            <!-- FILTERS -->
            <div class="card payslip-card position-relative flex-fill p-3 filter-card">
                <div class="card-body p-0">
                    <div class="row align-items-end">
                        <div class="col-xl-3 col-md-6 mb-3 mb-xl-0">
                            <label class="filter-label">Integration</label>
                            <select id="integrationFilter" class="form-control select2">
                                <option value="">All Integrations</option>
                                <option value="INT-000041">Insight Research API</option>
                                <option value="INT-000124">Panel Network Supply API</option>
                                <option value="INT-000052">Global Consumer Exchange</option>
                                <option value="INT-000131">SampleConnect API</option>
                                <option value="INT-000063">NorthStar Demand API</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-3 mb-3 mb-xl-0">
                            <label class="filter-label">Direction</label>
                            <select id="directionFilter" class="custom-select">
                                <option value="">All Directions</option>
                                <option>Incoming</option>
                                <option>Outgoing</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-3 mb-3 mb-xl-0">
                            <label class="filter-label">Event Type</label>
                            <select id="eventFilter" class="custom-select">
                                <option value="">All Events</option>
                                <option>Survey Outcome</option>
                                <option>Survey Status</option>
                                <option>Quota Update</option>
                                <option>Reconciliation</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-4 mb-3 mb-xl-0">
                            <label class="filter-label">Config Status</label>
                            <select id="statusFilter" class="custom-select">
                                <option value="">All Statuses</option>
                                <option>Active</option>
                                <option>Inactive</option>
                                <option>Testing</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-4 mb-3 mb-xl-0">
                            <label class="filter-label">Date Range</label>
                            <select id="dateRange" class="custom-select">
                                <option value="1">Last 24 Hours</option>
                                <option value="7" selected>Last 7 Days</option>
                                <option value="30">Last 30 Days</option>
                                <option value="90">Last 90 Days</option>
                            </select>
                        </div>
                        <div class="col-xl-1 col-md-4">
                            <button type="button" id="resetWebhookFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-undo"></i> Reset </button>
                        </div>
                    </div>
                </div>
            </div>
            <!-- KPI SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Active Webhooks</div>
                            <div class="summary-value">28</div>
                            <div class="summary-change text-purple">16 outgoing • 12 incoming</div>
                            <div class="summary-icon purple"><i class="fas fa-plug"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Delivery Attempts</div>
                            <div class="summary-value">1.84M</div>
                            <div class="summary-change green">Selected reporting period</div>
                            <div class="summary-icon"><i class="fas fa-paper-plane"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Successful Deliveries</div>
                            <div class="summary-value">99.3%</div>
                            <div class="summary-change green">1.827M successful attempts</div>
                            <div class="summary-icon green"><i class="fas fa-check-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Failed Deliveries</div>
                            <div class="summary-value">12.9K</div>
                            <div class="summary-change warning">18 awaiting retry</div>
                            <div class="summary-icon danger"><i class="fas fa-times-circle"></i></div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- DELIVERY CHARTS -->
            <div class="row">
                <div class="col-xl-8">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon"><i class="fas fa-chart-line"></i></div>
                                <div>
                                    <h3 class="card-title">Webhook Delivery Trend</h3>
                                    <div class="section-subtitle">Successful and failed delivery attempts</div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="webhook-chart">
                                <canvas id="deliveryTrendChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-4">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"><i class="fas fa-chart-pie"></i></div>
                                <div>
                                    <h3 class="card-title">Delivery Status</h3>
                                    <div class="section-subtitle">Attempt distribution</div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="webhook-doughnut">
                                <canvas id="deliveryStatusChart"></canvas>
                            </div>
                            <div class="mt-3">
                                <div class="legend-row">
                                    <span><i class="legend-dot" style="background:#49ae9c"></i> Successful</span>
                                    <strong>99.3%</strong>
                                </div>
                                <div class="legend-row">
                                    <span><i class="legend-dot" style="background:#e05260"></i> Failed</span>
                                    <strong>0.7%</strong>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- CONFIGURATION DIRECTORY -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon purple"><i class="fas fa-cogs"></i></div>
                            <div>
                                <h3 class="card-title">Webhook Configurations</h3>
                                <div class="section-subtitle">Event subscriptions, delivery endpoints and retry policies</div>
                            </div>
                        </div> 
                        <span class="text-muted" style="font-size:10px;">Configuration Directory</span> 
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-5">
                            <div class="input-group input-group-md search-box">
                                <input id="webhookSearch" class="form-control" placeholder="Search webhook, integration, URL..."> <span class="input-group-append">
                                    <button type="button" id="webhookSearchBtn" class="btn btn-outline-theme btn-sm">
                                        <i class="fas fa-search"></i>
                                    </button>
                                </span> 
                            </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="webhookTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>Webhook</th>
                                <th>Integration</th>
                                <th>Direction</th>
                                <th>Event Type</th>
                                <th>Endpoint URL</th>
                                <th>Authentication</th>
                                <th>Retry Policy</th>
                                <th>Timeout</th>
                                <th>Status</th>
                                <th>Last Delivery</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr data-webhook="WH-000041">
                                <td>
                                    <div class="table-title">Survey Outcome Postback</div>
                                    <div class="sub-value">WH-000041</div>
                                </td>
                                <td>
                                    <div class="table-title">Panel Network Supply API</div>
                                    <div class="sub-value">INT-000124</div>
                                </td>
                                <td><span class="status-pill info">Outgoing</span></td>
                                <td>Survey Outcome</td>
                                <td>
                                    <div class="url-cell" title="https://api.panelnetwork.example/webhooks/outcomes">https://api.panelnetwork.example/webhooks/outcomes</div>
                                </td>
                                <td>HMAC Signature</td>
                                <td>3 attempts / exponential</td>
                                <td>10 sec</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td><span class="delivery-state text-success"><i class="fas fa-check-circle"></i> Success</span>
                                    <div class="sub-value">Oct 12, 10:42 AM</div>
                                </td>
                                <td>
                                    <div class="btn-group">
                                        <button type="button" class="btn btn-sm action-btn edit-webhook" title="Edit">
                                            <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12">
                                        </button>
                                        <button type="button" class="btn btn-sm action-btn test-webhook" title="Test"><i class="fas fa-vial"></i></button>
                                    </div>
                                </td>
                            </tr>
                            <tr data-webhook="WH-000042">
                                <td>
                                    <div class="table-title">Quota Update Listener</div>
                                    <div class="sub-value">WH-000042</div>
                                </td>
                                <td>
                                    <div class="table-title">Insight Research API</div>
                                    <div class="sub-value">INT-000041</div>
                                </td>
                                <td><span class="status-pill success">Incoming</span></td>
                                <td>Quota Update</td>
                                <td>
                                    <div class="url-cell" title="https://api.hbg.example/webhooks/insight/quotas">https://api.hbg.example/webhooks/insight/quotas</div>
                                </td>
                                <td>Bearer Token</td>
                                <td>Partner managed</td>
                                <td>10 sec</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td><span class="delivery-state text-success"><i class="fas fa-check-circle"></i> Success</span>
                                    <div class="sub-value">Oct 12, 10:38 AM</div>
                                </td>
                                <td>
                                    <div class="btn-group">
                                        <button type="button" class="btn btn-sm action-btn edit-webhook" title="Edit"><img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12"></button>
                                        <button type="button" class="btn btn-sm action-btn test-webhook" title="Test"><i class="fas fa-vial"></i></button>
                                    </div>
                                </td>
                            </tr>
                            <tr data-webhook="WH-000043">
                                <td>
                                    <div class="table-title">Survey Status Notification</div>
                                    <div class="sub-value">WH-000043</div>
                                </td>
                                <td>
                                    <div class="table-title">Global Consumer Exchange</div>
                                    <div class="sub-value">INT-000052</div>
                                </td>
                                <td><span class="status-pill success">Incoming</span></td>
                                <td>Survey Status</td>
                                <td>
                                    <div class="url-cell" title="https://api.hbg.example/webhooks/gcx/status">https://api.hbg.example/webhooks/gcx/status</div>
                                </td>
                                <td>API Key Reference</td>
                                <td>Partner managed</td>
                                <td>15 sec</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td><span class="delivery-state text-warning"><i class="fas fa-exclamation-circle"></i> Delayed</span>
                                    <div class="sub-value">Oct 12, 10:15 AM</div>
                                </td>
                                <td>
                                    <div class="btn-group">
                                        <button type="button" class="btn btn-sm action-btn edit-webhook" title="Edit"><img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12"></button>
                                        <button type="button" class="btn btn-sm action-btn test-webhook" title="Test"><i class="fas fa-vial"></i></button>
                                    </div>
                                </td>
                            </tr>
                            <tr data-webhook="WH-000044">
                                <td>
                                    <div class="table-title">Supplier Outcome Postback</div>
                                    <div class="sub-value">WH-000044</div>
                                </td>
                                <td>
                                    <div class="table-title">SampleConnect API</div>
                                    <div class="sub-value">INT-000131</div>
                                </td>
                                <td><span class="status-pill info">Outgoing</span></td>
                                <td>Survey Outcome</td>
                                <td>
                                    <div class="url-cell" title="https://sampleconnect.example/api/postback">https://sampleconnect.example/api/postback</div>
                                </td>
                                <td>Bearer Token</td>
                                <td>5 attempts / exponential</td>
                                <td>15 sec</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td><span class="delivery-state text-danger"><i class="fas fa-times-circle"></i> Failed</span>
                                    <div class="sub-value">Oct 12, 09:48 AM</div>
                                </td>
                                <td>
                                    <div class="btn-group">
                                        <button type="button" class="btn btn-sm action-btn edit-webhook" title="Edit"><img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12"></button>
                                        <button type="button" class="btn btn-sm action-btn test-webhook" title="Test"><i class="fas fa-vial"></i></button>
                                    </div>
                                </td>
                            </tr>
                            <tr data-webhook="WH-000045">
                                <td>
                                    <div class="table-title">Reconciliation Notification</div>
                                    <div class="sub-value">WH-000045</div>
                                </td>
                                <td>
                                    <div class="table-title">NorthStar Demand API</div>
                                    <div class="sub-value">INT-000063</div>
                                </td>
                                <td><span class="status-pill info">Outgoing</span></td>
                                <td>Reconciliation</td>
                                <td>
                                    <div class="url-cell" title="https://northstar.example/api/reconciliation/webhook">https://northstar.example/api/reconciliation/webhook</div>
                                </td>
                                <td>HMAC Signature</td>
                                <td>3 attempts / fixed</td>
                                <td>10 sec</td>
                                <td><span class="status-badge badge-neutral">Inactive</span></td>
                                <td><span class="delivery-state text-muted">Not attempted</span></td>
                                <td>
                                    <div class="btn-group">
                                        <button type="button" class="btn btn-sm action-btn edit-webhook" title="Edit"><img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12"></button>
                                        <button type="button" class="btn btn-sm action-btn test-webhook" title="Test"><i class="fas fa-vial"></i></button>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <!-- DELIVERY LOG -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex justify-content-between align-items-center">
                        <div class="section-heading d-flex">
                            <div class="section-icon green"><i class="fas fa-history"></i></div>
                            <div>
                                <h3 class="card-title">Webhook Delivery Log</h3>
                                <div class="section-subtitle">Individual delivery attempts, response codes and retry history</div>
                            </div>
                        </div> 
                        <span class="text-muted" style="font-size:10px;">Latest attempts</span> 
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-5 col-md-7 mb-2 mb-md-0">
                            <div class="input-group input-group-md search-box">
                                <input id="deliverySearch" class="form-control" placeholder="Search delivery ID, webhook, correlation ID..."> <span class="input-group-append">
                                    <button type="button" id="deliverySearchBtn" class="btn btn-outline-theme btn-sm">
                                        <i class="fas fa-search"></i>
                                    </button>
                                </span> 
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-5">
                            <select id="deliveryStatusFilter" class="custom-select">
                                <option value="">All Results</option>
                                <option value="Success">Success</option>
                                <option value="Failed">Failed</option>
                                <option value="Pending Retry">Pending Retry</option>
                            </select>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="deliveryTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>Delivery ID</th>
                                <th>Webhook</th>
                                <th>Direction</th>
                                <th>Event</th>
                                <th>Attempt Time</th>
                                <th>HTTP Code</th>
                                <th>Latency</th>
                                <th>Retry</th>
                                <th>Result</th>
                                <th>Correlation ID</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <div class="table-title">DLV-009841</div>
                                    <div class="sub-value">Attempt ATT-001</div>
                                </td>
                                <td>
                                    <div class="table-title">WH-000041</div>
                                    <div class="sub-value">Panel Network Supply API</div>
                                </td>
                                <td>Outgoing</td>
                                <td>Survey Outcome</td>
                                <td data-order="2026-10-12 10:42:18">Oct 12, 2026
                                    <div class="sub-value">10:42:18 AM</div>
                                </td>
                                <td data-order="200"><span class="http-code success">200</span></td>
                                <td data-order="184">184 ms</td>
                                <td>0 / 3</td>
                                <td><span class="status-badge status-active">Success</span></td>
                                <td>COR-89F312</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn view-delivery" title="View Details"><img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Details" width="12"></button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">DLV-009840</div>
                                    <div class="sub-value">Attempt ATT-001</div>
                                </td>
                                <td>
                                    <div class="table-title">WH-000042</div>
                                    <div class="sub-value">Insight Research API</div>
                                </td>
                                <td>Incoming</td>
                                <td>Quota Update</td>
                                <td data-order="2026-10-12 10:38:22">Oct 12, 2026
                                    <div class="sub-value">10:38:22 AM</div>
                                </td>
                                <td data-order="202"><span class="http-code success">202</span></td>
                                <td data-order="126">126 ms</td>
                                <td>0</td>
                                <td><span class="status-badge status-active">Success</span></td>
                                <td>COR-89F308</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn view-delivery" title="View Details"><img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Details" width="12"></button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">DLV-009839</div>
                                    <div class="sub-value">Attempt ATT-003</div>
                                </td>
                                <td>
                                    <div class="table-title">WH-000044</div>
                                    <div class="sub-value">SampleConnect API</div>
                                </td>
                                <td>Outgoing</td>
                                <td>Survey Outcome</td>
                                <td data-order="2026-10-12 09:48:06">Oct 12, 2026
                                    <div class="sub-value">09:48:06 AM</div>
                                </td>
                                <td data-order="504"><span class="http-code danger">504</span></td>
                                <td data-order="15000">15,000 ms</td>
                                <td>3 / 5</td>
                                <td><span class="status-badge badge-warning-soft">Pending Retry</span></td>
                                <td>COR-89E921</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn view-delivery" title="View Details"><img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Details" width="12"></button>
                                    <button type="button" class="btn btn-sm action-btn retry-delivery" title="Queue Retry"><i class="fas fa-redo"></i></button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">DLV-009838</div>
                                    <div class="sub-value">Attempt ATT-005</div>
                                </td>
                                <td>
                                    <div class="table-title">WH-000044</div>
                                    <div class="sub-value">SampleConnect API</div>
                                </td>
                                <td>Outgoing</td>
                                <td>Survey Outcome</td>
                                <td data-order="2026-10-12 08:40:12">Oct 12, 2026
                                    <div class="sub-value">08:40:12 AM</div>
                                </td>
                                <td data-order="500"><span class="http-code danger">500</span></td>
                                <td data-order="8420">8,420 ms</td>
                                <td>5 / 5</td>
                                <td><span class="status-badge badge-danger-soft">Failed</span></td>
                                <td>COR-89E881</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn view-delivery" title="View Details"><img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Details" width="12"></button>
                                    <button type="button" class="btn btn-sm action-btn retry-delivery" title="Request Manual Retry"><i class="fas fa-redo"></i></button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">DLV-009837</div>
                                    <div class="sub-value">Attempt ATT-001</div>
                                </td>
                                <td>
                                    <div class="table-title">WH-000043</div>
                                    <div class="sub-value">Global Consumer Exchange</div>
                                </td>
                                <td>Incoming</td>
                                <td>Survey Status</td>
                                <td data-order="2026-10-12 08:15:33">Oct 12, 2026
                                    <div class="sub-value">08:15:33 AM</div>
                                </td>
                                <td data-order="200"><span class="http-code success">200</span></td>
                                <td data-order="240">240 ms</td>
                                <td>0</td>
                                <td><span class="status-badge status-active">Success</span></td>
                                <td>COR-89E802</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn view-delivery" title="View Details"><img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Details" width="12"></button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <!-- OPERATIONAL EXCEPTIONS -->
            <div class="row">
                <div class="col-lg-7">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon orange"><i class="fas fa-exclamation-triangle"></i></div>
                                <div>
                                    <h3 class="card-title">Delivery Exceptions</h3>
                                    <div class="section-subtitle">Failures and retry conditions requiring attention</div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="exception-item">
                                <div class="recent-icon badge-danger-soft"><i class="fas fa-times-circle"></i></div>
                                <div class="flex-fill">
                                    <div class="table-title">SampleConnect postback retry limit reached</div>
                                    <div class="exception-text">HTTP 500 after 5 attempts. Manual investigation required before replay.</div>
                                    <div class="sub-value">WH-000044 • DLV-009838 • COR-89E881</div>
                                </div> <span class="status-badge badge-danger-soft">High</span> </div>
                            <div class="exception-item">
                                <div class="recent-icon warning"><i class="fas fa-clock"></i></div>
                                <div class="flex-fill">
                                    <div class="table-title">18 postbacks awaiting retry</div>
                                    <div class="exception-text">Scheduled retry queue has pending outgoing notifications.</div>
                                    <div class="sub-value">Multiple integrations • Retry queue</div>
                                </div> <span class="status-badge badge-warning-soft">Medium</span> </div>
                            <div class="exception-item">
                                <div class="recent-icon warning"><i class="fas fa-shield-alt"></i></div>
                                <div class="flex-fill">
                                    <div class="table-title">Incoming webhook verification warning</div>
                                    <div class="exception-text">Partner signature verification failures require investigation.</div>
                                    <div class="sub-value">INT-000052 • Authentication</div>
                                </div> <span class="status-badge badge-warning-soft">Medium</span> </div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-5">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"><i class="fas fa-shield-alt"></i></div>
                                <div>
                                    <h3 class="card-title">Delivery Controls</h3>
                                    <div class="section-subtitle">Governance and operational safeguards</div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="legend-row"><span>Delivery Attempt Logging</span><strong class="positive">Enabled</strong></div>
                            <div class="legend-row"><span>Correlation ID Tracking</span><strong class="positive">Enabled</strong></div>
                            <div class="legend-row"><span>Credential Masking</span><strong class="positive">Required</strong></div>
                            <div class="legend-row"><span>Retry Backoff</span><strong>Configurable</strong></div>
                            <div class="legend-row"><span>Duplicate Delivery Protection</span><strong>Idempotency Key</strong></div>
                            <div class="legend-row"><span>Manual Retry</span><strong>Controlled</strong></div>
                            <div class="info-message mt-3"> <i class="fas fa-info-circle"></i> Retrying an outgoing postback must not create a duplicate financial transaction or modify a finalized respondent outcome. </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    <!-- ADD / EDIT WEBHOOK MODAL -->
    <div class="modal fade" id="webhookModal" tabindex="-1" role="dialog" aria-labelledby="webhookModalTitle" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-scrollable" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="webhookModalTitle">Add Webhook</h5>
                        <div class="modal-subtitle">Configure event delivery and authentication references</div>
                    </div>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
                </div>
                <div class="modal-body">
                    <form id="webhookForm" novalidate>
                        <input type="hidden" id="webhookId">
                        <div class="row">
                            <div class="col-md-6 form-group">
                                <label class="form-label">Webhook Name <span class="required">*</span></label>
                                <input type="text" id="webhookName" class="form-control" placeholder="e.g. Survey Outcome Postback" required> </div>
                            <div class="col-md-6 form-group">
                                <label class="form-label">Integration <span class="required">*</span></label>
                                <select id="webhookIntegration" class="form-control select2-modal" required>
                                    <option value="">Select Integration</option>
                                    <option value="INT-000041">Insight Research API</option>
                                    <option value="INT-000124">Panel Network Supply API</option>
                                    <option value="INT-000052">Global Consumer Exchange</option>
                                    <option value="INT-000131">SampleConnect API</option>
                                    <option value="INT-000063">NorthStar Demand API</option>
                                </select>
                            </div>
                            <div class="col-md-4 form-group">
                                <label class="form-label">Direction <span class="required">*</span></label>
                                <select id="webhookDirection" class="custom-select" required>
                                    <option value="">Select Direction</option>
                                    <option>Incoming</option>
                                    <option>Outgoing</option>
                                </select>
                            </div>
                            <div class="col-md-4 form-group">
                                <label class="form-label">Event Type <span class="required">*</span></label>
                                <select id="webhookEvent" class="custom-select" required>
                                    <option value="">Select Event</option>
                                    <option>Survey Outcome</option>
                                    <option>Survey Status</option>
                                    <option>Quota Update</option>
                                    <option>Reconciliation</option>
                                </select>
                            </div>
                            <div class="col-md-4 form-group">
                                <label class="form-label">Status</label>
                                <select id="webhookStatus" class="custom-select">
                                    <option>Testing</option>
                                    <option>Active</option>
                                    <option>Inactive</option>
                                </select>
                            </div>
                            <div class="col-12 form-group">
                                <label class="form-label">Webhook URL <span class="required">*</span></label>
                                <input type="url" id="webhookUrl" class="form-control" placeholder="https://partner.example/webhooks/outcomes" required> <small class="form-help">For incoming webhooks, this is the HBG receiver URL. For outgoing webhooks, this is the partner destination.</small> </div>
                            <div class="col-md-6 form-group">
                                <label class="form-label">Authentication Type</label>
                                <select id="webhookAuth" class="custom-select">
                                    <option>HMAC Signature</option>
                                    <option>Bearer Token</option>
                                    <option>API Key Reference</option>
                                    <option>Mutual TLS</option>
                                </select>
                            </div>
                            <div class="col-md-6 form-group">
                                <label class="form-label">Credential Reference</label>
                                <input type="text" id="webhookCredential" class="form-control" placeholder="CRED-000125"> </div>
                            <div class="col-md-4 form-group">
                                <label class="form-label">Max Retry Attempts</label>
                                <input type="number" id="webhookRetryCount" class="form-control" value="3" min="0" max="10"> </div>
                            <div class="col-md-4 form-group">
                                <label class="form-label">Retry Strategy</label>
                                <select id="webhookRetryStrategy" class="custom-select">
                                    <option value="Exponential Backoff">Exponential Backoff</option>
                                    <option value="Fixed Delay">Fixed Delay</option>
                                    <option value="None">None</option>
                                </select>
                            </div>
                            <div class="col-md-4 form-group">
                                <label class="form-label">Timeout (Seconds)</label>
                                <input type="number" id="webhookTimeout" class="form-control" value="10" min="1" max="120"> </div>
                            <div class="col-md-6 form-group">
                                <label class="form-label">Effective Date</label>
                                <input type="date" id="webhookEffectiveDate" class="form-control"> </div>
                            <div class="col-md-6 form-group">
                                <label class="form-label">Change Reason</label>
                                <input type="text" id="webhookReason" class="form-control" placeholder="Reason for configuration"> </div>
                        </div>
                    </form>
                    <div class="info-note"> <i class="fas fa-lock"></i> Store only credential references. Authentication tokens, keys, salts and signing secrets must remain in an approved secret-management service. Destination URLs must be validated server-side against approved hosts to prevent unsafe outbound requests. </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal">Cancel</button>
                    <button type="button" id="saveWebhook" class="btn btn-primary border-radius btn-sm"> <i class="far fa-save"></i> Save Configuration </button>
                </div>
            </div>
        </div>
    </div>
    <!-- DELIVERY DETAIL MODAL -->
    <div class="modal fade" id="deliveryModal" tabindex="-1" role="dialog" aria-labelledby="deliveryModalTitle" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-scrollable" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="deliveryModalTitle">Webhook Delivery Details</h5>
                        <div class="modal-subtitle" id="selectedDeliveryId">Delivery reference</div>
                    </div>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
                </div>
                <div class="modal-body">
                    <div class="row" id="deliveryDetails"></div>
                    <div class="modal-section-title mt-3">Sanitized Delivery Metadata</div> <pre class="json-preview" id="deliveryJson"></pre>
                    <div class="alert alert-warning"> <i class="fas fa-shield-alt mr-1"></i> Request/response payloads and authentication material must be masked. Store delivery attempts independently from business transactions. </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal">Close</button>
                </div>
            </div>
        </div>
    </div>
    <!-- TEST WEBHOOK MODAL -->
    <div class="modal fade" id="testWebhookModal" tabindex="-1" role="dialog" aria-labelledby="testWebhookModalTitle" aria-hidden="true">
        <div class="modal-dialog" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="testWebhookModalTitle">Test Webhook</h5>
                        <div class="modal-subtitle" id="testWebhookRef">Sandbox validation</div>
                    </div>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
                </div>
                <div class="modal-body">
                    <div class="alert alert-warning mb-3"> <i class="fas fa-info-circle mr-1"></i> Tests should run through an authorized backend sandbox service. This prototype does not send any HTTP request. </div>
                    <div class="form-group">
                        <label class="form-label">Test Event</label>
                        <select id="testEventType" class="custom-select">
                            <option>Survey Outcome</option>
                            <option>Survey Status</option>
                            <option>Quota Update</option>
                            <option>Reconciliation</option>
                        </select>
                    </div>
                    <div class="form-group mb-0">
                        <label class="form-label">Test Payload Preview</label> <pre class="json-preview" id="testPayload"></pre> </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal">Cancel</button>
                    <button type="button" id="runWebhookTest" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-vial"></i> Run Sandbox Test </button>
                </div>
            </div>
        </div>
    </div>
    
    <script>
        $(function() {
            'use strict';
            $('.select2-modal').select2({
                width: '100%',
                dropdownParent: $('#webhookModal')
            });
            var webhookTable = $('#webhookTable').DataTable({
                pageLength: 10,
                autoWidth: false,
                scrollX: true,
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
                    lengthMenu: 'Show _MENU_ webhooks',
                    info: 'Showing _START_ to _END_ of _TOTAL_ webhooks',
                    zeroRecords: 'No matching webhook configurations found'
                }
            });
            var deliveryTable = $('#deliveryTable').DataTable({
                pageLength: 10,
                autoWidth: false,
                scrollX: true,
                responsive: false,
                order: [
                    [4, 'desc']
                ],
                columnDefs: [{
                    targets: 10,
                    orderable: false,
                    searchable: false
                }],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    lengthMenu: 'Show _MENU_ deliveries',
                    info: 'Showing _START_ to _END_ of _TOTAL_ deliveries',
                    zeroRecords: 'No matching delivery attempts found'
                }
            });

            function exactFilter(table, column, value) {
                var escaped = $.fn.dataTable.util.escapeRegex(value || '');
                table.column(column).search(escaped ? '^' + escaped + '$' : '', true, false).draw();
            }
            $('#integrationFilter').on('change', function() {
                webhookTable.column(1).search($(this).val()).draw();
                deliveryTable.column(1).search($(this).val()).draw();
            });
            $('#directionFilter').on('change', function() {
                exactFilter(webhookTable, 2, $(this).val());
                exactFilter(deliveryTable, 2, $(this).val());
            });
            $('#eventFilter').on('change', function() {
                exactFilter(webhookTable, 3, $(this).val());
                exactFilter(deliveryTable, 3, $(this).val());
            });
            $('#statusFilter').on('change', function() {
                exactFilter(webhookTable, 8, $(this).val());
            });
            $('#webhookSearch').on('keyup', function() {
                webhookTable.search(this.value).draw();
            });
            $('#webhookSearchBtn').on('click', function() {
                webhookTable.search($('#webhookSearch').val()).draw();
            });
            $('#deliverySearch').on('keyup', function() {
                deliveryTable.search(this.value).draw();
            });
            $('#deliverySearchBtn').on('click', function() {
                deliveryTable.search($('#deliverySearch').val()).draw();
            });
            $('#deliveryStatusFilter').on('change', function() {
                exactFilter(deliveryTable, 8, $(this).val());
            });
            $('#resetWebhookFilters').on('click', function() {
                $('#integrationFilter').val('').trigger('change');
                $('#directionFilter, #eventFilter, #statusFilter').val('');
                $('#dateRange').val('7');
                $('#webhookSearch, #deliverySearch').val('');
                $('#deliveryStatusFilter').val('');
                webhookTable.search('').columns().search('').draw();
                deliveryTable.search('').columns().search('').draw();
            });
            // Chart.js 4.5.1
            var deliveryChart = new Chart(document.getElementById('deliveryTrendChart'), {
                type: 'line',
                data: {
                    labels: ['Oct 6', 'Oct 7', 'Oct 8', 'Oct 9', 'Oct 10', 'Oct 11', 'Oct 12'],
                    datasets: [{
                        label: 'Successful',
                        data: [242000, 251000, 259000, 254000, 272000, 269000, 280000],
                        borderColor: '#49ae9c',
                        backgroundColor: 'rgba(73,174,156,.08)',
                        fill: true,
                        tension: .35,
                        borderWidth: 2,
                        pointRadius: 3,
                        yAxisID: 'y'
                    }, {
                        label: 'Failed',
                        data: [1480, 1620, 1800, 1920, 2040, 1980, 2060],
                        borderColor: '#e05260',
                        tension: .35,
                        borderWidth: 2,
                        pointRadius: 3,
                        yAxisID: 'y1'
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                boxWidth: 10,
                                font: {
                                    size: 10
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                callback: function(v) {
                                    return(v / 1000) + 'K';
                                }
                            }
                        },
                        y1: {
                            position: 'right',
                            beginAtZero: true,
                            grid: {
                                drawOnChartArea: false
                            },
                            ticks: {
                                callback: function(v) {
                                    return(v / 1000).toFixed(1) + 'K';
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
            var statusChart = new Chart(document.getElementById('deliveryStatusChart'), {
                type: 'doughnut',
                data: {
                    labels: ['Successful', 'Failed'],
                    datasets: [{
                        data: [99.3, 0.7],
                        backgroundColor: ['#49ae9c', '#e05260'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '68%',
                    plugins: {
                        legend: {
                            display: false
                        }
                    }
                }
            });

            function validHttpsUrl(value) {
                try {
                    return new URL(value).protocol === 'https:';
                } catch(e) {
                    return false;
                }
            }
            $('#addWebhook').on('click', function() {
                $('#webhookForm')[0].reset();
                $('#webhookId').val('');
                $('#webhookIntegration').val('').trigger('change');
                $('#webhookModalTitle').text('Add Webhook');
                $('#webhookForm .is-invalid').removeClass('is-invalid');
                $('#webhookModal').modal('show');
            });
            $('#webhookTable').on('click', '.edit-webhook', function() {
                var $row = $(this).closest('tr');
                var cells = $row.find('td');
                var id = $row.attr('data-webhook');
                $('#webhookForm')[0].reset();
                $('#webhookId').val(id);
                $('#webhookModalTitle').text('Edit Webhook — ' + id);
                $('#webhookName').val($(cells[0]).find('.table-title').text().trim());
                $('#webhookIntegration').val($(cells[1]).find('.sub-value').text().trim()).trigger('change');
                $('#webhookDirection').val($(cells[2]).text().trim());
                $('#webhookEvent').val($(cells[3]).text().trim());
                $('#webhookUrl').val($(cells[4]).find('.url-cell').attr('title'));
                $('#webhookAuth').val($(cells[5]).text().trim());
                $('#webhookStatus').val($(cells[8]).text().trim());
                var timeout = parseInt($(cells[7]).text(), 10);
                $('#webhookTimeout').val(isNaN(timeout) ? 10 : timeout);
                $('#webhookModal').modal('show');
            });
            $('#saveWebhook').on('click', function() {
                var required = ['#webhookName', '#webhookIntegration', '#webhookDirection', '#webhookEvent', '#webhookUrl'];
                var valid = true;
                $('#webhookForm .is-invalid').removeClass('is-invalid');
                required.forEach(function(selector) {
                    if(!$.trim($(selector).val() || '')) {
                        $(selector).addClass('is-invalid');
                        valid = false;
                    }
                });
                if(!validHttpsUrl($.trim($('#webhookUrl').val()))) {
                    $('#webhookUrl').addClass('is-invalid');
                    valid = false;
                }
                if(!valid) {
                    alert('Complete all required fields and provide a valid HTTPS URL.');
                    return;
                }
                if($('#webhookId').val() && !$.trim($('#webhookReason').val())) {
                    alert('A change reason is required when editing an existing webhook.');
                    return;
                }
                var payload = {
                    webhookId: $('#webhookId').val() || null,
                    integrationId: $('#webhookIntegration').val(),
                    name: $.trim($('#webhookName').val()),
                    direction: $('#webhookDirection').val(),
                    eventType: $('#webhookEvent').val(),
                    url: $.trim($('#webhookUrl').val()),
                    authenticationType: $('#webhookAuth').val(),
                    credentialReference: $.trim($('#webhookCredential').val()),
                    retryCount: Number($('#webhookRetryCount').val()),
                    retryStrategy: $('#webhookRetryStrategy').val(),
                    timeoutSeconds: Number($('#webhookTimeout').val()),
                    status: $('#webhookStatus').val(),
                    effectiveDate: $('#webhookEffectiveDate').val(),
                    reason: $.trim($('#webhookReason').val())
                };
                console.log('Webhook configuration (demo):', payload);
                alert('Configuration validated. Connect the save action to your backend API.');
                $('#webhookModal').modal('hide');
            });
            // Sanitized attempt detail. Never render raw partner payloads or secrets.
            $('#deliveryTable').on('click', '.view-delivery', function() {
                var $cells = $(this).closest('tr').find('td');
                var values = $cells.map(function() {
                    return $(this).text().replace(/\s+/g, ' ').trim();
                }).get();
                var fields = [
                    ['Webhook', values[1]],
                    ['Direction', values[2]],
                    ['Event', values[3]],
                    ['Attempt Time', values[4]],
                    ['HTTP Code', values[5]],
                    ['Latency', values[6]],
                    ['Retry', values[7]],
                    ['Result', values[8]],
                    ['Correlation ID', values[9]]
                ];
                $('#selectedDeliveryId').text(values[0]);
                var $details = $('#deliveryDetails').empty();
                fields.forEach(function(field) {
                    var $col = $('<div class="col-md-6"></div>');
                    var $box = $('<div class="detail-field"></div>');
                    $box.append($('<span></span>').text(field[0]));
                    $box.append($('<strong></strong>').text(field[1]));
                    $col.append($box);
                    $details.append($col);
                });
                var metadata = {
                    deliveryReference: values[0],
                    webhookReference: values[1],
                    direction: values[2],
                    eventType: values[3],
                    httpStatus: Number(values[5]),
                    latency: values[6],
                    retry: values[7],
                    result: values[8],
                    correlationId: values[9],
                    authorization: '[REDACTED]',
                    payload: '[NOT DISPLAYED]'
                };
                $('#deliveryJson').text(JSON.stringify(metadata, null, 2));
                $('#deliveryModal').modal('show');
            });
            $('#deliveryTable').on('click', '.retry-delivery', function() {
                var $cells = $(this).closest('tr').find('td');
                var deliveryId = $cells.eq(0).find('.table-title').text().trim();
                var direction = $cells.eq(2).text().trim();
                if(direction !== 'Outgoing') {
                    alert('Manual retry is available only for outgoing deliveries.');
                    return;
                }
                if(!confirm('Request a controlled retry for ' + deliveryId + '?')) return;
                alert('Demo mode: no retry was sent. The backend must validate permissions, retry limits and idempotency.');
            });
            var selectedTestWebhook = null;
            $('#webhookTable').on('click', '.test-webhook', function() {
                selectedTestWebhook = $(this).closest('tr').attr('data-webhook');
                var eventType = $(this).closest('tr').find('td').eq(3).text().trim();
                $('#testWebhookRef').text(selectedTestWebhook + ' • Sandbox test');
                $('#testEventType').val(eventType).trigger('change');
                $('#testWebhookModal').modal('show');
            });
            $('#testEventType').on('change', function() {
                var preview = {
                    eventId: 'TEST-EVT-000001',
                    eventType: $(this).val(),
                    environment: 'Sandbox',
                    transactionReference: 'TEST-TXN-000001',
                    status: 'TEST_ONLY',
                    authentication: '[REDACTED]'
                };
                $('#testPayload').text(JSON.stringify(preview, null, 2));
            });
            $('#runWebhookTest').on('click', function() {
                alert('Demo mode: no webhook was sent. Connect to an authorized sandbox testing endpoint.');
            });

            function csvEscape(value) {
                value = String(value);
                if(/^\s*[=+\-@]/.test(value)) value = "'" + value;
                return '"' + value.replace(/"/g, '""') + '"';
            }
            $('#exportWebhooks').on('click', function() {
                var rows = [
                    ['Webhook', 'Integration', 'Direction', 'Event', 'URL', 'Authentication', 'Retry Policy', 'Timeout', 'Status', 'Last Delivery']
                ];
                webhookTable.rows({
                    search: 'applied'
                }).every(function() {
                    var row = [];
                    $(this.node()).find('td').slice(0, 10).each(function() {
                        row.push($(this).text().replace(/\s+/g, ' ').trim());
                    });
                    rows.push(row);
                });
                var csv = rows.map(function(row) {
                    return row.map(csvEscape).join(',');
                }).join('\r\n');
                var blob = new Blob(['\uFEFF' + csv], {
                    type: 'text/csv;charset=utf-8;'
                });
                var url = URL.createObjectURL(blob);
                var link = document.createElement('a');
                link.href = url;
                link.download = 'hbg-webhook-configurations.csv';
                document.body.appendChild(link);
                link.click();
                link.remove();
                setTimeout(function() {
                    URL.revokeObjectURL(url);
                }, 1000);
            });
            $('#refreshWebhooks').on('click', function() {
                alert('Demo mode: connect configuration and delivery monitoring APIs to refresh data.');
            });
        });
    </script>

<?php include("../footer.php") ?>