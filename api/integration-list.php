<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">
        <!-- CONTENT HEADER -->
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">API Integrations</h3> 
                </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>dashboard.php">Home</a> </li>
                        <li class="breadcrumb-item active"> API Integrations </li>
                    </ol>
                </div>
            </div>
        </section>
        <div class="content">
            <!-- PAGE CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-3 integration-context">
                <div class="d-flex justify-content-between align-items-center">
                    <div class="d-flex align-items-center">
                        <div class="section-icon purple"> <i class="fas fa-plug"></i> </div>
                        <div>
                            <h6 class="page-context-title mb-0">Integration Management</h6>
                            <div class="page-context-meta"> Configure, monitor and manage demand-side and supply-side API integrations. </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <button type="button" id="exportIntegrations" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-download"></i> Export </button>
                        <a href="<?php echo $base_url; ?>api-integrations/add-integration.php" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-plus"></i> Add Integration </a>
                    </div>
                </div>
            </div>

            <!-- KPI SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Total Integrations </div>
                            <div class="summary-value"> 42 </div>
                            <div class="summary-change text-purple"> 24 demand • 18 supply </div>
                            <div class="summary-icon purple"> <i class="fas fa-network-wired"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Active Integrations </div>
                            <div class="summary-value"> 36 </div>
                            <div class="summary-change green"> <i class="fas fa-check-circle"></i> Production operational </div>
                            <div class="summary-icon green"> <i class="fas fa-check-circle"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> API Error Rate </div>
                            <div class="summary-value"> 0.8% </div>
                            <div class="summary-change"> Within configured threshold </div>
                            <div class="summary-icon"> <i class="fas fa-exclamation-circle"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Integrations Needing Attention </div>
                            <div class="summary-value"> 3 </div>
                            <div class="summary-change warning"> Errors / degraded health </div>
                            <div class="summary-icon warning"> <i class="fas fa-exclamation-triangle"></i> </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- FILTERS -->
            <div class="card payslip-card position-relative flex-fill p-3 filter-card">
                <div class="card-body p-0">
                    <div class="row align-items-end">
                        <div class="col-xl-3 col-lg-4 col-md-6 mb-3 mb-xl-0">
                            <label class="filter-label"> Search Integration </label>
                            <div class="input-group input-group-md search-box">
                                <input type="text" id="integrationSearch" class="form-control" placeholder="Integration ID, name, partner..."> 
                                <span class="input-group-append">
                                    <button type="button" id="integrationSearchBtn" class="btn btn-outline-theme btn-sm">
                                        <i class="fas fa-search"></i>
                                    </button>
                                </span> 
                            </div>
                        </div>
                        <div class="col-xl-2 col-lg-2 col-md-3 mb-3 mb-xl-0">
                            <label class="filter-label"> Integration Type </label>
                            <select id="typeFilter" class="custom-select">
                                <option value=""> All Types </option>
                                <option value="Demand"> Demand </option>
                                <option value="Supply"> Supply </option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-lg-2 col-md-3 mb-3 mb-xl-0">
                            <label class="filter-label"> Environment </label>
                            <select id="environmentFilter" class="custom-select">
                                <option value=""> All Environments </option>
                                <option value="Production"> Production </option>
                                <option value="Sandbox"> Sandbox </option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-lg-2 col-md-4 mb-3 mb-xl-0">
                            <label class="filter-label"> Status </label>
                            <select id="statusFilter" class="custom-select">
                                <option value=""> All Statuses </option>
                                <option value="Active"> Active </option>
                                <option value="Testing"> Testing </option>
                                <option value="Inactive"> Inactive </option>
                                <option value="Suspended"> Suspended </option>
                            </select>
                        </div>
                        <div class="col-xl-2 col-lg-2 col-md-4 mb-3 mb-xl-0">
                            <label class="filter-label"> API Health </label>
                            <select id="healthFilter" class="custom-select">
                                <option value=""> All Health </option>
                                <option value="Healthy"> Healthy </option>
                                <option value="Degraded"> Degraded </option>
                                <option value="Down"> Down </option>
                                <option value="Not Monitored"> Not Monitored </option>
                            </select>
                        </div>
                        <div class="col-xl-1 col-lg-2 col-md-4">
                            <button type="button" id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-undo"></i> </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- INTEGRATION DIRECTORY -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon"> <i class="fas fa-list"></i> </div>
                            <div>
                                <h3 class="card-title">Integration Directory</h3>
                                <div class="section-subtitle"> Partner APIs, configuration, environment and technical health </div>
                            </div>
                        </div> 
                        <span class="text-muted" style="font-size:10px;"><i class="fas fa-sync-alt mr-1"></i>Updated 2 minutes ago</span> 
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="integrationTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>Integration</th>
                                <th>Partner</th>
                                <th>Type</th>
                                <th>Environment</th>
                                <th>API Version</th>
                                <th>Authentication</th>
                                <th>Status</th>
                                <th>Health</th>
                                <th>Uptime</th>
                                <th>Avg Latency</th>
                                <th>Error Rate</th>
                                <th>Last Successful Call</th>
                                <th>Technical Owner</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <!-- 1 -->
                            <tr>
                                <td>
                                    <div class="table-title"> Insight Research API </div>
                                    <div class="sub-value"> INT-000041 </div>
                                </td>
                                <td>
                                    <div class="table-title"> Insight Research Group </div>
                                    <div class="sub-value"> CL-000142 </div>
                                </td>
                                <td data-search="Demand"> <span class="status-badge status-pending">Demand</span> </td>
                                <td data-search="Production"> <span class="status-pill success">Production</span> </td>
                                <td>v2.4</td>
                                <td>API Key</td>
                                <td data-search="Active"> <span class="status-badge status-active">Active</span> </td>
                                <td data-search="Healthy"> <div class="health health-healthy"> <span class="health-dot"></span> Healthy </div> </td>
                                <td class="positive"> 99.98% </td>
                                <td> 184 ms </td>
                                <td class="positive"> 0.2% </td>
                                <td data-order="2026-09-30 10:42">
                                    <div class="table-title"> Today, 10:42 AM </div>
                                    <div class="sub-value"> 2 min ago </div>
                                </td>
                                <td> Ryan Brooks </td>
                                <td>
                                    <div class="dropdown">
                                        <button type="button" class="btn btn-sm action-btn" data-toggle="dropdown"> <i class="fas fa-ellipsis-v"></i> </button>
                                        <div class="dropdown-menu dropdown-menu-right">
                                            <a class="dropdown-item" href="<?php echo $base_url; ?>api-integrations/integration-health.php?id=INT-000041"> <i class="fas fa-heartbeat"></i> Integration Health </a>
                                            <a class="dropdown-item" href="<?php echo $base_url; ?>api-integrations/api-activity.php?id=INT-000041"> <i class="fas fa-history"></i> API Activity </a>
                                            <a class="dropdown-item" href="<?php echo $base_url; ?>api-integrations/api-errors.php?id=INT-000041"> <i class="fas fa-exclamation-circle"></i> API Errors </a>
                                            <a class="dropdown-item" href="<?php echo $base_url; ?>api-integrations/mapping.php?id=INT-000041"> <i class="fas fa-exchange-alt"></i> Mapping </a>
                                            <div class="dropdown-divider"></div>
                                            <a class="dropdown-item" href="<?php echo $base_url; ?>api-integrations/authentication.php?id=INT-000041"> <i class="fas fa-key"></i> Authentication </a>
                                        </div>
                                    </div>
                                </td>
                            </tr>
                            <!-- 2 -->
                            <tr>
                                <td>
                                    <div class="table-title"> Panel Network Supply API </div>
                                    <div class="sub-value"> INT-000124 </div>
                                </td>
                                <td>
                                    <div class="table-title"> Panel Network Global </div>
                                    <div class="sub-value"> SUP-000001 </div>
                                </td>
                                <td data-search="Supply"> <span class="status-badge type-supply">Supply</span> </td>
                                <td data-search="Production"> <span class="status-pill success">Production</span> </td>
                                <td>v2.4</td>
                                <td>Token</td>
                                <td data-search="Active"> <span class="status-badge status-active">Active</span> </td>
                                <td data-search="Healthy"> <div class="health health-healthy"> <span class="health-dot"></span> Healthy </div> </td>
                                <td class="positive"> 99.96% </td>
                                <td> 212 ms </td>
                                <td class="positive"> 0.4% </td>
                                <td data-order="2026-09-30 10:41">
                                    <div class="table-title"> Today, 10:41 AM </div>
                                    <div class="sub-value"> 3 min ago </div>
                                </td>
                                <td> Maya Singh </td>
                                <td>
                                    <button class="btn btn-sm action-btn"> <i class="fas fa-ellipsis-v"></i> </button>
                                </td>
                            </tr>
                            <!-- 3 -->
                            <tr>
                                <td>
                                    <div class="table-title"> Global Consumer Exchange </div>
                                    <div class="sub-value"> INT-000052 </div>
                                </td>
                                <td>
                                    <div class="table-title"> Global Consumer Insights </div>
                                    <div class="sub-value"> CL-000118 </div>
                                </td>
                                <td data-search="Demand"> <span class="status-badge status-pending">Demand</span> </td>
                                <td data-search="Production"> <span class="status-pill success">Production</span> </td>
                                <td>v3.1</td>
                                <td>OAuth 2.0</td>
                                <td data-search="Active"> <span class="status-badge status-active">Active</span> </td>
                                <td data-search="Degraded"> <div class="health health-degraded"> <span class="health-dot"></span> Degraded </div> </td>
                                <td> 98.42% </td>
                                <td class="warning"> 840 ms </td>
                                <td class="warning"> 2.8% </td>
                                <td data-order="2026-09-30 10:28">
                                    <div class="table-title"> Today, 10:28 AM </div>
                                    <div class="sub-value"> 16 min ago </div>
                                </td>
                                <td> Ryan Brooks </td>
                                <td>
                                    <button class="btn btn-sm action-btn"> <i class="fas fa-ellipsis-v"></i> </button>
                                </td>
                            </tr>
                            <!-- 4 -->
                            <tr>
                                <td>
                                    <div class="table-title"> SampleConnect API </div>
                                    <div class="sub-value"> INT-000131 </div>
                                </td>
                                <td>
                                    <div class="table-title"> SampleConnect </div>
                                    <div class="sub-value"> SUP-000014 </div>
                                </td>
                                <td data-search="Supply"> <span class="status-badge type-supply">Supply</span> </td>
                                <td data-search="Production"> <span class="status-pill success">Production</span> </td>
                                <td>v2.2</td>
                                <td>API Key</td>
                                <td data-search="Active"> <span class="status-badge status-active">Active</span> </td>
                                <td data-search="Healthy"> <div class="health health-healthy"> <span class="health-dot"></span> Healthy </div> </td>
                                <td class="positive"> 99.91% </td>
                                <td> 238 ms </td>
                                <td> 0.6% </td>
                                <td data-order="2026-09-30 10:39">
                                    <div class="table-title"> Today, 10:39 AM </div>
                                    <div class="sub-value"> 5 min ago </div>
                                </td>
                                <td> Maya Singh </td>
                                <td>
                                    <button class="btn btn-sm action-btn"> <i class="fas fa-ellipsis-v"></i> </button>
                                </td>
                            </tr>
                            <!-- 5 -->
                            <tr>
                                <td>
                                    <div class="table-title"> NorthStar Demand API </div>
                                    <div class="sub-value"> INT-000063 </div>
                                </td>
                                <td>
                                    <div class="table-title"> NorthStar Research </div>
                                    <div class="sub-value"> CL-000091 </div>
                                </td>
                                <td data-search="Demand"> <span class="status-badge status-pending">Demand</span> </td>
                                <td data-search="Production"> <span class="status-pill success">Production</span> </td>
                                <td>v1.8</td>
                                <td>Basic Auth</td>
                                <td data-search="Active"> <span class="status-badge status-active">Active</span> </td>
                                <td data-search="Down"> <div class="health health-offline"> <span class="health-dot"></span> Down </div> </td>
                                <td class="warning"> 96.20% </td>
                                <td> — </td>
                                <td class="text-danger"> 12.4% </td>
                                <td data-order="2026-09-30 08:14">
                                    <div class="table-title"> Today, 08:14 AM </div>
                                    <div class="sub-value"> 2h 30m ago </div>
                                </td>
                                <td> Chris Taylor </td>
                                <td>
                                    <button class="btn btn-sm action-btn"> <i class="fas fa-ellipsis-v"></i> </button>
                                </td>
                            </tr>
                            <!-- 6 -->
                            <tr>
                                <td>
                                    <div class="table-title"> Digital Research Sandbox </div>
                                    <div class="sub-value"> INT-000088 </div>
                                </td>
                                <td>
                                    <div class="table-title"> Digital Research Co </div>
                                    <div class="sub-value"> CL-000164 </div>
                                </td>
                                <td data-search="Demand"> <span class="status-badge status-pending">Demand</span> </td>
                                <td data-search="Sandbox"> <span class="status-pill warning">Sandbox</span> </td>
                                <td>v2.0</td>
                                <td>OAuth 2.0</td>
                                <td data-search="Testing"> <span class="status-badge status-testing">Testing</span> </td>
                                <td data-search="Not Monitored"> <div class="health health-not-monitored"> <span class="health-dot"></span> Not Monitored </div> </td>
                                <td> — </td>
                                <td> 310 ms </td>
                                <td> 0.0% </td>
                                <td data-order="2026-09-29 15:20">
                                    <div class="table-title"> Sep 29, 2026 </div>
                                    <div class="sub-value"> 03:20 PM </div>
                                </td>
                                <td> Maya Singh </td>
                                <td>
                                    <button class="btn btn-sm action-btn"> <i class="fas fa-ellipsis-v"></i> </button>
                                </td>
                            </tr>
                            <!-- 7 -->
                            <tr>
                                <td>
                                    <div class="table-title"> Insight Panels Supply </div>
                                    <div class="sub-value"> INT-000145 </div>
                                </td>
                                <td>
                                    <div class="table-title"> Insight Panels </div>
                                    <div class="sub-value"> SUP-000026 </div>
                                </td>
                                <td data-search="Supply"> <span class="status-badge type-supply">Supply</span> </td>
                                <td data-search="Production"> <span class="status-pill success">Production</span> </td>
                                <td>v2.1</td>
                                <td>API Key</td>
                                <td data-search="Active"> <span class="status-badge status-active">Active</span> </td>
                                <td data-search="Healthy"> <div class="health health-healthy"> <span class="health-dot"></span> Healthy </div> </td>
                                <td class="positive"> 99.88% </td>
                                <td> 265 ms </td>
                                <td> 0.7% </td>
                                <td data-order="2026-09-30 10:37">
                                    <div class="table-title"> Today, 10:37 AM </div>
                                    <div class="sub-value"> 7 min ago </div>
                                </td>
                                <td> Ryan Brooks </td>
                                <td>
                                    <button class="btn btn-sm action-btn"> <i class="fas fa-ellipsis-v"></i> </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <!-- INTEGRATION HEALTH SUMMARY -->
            <div class="row">
                <div class="col-lg-6">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-heartbeat"></i> </div>
                                <div>
                                    <h3 class="card-title">Integration Health Overview</h3>
                                    <div class="section-subtitle"> Operational status distribution </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="health-chart-container">
                                <canvas id="healthChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="col-lg-6">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon orange"> <i class="fas fa-exclamation-triangle"></i> </div>
                                <div>
                                    <h3 class="card-title">Integrations Requiring Attention</h3>
                                    <div class="section-subtitle"> Current technical exceptions </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="attention-item">
                                <div>
                                    <div class="attention-title"> NorthStar Demand API </div>
                                    <div class="attention-meta"> INT-000063 • Authentication timeout </div>
                                </div> 
                                <span class="status-badge badge-danger-soft">Critical</span> 
                            </div>
                            <div class="attention-item">
                                <div>
                                    <div class="attention-title"> Global Consumer Exchange </div>
                                    <div class="attention-meta"> INT-000052 • High API latency </div>
                                </div> 
                                <span class="status-badge event-warning">Warning</span> 
                            </div>
                            <div class="attention-item">
                                <div>
                                    <div class="attention-title"> MarketEdge API </div>
                                    <div class="attention-meta"> INT-000071 • Mapping errors </div>
                                </div> 
                                <span class="status-badge event-warning">Warning</span> 
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(document).ready(function() {
            /* =====================================================
            DATATABLE
            ====================================================== */
            var integrationTable = $('#integrationTable').DataTable({
                pageLength: 10,
                autoWidth: false,
                scrollX: true,
                responsive: false,
                order: [
                    [11, 'desc']
                ],
                columnDefs: [{
                    targets: 13,
                    orderable: false,
                    searchable: false
                }],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    lengthMenu: 'Show _MENU_ integrations',
                    info: 'Showing _START_ to _END_ of _TOTAL_ integrations',
                    zeroRecords: 'No matching integrations found'
                }
            });
            /* SEARCH */
            $('#integrationSearch').on('keyup', function() {
                integrationTable.search(this.value).draw();
            });
            $('#integrationSearchBtn').on('click', function() {
                integrationTable.search($('#integrationSearch').val()).draw();
            });
            /* FILTERS */
            $('#typeFilter').on('change', function() {
                integrationTable.column(2).search($(this).val()).draw();
            });
            $('#environmentFilter').on('change', function() {
                integrationTable.column(3).search($(this).val()).draw();
            });
            $('#statusFilter').on('change', function() {
                integrationTable.column(6).search($(this).val()).draw();
            });
            $('#healthFilter').on('change', function() {
                integrationTable.column(7).search($(this).val()).draw();
            });
            $('#resetFilters').on('click', function() {
                $('#integrationSearch').val('');
                $('#typeFilter').val('');
                $('#environmentFilter').val('');
                $('#statusFilter').val('');
                $('#healthFilter').val('');
                integrationTable.search('').columns().search('').draw();
            });
            /* =====================================================
            HEALTH CHART
            ====================================================== */
            new Chart(document.getElementById('healthChart'), {
                type: 'doughnut',
                data: {
                    labels: ['Healthy', 'Degraded', 'Down', 'Not Monitored'],
                    datasets: [{
                        data: [ 34, 2, 1, 5 ],
                        backgroundColor: ['#49ae9c', '#f5c518', '#e05260', '#a0a6af'],
                        borderWidth: 0
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '65%',
                    plugins: {
                        legend: {
                            position: 'right',
                            labels: {
                                boxWidth: 10,
                                font: {
                                    size: 10
                                }
                            }
                        }
                    }
                }
            });
            /* =====================================================
            EXPORT
            ====================================================== */
            $('#exportIntegrations').on('click', function() {
                var rows = [];
                rows.push(['Integration', 'Partner', 'Type', 'Environment', 'API Version', 'Authentication', 'Status', 'Health', 'Uptime', 'Average Latency', 'Error Rate', 'Last Successful Call', 'Technical Owner']);
                integrationTable.rows({
                    search: 'applied'
                }).every(function() {
                    var row = [];
                    $(this.node()).find('td').slice(0, 13).each(function() {
                        row.push($(this).text().replace(/\s+/g, ' ').trim());
                    });
                    rows.push(row);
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
                var url = window.URL.createObjectURL(blob);
                var link = document.createElement('a');
                link.href = url;
                link.download = 'hbg-api-integrations.csv';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
            });
        });
    </script>

<?php include("../footer.php") ?>
