<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Clients</h3>
                </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>dashboard.php">Home</a></li>
                        <li class="breadcrumb-item active">Clients List</li>
                    </ol>
                </div>
            </div>
        </section>
        <div class="content clients-list">
            <div class="row">
                <div class="col-lg-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Total Clients</div>
                            <div class="summary-value">128</div>
                            <div class="summary-change green"><i class="fas fa-arrow-up"></i> 8.4% this month</div>
                            <div class="summary-icon"><i class="fas fa-users"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Active Clients</div>
                            <div class="summary-value">112</div>
                            <div class="summary-change green"><i class="fas fa-circle"></i> 87.5% of total</div>
                            <div class="summary-icon"><i class="fas fa-check-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Pending Clients</div>
                            <div class="summary-value">9</div>
                            <div class="summary-change yellow"><i class="fas fa-clock"></i> Awaiting setup</div>
                            <div class="summary-icon"><i class="fas fa-user-clock"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">API Errors (24h)</div>
                            <div class="summary-value">247</div>
                            <div class="summary-change red"><i class="fas fa-arrow-up"></i> 4.2% from yesterday</div>
                            <div class="summary-icon"><i class="fas fa-exclamation-triangle"></i></div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="card payslip-card position-relative flex-fill p-0">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon green"> <i class="fas fa-users"></i> </div>
                            <div>
                                <h3 class="card-title">Client List</h3>
                                <div class="section-subtitle"> Manage API demand partners, integrations, projects and client performance. </div>
                            </div>
                        </div>
                        <div>
                            <button id="exportClients" class="btn btn-light-custom mr-1"><i class="fas fa-download"></i> Export</button>
                            <a href="client-add.php" class="btn btn-primary border-radius"><i class="fas fa-plus"></i> Add Client</a>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-4 mb-2 mb-lg-0">
                            <div class="input-group input-group-md search-box">
                                <input type="text" id="clientSearch" class="form-control" placeholder="Search client, HBG ID, country, owner..."> 
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-3 mb-2 mb-lg-0">
                            <select id="typeFilter" class="custom-select">
                                <option value=""> All Types </option>
                                <option>Demand Partner</option>
                                <option>Research Client</option>
                                <option>Sample Marketplace</option>
                                <option>Research Technology</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-3 mb-2 mb-lg-0">
                            <select id="statusFilter" class="custom-select">
                                <option value=""> All Status </option>
                                <option>Active</option>
                                <option>Pending</option>
                                <option>Inactive</option>
                                <option>Suspended</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-3 mb-2 mb-lg-0">
                            <select id="apiFilter" class="custom-select">
                                <option value=""> All API Status </option>
                                <option value="Yes"> API Enabled </option>
                                <option value="No"> API Disabled </option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-3">
                            <button id="resetFilters" class="btn btn-light-custom btn-block"> <i class="fas fa-redo mr-1"></i> Reset </button>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="clientTable" class="table custom-table">
                        <thead>
                            <tr>
                                <th>Client</th>
                                <th>Type</th>
                                <th>Status</th>
                                <th>Country / Region</th>
                                <th>API Enabled</th>
                                <th>Integration</th>
                                <th>API Health</th>
                                <th>Projects</th>
                                <th>Surveys</th>
                                <th>API Requests</th>
                                <th>Success Rate</th>
                                <th>Account Owner</th>
                                <th>Last Activity</th>
                                <th>Created</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <!-- CLIENT -->
                                <td>
                                    <div class="client-cell">
                                        <div class="client-name"> Acme Corporation </div>
                                        <div class="client-code"> CL-123456 </div>
                                    </div>
                                </td>
                                <!-- TYPE -->
                                <td> <span class="type-badge">Demand Partner</span> </td>
                                <!-- STATUS -->
                                <td> <span class="status-badge status-active">Active</span> </td>
                                <!-- COUNTRY -->
                                <td> United States
                                    <div class="sub-value"> North America </div>
                                </td>
                                <!-- API -->
                                <td data-search="Yes" class="text-success"> <span class="api-yes"><i class="fas fa-check-circle mr-1"></i>Yes</span> </td>
                                <!-- INTEGRATION -->
                                <td> REST API </td>
                                <!-- HEALTH -->
                                <td>
                                    <div class="health health-healthy"> <span class="health-dot"></span> Healthy </div>
                                </td>
                                <!-- PROJECTS -->
                                <td> 12 </td>
                                <!-- SURVEYS -->
                                <td> 38 </td>
                                <!-- REQUESTS -->
                                <td> <strong>142,640</strong> </td>
                                <!-- SUCCESS -->
                                <td> <span class="text-success">99.98%</span> </td>
                                <!-- OWNER -->
                                <td> Alex R. </td>
                                <!-- LAST ACTIVITY -->
                                <td> 2 min ago </td>
                                <!-- CREATED -->
                                <td data-order="2025-08-12 10:30:00"> 12 Aug 2025 </td>
                                <!-- ACTIONS -->
                                <td class="text-right">
                                    <a href="client-details.php?id=1001" class="btn action-btn" title="View Client"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button type="button" class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="client-details.php?id=1001" class="dropdown-item"> <i class="far fa-id-card mr-2"></i> Client Details </a>
                                            <a href="client-credentials.php?id=1001" class="dropdown-item"> <i class="fas fa-key mr-2"></i> API Credentials </a>
                                            <a href="client-api-usage.php?id=1001" class="dropdown-item"> <i class="fas fa-chart-line mr-2"></i> API Usage </a>
                                            <a href="client-activity.php?id=1001" class="dropdown-item"> <i class="fas fa-history mr-2"></i> Activity </a>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <tr>
                                <!-- CLIENT -->
                                <td>
                                    <div class="client-cell">
                                        <div class="client-name"> Global Research Ltd </div>
                                        <div class="client-code"> CL-123457 </div>
                                    </div>
                                </td>
                                <!-- TYPE -->
                                <td> <span class="type-badge">Sample Marketplace</span> </td>
                                <!-- STATUS -->
                                <td> <span class="status-badge status-active">Active</span> </td>
                                <!-- COUNTRY -->
                                <td> United Kingdom
                                    <div class="sub-value"> Europe </div>
                                </td>
                                <!-- API -->
                                <td data-search="Yes" class="text-success"> <span class="api-yes"><i class="fas fa-check-circle mr-1"></i>Yes</span> </td>
                                <!-- INTEGRATION -->
                                <td> REST API </td>
                                <!-- HEALTH -->
                                <td>
                                    <div class="health health-healthy"> <span class="health-dot"></span> Healthy </div>
                                </td>
                                <!-- PROJECTS -->
                                <td> 8 </td>
                                <!-- SURVEYS -->
                                <td> 24 </td>
                                <!-- REQUESTS -->
                                <td> <strong>98,240</strong> </td>
                                <!-- SUCCESS -->
                                <td> <span class="text-success">99.91%</span> </td>
                                <!-- OWNER -->
                                <td> Priya K. </td>
                                <!-- LAST ACTIVITY -->
                                <td> 8 min ago </td>
                                <!-- CREATED -->
                                <td data-order="2025-07-04 09:15:00"> 04 Jul 2025 </td>
                                <!-- ACTIONS -->
                                <td class="text-right">
                                    <a href="client-details.php?id=1002" class="btn action-btn" title="View Client"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button type="button" class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="client-details.php?id=1002" class="dropdown-item"> <i class="far fa-id-card mr-2"></i> Client Details </a>
                                            <a href="client-credentials.php?id=1002" class="dropdown-item"> <i class="fas fa-key mr-2"></i> API Credentials </a>
                                            <a href="client-api-usage.php?id=1002" class="dropdown-item"> <i class="fas fa-chart-line mr-2"></i> API Usage </a>
                                            <a href="client-activity.php?id=1002" class="dropdown-item"> <i class="fas fa-history mr-2"></i> Activity </a>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <tr>
                                <!-- CLIENT -->
                                <td>
                                    <div class="client-cell">
                                        <div class="client-name"> Market Survey Inc. </div>
                                        <div class="client-code"> CL-123458 </div>
                                    </div>
                                </td>
                                <!-- TYPE -->
                                <td> <span class="type-badge">Research Client</span> </td>
                                <!-- STATUS -->
                                <td> <span class="status-badge status-active">Active</span> </td>
                                <!-- COUNTRY -->
                                <td> United States
                                    <div class="sub-value"> North America </div>
                                </td>
                                <!-- API -->
                                <td data-search="Yes" class="text-success"> <span class="api-yes"><i class="fas fa-check-circle mr-1"></i>Yes</span> </td>
                                <!-- INTEGRATION -->
                                <td> REST API </td>
                                <!-- HEALTH -->
                                <td>
                                    <div class="health health-offline"> <span class="health-dot"></span> Degraded </div>
                                </td>
                                <!-- PROJECTS -->
                                <td> 5 </td>
                                <!-- SURVEYS -->
                                <td> 17 </td>
                                <!-- REQUESTS -->
                                <td> <strong>61,420</strong> </td>
                                <!-- SUCCESS -->
                                <td> <span class="text-warning">94.27%</span> </td>
                                <!-- OWNER -->
                                <td> Mark T. </td>
                                <!-- LAST ACTIVITY -->
                                <td> 22 min ago </td>
                                <!-- CREATED -->
                                <td data-order="2025-06-18 13:00:00"> 18 Jun 2025 </td>
                                <!-- ACTIONS -->
                                <td class="text-right">
                                    <a href="client-details.php?id=1003" class="btn action-btn" title="View Client"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button type="button" class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="client-details.php?id=1003" class="dropdown-item"> <i class="far fa-id-card mr-2"></i> Client Details </a>
                                            <a href="client-credentials.php?id=1003" class="dropdown-item"> <i class="fas fa-key mr-2"></i> API Credentials </a>
                                            <a href="client-api-usage.php?id=1003" class="dropdown-item"> <i class="fas fa-chart-line mr-2"></i> API Usage </a>
                                            <a href="client-activity.php?id=1003" class="dropdown-item"> <i class="fas fa-history mr-2"></i> Activity </a>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <tr>
                                <!-- CLIENT -->
                                <td>
                                    <div class="client-cell">
                                        <div class="client-name"> DataTrack Solutions </div>
                                        <div class="client-code"> CL-123459 </div>
                                    </div>
                                </td>
                                <!-- TYPE -->
                                <td> <span class="type-badge">Research Technology</span> </td>
                                <!-- STATUS -->
                                <td> <span class="status-badge event-warning">Pending</span> </td>
                                <!-- COUNTRY -->
                                <td> Canada
                                    <div class="sub-value"> North America </div>
                                </td>
                                <!-- API -->
                                <td data-search="Yes" class="text-success"> <span class="api-yes"><i class="fas fa-check-circle mr-1"></i>Yes</span> </td>
                                <!-- INTEGRATION -->
                                <td> REST API </td>
                                <!-- HEALTH -->
                                <td>
                                    <div class="health health-degraded"> <span class="health-dot"></span> Testing </div>
                                </td>
                                <!-- PROJECTS -->
                                <td> 3 </td>
                                <!-- SURVEYS -->
                                <td> 6 </td>
                                <!-- REQUESTS -->
                                <td> <strong>24,820</strong> </td>
                                <!-- SUCCESS -->
                                <td> <span class="text-danger">99.72%</span> </td>
                                <!-- OWNER -->
                                <td> Sarah L. </td>
                                <!-- LAST ACTIVITY -->
                                <td> 1 hour ago </td>
                                <!-- CREATED -->
                                <td data-order="2026-08-30 11:00:00"> 30 Aug 2026 </td>
                                <!-- ACTIONS -->
                                <td class="text-right">
                                    <a href="client-details.php?id=1004" class="btn action-btn" title="View Client"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button type="button" class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="client-details.php?id=1004" class="dropdown-item"> <i class="far fa-id-card mr-2"></i> Client Details </a>
                                            <a href="client-credentials.php?id=1004" class="dropdown-item"> <i class="fas fa-key mr-2"></i> API Credentials </a>
                                            <a href="client-api-usage.php?id=1004" class="dropdown-item"> <i class="fas fa-chart-line mr-2"></i> API Usage </a>
                                            <a href="client-activity.php?id=1004" class="dropdown-item"> <i class="fas fa-history mr-2"></i> Activity </a>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <tr>
                                <!-- CLIENT -->
                                <td>
                                    <div class="client-cell">
                                        <div class="client-name"> Insight Network </div>
                                        <div class="client-code"> CL-123460 </div>
                                    </div>
                                </td>
                                <!-- TYPE -->
                                <td> <span class="type-badge">Demand Partner</span> </td>
                                <!-- STATUS -->
                                <td> <span class="status-badge event-failed">Inactive</span> </td>
                                <!-- COUNTRY -->
                                <td> Germany
                                    <div class="sub-value"> Europe </div>
                                </td>
                                <!-- API -->
                                <td data-search="No" class="text-danger"> <span class="api-no"><i class="far fa-times-circle mr-1"></i>No</span> </td>
                                <!-- INTEGRATION -->
                                <td> Manual </td>
                                <!-- HEALTH -->
                                <td>
                                    <div class="health health-na"> <span class="health-dot"></span> N/A </div>
                                </td>
                                <!-- PROJECTS -->
                                <td> 2 </td>
                                <!-- SURVEYS -->
                                <td> 5 </td>
                                <!-- REQUESTS -->
                                <td> <strong>0</strong> </td>
                                <!-- SUCCESS -->
                                <td> — </td>
                                <!-- OWNER -->
                                <td> Alex R. </td>
                                <!-- LAST ACTIVITY -->
                                <td> 21 days ago </td>
                                <!-- CREATED -->
                                <td data-order="2025-04-14 08:30:00"> 14 Apr 2025 </td>
                                <!-- ACTIONS -->
                                <td class="text-right">
                                    <a href="client-details.php?id=1005" class="btn action-btn" title="View Client"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button type="button" class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="client-details.php?id=1005" class="dropdown-item"> <i class="far fa-id-card mr-2"></i> Client Details </a>
                                            <a href="client-activity.php?id=1005" class="dropdown-item"> <i class="fas fa-history mr-2"></i> Activity </a>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <tr>
                                <!-- CLIENT -->
                                <td>
                                    <div class="client-cell">
                                        <div class="client-name"> Survey Exchange Europe </div>
                                        <div class="client-code"> CL-123461 </div>
                                    </div>
                                </td>
                                <!-- TYPE -->
                                <td> <span class="type-badge">Sample Marketplace</span> </td>
                                <!-- STATUS -->
                                <td> <span class="status-badge status-active">Active</span> </td>
                                <!-- COUNTRY -->
                                <td> France
                                    <div class="sub-value"> Europe </div>
                                </td>
                                <!-- API -->
                                <td data-search="Yes" class="text-success"> <span class="api-yes"><i class="fas fa-check-circle mr-1"></i>Yes</span> </td>
                                <!-- INTEGRATION -->
                                <td> REST API </td>
                                <!-- HEALTH -->
                                <td>
                                    <div class="health health-healthy"> <span class="health-dot"></span> Healthy </div>
                                </td>
                                <!-- PROJECTS -->
                                <td> 15 </td>
                                <!-- SURVEYS -->
                                <td> 52 </td>
                                <!-- REQUESTS -->
                                <td> <strong>188,410</strong> </td>
                                <!-- SUCCESS -->
                                <td> <span class="text-success">99.87%</span> </td>
                                <!-- OWNER -->
                                <td> Priya K. </td>
                                <!-- LAST ACTIVITY -->
                                <td> 5 min ago </td>
                                <!-- CREATED -->
                                <td data-order="2025-09-11 14:20:00"> 11 Sep 2025 </td>
                                <!-- ACTIONS -->
                                <td class="text-right">
                                    <a href="client-details.php?id=1006" class="btn action-btn" title="View Client"> <img src="<?php echo $base_url; ?>dist/img/eye.png" alt="View Icon" width="12"> </a>
                                    <div class="btn-group">
                                        <button type="button" class="btn action-btn dropdown-toggle dropdown-toggle-split" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false"> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a href="client-details.php?id=1006" class="dropdown-item"> <i class="far fa-id-card mr-2"></i> Client Details </a>
                                            <a href="client-credentials.php?id=1006" class="dropdown-item"> <i class="fas fa-key mr-2"></i> API Credentials </a>
                                            <a href="client-api-usage.php?id=1006" class="dropdown-item"> <i class="fas fa-chart-line mr-2"></i> API Usage </a>
                                            <a href="client-activity.php?id=1006" class="dropdown-item"> <i class="fas fa-history mr-2"></i> Activity </a>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            DATATABLE
            ====================================================== */
            var table = $('#clientTable').DataTable({
                pageLength: 10,
                lengthChange: false,
                autoWidth: false,
                scrollX: true,
                order: [
                    [0, 'asc']
                ],
                columnDefs: [{
                    targets: 14,
                    orderable: false,
                    searchable: false
                }],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No clients available.',
                    zeroRecords: 'No clients match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ clients',
                    infoEmpty: 'Showing 0 clients',
                    paginate: {
                        previous: '<i class="fas fa-chevron-left"></i>',
                        next: '<i class="fas fa-chevron-right"></i>'
                    }
                }
            });
            /* =====================================================
            SEARCH
            ====================================================== */
            var searchTimer;
            $('#clientSearch').on('input', function() {
                var value = this.value;
                clearTimeout(searchTimer);
                searchTimer = setTimeout(function() {
                    table.search(value).draw();
                }, 250);
            });
            /* =====================================================
            EXACT FILTER HELPER
            ====================================================== */
            function exactFilter(column, value) {
                var safe = $.fn.dataTable.util.escapeRegex(value);
                table.column(column).search(safe ? '^' + safe + '$' : '', true, false).draw();
            }
            /* Type = column 1 */
            $('#typeFilter').on('change', function() {
                exactFilter(1, $(this).val());
            });
            /* Status = column 2 */
            $('#statusFilter').on('change', function() {
                exactFilter(2, $(this).val());
            });
            /* API enabled = column 4 */
            $('#apiFilter').on('change', function() {
                exactFilter(4, $(this).val());
            });
            /* =====================================================
            RESET
            ====================================================== */
            $('#resetFilters').on('click', function() {
                clearTimeout(searchTimer);
                $('#clientSearch').val('');
                $('#typeFilter').val('');
                $('#statusFilter').val('');
                $('#apiFilter').val('');
                table.search('');
                table.columns().search('');
                table.order([
                    [0, 'asc']
                ]).draw();
            });
            /* =====================================================
            EXPORT FILTERED DATA

            For client-side demo/small datasets only.

            For a large production directory, create a PHP export
            endpoint that applies the same filters server-side.
            ====================================================== */
            $('#exportClients').on('click', function() {
                var data = table.rows({
                    search: 'applied'
                }).data();
                var rows = [
                    ['Client', 'Type', 'Status', 'Country / Region', 'API Enabled', 'Integration', 'API Health', 'Projects', 'Surveys', 'API Requests', 'Success Rate', 'Account Owner', 'Last Activity', 'Created']
                ];
                data.each(function(row) {
                    var clean = [];
                    /*
                    * Exclude the Actions column.
                    */
                    for(var i = 0; i < 14; i++) {
                        clean.push($('<div>').html(row[i]).text().replace(/\s+/g, ' ').trim());
                    }
                    rows.push(clean);
                });
                var csv = rows.map(function(row) {
                    return row.map(function(value) {
                        return('"' + String(value).replace(/"/g, '""') + '"');
                    }).join(',');
                }).join('\n');
                var blob = new Blob(
                    [csv], {
                        type: 'text/csv;charset=utf-8;'
                    });
                var url = URL.createObjectURL(blob);
                var link = document.createElement('a');
                link.href = url;
                link.download = 'hbg-client-directory.csv';
                document.body.appendChild(link);
                link.click();
                link.remove();
                URL.revokeObjectURL(url);
            });
        });
    </script>

<?php include("../footer.php") ?>