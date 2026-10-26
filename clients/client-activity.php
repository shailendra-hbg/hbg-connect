<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Client Activity</h3>
                </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>dashboard.php">Home</a></li>
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>clients/index.php">Clients</a></li>
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>clients/client-details.php">CLI-1001</a></li>
                        <li class="breadcrumb-item active">Activity</li>
                    </ol>
                </div>
            </div>
        </section>
        <div class="content client-details">
            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="client-info d-flex">
                        <div class="section-icon purple"> AC </div>
                        <div>
                            <div> 
                                <h6 class="client-name mb-0">Acme Corporation <span class="status-badge ml-2">Active</span></h6>
                            </div>
                            <div class="client-meta"> CLI-1001 • Production • Last active 2 minutes ago </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <a href="client-details.php?id=1001" class="btn btn-light-custom btn-sm mr-2"> <i class="fas fa-arrow-left mr-1"></i> Client Details </a>
                        <button id="exportCsv" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-download "></i> Export Activity </button>
                    </div>
                </div>
            </div>
           
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Events Today </div>
                            <div class="summary-value"> 8,429 </div>
                            <div class="summary-change text-success"> <i class="fas fa-arrow-up"></i> 8.4% vs yesterday </div>
                            <div class="summary-icon"><i class="fas fa-stream"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Successful Events </div>
                            <div class="summary-value"> 8,392 </div>
                            <div class="summary-change text-success"> 99.56% success </div>
                            <div class="summary-icon"><i class="fas fa-check"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Failed / Error </div>
                            <div class="summary-value"> 37 </div>
                            <div class="summary-change text-danger"> 0.44% of events </div>
                            <div class="summary-icon"><i class="fas fa-exclamation-triangle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Admin Changes </div>
                            <div class="summary-value"> 6 </div>
                            <div class="summary-change"> Last 24 hours </div>
                            <div class="summary-icon"><i class="fas fa-user-shield"></i></div>
                        </div>
                    </div>
                </div>
            </div>
           
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon green"> <i class="fas fa-history"></i> </div>
                            <div>
                                <h3 class="card-title">Activity Log</h3>
                                <div class="section-subtitle"> All client and system events </div>
                            </div>
                        </div>
                        <div class="view-switch">
                            <button class="view-btn active" id="tableViewBtn" title="Table view"> <i class="fas fa-list"></i> </button>
                            <button class="view-btn" id="timelineViewBtn" title="Timeline view"> <i class="fas fa-stream"></i> </button>
                        </div>
                    </div>
                </div>
                <!-- FILTERS -->
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-4 col-md-6 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="activitySearch" type="text" class="form-control" placeholder="Search event, endpoint, user, IP...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-3 mb-2 mb-lg-0">
                            <select id="eventTypeFilter" class="custom-select">
                                <option value=""> All Events </option>
                                <option value="api"> API Request </option>
                                <option value="auth"> Authentication </option>
                                <option value="webhook"> Webhook </option>
                                <option value="project"> Project </option>
                                <option value="credential"> Credential </option>
                                <option value="admin"> Admin </option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-3 mb-2 mb-lg-0">
                            <select id="statusFilter" class="custom-select">
                                <option value=""> All Status </option>
                                <option value="success"> Success </option>
                                <option value="failed"> Failed </option>
                                <option value="Updated"> Updated </option>
                                <option value="Security"> Security </option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-3 mb-2 mb-lg-0">
                            <select id="severityFilter" class="custom-select">
                                <option value=""> All Severity </option>
                                <option value="Low"> Low </option>
                                <option value="Medium"> Medium </option>
                                <option value="High"> High </option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-3">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo mr-1"></i> Reset </button>
                        </div>
                    </div>
                </div>
                
                <div id="tableView">
                    <div class="table-responsive">
                        <!-- TABLE -->
                        <table id="activityTable" class="table custom-table">
                            <thead>
                                <tr>
                                    <th>Event</th>
                                    <th>Type</th>
                                    <th>Status</th>
                                    <th>Severity</th>
                                    <th>User / Source</th>
                                    <th>IP Address</th>
                                    <th>Time</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                <!-- 1 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon green"> <i class="fas fa-exchange-alt"></i> </div>
                                            <div>
                                                <div class="event-title"> API request completed </div>
                                                <div class="event-desc"> POST /v1/surveys/response • 184 ms </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>API Request</td>
                                    <td> <span class="status-pill success">Success</span> </td>
                                    <td> <span class="status-pill light">Low</span> </td>
                                    <td>API Credential</td>
                                    <td>203.0.113.24</td>
                                    <td data-order="2026-09-24 14:31:42"> 14:31:42
                                        <div class="text-muted">2 min ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="api1"> 
                                            <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12">
                                        </button>
                                    </td>
                                </tr>
                                <!-- 2 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon green"> <i class="fas fa-paper-plane"></i> </div>
                                            <div>
                                                <div class="event-title"> Webhook delivered </div>
                                                <div class="event-desc"> survey.completed callback • HTTP 200 </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Webhook</td>
                                    <td> <span class="status-pill success">Success</span> </td>
                                    <td> <span class="status-pill light">Low</span> </td>
                                    <td>System</td>
                                    <td>198.51.100.14</td>
                                    <td data-order="2026-09-24 14:27:18"> 14:27:18
                                        <div class="text-muted">6 min ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="webhook1">
                                            <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> 
                                        </button>
                                    </td>
                                </tr>
                                <!-- 3 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon danger"> <i class="fas fa-lock"></i> </div>
                                            <div>
                                                <div class="event-title"> Authentication failed </div>
                                                <div class="event-desc"> Invalid API signature </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Authentication</td>
                                    <td> <span class="status-pill danger">Failed</span> </td>
                                    <td> <span class="status-pill danger">High</span> </td>
                                    <td>API Credential</td>
                                    <td>203.0.113.84</td>
                                    <td data-order="2026-09-24 14:18:04"> 14:18:04
                                        <div class="text-muted">15 min ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="authfail">
                                            <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12">
                                        </button>
                                    </td>
                                </tr>
                                <!-- 4 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon purple"> <i class="fas fa-folder"></i> </div>
                                            <div>
                                                <div class="event-title"> Project quota updated </div>
                                                <div class="event-desc"> Consumer Technology Study • 2,500 → 3,000 </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Project</td>
                                    <td> <span class="status-pill info">Updated</span> </td>
                                    <td> <span class="status-pill light">Low</span> </td>
                                    <td>Alex R.</td>
                                    <td>10.10.4.21</td>
                                    <td data-order="2026-09-24 13:29:10"> 13:29:10
                                        <div class="text-muted">1 hour ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="project1"> 
                                            <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> 
                                        </button>
                                    </td>
                                </tr>
                                <!-- 5 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon orange"> <i class="fas fa-key"></i> </div>
                                            <div>
                                                <div class="event-title"> API secret rotated </div>
                                                <div class="event-desc"> Production credential ending 7A82 </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Credential</td>
                                    <td> <span class="status-pill warning">Security</span> </td>
                                    <td> <span class="status-pill warning">Medium</span> </td>
                                    <td>Sarah L.</td>
                                    <td>10.10.4.15</td>
                                    <td data-order="2026-09-24 12:45:29"> 12:45:29
                                        <div class="text-muted">2 hours ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="credential1"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                    </td>
                                </tr>
                                <!-- 6 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon"> <i class="fas fa-user-cog"></i> </div>
                                            <div>
                                                <div class="event-title"> Client profile updated </div>
                                                <div class="event-desc"> Billing email and payment terms changed </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Admin</td>
                                    <td> <span class="status-pill info">Updated</span> </td>
                                    <td> <span class="status-pill light">Low</span> </td>
                                    <td>Priya K.</td>
                                    <td>10.10.4.32</td>
                                    <td data-order="2026-09-24 11:24:12"> 11:24:12
                                        <div class="text-muted">3 hours ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="admin1"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                    </td>
                                </tr>
                                <!-- 7 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon danger"> <i class="fas fa-exclamation"></i> </div>
                                            <div>
                                                <div class="event-title"> Webhook delivery failed </div>
                                                <div class="event-desc"> Connection timed out after 5,000 ms </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Webhook</td>
                                    <td> <span class="status-pill danger">Failed</span> </td>
                                    <td> <span class="status-pill warning">Medium</span> </td>
                                    <td>System</td>
                                    <td>198.51.100.14</td>
                                    <td data-order="2026-09-24 10:52:38"> 10:52:38
                                        <div class="text-muted">4 hours ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="webhookfail"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                    </td>
                                </tr>
                                <!-- 8 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon green"> <i class="fas fa-unlock"></i> </div>
                                            <div>
                                                <div class="event-title"> API authentication successful </div>
                                                <div class="event-desc"> Production key ending in 7A82 </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Authentication</td>
                                    <td> <span class="status-pill success">Success</span> </td>
                                    <td> <span class="status-pill light">Low</span> </td>
                                    <td>API Credential</td>
                                    <td>203.0.113.24</td>
                                    <td data-order="2026-09-24 09:18:45"> 09:18:45
                                        <div class="text-muted">5 hours ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="authsuccess"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                    </td>
                                </tr>
                                <!-- 9 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon green"> <i class="fas fa-exchange-alt"></i> </div>
                                            <div>
                                                <div class="event-title"> Survey list requested </div>
                                                <div class="event-desc"> GET /v1/surveys • 126 ms </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>API Request</td>
                                    <td> <span class="status-pill success">Success</span> </td>
                                    <td> <span class="status-pill light">Low</span> </td>
                                    <td>API Credential</td>
                                    <td>203.0.113.25</td>
                                    <td data-order="2026-09-24 08:42:19"> 08:42:19
                                        <div class="text-muted">6 hours ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="api2"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                    </td>
                                </tr>
                                <!-- 10 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon purple"> <i class="fas fa-folder-open"></i> </div>
                                            <div>
                                                <div class="event-title"> Project activated </div>
                                                <div class="event-desc"> Brand Awareness Q4 • PRJ-2614 </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Project</td>
                                    <td> <span class="status-pill info">Updated</span> </td>
                                    <td> <span class="status-pill light">Low</span> </td>
                                    <td>Mark T.</td>
                                    <td>10.10.4.18</td>
                                    <td data-order="2026-09-24 08:16:30"> 08:16:30
                                        <div class="text-muted">6 hours ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="project2"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                    </td>
                                </tr>
                                <!-- 11 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon danger"> <i class="fas fa-times"></i> </div>
                                            <div>
                                                <div class="event-title"> API request rejected </div>
                                                <div class="event-desc"> GET /v1/projects • Rate limit exceeded </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>API Request</td>
                                    <td> <span class="status-pill danger">Failed</span> </td>
                                    <td> <span class="status-pill warning">Medium</span> </td>
                                    <td>API Credential</td>
                                    <td>203.0.113.24</td>
                                    <td data-order="2026-09-24 07:55:18"> 07:55:18
                                        <div class="text-muted">7 hours ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="apiFail"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                    </td>
                                </tr>
                                <!-- 12 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon"> <i class="fas fa-user-edit"></i> </div>
                                            <div>
                                                <div class="event-title"> Account manager changed </div>
                                                <div class="event-desc"> Sarah L. → Alex R. </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Admin</td>
                                    <td> <span class="status-pill info">Updated</span> </td>
                                    <td> <span class="status-pill light">Low</span> </td>
                                    <td>Administrator</td>
                                    <td>10.10.4.10</td>
                                    <td data-order="2026-09-24 07:20:14"> 07:20:14
                                        <div class="text-muted">7 hours ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="admin2"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                    </td>
                                </tr>
                                <!-- 13 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon orange"> <i class="fas fa-key"></i> </div>
                                            <div>
                                                <div class="event-title"> Sandbox credential generated </div>
                                                <div class="event-desc"> New sandbox API credential created </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Credential</td>
                                    <td> <span class="status-pill warning">Security</span> </td>
                                    <td> <span class="status-pill warning">Medium</span> </td>
                                    <td>Alex R.</td>
                                    <td>10.10.4.21</td>
                                    <td data-order="2026-09-24 06:52:21"> 06:52:21
                                        <div class="text-muted">8 hours ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="credential2"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                    </td>
                                </tr>
                                <!-- 14 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon green"> <i class="fas fa-paper-plane"></i> </div>
                                            <div>
                                                <div class="event-title"> Webhook retry delivered </div>
                                                <div class="event-desc"> project.updated • HTTP 200 • Attempt 2 </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Webhook</td>
                                    <td> <span class="status-pill success">Success</span> </td>
                                    <td> <span class="status-pill light">Low</span> </td>
                                    <td>System</td>
                                    <td>198.51.100.14</td>
                                    <td data-order="2026-09-24 06:28:17"> 06:28:17
                                        <div class="text-muted">8 hours ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="webhook2"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                    </td>
                                </tr>
                                <!-- 15 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon green"> <i class="fas fa-exchange-alt"></i> </div>
                                            <div>
                                                <div class="event-title"> Project details requested </div>
                                                <div class="event-desc"> GET /v1/projects/PRJ-2481 • 92 ms </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>API Request</td>
                                    <td> <span class="status-pill success">Success</span> </td>
                                    <td> <span class="status-pill light">Low</span> </td>
                                    <td>API Credential</td>
                                    <td>203.0.113.24</td>
                                    <td data-order="2026-09-24 05:40:09"> 05:40:09
                                        <div class="text-muted">9 hours ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="api3"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                    </td>
                                </tr>
                                <!-- 16 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon danger"> <i class="fas fa-lock"></i> </div>
                                            <div>
                                                <div class="event-title"> Expired credential used </div>
                                                <div class="event-desc"> Request rejected • Credential expired </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Authentication</td>
                                    <td> <span class="status-pill danger">Failed</span> </td>
                                    <td> <span class="status-pill danger">High</span> </td>
                                    <td>API Credential</td>
                                    <td>192.0.2.71</td>
                                    <td data-order="2026-09-24 04:54:02"> 04:54:02
                                        <div class="text-muted">10 hours ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="authExpired"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                    </td>
                                </tr>
                                <!-- 17 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon purple"> <i class="fas fa-sliders-h"></i> </div>
                                            <div>
                                                <div class="event-title"> Project targeting changed </div>
                                                <div class="event-desc"> Age targeting updated to 25-54 </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Project</td>
                                    <td> <span class="status-pill info">Updated</span> </td>
                                    <td> <span class="status-pill light">Low</span> </td>
                                    <td>Priya K.</td>
                                    <td>10.10.4.32</td>
                                    <td data-order="2026-09-24 04:15:32"> 04:15:32
                                        <div class="text-muted">10 hours ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="project3"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                    </td>
                                </tr>
                                <!-- 18 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon"> <i class="fas fa-network-wired"></i> </div>
                                            <div>
                                                <div class="event-title"> IP whitelist updated </div>
                                                <div class="event-desc"> 203.0.113.25 added to production whitelist </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Admin</td>
                                    <td> <span class="status-pill info">Updated</span> </td>
                                    <td> <span class="status-pill warning">Medium</span> </td>
                                    <td>Sarah L.</td>
                                    <td>10.10.4.15</td>
                                    <td data-order="2026-09-24 03:42:19"> 03:42:19
                                        <div class="text-muted">11 hours ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="adminIp"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                    </td>
                                </tr>
                                <!-- 19 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon green"> <i class="fas fa-check-circle"></i> </div>
                                            <div>
                                                <div class="event-title"> Authentication successful </div>
                                                <div class="event-desc"> Sandbox API key authenticated </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Authentication</td>
                                    <td> <span class="status-pill success">Success</span> </td>
                                    <td> <span class="status-pill light">Low</span> </td>
                                    <td>API Credential</td>
                                    <td>203.0.113.25</td>
                                    <td data-order="2026-09-24 02:29:46"> 02:29:46
                                        <div class="text-muted">12 hours ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="auth2"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                    </td>
                                </tr>
                                <!-- 20 -->
                                <tr>
                                    <td>
                                        <div class="event-info d-flex">
                                            <div class="section-icon green"> <i class="fas fa-paper-plane"></i> </div>
                                            <div>
                                                <div class="event-title"> Webhook delivered </div>
                                                <div class="event-desc"> quota.reached callback • HTTP 200 </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>Webhook</td>
                                    <td> <span class="status-pill success">Success</span> </td>
                                    <td> <span class="status-pill light">Low</span> </td>
                                    <td>System</td>
                                    <td>198.51.100.14</td>
                                    <td data-order="2026-09-24 01:52:13"> 01:52:13
                                        <div class="text-muted">13 hours ago</div>
                                    </td>
                                    <td align="center">
                                        <button class="action-btn view-event" data-event="webhook3"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                <!-- TIMELINE VIEW -->
                <div id="timelineView">
                    <ul class="activity-list">
                        <li class="activity-item" data-type="api" data-status="success">
                            <div class="activity-icon" style="background:#e7f8ef;color:#19a963"> <i class="fas fa-exchange-alt"></i> </div>
                            <div class="timeline-content w-100">
                                <div class="d-flex justify-content-between">
                                    <div class="activity-title"> API request completed successfully </div> 
                                    <span class="status-badge">Success</span> 
                                </div>
                                <div class="activity-description"> POST /v1/surveys/response returned HTTP 200 in 184 ms. </div>
                                <div class="activity-time"> 14:31:42 • 203.0.113.24 • Production API </div>
                            </div>
                        </li>
                        <li class="activity-item" data-type="webhook" data-status="success">
                            <div class="activity-icon" style="background:#e7f8ef;color:#19a963"> <i class="fas fa-paper-plane"></i> </div>
                            <div class="timeline-content w-100">
                                <div class="d-flex justify-content-between align-items-center">
                                    <div class="activity-title"> Webhook delivered </div> 
                                    <span class="status-badge">Success</span> 
                                </div>
                                <div class="activity-description"> survey.completed callback delivered and acknowledged with HTTP 200. </div>
                                <div class="activity-time"> 14:27:18 • System • 6 minutes ago </div>
                            </div>
                        </li>
                        <li class="activity-item" data-type="auth" data-status="failed">
                            <div class="activity-icon" style="background:#ffedf0;color:#dc3545"> <i class="fas fa-lock"></i> </div>
                            <div class="timeline-content w-100">
                                <div class="d-flex justify-content-between align-items-center">
                                    <div class="activity-title"> API authentication failed </div> 
                                    <span class="status-badge event-failed">Failed</span> 
                                </div>
                                <div class="activity-description"> Request rejected because the API signature did not match. </div>
                                <div class="activity-time"> 14:18:04 • 203.0.113.84 • High severity </div>
                            </div>
                        </li>
                        <li class="activity-item" data-type="project" data-status="info">
                            <div class="activity-icon" style="background:#f1ecff;color:#7950df"> <i class="fas fa-folder"></i> </div>
                            <div class="timeline-content w-100">
                                <div class="d-flex justify-content-between align-items-center">
                                    <div class="activity-title"> Project quota updated </div> 
                                    <span class="status-badge event-info-badge">Updated</span> 
                                </div>
                                <div class="activity-description"> Consumer Technology Study completion quota was changed. </div>
                                <div class="activity-time"> 13:29:10 • Alex R. • 10.10.4.21 </div>
                            </div>
                        </li>
                        <li class="activity-item" data-type="credential" data-status="warning">
                            <div class="activity-icon" style="background:#fff3dd;color:#e09a13"> <i class="fas fa-key"></i> </div>
                            <div class="timeline-content w-100">
                                <div class="d-flex justify-content-between align-items-center">
                                    <div class="activity-title"> Production API secret rotated </div> 
                                    <span class="status-badge event-warning">Security</span> 
                                </div>
                                <div class="activity-description"> Secret for API credential ending in 7A82 was rotated. </div>
                                <div class="activity-time"> 12:45:29 • Sarah L. • 10.10.4.15 </div>
                            </div>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    </div>

    <!-- ==================================================
        EVENT DETAILS MODAL
    ================================================== -->
    <div class="modal fade" id="eventModal" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Activity Details</h5> 
                        <small class="text-muted">Detailed event and request information</small> 
                    </div>
                    <button class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="row">
                        <div class="col-md-6">
                            <div class="detail-row">
                                <div class="detail-label"> Event ID </div>
                                <div class="detail-value" id="modalEventId"> EVT-824193 </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label"> Event </div>
                                <div class="detail-value" id="modalEventName"> API Request </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label"> Status </div>
                                <div class="detail-value" id="modalStatus"> Success </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label"> Environment </div>
                                <div class="detail-value"> Production </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="detail-row">
                                <div class="detail-label"> Client </div>
                                <div class="detail-value"> Acme Corporation </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label"> Source IP </div>
                                <div class="detail-value" id="modalIp"> 203.0.113.24 </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label"> Timestamp </div>
                                <div class="detail-value"> 22 Sep 2026, 14:31:42 UTC </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label"> Request ID </div>
                                <div class="detail-value"> req_7d9218bd3a42 </div>
                            </div>
                        </div>
                    </div>
                    <hr>
                    <div class="field-label" style="font-size:11px;font-weight:700;color:#737d91"> EVENT DETAILS </div>
                    <div class="code-block" id="modalPayload">{ "method": "POST", "endpoint": "/v1/surveys/response", "status_code": 200, "response_time_ms": 184, "environment": "production", "credential": "pk_live_••••7A82" }</div>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-light-custom btn-sm" data-dismiss="modal"> Close </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* ==========================================================
            DATATABLE
            ========================================================== */
            var table = $('#activityTable').DataTable({
                /*
                * STATIC DATA MODE
                *
                * When API is ready:
                * use serverSide:true + ajax.
                */
                processing: false,
                serverSide: false,
                deferRender: true,
                autoWidth: false,
                pageLength: 10,
                lengthMenu: [
                    [10, 25, 50, 100],
                    [10, 25, 50, 100]
                ],
                /*
                * Column 6 = date/time
                */
                order: [
                    [6, 'desc']
                ],
                columnDefs: [{
                    targets: 0,
                    orderable: false
                }, {
                    targets: 7,
                    orderable: false,
                    searchable: false
                }],
                /*
                * Hide DataTables default search box.
                * We use our own.
                */
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No activity available.',
                    zeroRecords: 'No activity matches your filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ events',
                    infoEmpty: 'Showing 0 events',
                    paginate: {
                        previous: '<i class="fas fa-chevron-left"></i>',
                        next: '<i class="fas fa-chevron-right"></i>'
                    }
                }
            });

            /* =====================================================
            VIEW MODE
            ===================================================== */
            var currentView = 'table';
            $('#tableViewBtn').on('click', function() {
                currentView = 'table';
                $('.view-btn').removeClass('active');
                $(this).addClass('active');
                $('#timelineView').hide();
                $('#tableView').show();
                /*
                * Important:
                * DataTables may need to recalculate width
                * after being hidden.
                */
                table.columns.adjust();
            });
            $('#timelineViewBtn').on('click', function() {
                currentView = 'timeline';
                $('.view-btn').removeClass('active');
                $(this).addClass('active');
                $('#tableView').hide();
                $('#timelineView').show();
                filterTimeline();
            });
            /* =====================================================
            TIMELINE FILTER
            ===================================================== */
            function filterTimeline() {
                var search = $('#activitySearch').val().toLowerCase().trim();
                var type = $('#eventTypeFilter').val();
                var status = $('#statusFilter').val();
                var severity = $('#severityFilter').val();
                $('.timeline-item-custom').each(function() {
                    var item = $(this);
                    var text = item.text().toLowerCase();
                    var itemType = item.data('type');
                    var itemStatus = item.data('status');
                    var itemSeverity = item.data('severity');
                    var searchMatch = !search || text.indexOf(search) !== -1;
                    var typeMatch = !type || itemType === type;
                    var statusMatch = !status || itemStatus === status;
                    var severityMatch = !severity || itemSeverity === severity;
                    item.toggle(searchMatch && typeMatch && statusMatch && severityMatch);
                });
            }

            /* ==========================================================
            SEARCH
            ========================================================== */
            var searchTimer;
            $('#activitySearch').on('input', function () {
                var value = this.value;
                clearTimeout(searchTimer);
                searchTimer = setTimeout(function () {
                    table.search(value).draw();
                    filterTimeline();
                }, 250);
            });
            /* ==========================================================
            EVENT TYPE FILTER
            Column index 1
            ========================================================== */
            $('#eventTypeFilter').on('change', function() {
                var value = $.fn.dataTable.util.escapeRegex($(this).val());
                table.column(1).search(value ? '^' + value + '$' : '', true, false).draw();
            });
            /* ==========================================================
            STATUS FILTER
            Column index 2
            ========================================================== */
            $('#statusFilter').on('change', function() {
                var value = $.fn.dataTable.util.escapeRegex($(this).val());
                table.column(2).search(value ? '^' + value + '$' : '', true, false).draw();
            });
            /* ==========================================================
            SEVERITY FILTER
            Column index 3
            ========================================================== */
            $('#severityFilter').on('change', function() {
                var value = $.fn.dataTable.util.escapeRegex($(this).val());
                table.column(3).search(value ? '^' + value + '$' : '', true, false).draw();
            });
            /* ==========================================================
            RESET
            ========================================================== */
            $('#resetFilters').on('click', function() {
                clearTimeout(searchTimer);
                $('#activitySearch').val('');
                $('#eventTypeFilter').val('');
                $('#statusFilter').val('');
                $('#severityFilter').val('');
                table.search('');
                table.columns().search('');
                table.order([
                    [6, 'desc']
                ]).draw();
            });
            /* ==========================================================
            STATIC EVENT DETAILS
            ========================================================== */
            var eventDetails = {
                api1: {
                    id: 'EVT-824193',
                    name: 'API Request Completed',
                    status: 'Success',
                    severity: 'Low',
                    actor: 'API Credential',
                    ip: '203.0.113.24',
                    data: {
                        request_id: 'req_7d9218bd3a42',
                        method: 'POST',
                        endpoint: '/v1/surveys/response',
                        status_code: 200,
                        response_time_ms: 184,
                        credential: 'pk_live_••••7A82'
                    }
                },
                webhook1: {
                    id: 'EVT-824182',
                    name: 'Webhook Delivered',
                    status: 'Success',
                    severity: 'Low',
                    actor: 'System',
                    ip: '198.51.100.14',
                    data: {
                        event: 'survey.completed',
                        status_code: 200,
                        attempts: 1,
                        response_time_ms: 242
                    }
                },
                authfail: {
                    id: 'EVT-824149',
                    name: 'Authentication Failed',
                    status: 'Failed',
                    severity: 'High',
                    actor: 'API Credential',
                    ip: '203.0.113.84',
                    data: {
                        reason: 'Invalid API signature',
                        status_code: 401,
                        credential: 'pk_live_••••7A82'
                    }
                },
                project1: {
                    id: 'EVT-823991',
                    name: 'Project Quota Updated',
                    status: 'Updated',
                    severity: 'Low',
                    actor: 'Alex R.',
                    ip: '10.10.4.21',
                    data: {
                        project_id: 'PRJ-2481',
                        project: 'Consumer Technology Study',
                        previous_quota: 2500,
                        new_quota: 3000
                    }
                },
                credential1: {
                    id: 'EVT-823740',
                    name: 'API Secret Rotated',
                    status: 'Security',
                    severity: 'Medium',
                    actor: 'Sarah L.',
                    ip: '10.10.4.15',
                    data: {
                        credential: 'pk_live_••••7A82',
                        action: 'secret_rotated',
                        environment: 'production'
                    }
                },
                admin1: {
                    id: 'EVT-823511',
                    name: 'Client Profile Updated',
                    status: 'Updated',
                    severity: 'Low',
                    actor: 'Priya K.',
                    ip: '10.10.4.32',
                    data: {
                        fields_changed: ['billing_email', 'payment_terms']
                    }
                },
                webhookfail: {
                    id: 'EVT-823230',
                    name: 'Webhook Delivery Failed',
                    status: 'Failed',
                    severity: 'Medium',
                    actor: 'System',
                    ip: '198.51.100.14',
                    data: {
                        event: 'survey.completed',
                        reason: 'Connection timeout',
                        timeout_ms: 5000,
                        attempts: 3
                    }
                },
                authsuccess: {
                    id: 'EVT-822980',
                    name: 'Authentication Successful',
                    status: 'Success',
                    severity: 'Low',
                    actor: 'API Credential',
                    ip: '203.0.113.24',
                    data: {
                        credential: 'pk_live_••••7A82',
                        result: 'authenticated'
                    }
                },
                api2: {
                    id: 'EVT-822811',
                    name: 'Survey List Requested',
                    status: 'Success',
                    severity: 'Low',
                    actor: 'API Credential',
                    ip: '203.0.113.25',
                    data: {
                        method: 'GET',
                        endpoint: '/v1/surveys',
                        status_code: 200,
                        response_time_ms: 126
                    }
                },
                project2: {
                    id: 'EVT-822774',
                    name: 'Project Activated',
                    status: 'Updated',
                    severity: 'Low',
                    actor: 'Mark T.',
                    ip: '10.10.4.18',
                    data: {
                        project_id: 'PRJ-2614',
                        project: 'Brand Awareness Q4',
                        new_status: 'active'
                    }
                },
                apiFail: {
                    id: 'EVT-822701',
                    name: 'API Request Rejected',
                    status: 'Failed',
                    severity: 'Medium',
                    actor: 'API Credential',
                    ip: '203.0.113.24',
                    data: {
                        method: 'GET',
                        endpoint: '/v1/projects',
                        status_code: 429,
                        reason: 'Rate limit exceeded'
                    }
                },
                admin2: {
                    id: 'EVT-822550',
                    name: 'Account Manager Changed',
                    status: 'Updated',
                    severity: 'Low',
                    actor: 'Administrator',
                    ip: '10.10.4.10',
                    data: {
                        previous_manager: 'Sarah L.',
                        new_manager: 'Alex R.'
                    }
                },
                credential2: {
                    id: 'EVT-822411',
                    name: 'Sandbox Credential Generated',
                    status: 'Security',
                    severity: 'Medium',
                    actor: 'Alex R.',
                    ip: '10.10.4.21',
                    data: {
                        environment: 'sandbox',
                        credential: 'pk_test_••••913C'
                    }
                },
                webhook2: {
                    id: 'EVT-822391',
                    name: 'Webhook Retry Delivered',
                    status: 'Success',
                    severity: 'Low',
                    actor: 'System',
                    ip: '198.51.100.14',
                    data: {
                        event: 'project.updated',
                        attempt: 2,
                        status_code: 200
                    }
                },
                api3: {
                    id: 'EVT-822170',
                    name: 'Project Details Requested',
                    status: 'Success',
                    severity: 'Low',
                    actor: 'API Credential',
                    ip: '203.0.113.24',
                    data: {
                        method: 'GET',
                        endpoint: '/v1/projects/PRJ-2481',
                        status_code: 200,
                        response_time_ms: 92
                    }
                },
                authExpired: {
                    id: 'EVT-821921',
                    name: 'Expired Credential Used',
                    status: 'Failed',
                    severity: 'High',
                    actor: 'API Credential',
                    ip: '192.0.2.71',
                    data: {
                        status_code: 401,
                        reason: 'Credential expired'
                    }
                },
                project3: {
                    id: 'EVT-821840',
                    name: 'Project Targeting Changed',
                    status: 'Updated',
                    severity: 'Low',
                    actor: 'Priya K.',
                    ip: '10.10.4.32',
                    data: {
                        targeting: 'age',
                        previous: '18-54',
                        updated: '25-54'
                    }
                },
                adminIp: {
                    id: 'EVT-821729',
                    name: 'IP Whitelist Updated',
                    status: 'Updated',
                    severity: 'Medium',
                    actor: 'Sarah L.',
                    ip: '10.10.4.15',
                    data: {
                        action: 'IP added',
                        allowed_ip: '203.0.113.25'
                    }
                },
                auth2: {
                    id: 'EVT-821411',
                    name: 'Authentication Successful',
                    status: 'Success',
                    severity: 'Low',
                    actor: 'API Credential',
                    ip: '203.0.113.25',
                    data: {
                        environment: 'sandbox',
                        result: 'authenticated'
                    }
                },
                webhook3: {
                    id: 'EVT-821209',
                    name: 'Webhook Delivered',
                    status: 'Success',
                    severity: 'Low',
                    actor: 'System',
                    ip: '198.51.100.14',
                    data: {
                        event: 'quota.reached',
                        status_code: 200,
                        attempts: 1
                    }
                }
            };
            /* ==========================================================
            OPEN EVENT MODAL

            Delegated event is important because DataTables
            rebuilds table rows during pagination/filtering.
            ========================================================== */
            $(document).on('click', '.view-event', function() {
                var key = $(this).data('event');
                var event = eventDetails[key];
                if(!event) {
                    return;
                }
                $('#modalEventId').text(event.id);
                $('#modalEventName').text(event.name);
                $('#modalStatus').text(event.status);
                $('#modalSeverity').text(event.severity);
                $('#modalActor').text(event.actor);
                $('#modalIp').text(event.ip);
                $('#modalPayload').text(JSON.stringify(event.data, null, 2));
                $('#eventModal').modal('show');
            });
            /* ==========================================================
            CSV EXPORT
            STATIC VERSION

            Exports every currently FILTERED record,
            not only the current page.
            ========================================================== */
            $('#exportCsv').on('click', function() {
                var data = table.rows({
                    search: 'applied'
                }).data();
                var rows = [];
                rows.push(['Event', 'Type', 'Status', 'Severity', 'User / Source', 'IP Address', 'Time']);
                data.each(function(row) {
                    var eventText = $('<div>').html(row[0]).text().replace(/\s+/g, ' ').trim();
                    var status = $('<div>').html(row[2]).text().trim();
                    var severity = $('<div>').html(row[3]).text().trim();
                    var time = $('<div>').html(row[6]).text().replace(/\s+/g, ' ').trim();
                    rows.push([
                        eventText,
                        row[1],
                        status,
                        severity,
                        row[4],
                        row[5],
                        time
                    ]);
                });
                var csv = rows.map(function(row) {
                    return row.map(function(value) {
                        return '"' + String(value).replace(/"/g, '""') + '"';
                    }).join(',');
                }).join('\n');
                var blob = new Blob(
                    [csv], {
                        type: 'text/csv;charset=utf-8;'
                    });
                var url = URL.createObjectURL(blob);
                var link = document.createElement('a');
                link.href = url;
                link.download = 'acme-client-activity.csv';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
            });
        });
    </script>

<?php include("../footer.php") ?>