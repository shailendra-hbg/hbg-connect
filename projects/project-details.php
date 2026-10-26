<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <!-- CONTENT HEADER -->
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Project Details</h3> </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>dashboard.php">Home</a> </li>
                        <li class="breadcrumb-item"> <a href="<?php echo $base_url; ?>projects/projects.php">Projects</a> </li>
                        <li class="breadcrumb-item active">PRJ-2026-000184</li>
                    </ol>
                </div>
            </div>
        </section>

        <div class="content">

            <!-- PROJECT CONTEXT -->
            <div class="card payslip-card position-relative flex-fill p-0 profile-card">
                <div class="profile-top"></div>
                <div class="profile-content">
                    <div class="row">
                        <div class="col-lg-7">
                            <div class="summary-avatar client-avatar"> CT </div>
                            <div class="client-main-info">
                                <div class="d-flex align-items-center flex-wrap">
                                    <h4 class="client-name mb-0">Consumer Technology Q4 <span class="status-badge ml-2">Active</span></h4> 
                                </div>
                                <div class="client-meta"> 
                                    <span><i class="fas fa-fingerprint mr-1"></i>PRJ-2026-000184</span>
                                    <span><i class="fas fa-building mr-1"></i>Insight Research Group</span>
                                    <span><i class="fas fa-globe mr-1"></i>United States</span>
                                    <span><i class="fas fa-user-tie mr-1"></i>3 Surveys</span>
                                    <span><i class="fas fa-plug mr-1"></i>API Source</span>
                                </div>
                            </div>
                        </div>
                        <div class="col-lg-5 text-lg-right profile-actions">
                            <a href="<?php echo $base_url; ?>projects/projects.php" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-arrow-left"></i> Project List </a>
                            <button type="button" id="editProject" class="btn btn-primary border-radius btn-sm"> <i class="fas fa-edit"></i> Edit Project </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- KPIs -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Required Completes </div>
                            <div class="summary-value"> 5,000 </div>
                            <div class="summary-change text-purple"> Across 3 surveys </div>
                            <div class="summary-icon purple"> <i class="fas fa-bullseye"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Completes </div>
                            <div class="summary-value"> 3,824 </div>
                            <div class="summary-change green"> 76.5% delivered </div>
                            <div class="summary-icon green"> <i class="fas fa-check-circle"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Active Surveys </div>
                            <div class="summary-value"> 2 </div>
                            <div class="summary-change"> 3 surveys total </div>
                            <div class="summary-icon"> <i class="fas fa-poll"></i> </div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Gross Margin </div>
                            <div class="summary-value"> 31.8% </div>
                            <div class="summary-change text-warning"> $13.6K contribution </div>
                            <div class="summary-icon warning"> <i class="fas fa-chart-line"></i> </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- PROJECT DETAILS + DELIVERY -->
            <div class="row">

                <!-- PROJECT INFORMATION -->
                <div class="col-xl-7">
                    <div class="card payslip-card p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon"> <i class="fas fa-briefcase"></i> </div>
                                <div>
                                    <h3 class="card-title">Project Information</h3>
                                    <div class="section-subtitle"> Core project identity and lifecycle details </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="detail-grid">
                                <div class="detail-item">
                                    <div class="detail-label">HBG Project ID</div>
                                    <div class="detail-value">PRJ-2026-000184</div>
                                </div>
                                <div class="detail-item">
                                    <div class="detail-label">External Project ID</div>
                                    <div class="detail-value">IRG-CTQ4-78412</div>
                                </div>
                                <div class="detail-item">
                                    <div class="detail-label">Client</div>
                                    <div class="detail-value"> <a href="#" class="entity-link">Insight Research Group</a> </div>
                                </div>
                                <div class="detail-item">
                                    <div class="detail-label">Project Type</div>
                                    <div class="detail-value">Consumer Research</div>
                                </div>
                                <div class="detail-item">
                                    <div class="detail-label">Status</div>
                                    <div class="detail-value"> <span class="status-badge status-active">Live</span> </div>
                                </div>
                                <div class="detail-item">
                                    <div class="detail-label">Created Source</div>
                                    <div class="detail-value"> <span class="status-badge source-api"><i class="fas fa-plug mr-1"></i>API</span> </div>
                                </div>
                                <div class="detail-item">
                                    <div class="detail-label">Start Date</div>
                                    <div class="detail-value">Sep 12, 2026</div>
                                </div>
                                <div class="detail-item">
                                    <div class="detail-label">End Date</div>
                                    <div class="detail-value">Oct 18, 2026</div>
                                </div>
                            </div>
                            <div class="detail-description">
                                <div class="detail-label"> Description </div>
                                <div class="description-text"> Multi-wave consumer technology research measuring device ownership, purchase consideration, brand preferences and emerging technology adoption among US consumers. </div>
                            </div>
                        </div>
                    </div>

                    <!-- MARKETS -->
                    <div class="card payslip-card p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-globe-americas"></i> </div>
                                <div>
                                    <h3 class="card-title">
                                        Markets & Requirements
                                    </h3>
                                    <div class="section-subtitle"> Geography and high-level research specifications </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="info-block">
                                        <div class="detail-label"> Countries </div>
                                        <div class="tag-container"> <span class="info-tag">
                                                United States
                                            </span> </div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="info-block">
                                        <div class="detail-label"> Languages </div>
                                        <div class="tag-container"> <span class="info-tag">
                                                English
                                            </span> </div>
                                    </div>
                                </div>
                                <div class="col-md-4">
                                    <div class="metric-box">
                                        <div class="metric-label"> Expected IR </div>
                                        <div class="metric-value"> 56.0% </div>
                                    </div>
                                </div>
                                <div class="col-md-4">
                                    <div class="metric-box">
                                        <div class="metric-label"> Observed IR </div>
                                        <div class="metric-value positive"> 54.7% </div>
                                    </div>
                                </div>
                                <div class="col-md-4">
                                    <div class="metric-box">
                                        <div class="metric-label"> Expected LOI </div>
                                        <div class="metric-value"> 12.1 min </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- RIGHT -->
                <div class="col-xl-5">

                    <!-- DELIVERY -->
                    <div class="card payslip-card p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="fas fa-tasks"></i> </div>
                                <div>
                                    <h3 class="card-title">Delivery Status</h3>
                                    <div class="section-subtitle"> Current project progress </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="delivery-head">
                                <div>
                                    <div class="delivery-percent"> 76.5% </div>
                                    <div class="delivery-caption"> Project delivery </div>
                                </div> 
                                <span class="status-badge status-active">On Track</span> 
                            </div>
                            <div class="progress project-progress">
                                <div class="progress-bar" style="width:76.5%;"> </div>
                            </div>
                            <div class="delivery-stats">
                                <div> <strong>3,824</strong> <span>Completed</span> </div>
                                <div> <strong>1,176</strong> <span>Remaining</span> </div>
                                <div> <strong>12</strong> <span>Days Left</span> </div>
                            </div>
                        </div>
                    </div>

                    <!-- OWNERSHIP -->
                    <div class="card payslip-card p-0 custom-card">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon purple"> <i class="fas fa-users"></i> </div>
                                <div>
                                    <h3 class="card-title">Team & Ownership</h3>
                                    <div class="section-subtitle"> Assigned project stakeholders </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="governance-row">
                                <div class="section-icon purple"> <i class="fas fa-user"></i> </div>
                                <div class="owner-info">
                                    <div class="governance-title">Alex Morgan</div>
                                    <div class="governance-text">Project Manager</div>
                                </div>
                            </div>
                            <div class="governance-row">
                                <div class="section-icon blue"> <i class="fas fa-user"></i> </div>
                                <div class="owner-info">
                                    <div class="governance-title">Michael Reed</div>
                                    <div class="governance-text">Account Owner</div>
                                </div>
                            </div>
                            <div class="governance-row">
                                <div class="section-icon green"> <i class="fas fa-user"></i> </div>
                                <div class="owner-info">
                                    <div class="governance-title">James Wilson</div>
                                    <div class="governance-text">Supply Owner</div>
                                </div>
                            </div>
                            <div class="governance-row">
                                <div class="section-icon orange"> <i class="fas fa-user"></i> </div>
                                <div class="owner-info">
                                    <div class="governance-title">Ryan Brooks</div>
                                    <div class="governance-text">API Owner</div>
                                </div>
                            </div>
                            <div class="governance-row">
                                <div class="section-icon purple"> <i class="fas fa-user"></i> </div>
                                <div class="owner-info">
                                    <div class="governance-title">Sophia Clark</div>
                                    <div class="governance-text">Quality Owner</div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            <!-- SURVEYS -->
            <div class="card payslip-card p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex justify-content-between align-items-center">
                        <div class="section-heading d-flex">
                            <div class="section-icon"> <i class="fas fa-poll"></i> </div>
                            <div>
                                <h3 class="card-title">Project Surveys</h3>
                                <div class="section-subtitle"> Surveys contained within this project </div>
                            </div>
                        </div>
                        <a href="<?php echo $base_url; ?>projects/survey-setup.php?id=PRJ-2026-000184" class="btn btn-light-custom btn-sm"> <i class="fas fa-plus"></i> Add Survey </a>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="projectSurveyTable" class="table custom-table" style="width:100%;">
                        <thead>
                            <tr>
                                <th>Survey</th>
                                <th>Country</th>
                                <th>Status</th>
                                <th>CPI</th>
                                <th>Expected IR</th>
                                <th>Observed IR</th>
                                <th>LOI</th>
                                <th>Required</th>
                                <th>Completes</th>
                                <th>Delivery</th>
                                <th>Suppliers</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <div class="table-title"> Consumer Technology Study </div>
                                    <div class="sub-value"> SUR-004812 </div>
                                </td>
                                <td>United States</td>
                                <td data-search="Live"> <span class="status-badge status-active">Live</span> </td>
                                <td>$4.75</td>
                                <td>58.0%</td>
                                <td class="positive"> 58.4% </td>
                                <td>11.2 min</td>
                                <td>2,500</td>
                                <td>2,108</td>
                                <td data-order="84.3">
                                    <div class="table-progress">
                                        <div class="d-flex justify-content-between"> 
                                            <span>84.3%</span> 
                                        </div>
                                        <div class="progress progress-xs">
                                            <div class="progress-bar progress-good" style="width:84.3%;"> </div>
                                        </div>
                                    </div>
                                </td>
                                <td> 4 </td>
                                <td>
                                    <button class="btn btn-sm action-btn"> <i class="fas fa-ellipsis-v"></i> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title"> Smart Home Adoption </div>
                                    <div class="sub-value"> SUR-004819 </div>
                                </td>
                                <td>United States</td>
                                <td data-search="Live"> <span class="status-badge status-active">Live</span> </td>
                                <td>$5.20</td>
                                <td>52.0%</td>
                                <td> 50.8% </td>
                                <td>13.1 min</td>
                                <td>1,500</td>
                                <td>1,104</td>
                                <td data-order="73.6">
                                    <div class="table-progress"> 
                                        <span>73.6%</span>
                                        <div class="progress progress-xs">
                                            <div class="progress-bar progress-good" style="width:73.6%;"> </div>
                                        </div>
                                    </div>
                                </td>
                                <td> 3 </td>
                                <td>
                                    <button class="btn btn-sm action-btn"> <i class="fas fa-ellipsis-v"></i> </button>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <div class="table-title"> Emerging Technology Wave </div>
                                    <div class="sub-value"> SUR-004824 </div>
                                </td>
                                <td>United States</td>
                                <td data-search="Testing"> <span class="status-badge status-testing">Testing</span> </td>
                                <td>$6.10</td>
                                <td>54.0%</td>
                                <td> — </td>
                                <td>12.5 min</td>
                                <td>1,000</td>
                                <td>612</td>
                                <td data-order="61.2">
                                    <div class="table-progress"> 
                                        <span>61.2%</span>
                                        <div class="progress progress-xs">
                                            <div class="progress-bar progress-warning" style="width:61.2%;"> </div>
                                        </div>
                                    </div>
                                </td>
                                <td> 2 </td>
                                <td>
                                    <button class="btn btn-sm action-btn"> <i class="fas fa-ellipsis-v"></i> </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- COMMERCIAL + RECENT ACTIVITY -->

            <div class="row">

                <!-- COMMERCIALS -->
                <div class="col-lg-6 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon orange"> <i class="fas fa-dollar-sign"></i> </div>
                                <div>
                                    <h3 class="card-title">Commercial Overview</h3>
                                    <div class="section-subtitle"> Current project financial performance </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="row">
                                <div class="col-md-4 mb-3">
                                    <div class="commercial-box">
                                        <div class="detail-label"> Revenue </div>
                                        <div class="commercial-value"> $42.8K </div>
                                        <div class="sub-value"> Estimated / accrued </div>
                                    </div>
                                </div>
                                <div class="col-md-4 mb-3">
                                    <div class="commercial-box">
                                        <div class="detail-label"> Supplier Cost </div>
                                        <div class="commercial-value"> $29.2K </div>
                                        <div class="sub-value"> Current payable estimate </div>
                                    </div>
                                </div>
                                <div class="col-md-4 mb-3">
                                    <div class="commercial-box">
                                        <div class="detail-label"> Gross Margin </div>
                                        <div class="commercial-value positive"> $13.6K </div>
                                        <div class="sub-value"> 31.8% </div>
                                    </div>
                                </div>
                            </div>
                            <div class="commercial-note"> <i class="fas fa-info-circle"></i> Project financial values summarize underlying survey and transaction-level commercial records. Final values remain subject to reconciliation. </div>
                        </div>
                    </div>
                </div>

                <!-- ACTIVITY -->
                <div class="col-lg-6 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="d-flex justify-content-between align-items-center">
                                <div class="section-heading d-flex">
                                    <div class="section-icon purple"> <i class="fas fa-history"></i> </div>
                                    <div>
                                        <h3 class="card-title">Recent Activity</h3>
                                        <div class="section-subtitle"> Latest project-level changes </div>
                                    </div>
                                </div> 
                                <a href="#" class="small-view-link">View All</a> 
                            </div>
                        </div>
                        <div class="card-body">
                            <div class="recent-item">
                                <div class="recent-icon green"> <i class="fas fa-poll"></i> </div>
                                <div class="recent-content">
                                    <div class="recent-title"> Survey SUR-004819 activated </div>
                                    <div class="recent-meta"> Alex Morgan • Today, 09:42 AM </div>
                                </div>
                            </div>
                            <div class="recent-item">
                                <div class="recent-icon"> <i class="fas fa-random"></i> </div>
                                <div class="recent-content">
                                    <div class="recent-title"> Panel Network Global allocation increased to 35% </div>
                                    <div class="recent-meta"> Supply Manager • Yesterday, 04:10 PM </div>
                                </div>
                            </div>
                            <div class="recent-item">
                                <div class="recent-icon orange"> <i class="fas fa-dollar-sign"></i> </div>
                                <div class="recent-content">
                                    <div class="recent-title"> Supplier CPI updated for SUR-004812 </div>
                                    <div class="recent-meta"> Supply Manager • Sep 29, 2026 </div>
                                </div>
                            </div>
                            <div class="recent-item">
                                <div class="recent-icon purple"> <i class="fas fa-sync-alt"></i> </div>
                                <div class="recent-content">
                                    <div class="recent-title"> Project synchronized from client API </div>
                                    <div class="recent-meta"> System • Sep 29, 2026 </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            <!-- SYSTEM INFORMATION-->

            <div class="card payslip-card p-0 custom-card">
                <div class="card-header">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-info"></i> </div>
                        <div>
                            <h3 class="card-title">System Information</h3>
                            <div class="section-subtitle"> Project record metadata and synchronization </div>
                        </div>
                    </div>
                </div>
                <div class="card-body">
                    <div class="row">
                        <div class="col-lg-3 col-md-6 system-field">
                            <div class="detail-label"> Created </div>
                            <div class="detail-value"> Sep 10, 2026 • 10:31 AM </div>
                        </div>
                        <div class="col-lg-3 col-md-6 system-field">
                            <div class="detail-label"> Created By </div>
                            <div class="detail-value"> Client API </div>
                        </div>
                        <div class="col-lg-3 col-md-6 system-field">
                            <div class="detail-label"> Last Modified </div>
                            <div class="detail-value"> Today • 09:42 AM </div>
                        </div>
                        <div class="col-lg-3 col-md-6 system-field">
                            <div class="detail-label"> Last Synced </div>
                            <div class="detail-value"> 8 minutes ago </div>
                        </div>
                    </div>
                </div>
            </div>

        </div>
        
    </div>
    
    <script>
        $(document).ready(function() {
            /* =====================================================
            SURVEY DATATABLE

            Pagination/search isn't necessary for a small set of
            project surveys, but DataTables provides sorting.
            ====================================================== */
            $('#projectSurveyTable').DataTable({
                pageLength: 5,
                lengthChange: false,
                autoWidth: false,
                scrollX: true,
                order: [
                    [9, 'desc']
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No survey performance data available.',
                    zeroRecords: 'No surveys match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ surveys',
                    infoEmpty: 'Showing 0 surveys',
                    paginate: {
                        previous: '<i class="fas fa-chevron-left"></i>',
                        next: '<i class="fas fa-chevron-right"></i>'
                    }
                }
            });
            /* =====================================================
            EDIT PROJECT
            ====================================================== */
            $('#editProject').on('click', function() {
                window.location.href = '<?php echo $base_url; ?>projects/project-configuration.php?id=PRJ-2026-000184';
            });
        });
    </script>

<?php include("../footer.php") ?>