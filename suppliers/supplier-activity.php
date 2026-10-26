<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <!-- CONTENT HEADER -->
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Supplier Activity</h3> 
                </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>dashboard.php">Home</a> </li>
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>suppliers/suppliers.php">Supplier</a> </li>
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>suppliers/supplier-details.php?id=000001">SUP-000001</a> </li>
                        <li class="breadcrumb-item active">Activity</li>
                    </ol>
                </div>
            </div>
        </section>

        <div class="content client-dredentials">

            <!-- SUPPLIER CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="client-info d-flex">
                        <div class="section-icon purple">PN</div>
                        <div>
                            <h6 class="client-name mb-0">Panel Network Global
                                <span class="status-pill success ml-2">Active</span>
                            </h6>
                            <div class="client-meta"> SUP-000001 • API Supplier • 28 Markets • Quality 96.8 • Low Risk </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <a href="<?php echo $base_url; ?>suppliers/supplier-details.php?id=000001" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-arrow-left"></i> Supplier Details </a>
                        <button type="button" id="exportActivity" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-download"></i> Export Activity </button>
                    </div>
                </div>
            </div>

            <!-- FILTERS -->
            <div class="card payslip-card position-relative flex-fill p-3 filter-card">
                <div class="card-body p-0">
                    <div class="row align-items-end">
                        <div class="col-xl-2 col-md-4 mb-3 mb-xl-0">
                            <label class="filter-label">Date Range</label>
                            <select id="dateRange" class="custom-select">
                                <option value="7">Last 7 Days</option>
                                <option value="30" selected>Last 30 Days</option>
                                <option value="90">Last 90 Days</option>
                                <option value="all">All Time</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-4 mb-3 mb-xl-0">
                            <label class="filter-label">Activity Type</label>
                            <select id="typeFilter" class="custom-select">
                                <option value="">All Activity</option>
                                <option value="allocation">Allocation & Routing</option>
                                <option value="api">API / Integration</option>
                                <option value="commercial">Commercial</option>
                                <option value="quality">Quality & Security</option>
                                <option value="status">Status Changes</option>
                                <option value="reconciliation">Reconciliation</option>
                                <option value="note">Notes / Escalations</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-4 mb-3 mb-xl-0">
                            <label class="filter-label">Actor / Source</label>
                            <select id="actorFilter" class="custom-select">
                                <option value="">All Actors</option>
                                <option value="user">HBG User</option>
                                <option value="system">System</option>
                                <option value="api">API</option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-md-4 mb-3 mb-xl-0">
                            <label class="filter-label">Severity</label>
                            <select id="severityFilter" class="custom-select">
                                <option value="">All Severities</option>
                                <option value="normal">Normal</option>
                                <option value="warning">Warning</option>
                                <option value="critical">Critical</option>
                            </select>
                        </div>
                        <div class="col-xl-4 col-md-8">
                            <label class="filter-label">Search Activity</label>
                            <div class="input-group input-group-md search-box">
                                <input type="text" id="activitySearch" class="form-control" placeholder="Search action, survey, user, correlation ID..."> <span class="input-group-append">
                                    <button type="button"
                                            id="activitySearchBtn"
                                            class="btn btn-outline-theme btn-sm">
                                        <i class="fas fa-search"></i>
                                    </button>
                                </span> </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- ACTIVITY SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Activities</div>
                            <div class="summary-value">184</div>
                            <div class="summary-change">Last 30 days</div>
                            <div class="summary-icon"> <i class="fas fa-history"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Configuration Changes</div>
                            <div class="summary-value">23</div>
                            <div class="summary-change">Allocation, pricing & API</div>
                            <div class="summary-icon purple"> <i class="fas fa-sliders-h"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Quality Events</div>
                            <div class="summary-value">7</div>
                            <div class="summary-change green"> 6 resolved • 1 monitoring </div>
                            <div class="summary-icon green"> <i class="fas fa-shield-alt"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Open Escalations</div>
                            <div class="summary-value">1</div>
                            <div class="summary-change"> Medium priority </div>
                            <div class="summary-icon warning"> <i class="fas fa-exclamation-triangle"></i> </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- TIMELINE + RIGHT SUMMARY -->
            <div class="row">
                <!-- ACTIVITY TIMELINE -->
                <div class="col-xl-8">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="d-flex justify-content-between align-items-center">
                                <div class="section-heading d-flex">
                                    <div class="section-icon"> <i class="fas fa-stream"></i> </div>
                                    <div>
                                        <h3 class="card-title">Activity Timeline</h3>
                                        <div class="section-subtitle"> Operational, technical, quality and commercial activity </div>
                                    </div>
                                </div> 
                                <span class="text-muted" style="font-size:10px;">
                                    Newest first
                                </span> 
                            </div>
                        </div>
                        <div class="card-body">
                            <div id="activityList" class="activity-list">
                                <!-- 1 -->
                                <div class="activity-item" data-type="allocation" data-actor="user" data-severity="normal">
                                    <div class="activity-marker green"> <i class="fas fa-random"></i> </div>
                                    <div class="activity-main">
                                        <div> <span class="status-badge status-active mr-1">
                                                Allocation
                                            </span> <span class="status-badge badge-user">
                                                User
                                            </span> </div>
                                        <div class="activity-title mt-2"> Survey allocation increased </div>
                                        <div class="activity-description"> Allocation for <strong>Consumer Technology Study</strong> (SUR-004812) was increased for United States traffic. </div>
                                        <div class="change-box"> <span class="change-value">
                                                Allocation: 25%
                                            </span> <span class="change-arrow">
                                                <i class="fas fa-arrow-right"></i>
                                            </span> <span class="change-value new">
                                                Allocation: 35%
                                            </span> </div>
                                        <div class="activity-meta"> <span>
                                                <i class="fas fa-user"></i>
                                                Supply Manager
                                            </span> <span>
                                                <i class="fas fa-poll"></i>
                                                SUR-004812
                                            </span> <span>
                                                <i class="fas fa-link"></i>
                                                COR-89F312
                                            </span> </div>
                                    </div>
                                    <div class="activity-time">
                                        <div class="activity-day">Today</div> 10:42 AM </div>
                                </div>
                                <!-- 2 -->
                                <div class="activity-item" data-type="quality" data-actor="system" data-severity="warning">
                                    <div class="activity-marker orange"> <i class="fas fa-shield-alt"></i> </div>
                                    <div class="activity-main">
                                        <div> <span class="status-badge badge-warning-soft mr-1">
                                                Quality
                                            </span> <span class="status-badge badge-system">
                                                System
                                            </span> </div>
                                        <div class="activity-title mt-2"> Traffic anomaly detected </div>
                                        <div class="activity-description"> Elevated duplicate-attempt activity was detected for Germany traffic. The supplier remains inside the configured monitoring threshold. </div>
                                        <div class="change-box"> <span class="change-value">
                                                Duplicate Rate: 0.3%
                                            </span> <span class="change-arrow">
                                                <i class="fas fa-arrow-right"></i>
                                            </span> <span class="change-value warning-value">
                                                Duplicate Rate: 0.8%
                                            </span> </div>
                                        <div class="activity-meta"> <span>
                                                <i class="fas fa-robot"></i>
                                                Quality Engine
                                            </span> <span>
                                                <i class="fas fa-globe-europe"></i>
                                                Germany
                                            </span> <span>
                                                <i class="fas fa-fingerprint"></i>
                                                QE-002918
                                            </span> </div>
                                    </div>
                                    <div class="activity-time">
                                        <div class="activity-day">Today</div> 09:18 AM </div>
                                </div>
                                <!-- 3 -->
                                <div class="activity-item" data-type="api" data-actor="api" data-severity="normal">
                                    <div class="activity-marker blue"> <i class="fas fa-plug"></i> </div>
                                    <div class="activity-main">
                                        <div> <span class="status-badge badge-info-soft mr-1">
                                                API Integration
                                            </span> <span class="status-badge badge-system">
                                                API
                                            </span> </div>
                                        <div class="activity-title mt-2"> Integration health check completed </div>
                                        <div class="activity-description"> Production Supply API passed its scheduled health check. Authentication, survey availability and respondent-entry endpoints responded normally. </div>
                                        <div class="activity-meta"> <span>
                                                <i class="fas fa-code"></i>
                                                INT-000124
                                            </span> <span>
                                                <i class="fas fa-check-circle"></i>
                                                Healthy
                                            </span> <span>
                                                <i class="far fa-clock"></i>
                                                184 ms
                                            </span> <span>
                                                <i class="fas fa-link"></i>
                                                COR-89EE01
                                            </span> </div>
                                    </div>
                                    <div class="activity-time">
                                        <div class="activity-day">Today</div> 08:30 AM </div>
                                </div>
                                <!-- 4 -->
                                <div class="activity-item" data-type="commercial" data-actor="user" data-severity="normal">
                                    <div class="activity-marker purple"> <i class="fas fa-dollar-sign"></i> </div>
                                    <div class="activity-main">
                                        <div> <span class="status-badge badge-user mr-1">
                                                Commercial
                                            </span> <span class="status-badge badge-user">
                                                User
                                            </span> </div>
                                        <div class="activity-title mt-2"> Supplier CPI updated </div>
                                        <div class="activity-description"> Supplier CPI for <strong>Digital Banking Research</strong> (SUR-004851) was updated after commercial review. </div>
                                        <div class="change-box"> <span class="change-value">$3.10</span> <span class="change-arrow">
                                                <i class="fas fa-arrow-right"></i>
                                            </span> <span class="change-value new">$3.25</span> </div>
                                        <div class="activity-meta"> <span>
                                                <i class="fas fa-user"></i>
                                                Supply Manager
                                            </span> <span>
                                                <i class="fas fa-poll"></i>
                                                SUR-004851
                                            </span> <span>
                                                <i class="fas fa-file-invoice-dollar"></i>
                                                CR-1821
                                            </span> </div>
                                    </div>
                                    <div class="activity-time">
                                        <div class="activity-day">Yesterday</div> 04:36 PM </div>
                                </div>
                                <!-- 5 -->
                                <div class="activity-item" data-type="status" data-actor="user" data-severity="normal">
                                    <div class="activity-marker green"> <i class="fas fa-toggle-on"></i> </div>
                                    <div class="activity-main">
                                        <div> <span class="status-badge status-active mr-1">
                                                Status
                                            </span> <span class="status-badge badge-user">
                                                User
                                            </span> </div>
                                        <div class="activity-title mt-2"> Germany traffic reactivated </div>
                                        <div class="activity-description"> Supplier traffic for Germany was reactivated following completion of the quality review. </div>
                                        <div class="change-box"> <span class="change-value">
                                                Restricted
                                            </span> <span class="change-arrow">
                                                <i class="fas fa-arrow-right"></i>
                                            </span> <span class="change-value new">
                                                Active
                                            </span> </div>
                                        <div class="activity-meta"> <span>
                                                <i class="fas fa-user"></i>
                                                Quality Analyst
                                            </span> <span>
                                                <i class="fas fa-globe"></i>
                                                Germany
                                            </span> <span>
                                                <i class="fas fa-clipboard-check"></i>
                                                QR-1928
                                            </span> </div>
                                    </div>
                                    <div class="activity-time">
                                        <div class="activity-day">Sep 27</div> 02:11 PM </div>
                                </div>
                                <!-- 6 -->
                                <div class="activity-item" data-type="api" data-actor="user" data-severity="normal">
                                    <div class="activity-marker blue"> <i class="fas fa-key"></i> </div>
                                    <div class="activity-main">
                                        <div> <span class="status-badge badge-info-soft mr-1">
                                                Credential
                                            </span> <span class="status-badge badge-user">
                                                User
                                            </span> </div>
                                        <div class="activity-title mt-2"> Production credential rotated </div>
                                        <div class="activity-description"> The credential reference associated with the production Supply API was rotated. Secret values are not exposed in activity records. </div>
                                        <div class="activity-meta"> <span>
                                                <i class="fas fa-user"></i>
                                                API Integration Manager
                                            </span> <span>
                                                <i class="fas fa-server"></i>
                                                Production
                                            </span> <span>
                                                <i class="fas fa-key"></i>
                                                CRED-00098
                                            </span> </div>
                                    </div>
                                    <div class="activity-time">
                                        <div class="activity-day">Sep 26</div> 11:20 AM </div>
                                </div>
                                <!-- 7 -->
                                <div class="activity-item" data-type="note" data-actor="user" data-severity="warning">
                                    <div class="activity-marker orange"> <i class="fas fa-exclamation"></i> </div>
                                    <div class="activity-main">
                                        <div> <span class="status-badge badge-warning-soft mr-1">
                                                Escalation
                                            </span> <span class="status-badge badge-user">
                                                User
                                            </span> </div>
                                        <div class="activity-title mt-2"> Operational escalation opened </div>
                                        <div class="activity-description"> Lower-than-expected conversion was observed on <strong>Auto Ownership 2026</strong>. Traffic remains active with enhanced monitoring. </div>
                                        <div class="activity-meta"> <span>
                                                <i class="fas fa-user"></i>
                                                Project Manager
                                            </span> <span>
                                                <i class="fas fa-poll"></i>
                                                SUR-004872
                                            </span> <span>
                                                <i class="fas fa-ticket-alt"></i>
                                                ESC-00428
                                            </span> </div>
                                    </div>
                                    <div class="activity-time">
                                        <div class="activity-day">Sep 25</div> 03:44 PM </div>
                                </div>
                                <!-- 8 -->
                                <div class="activity-item" data-type="reconciliation" data-actor="user" data-severity="normal">
                                    <div class="activity-marker purple"> <i class="fas fa-balance-scale"></i> </div>
                                    <div class="activity-main">
                                        <div> <span class="status-badge badge-user mr-1">
                                                Reconciliation
                                            </span> <span class="status-badge badge-user">
                                                User
                                            </span> </div>
                                        <div class="activity-title mt-2"> August supplier reconciliation approved </div>
                                        <div class="activity-description"> Supplier payable completes for the August reconciliation period were reviewed and approved. </div>
                                        <div class="change-box"> <span class="change-value">
                                                HBG: 58,214
                                            </span> <span class="change-arrow">
                                                <i class="fas fa-arrow-right"></i>
                                            </span> <span class="change-value new">
                                                Payable: 58,198
                                            </span> </div>
                                        <div class="activity-meta"> <span>
                                                <i class="fas fa-user"></i>
                                                Finance User
                                            </span> <span>
                                                <i class="fas fa-file-invoice"></i>
                                                REC-2026-08-114
                                            </span> </div>
                                    </div>
                                    <div class="activity-time">
                                        <div class="activity-day">Sep 24</div> 01:08 PM </div>
                                </div>
                            </div>
                            <div id="noActivity" class="text-center text-muted py-5" style="display:none;"> <i class="fas fa-search fa-2x mb-2"></i>
                                <div> No activity matches the selected filters. </div>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- RIGHT COLUMN -->
                <div class="col-xl-4">
                    <!-- ACTIVITY SUMMARY -->
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon purple"> <i class="fas fa-layer-group"></i> </div>
                                <div>
                                    <h3 class="card-title">Activity Summary</h3>
                                    <div class="section-subtitle"> Activity by category </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="category-row"> 
                                <span><i class="fas fa-random"></i> Allocation & Routing</span> 
                                <strong>48</strong> 
                            </div>
                            <div class="category-row"> 
                                <span><i class="fas fa-plug"></i> API & Integration</span> 
                                <strong>39</strong> 
                            </div>
                            <div class="category-row"> 
                                <span><i class="fas fa-dollar-sign"></i> Commercial</span> 
                                <strong>31</strong> 
                            </div>
                            <div class="category-row"> 
                                <span><i class="fas fa-shield-alt"></i> Quality & Security</span> 
                                <strong>28</strong> 
                            </div>
                            <div class="category-row"> 
                                <span><i class="fas fa-toggle-on"></i> Status Changes</span> 
                                <strong>17</strong> 
                            </div>
                            <div class="category-row"> 
                                <span><i class="fas fa-balance-scale"></i> Reconciliation</span> 
                                <strong>12</strong> 
                            </div>
                            <div class="category-row"> 
                                <span><i class="fas fa-comment-alt"></i> Notes & Escalations</span>
                                <strong>9</strong> 
                            </div>
                        </div>
                    </div>

                    <!-- OPEN ITEMS -->
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon orange"> <i class="fas fa-exclamation-triangle"></i> </div>
                                <div>
                                    <h3 class="card-title">Open Items</h3>
                                    <div class="section-subtitle"> Requiring monitoring or action </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-start">
                                <div>
                                    <div class="table-title"> Germany conversion monitoring </div>
                                    <div class="sub-value"> ESC-00428 • Auto Ownership 2026 </div>
                                </div> 
                                <span class="status-badge badge-warning-soft">Medium</span> 
                            </div>
                            <div class="audit-note mt-3"> Conversion is currently 25.8%, below the supplier's recent average. Traffic remains active while Operations and Supply monitor performance. </div>
                        </div>
                    </div>

                    <!-- AUDIT INFORMATION -->
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-clipboard-check"></i> </div>
                                <div>
                                    <h3 class="card-title">Audit Information</h3>
                                    <div class="section-subtitle"> Supplier-level traceability </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="category-row"> 
                                <span>Supplier Created</span>
                                <div class="text-right"> 
                                    <strong>Jan 18, 2025</strong>
                                    <div class="sub-value"> System Admin </div>
                                </div>
                            </div>
                            <div class="category-row"> 
                                <span>Last Modified</span>
                                <div class="text-right"> 
                                    <strong>Today, 10:42 AM</strong>
                                    <div class="sub-value"> Supply Manager </div>
                                </div>
                            </div>
                            <div class="category-row"> 
                                <span>Last Status Change</span>
                                <div class="text-right"> 
                                    <strong>Sep 27, 2026</strong>
                                    <div class="sub-value"> Quality Analyst </div>
                                </div>
                            </div>
                            <div class="category-row"> 
                                <span>Current Status</span> 
                                <span class="status-badge status-active">Active</span> 
                            </div>
                            <div class="audit-note mt-3"> Audit records should not be editable or deletable through normal supplier-management functions. API credential secrets are never shown in activity history. </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- DETAILED AUDIT LOG - DATATABLE -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon"> <i class="fas fa-list-alt"></i> </div>
                            <div>
                                <h3 class="card-title">Detailed Audit Log</h3>
                                <div class="section-subtitle"> Immutable supplier entity and configuration change history </div>
                            </div>
                        </div> 
                        <span class="text-muted" style="font-size:10px;">SUP-000001</span> 
                    </div>
                </div>
                <!-- DATATABLE CUSTOM FILTER ROW -->
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-4 col-md-6 mb-2 mb-lg-0">
                            <div class="input-group input-group-md search-box">
                                <input type="text" id="auditSearch" class="form-control" placeholder="Search audit log..."> <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="auditSearchBtn" type="button">
                                        <i class="fas fa-search"></i>
                                    </button>
                                </span> 
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-3 mb-2 mb-lg-0">
                            <select id="auditCategoryFilter" class="custom-select">
                                <option value=""> All Categories </option>
                                <option value="Allocation"> Allocation </option>
                                <option value="Quality"> Quality </option>
                                <option value="Commercial"> Commercial </option>
                                <option value="Status"> Status </option>
                                <option value="API"> API </option>
                                <option value="Reconciliation"> Reconciliation </option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-3">
                            <select id="auditSourceFilter" class="custom-select">
                                <option value=""> All Sources </option>
                                <option value="Web UI"> Web UI </option>
                                <option value="System"> System </option>
                                <option value="API"> API </option>
                                <option value="Secure Credential Service"> Credential Service </option>
                            </select>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="auditTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>Date / Time</th>
                                <th>Category</th>
                                <th>Action</th>
                                <th>Entity / Reference</th>
                                <th>Previous Value</th>
                                <th>New Value</th>
                                <th>Actor</th>
                                <th>Source</th>
                                <th>Correlation ID</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td data-order="2026-09-30 10:42:16">
                                    <div class="table-title"> Sep 30, 2026 </div>
                                    <div class="sub-value"> 10:42:16 AM </div>
                                </td>
                                <td> <span class="status-badge status-active">
                                        Allocation
                                    </span> </td>
                                <td> Allocation percentage updated </td>
                                <td>
                                    <div class="table-title"> SUR-004812 </div>
                                    <div class="sub-value"> United States </div>
                                </td>
                                <td>25%</td>
                                <td class="positive"> 35% </td>
                                <td> Supply Manager </td>
                                <td> Web UI </td>
                                <td> COR-89F312 </td>
                            </tr>
                            <tr>
                                <td data-order="2026-09-30 09:18:41">
                                    <div class="table-title"> Sep 30, 2026 </div>
                                    <div class="sub-value"> 09:18:41 AM </div>
                                </td>
                                <td> <span class="status-badge badge-warning-soft">
                                        Quality
                                    </span> </td>
                                <td> Quality event created </td>
                                <td>
                                    <div class="table-title"> QE-002918 </div>
                                    <div class="sub-value"> Germany </div>
                                </td>
                                <td> Duplicate 0.3% </td>
                                <td class="warning"> Duplicate 0.8% </td>
                                <td> Quality Engine </td>
                                <td> System </td>
                                <td> COR-89F041 </td>
                            </tr>
                            <tr>
                                <td data-order="2026-09-30 08:30:11">
                                    <div class="table-title"> Sep 30, 2026 </div>
                                    <div class="sub-value"> 08:30:11 AM </div>
                                </td>
                                <td> <span class="status-badge badge-info-soft">
                                        API
                                    </span> </td>
                                <td> Integration health check completed </td>
                                <td>
                                    <div class="table-title"> INT-000124 </div>
                                    <div class="sub-value"> Production Supply API </div>
                                </td>
                                <td> Healthy </td>
                                <td class="positive"> Healthy </td>
                                <td> Integration Monitor </td>
                                <td> API </td>
                                <td> COR-89EE01 </td>
                            </tr>
                            <tr>
                                <td data-order="2026-09-29 16:36:03">
                                    <div class="table-title"> Sep 29, 2026 </div>
                                    <div class="sub-value"> 04:36:03 PM </div>
                                </td>
                                <td> <span class="status-badge badge-user">
                                        Commercial
                                    </span> </td>
                                <td> Supplier CPI updated </td>
                                <td>
                                    <div class="table-title"> SUR-004851 </div>
                                    <div class="sub-value"> Digital Banking Research </div>
                                </td>
                                <td> $3.10 </td>
                                <td class="positive"> $3.25 </td>
                                <td> Supply Manager </td>
                                <td> Web UI </td>
                                <td> COR-89D812 </td>
                            </tr>
                            <tr>
                                <td data-order="2026-09-27 14:11:09">
                                    <div class="table-title"> Sep 27, 2026 </div>
                                    <div class="sub-value"> 02:11:09 PM </div>
                                </td>
                                <td> <span class="status-badge status-active">
                                        Status
                                    </span> </td>
                                <td> Market traffic status changed </td>
                                <td>
                                    <div class="table-title"> Germany </div>
                                    <div class="sub-value"> Supplier market </div>
                                </td>
                                <td> Restricted </td>
                                <td class="positive"> Active </td>
                                <td> Quality Analyst </td>
                                <td> Web UI </td>
                                <td> COR-88BC92 </td>
                            </tr>
                            <tr>
                                <td data-order="2026-09-26 11:20:28">
                                    <div class="table-title"> Sep 26, 2026 </div>
                                    <div class="sub-value"> 11:20:28 AM </div>
                                </td>
                                <td> <span class="status-badge badge-info-soft">
                                        API
                                    </span> </td>
                                <td> Credential reference rotated </td>
                                <td>
                                    <div class="table-title"> CRED-00098 </div>
                                    <div class="sub-value"> Production </div>
                                </td>
                                <td> Version 6 </td>
                                <td> Version 7 </td>
                                <td> API Integration Manager </td>
                                <td> Secure Credential Service </td>
                                <td> COR-884FE1 </td>
                            </tr>
                            <tr>
                                <td data-order="2026-09-25 15:44:32">
                                    <div class="table-title"> Sep 25, 2026 </div>
                                    <div class="sub-value"> 03:44:32 PM </div>
                                </td>
                                <td> <span class="status-badge badge-warning-soft">
                                        Quality
                                    </span> </td>
                                <td> Operational escalation opened </td>
                                <td>
                                    <div class="table-title"> ESC-00428 </div>
                                    <div class="sub-value"> SUR-004872 </div>
                                </td>
                                <td> No escalation </td>
                                <td class="warning"> Medium monitoring </td>
                                <td> Project Manager </td>
                                <td> Web UI </td>
                                <td> COR-881B51 </td>
                            </tr>
                            <tr>
                                <td data-order="2026-09-24 13:08:17">
                                    <div class="table-title"> Sep 24, 2026 </div>
                                    <div class="sub-value"> 01:08:17 PM </div>
                                </td>
                                <td> <span class="status-badge badge-user">
                                        Reconciliation
                                    </span> </td>
                                <td> Reconciliation approved </td>
                                <td>
                                    <div class="table-title"> REC-2026-08-114 </div>
                                    <div class="sub-value"> August 2026 </div>
                                </td>
                                <td> 58,214 completes </td>
                                <td> 58,198 payable </td>
                                <td> Finance User </td>
                                <td> Web UI </td>
                                <td> COR-877AC2 </td>
                            </tr>
                            <tr>
                                <td data-order="2026-09-22 10:15:04">
                                    <div class="table-title"> Sep 22, 2026 </div>
                                    <div class="sub-value"> 10:15:04 AM </div>
                                </td>
                                <td> <span class="status-badge status-active">
                                        Allocation
                                    </span> </td>
                                <td> Daily traffic cap updated </td>
                                <td>
                                    <div class="table-title"> SUR-004826 </div>
                                    <div class="sub-value"> United Kingdom </div>
                                </td>
                                <td> 12,000/day </td>
                                <td class="positive"> 15,000/day </td>
                                <td> Supply Manager </td>
                                <td> Web UI </td>
                                <td> COR-86FA19 </td>
                            </tr>
                            <tr>
                                <td data-order="2026-09-18 09:05:55">
                                    <div class="table-title"> Sep 18, 2026 </div>
                                    <div class="sub-value"> 09:05:55 AM </div>
                                </td>
                                <td> <span class="status-badge badge-info-soft">
                                        API
                                    </span> </td>
                                <td> API version configuration updated </td>
                                <td>
                                    <div class="table-title"> INT-000124 </div>
                                    <div class="sub-value"> Supply API </div>
                                </td>
                                <td> v2.3 </td>
                                <td> v2.4 </td>
                                <td> API Integration Manager </td>
                                <td> Web UI </td>
                                <td> COR-856A10 </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(document).ready(function() {
            /* DETAILED AUDIT LOG DATATABLE */
            var auditTable = $('#auditTable').DataTable({
                processing: false,
                serverSide: false,
                responsive: false,
                autoWidth: false,
                scrollX: true,
                pageLength: 5,
                lengthMenu: [
                    [5, 10, 25, 50, 100],
                    [5, 10, 25, 50, 100]
                ],
                order: [
                    [0, 'desc']
                ],
                columnDefs: [{
                    targets: 0,
                    type: 'string'
                }, {
                    targets: [1, 4, 5, 8],
                    orderable: true
                }],
                /*
                * Hide DataTables default search because we are
                * using the custom HBG search/filter row.
                *
                * l = page length
                * t = table
                * i = information
                * p = pagination
                */
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    lengthMenu: 'Show _MENU_ records',
                    info: 'Showing _START_ to _END_ of _TOTAL_ audit records',
                    infoEmpty: 'Showing 0 audit records',
                    emptyTable: 'No supplier audit activity available',
                    zeroRecords: 'No matching audit records found',
                    paginate: {
                        previous: 'Previous',
                        next: 'Next'
                    }
                }
            });
            /* =====================================================
            CUSTOM AUDIT TABLE SEARCH
            ====================================================== */
            $('#auditSearch').on('keyup', function() {
                auditTable.search(this.value).draw();
            });
            $('#auditSearchBtn').on('click', function() {
                auditTable.search($('#auditSearch').val()).draw();
            });
            /* =====================================================
            AUDIT CATEGORY FILTER

            Column index:
            0 Date
            1 Category
            2 Action
            ...
            ====================================================== */
            $('#auditCategoryFilter').on('change', function() {
                var value = $.fn.dataTable.util.escapeRegex($(this).val());
                auditTable.column(1).search(value ? '^' + value + '$' : '', true, false).draw();
            });
            /* =====================================================
            AUDIT SOURCE FILTER

            Column 7 = Source
            ====================================================== */
            $('#auditSourceFilter').on('change', function() {
                var value = $.fn.dataTable.util.escapeRegex($(this).val());
                auditTable.column(7).search(value ? '^' + value + '$' : '', true, false).draw();
            });
            /* =====================================================
            TOP ACTIVITY TIMELINE FILTERS
            ====================================================== */
            function filterActivityTimeline() {
                var type = ($('#typeFilter').val() || '').toLowerCase();
                var actor = ($('#actorFilter').val() || '').toLowerCase();
                var severity = ($('#severityFilter').val() || '').toLowerCase();
                var search = ($('#activitySearch').val() || '').toLowerCase().trim();
                var visibleCount = 0;
                $('.activity-item').each(function() {
                    var item = $(this);
                    var itemType = (item.attr('data-type') || '').toLowerCase();
                    var itemActor = (item.attr('data-actor') || '').toLowerCase();
                    var itemSeverity = (item.attr('data-severity') || '').toLowerCase();
                    var itemText = item.text().toLowerCase();
                    var typeMatch = !type || itemType === type;
                    var actorMatch = !actor || itemActor === actor;
                    var severityMatch = !severity || itemSeverity === severity;
                    var searchMatch = !search || itemText.indexOf(search) !== -1;
                    var show = typeMatch && actorMatch && severityMatch && searchMatch;
                    item.toggle(show);
                    if(show) {
                        visibleCount++;
                    }
                });
                $('#noActivity').toggle(visibleCount === 0);
            }
            $('#typeFilter, #actorFilter, #severityFilter').on('change', function() {
                filterActivityTimeline();
            });
            $('#activitySearch').on('keyup', function() {
                filterActivityTimeline();
            });
            $('#activitySearchBtn').on('click', function() {
                filterActivityTimeline();
            });
            /* =====================================================
            EXPORT CURRENT AUDIT LOG TO CSV

            Uses DataTables filtered rows, so if the user searches
            or selects a category, only those records are exported.
            ====================================================== */
            $('#exportActivity').on('click', function() {
                var exportRows = [];
                exportRows.push(['Date / Time', 'Category', 'Action', 'Entity / Reference', 'Previous Value', 'New Value', 'Actor', 'Source', 'Correlation ID']);
                auditTable.rows({
                    search: 'applied'
                }).every(function() {
                    var node = $(this.node());
                    var csvRow = [];
                    node.find('td').each(function() {
                        var value = $(this).text().replace(/\s+/g, ' ').trim();
                        csvRow.push(value);
                    });
                    exportRows.push(csvRow);
                });
                var csv = exportRows.map(function(row) {
                    return row.map(function(value) {
                        value = String(value).replace(/"/g, '""');
                        return '"' + value + '"';
                    }).join(',');
                }).join('\n');
                var blob = new Blob(
                    [csv], {
                        type: 'text/csv;charset=utf-8;'
                    });
                var url = window.URL.createObjectURL(blob);
                var link = document.createElement('a');
                link.href = url;
                link.download = 'SUP-000001-supplier-activity.csv';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
            });
        });
    </script>

<?php include("../footer.php") ?>