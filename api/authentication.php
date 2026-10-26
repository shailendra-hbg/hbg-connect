<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>
    
    <div class="content-wrapper">
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Authentication</h3></div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>dashboard.php">Home</a></li>
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>api-integrations/integration-list.php">API Integrations</a></li>
                        <li class="breadcrumb-item active">Authentication</li>
                    </ol>
                </div>
            </div>
        </section>
        <div class="content">
            <!-- CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-3 authentication-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="d-flex align-items-center">
                        <div class="section-icon purple"><i class="fas fa-lock"></i></div>
                        <div>
                            <h6 class="page-context-title mb-0">
                                API Authentication & Credential Management
                                <span class="status-pill success ml-2">Secure References</span>
                            </h6>
                            <div class="page-context-meta"> Authentication Methods • Credential Lifecycle • Rotation • IP Whitelisting • Audit </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <button type="button" id="refreshAuth" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-sync-alt"></i> Refresh </button>
                        <button type="button" id="exportAuth" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-download"></i> Export </button>
                        <button type="button" id="addCredential" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-plus"></i> Add Credential Reference </button>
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
                            <label class="filter-label">Authentication Type</label>
                            <select id="authTypeFilter" class="custom-select">
                                <option value="">All Types</option>
                                <option>API Key</option>
                                <option>Bearer Token</option>
                                <option>OAuth 2.0</option>
                                <option>Basic Auth</option>
                                <option>HMAC Signature</option>
                                <option>Certificate</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-3 mb-3 mb-xl-0">
                            <label class="filter-label">Environment</label>
                            <select id="environmentFilter" class="custom-select">
                                <option value="">All Environments</option>
                                <option>Production</option>
                                <option>Sandbox</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-4 mb-3 mb-xl-0">
                            <label class="filter-label">Credential Status</label>
                            <select id="credentialStatusFilter" class="custom-select">
                                <option value="">All Statuses</option>
                                <option>Active</option>
                                <option>Expiring Soon</option>
                                <option>Expired</option>
                                <option>Revoked</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-4 mb-3 mb-xl-0">
                            <label class="filter-label">Date Range</label>
                            <select id="dateRange" class="custom-select">
                                <option value="7">Last 7 Days</option>
                                <option value="30" selected>Last 30 Days</option>
                                <option value="90">Last 90 Days</option>
                                <option value="all">All Time</option>
                            </select>
                        </div>
                        <div class="col-xl-1 col-md-4">
                            <button type="button" id="resetAuthFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-undo"></i> Reset </button>
                        </div>
                    </div>
                </div>
            </div>
            <!-- KPI SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Credential References</div>
                            <div class="summary-value">64</div>
                            <div class="summary-change text-purple">Production & sandbox</div>
                            <div class="summary-icon purple"><i class="fas fa-key"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Active Credentials</div>
                            <div class="summary-value">56</div>
                            <div class="summary-change text-green">Currently valid references</div>
                            <div class="summary-icon green"><i class="fas fa-check-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Expiring Soon</div>
                            <div class="summary-value">5</div>
                            <div class="summary-change warning">Within next 30 days</div>
                            <div class="summary-icon warning"><i class="fas fa-clock"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Authentication Failures</div>
                            <div class="summary-value">342</div>
                            <div class="summary-change warning">Selected reporting period</div>
                            <div class="summary-icon danger"><i class="fas fa-shield-alt"></i></div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- SECURITY NOTICE -->
            <div class="security-banner payslip-card">
                <div class="security-banner-icon"><i class="fas fa-shield-alt"></i></div>
                <div>
                    <div class="security-banner-title">Credential Security Policy</div>
                    <div class="security-banner-text"> This interface manages credential references and lifecycle metadata only. Actual API keys, OAuth client secrets, passwords, bearer tokens, signing salts and private keys must remain in approved secret-management infrastructure. Production credential actions require appropriate role permissions and audit logging. </div>
                </div>
            </div>
            <!-- CREDENTIAL DIRECTORY -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex justify-content-between align-items-center">
                        <div class="section-heading d-flex">
                            <div class="section-icon"><i class="fas fa-list"></i></div>
                            <div>
                                <h3 class="card-title">Credential Reference Directory</h3>
                                <div class="section-subtitle">Credential metadata, validity and rotation schedule</div>
                            </div>
                        </div> <span class="text-muted" style="font-size:10px;">Secret values are never displayed</span> </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-5">
                            <div class="input-group input-group-md search-box">
                                <input id="credentialSearch" class="form-control" placeholder="Search credential ID, integration, owner..."> <span class="input-group-append">
                                    <button type="button" id="credentialSearchBtn" class="btn btn-outline-theme btn-sm">
                                        <i class="fas fa-search"></i>
                                    </button>
                                </span> </div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="credentialTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>Credential Reference</th>
                                <th>Integration</th>
                                <th>Authentication</th>
                                <th>Environment</th>
                                <th>Created</th>
                                <th>Expiry</th>
                                <th>Last Rotation</th>
                                <th>Next Rotation</th>
                                <th>Status</th>
                                <th>Owner</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <div class="table-title">CRED-000098</div>
                                    <div class="sub-value">Production API Key</div>
                                </td>
                                <td>
                                    <div class="table-title">Panel Network Supply API</div>
                                    <div class="sub-value">INT-000124</div>
                                </td>
                                <td>API Key</td>
                                <td>Production</td>
                                <td data-order="2026-01-18">Jan 18, 2026</td>
                                <td data-order="2027-01-18">Jan 18, 2027</td>
                                <td data-order="2026-09-26">Sep 26, 2026</td>
                                <td data-order="2026-12-26">Dec 26, 2026</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td>Maya Singh</td>
                                <td>
                                    <div class="btn-group">
                                        <button type="button" class="btn btn-sm action-btn edit-credential" title="Edit Metadata"> <img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12"> </button>
                                        <button type="button" class="btn btn-sm action-btn rotate-credential" title="Request Rotation"><i class="fas fa-sync-alt"></i></button>
                                    </div>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">CRED-000104</div>
                                    <div class="sub-value">OAuth Client Reference</div>
                                </td>
                                <td>
                                    <div class="table-title">Global Consumer Exchange</div>
                                    <div class="sub-value">INT-000052</div>
                                </td>
                                <td>OAuth 2.0</td>
                                <td>Production</td>
                                <td data-order="2026-02-12">Feb 12, 2026</td>
                                <td data-order="2026-11-02">Nov 02, 2026</td>
                                <td data-order="2026-08-02">Aug 02, 2026</td>
                                <td data-order="2026-11-02">Nov 02, 2026</td>
                                <td><span class="status-badge badge-warning-soft">Expiring Soon</span></td>
                                <td>Ryan Brooks</td>
                                <td>
                                    <div class="btn-group">
                                        <button type="button" class="btn btn-sm action-btn edit-credential" title="Edit Metadata"><img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12"></button>
                                        <button type="button" class="btn btn-sm action-btn rotate-credential" title="Request Rotation"><i class="fas fa-sync-alt"></i></button>
                                    </div>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">CRED-000112</div>
                                    <div class="sub-value">Bearer Token Reference</div>
                                </td>
                                <td>
                                    <div class="table-title">Insight Research API</div>
                                    <div class="sub-value">INT-000041</div>
                                </td>
                                <td>Bearer Token</td>
                                <td>Production</td>
                                <td data-order="2026-03-15">Mar 15, 2026</td>
                                <td data-order="2027-03-15">Mar 15, 2027</td>
                                <td data-order="2026-09-15">Sep 15, 2026</td>
                                <td data-order="2026-12-15">Dec 15, 2026</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td>Ryan Brooks</td>
                                <td>
                                    <div class="btn-group">
                                        <button type="button" class="btn btn-sm action-btn edit-credential" title="Edit Metadata"><img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12"></button>
                                        <button type="button" class="btn btn-sm action-btn rotate-credential" title="Request Rotation"><i class="fas fa-sync-alt"></i></button>
                                    </div>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">CRED-000119</div>
                                    <div class="sub-value">Basic Auth Reference</div>
                                </td>
                                <td>
                                    <div class="table-title">NorthStar Demand API</div>
                                    <div class="sub-value">INT-000063</div>
                                </td>
                                <td>Basic Auth</td>
                                <td>Production</td>
                                <td data-order="2026-01-10">Jan 10, 2026</td>
                                <td data-order="2026-10-01">Oct 01, 2026</td>
                                <td data-order="2026-07-01">Jul 01, 2026</td>
                                <td data-order="2026-10-01">Oct 01, 2026</td>
                                <td><span class="status-badge badge-danger-soft">Expired</span></td>
                                <td>Chris Taylor</td>
                                <td>
                                    <div class="btn-group">
                                        <button type="button" class="btn btn-sm action-btn edit-credential" title="Edit Metadata"><img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12"></button>
                                        <button type="button" class="btn btn-sm action-btn rotate-credential" title="Request Rotation"><i class="fas fa-sync-alt"></i></button>
                                    </div>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">CRED-000125</div>
                                    <div class="sub-value">Sandbox OAuth Reference</div>
                                </td>
                                <td>
                                    <div class="table-title">SampleConnect API</div>
                                    <div class="sub-value">INT-000131</div>
                                </td>
                                <td>OAuth 2.0</td>
                                <td>Sandbox</td>
                                <td data-order="2026-08-20">Aug 20, 2026</td>
                                <td data-order="2027-02-20">Feb 20, 2027</td>
                                <td data-order="2026-08-20">Aug 20, 2026</td>
                                <td data-order="2026-11-20">Nov 20, 2026</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td>Maya Singh</td>
                                <td>
                                    <div class="btn-group">
                                        <button type="button" class="btn btn-sm action-btn edit-credential" title="Edit Metadata"><img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12"></button>
                                        <button type="button" class="btn btn-sm action-btn rotate-credential" title="Request Rotation"><i class="fas fa-sync-alt"></i></button>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <!-- AUTHENTICATION OVERVIEW -->
            <div class="row">
                <div class="col-lg-7">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon purple"><i class="fas fa-chart-line"></i></div>
                                <div>
                                    <h3 class="card-title">Authentication Failure Trend</h3>
                                    <div class="section-subtitle">Failed authentication attempts by day</div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="auth-chart">
                                <canvas id="authFailureChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-5">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon orange"><i class="fas fa-exclamation-triangle"></i></div>
                                <div>
                                    <h3 class="card-title">Credential Alerts</h3>
                                    <div class="section-subtitle">Expiry and authentication exceptions</div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="exception-item">
                                <div class="recent-icon badge-danger-soft"><i class="fas fa-times-circle"></i></div>
                                <div class="flex-fill">
                                    <div class="table-title">Expired credential reference</div>
                                    <div class="auth-alert-text">NorthStar Demand API credential expired and requires rotation.</div>
                                    <div class="sub-value">CRED-000119 • INT-000063</div>
                                </div> <span class="status-badge badge-danger-soft">Critical</span> </div>
                            <div class="exception-item">
                                <div class="recent-icon orange"><i class="fas fa-clock"></i></div>
                                <div class="flex-fill">
                                    <div class="table-title">Upcoming OAuth credential expiry</div>
                                    <div class="auth-alert-text">Global Consumer Exchange credential expires on Nov 02, 2026.</div>
                                    <div class="sub-value">CRED-000104 • INT-000052</div>
                                </div> <span class="status-badge badge-warning-soft">Warning</span> </div>
                            <div class="exception-item">
                                <div class="recent-icon orange"><i class="fas fa-shield-alt"></i></div>
                                <div class="flex-fill">
                                    <div class="table-title">Elevated authentication failures</div>
                                    <div class="auth-alert-text">Repeated HTTP 401 responses detected on a production integration.</div>
                                    <div class="sub-value">INT-000063 • ERR-002841</div>
                                </div> <span class="status-badge badge-warning-soft">Warning</span> </div>
                        </div>
                    </div>
                </div>
            </div>
            <!-- IP WHITELIST -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon green"><i class="fas fa-network-wired"></i></div>
                            <div>
                                <h3 class="card-title">IP Whitelisting</h3>
                                <div class="section-subtitle">Integration-level approved network sources</div>
                            </div>
                        </div>
                        <button type="button" id="addWhitelist" class="btn btn-light-custom btn-sm"> <i class="fas fa-plus"></i> Add IP Rule </button>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="whitelistTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>Rule ID</th>
                                <th>Integration</th>
                                <th>Environment</th>
                                <th>IP / CIDR</th>
                                <th>Purpose</th>
                                <th>Status</th>
                                <th>Last Modified</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <div class="table-title">IPR-000041</div>
                                </td>
                                <td>Insight Research API
                                    <div class="sub-value">INT-000041</div>
                                </td>
                                <td>Production</td>
                                <td>203.0.113.0/28</td>
                                <td>Partner API access</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td data-order="2026-09-18">Sep 18, 2026</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn edit-ip" title="Edit Rule"><img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12"></button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">IPR-000042</div>
                                </td>
                                <td>Panel Network Supply API
                                    <div class="sub-value">INT-000124</div>
                                </td>
                                <td>Production</td>
                                <td>198.51.100.16/28</td>
                                <td>Supply API access</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td data-order="2026-09-26">Sep 26, 2026</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn edit-ip" title="Edit Rule"><img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12"></button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">IPR-000043</div>
                                </td>
                                <td>Global Consumer Exchange
                                    <div class="sub-value">INT-000052</div>
                                </td>
                                <td>Production</td>
                                <td>192.0.2.40/32</td>
                                <td>Webhook verification</td>
                                <td><span class="status-badge status-active">Active</span></td>
                                <td data-order="2026-08-12">Aug 12, 2026</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn edit-ip" title="Edit Rule"><img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12"></button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title">IPR-000044</div>
                                </td>
                                <td>SampleConnect API
                                    <div class="sub-value">INT-000131</div>
                                </td>
                                <td>Sandbox</td>
                                <td>203.0.113.64/28</td>
                                <td>Sandbox testing</td>
                                <td><span class="status-badge badge-neutral">Inactive</span></td>
                                <td data-order="2026-07-28">Jul 28, 2026</td>
                                <td>
                                    <button type="button" class="btn btn-sm action-btn edit-ip" title="Edit Rule"><img src="<?php echo $base_url; ?>dist/img/edit.png" alt="Edit" width="12"></button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <!-- AUDIT HISTORY -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"><i class="fas fa-history"></i></div>
                        <div>
                            <h3 class="card-title">Authentication Audit History</h3>
                            <div class="section-subtitle">Credential lifecycle and authentication configuration events</div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="authAuditTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>Date / Time</th>
                                <th>Event</th>
                                <th>Integration</th>
                                <th>Reference</th>
                                <th>Previous</th>
                                <th>New</th>
                                <th>Actor</th>
                                <th>Correlation ID</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td data-order="2026-09-26 11:20">Sep 26, 2026
                                    <div class="sub-value">11:20 AM</div>
                                </td>
                                <td>Credential Rotated</td>
                                <td>INT-000124</td>
                                <td>CRED-000098</td>
                                <td>Version 6</td>
                                <td>Version 7</td>
                                <td>Maya Singh</td>
                                <td>COR-884FE1</td>
                            </tr>
                            <tr>
                                <td data-order="2026-09-18 09:05">Sep 18, 2026
                                    <div class="sub-value">09:05 AM</div>
                                </td>
                                <td>IP Rule Updated</td>
                                <td>INT-000041</td>
                                <td>IPR-000041</td>
                                <td>Inactive</td>
                                <td>Active</td>
                                <td>Ryan Brooks</td>
                                <td>COR-856A10</td>
                            </tr>
                            <tr>
                                <td data-order="2026-08-20 14:40">Aug 20, 2026
                                    <div class="sub-value">02:40 PM</div>
                                </td>
                                <td>Credential Reference Created</td>
                                <td>INT-000131</td>
                                <td>CRED-000125</td>
                                <td>—</td>
                                <td>Active</td>
                                <td>Maya Singh</td>
                                <td>COR-841A21</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
    <!-- ADD / EDIT CREDENTIAL MODAL -->
    <div class="modal fade" id="credentialModal" tabindex="-1" role="dialog" aria-labelledby="credentialModalTitle" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-scrollable" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="credentialModalTitle">Add Credential Reference</h5>
                        <div class="modal-subtitle">Secure credential metadata only</div>
                    </div>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
                </div>
                <div class="modal-body">
                    <form id="credentialForm" novalidate>
                        <input type="hidden" id="credentialId">
                        <div class="row">
                            <div class="col-md-6 form-group">
                                <label class="form-label">Integration <span class="required">*</span></label>
                                <select id="credentialIntegration" class="form-control select2-credential" required>
                                    <option value="">Select Integration</option>
                                    <option value="INT-000041">Insight Research API</option>
                                    <option value="INT-000124">Panel Network Supply API</option>
                                    <option value="INT-000052">Global Consumer Exchange</option>
                                    <option value="INT-000131">SampleConnect API</option>
                                    <option value="INT-000063">NorthStar Demand API</option>
                                </select>
                            </div>
                            <div class="col-md-6 form-group">
                                <label class="form-label">Authentication Type <span class="required">*</span></label>
                                <select id="credentialAuthType" class="custom-select" required>
                                    <option value="">Select Type</option>
                                    <option>API Key</option>
                                    <option>Bearer Token</option>
                                    <option>OAuth 2.0</option>
                                    <option>Basic Auth</option>
                                    <option>HMAC Signature</option>
                                    <option>Certificate</option>
                                </select>
                            </div>
                            <div class="col-md-6 form-group">
                                <label class="form-label">Secure Secret Reference <span class="required">*</span></label>
                                <input id="secretReference" class="form-control" placeholder="Approved vault reference" required> <small class="form-help">Reference identifier only. Do not enter the secret itself.</small> </div>
                            <div class="col-md-6 form-group">
                                <label class="form-label">Environment <span class="required">*</span></label>
                                <select id="credentialEnvironment" class="custom-select" required>
                                    <option>Sandbox</option>
                                    <option>Production</option>
                                </select>
                            </div>
                            <div class="col-md-4 form-group">
                                <label class="form-label">Created Date</label>
                                <input type="date" id="credentialCreated" class="form-control"> </div>
                            <div class="col-md-4 form-group">
                                <label class="form-label">Expiry Date</label>
                                <input type="date" id="credentialExpiry" class="form-control"> </div>
                            <div class="col-md-4 form-group">
                                <label class="form-label">Next Rotation Date</label>
                                <input type="date" id="credentialRotation" class="form-control"> </div>
                            <div class="col-md-6 form-group">
                                <label class="form-label">Status</label>
                                <select id="credentialStatus" class="custom-select">
                                    <option>Active</option>
                                    <option>Expiring Soon</option>
                                    <option>Expired</option>
                                    <option>Revoked</option>
                                </select>
                            </div>
                            <div class="col-md-6 form-group">
                                <label class="form-label">Technical Owner</label>
                                <select id="credentialOwner" class="custom-select">
                                    <option>Ryan Brooks</option>
                                    <option>Maya Singh</option>
                                    <option>Chris Taylor</option>
                                </select>
                            </div>
                            <div class="col-12 form-group mb-0">
                                <label class="form-label">Change Reason</label>
                                <input id="credentialReason" class="form-control" placeholder="Required for changes to existing credentials"> </div>
                        </div>
                    </form>
                    <div class="alert alert-info p-2 mt-3"> <i class="fas fa-lock"></i> This form must never accept actual secrets. Production credential creation, rotation and revocation must be authorized and audited server-side. </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal">Cancel</button>
                    <button type="button" id="saveCredential" class="btn btn-primary border-radius btn-sm"><i class="far fa-save"></i> Save Reference</button>
                </div>
            </div>
        </div>
    </div>
    <!-- IP RULE MODAL -->
    <div class="modal fade" id="ipModal" tabindex="-1" role="dialog" aria-labelledby="ipModalTitle" aria-hidden="true">
        <div class="modal-dialog" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="ipModalTitle">Add IP Rule</h5>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
                </div>
                <div class="modal-body">
                    <form id="ipForm">
                        <input type="hidden" id="ipRuleId">
                        <div class="row">
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="form-label">Integration <span class="required">*</span></label>
                                    <select id="ipIntegration" class="custom-select">
                                        <option value="">Select Integration</option>
                                        <option value="INT-000041">Insight Research API</option>
                                        <option value="INT-000124">Panel Network Supply API</option>
                                        <option value="INT-000052">Global Consumer Exchange</option>
                                        <option value="INT-000131">SampleConnect API</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="form-label">Environment</label>
                                    <select id="ipEnvironment" class="custom-select">
                                        <option>Sandbox</option>
                                        <option>Production</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="form-label">IP Address / CIDR <span class="required">*</span></label>
                                    <input id="ipAddress" class="form-control" placeholder="203.0.113.0/28"> 
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="form-label">Purpose</label>
                                    <input id="ipPurpose" class="form-control" placeholder="Partner API access"> 
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="form-label">Status</label>
                                    <select id="ipStatus" class="custom-select">
                                        <option>Active</option>
                                        <option>Inactive</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group mb-0">
                                    <label class="form-label">Change Reason</label>
                                    <input id="ipReason" class="form-control" placeholder="Reason for rule creation or update"> 
                                </div>
                            </div>
                        </div>
                    </form>
                    <div class="alert alert-warning mt-1"> <i class="fas fa-info-circle mr-1"></i> CIDR validation, overlapping-rule checks, approvals and audit logging must be enforced by the backend before changing network access. </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal">Cancel</button>
                    <button type="button" id="saveIpRule" class="btn btn-primary border-radius btn-sm"><i class="far fa-save"></i> Save Rule</button>
                </div>
            </div>
        </div>
    </div>
    <!-- ROTATION REQUEST MODAL -->
    <div class="modal fade" id="rotationModal" tabindex="-1" role="dialog" aria-labelledby="rotationModalTitle" aria-hidden="true">
        <div class="modal-dialog" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="rotationModalTitle">Request Credential Rotation</h5>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>
                </div>
                <div class="modal-body">
                    <div class="alert alert-info mb-3"> <i class="fas fa-info-circle mr-1"></i> Rotation must be executed by an authorized backend service using secure secret-management infrastructure. </div>
                    <div class="form-group">
                        <label class="form-label">Credential Reference</label>
                        <input id="rotationCredential" class="form-control readonly-field" readonly> </div>
                    <div class="form-group">
                        <label class="form-label">Reason <span class="required">*</span></label>
                        <textarea id="rotationReason" class="form-control textarea-control" rows="3" placeholder="Explain why rotation is required"></textarea>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal">Cancel</button>
                    <button type="button" id="requestRotation" class="btn btn-primary border-radius btn-sm">Request Rotation</button>
                </div>
            </div>
        </div>
    </div>
    
    <script>
        $(function() {
            'use strict';
            $('.select2-credential').select2({
                width: '100%',
                dropdownParent: $('#credentialModal')
            });

            function createTable(id, orderColumn, actionColumn, label) {
                return $(id).DataTable({
                    pageLength: 10,
                    autoWidth: false,
                    scrollX: true,
                    responsive: false,
                    order: [
                        [orderColumn, 'desc']
                    ],
                    columnDefs: actionColumn === null ? [] : [{
                        targets: actionColumn,
                        orderable: false,
                        searchable: false
                    }],
                    dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                    language: {
                        lengthMenu: 'Show _MENU_ ' + label,
                        info: 'Showing _START_ to _END_ of _TOTAL_ ' + label,
                        zeroRecords: 'No matching records found'
                    }
                });
            }
            var credentialTable = createTable('#credentialTable', 5, 10, 'credentials');
            createTable('#whitelistTable', 6, 7, 'IP rules');
            createTable('#authAuditTable', 0, null, 'audit events');

            function exactFilter(table, col, value) {
                var escaped = $.fn.dataTable.util.escapeRegex(value || '');
                table.column(col).search(escaped ? '^' + escaped + '$' : '', true, false).draw();
            }
            $('#integrationFilter').on('change', function() {
                credentialTable.column(1).search($(this).val()).draw();
            });
            $('#authTypeFilter').on('change', function() {
                exactFilter(credentialTable, 2, $(this).val());
            });
            $('#environmentFilter').on('change', function() {
                exactFilter(credentialTable, 3, $(this).val());
            });
            $('#credentialStatusFilter').on('change', function() {
                exactFilter(credentialTable, 8, $(this).val());
            });
            $('#credentialSearch').on('keyup', function() {
                credentialTable.search(this.value).draw();
            });
            $('#credentialSearchBtn').on('click', function() {
                credentialTable.search($('#credentialSearch').val()).draw();
            });
            $('#resetAuthFilters').on('click', function() {
                $('#integrationFilter').val('').trigger('change');
                $('#authTypeFilter, #environmentFilter, #credentialStatusFilter').val('');
                $('#dateRange').val('30');
                $('#credentialSearch').val('');
                credentialTable.search('').columns().search('').draw();
            });
            new Chart(document.getElementById('authFailureChart'), {
                type: 'line',
                data: {
                    labels: ['Oct 6', 'Oct 7', 'Oct 8', 'Oct 9', 'Oct 10', 'Oct 11', 'Oct 12'],
                    datasets: [{
                        label: 'Authentication Failures',
                        data: [32, 38, 41, 46, 52, 61, 72],
                        borderColor: '#e05260',
                        backgroundColor: 'rgba(224,82,96,.1)',
                        fill: true,
                        tension: .35,
                        borderWidth: 2,
                        pointRadius: 3
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true
                        },
                        x: {
                            grid: {
                                display: false
                            }
                        }
                    }
                }
            });
            $('#addCredential').on('click', function() {
                $('#credentialForm')[0].reset();
                $('#credentialId').val('');
                $('#credentialIntegration').val('').trigger('change');
                $('#credentialModalTitle').text('Add Credential Reference');
                $('#credentialModal').modal('show');
            });
            $('#credentialTable').on('click', '.edit-credential', function() {
                var cells = $(this).closest('tr').find('td');
                var id = cells.eq(0).find('.table-title').text().trim();
                $('#credentialForm')[0].reset();
                $('#credentialId').val(id);
                $('#credentialModalTitle').text('Edit Credential — ' + id);
                $('#credentialIntegration').val(cells.eq(1).find('.sub-value').text().trim()).trigger('change');
                $('#credentialAuthType').val(cells.eq(2).text().trim());
                $('#credentialEnvironment').val(cells.eq(3).text().trim());
                $('#credentialExpiry').val(cells.eq(5).attr('data-order'));
                $('#credentialRotation').val(cells.eq(7).attr('data-order'));
                $('#credentialStatus').val(cells.eq(8).text().trim());
                $('#credentialOwner').val(cells.eq(9).text().trim());
                $('#credentialModal').modal('show');
            });
            $('#saveCredential').on('click', function() {
                var valid = !!$('#credentialIntegration').val() && !!$('#credentialAuthType').val() && !!$.trim($('#secretReference').val());
                if(!valid) {
                    alert('Integration, authentication type and secure reference are required.');
                    return;
                }
                if($('#credentialId').val() && !$.trim($('#credentialReason').val())) {
                    alert('A change reason is required when editing an existing credential.');
                    return;
                }
                if($('#credentialCreated').val() && $('#credentialExpiry').val() && $('#credentialExpiry').val() < $('#credentialCreated').val()) {
                    alert('Expiry date cannot precede creation date.');
                    return;
                }
                var payload = {
                    credentialId: $('#credentialId').val() || null,
                    integrationId: $('#credentialIntegration').val(),
                    authenticationType: $('#credentialAuthType').val(),
                    secureReference: $.trim($('#secretReference').val()),
                    environment: $('#credentialEnvironment').val(),
                    createdDate: $('#credentialCreated').val(),
                    expiryDate: $('#credentialExpiry').val(),
                    nextRotation: $('#credentialRotation').val(),
                    status: $('#credentialStatus').val(),
                    owner: $('#credentialOwner').val(),
                    reason: $.trim($('#credentialReason').val())
                };
                console.log('Credential metadata prototype:', payload);
                alert('Credential metadata validated. Connect the authorized backend to save.');
                $('#credentialModal').modal('hide');
            });
            $('#credentialTable').on('click', '.rotate-credential', function() {
                var id = $(this).closest('tr').find('td').eq(0).find('.table-title').text().trim();
                $('#rotationCredential').val(id);
                $('#rotationReason').val('');
                $('#rotationModal').modal('show');
            });
            $('#requestRotation').on('click', function() {
                if(!$.trim($('#rotationReason').val())) {
                    alert('Please provide a rotation reason.');
                    return;
                }
                alert('Demo mode: a rotation request would be sent to the secure backend workflow.');
                $('#rotationModal').modal('hide');
            });
            $('#addWhitelist').on('click', function() {
                $('#ipForm')[0].reset();
                $('#ipRuleId').val('');
                $('#ipModalTitle').text('Add IP Rule');
                $('#ipModal').modal('show');
            });
            $('#whitelistTable').on('click', '.edit-ip', function() {
                var cells = $(this).closest('tr').find('td');
                $('#ipForm')[0].reset();
                $('#ipRuleId').val(cells.eq(0).text().trim());
                $('#ipModalTitle').text('Edit IP Rule');
                $('#ipIntegration').val(cells.eq(1).find('.sub-value').text().trim());
                $('#ipEnvironment').val(cells.eq(2).text().trim());
                $('#ipAddress').val(cells.eq(3).text().trim());
                $('#ipPurpose').val(cells.eq(4).text().trim());
                $('#ipStatus').val(cells.eq(5).text().trim());
                $('#ipModal').modal('show');
            });
            $('#saveIpRule').on('click', function() {
                if(!$('#ipIntegration').val() || !$.trim($('#ipAddress').val())) {
                    alert('Integration and IP/CIDR are required.');
                    return;
                }
                if($('#ipRuleId').val() && !$.trim($('#ipReason').val())) {
                    alert('A reason is required when updating an IP rule.');
                    return;
                }
                alert('IP rule ready for backend validation and authorized save.');
                $('#ipModal').modal('hide');
            });

            function csvCell(value) {
                value = String(value);
                if(/^\s*[=+\-@]/.test(value)) value = "'" + value;
                return '"' + value.replace(/"/g, '""') + '"';
            }
            $('#exportAuth').on('click', function() {
                var rows = [
                    ['Credential Reference', 'Integration', 'Authentication', 'Environment', 'Created', 'Expiry', 'Last Rotation', 'Next Rotation', 'Status', 'Owner']
                ];
                credentialTable.rows({
                    search: 'applied'
                }).every(function() {
                    var row = [];
                    $(this.node()).find('td').slice(0, 10).each(function() {
                        row.push($(this).text().replace(/\s+/g, ' ').trim());
                    });
                    rows.push(row);
                });
                var csv = rows.map(function(row) {
                    return row.map(csvCell).join(',');
                }).join('\r\n');
                var blob = new Blob(['\uFEFF' + csv], {
                    type: 'text/csv;charset=utf-8;'
                });
                var url = URL.createObjectURL(blob);
                var link = document.createElement('a');
                link.href = url;
                link.download = 'hbg-authentication-references.csv';
                document.body.appendChild(link);
                link.click();
                link.remove();
                setTimeout(function() {
                    URL.revokeObjectURL(url);
                }, 1000);
            });
            $('#refreshAuth').on('click', function() {
                alert('Demo mode: connect credential metadata and authentication monitoring APIs to refresh data.');
            });
        });
    </script>

<?php include("../footer.php") ?>