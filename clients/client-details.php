<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">
        <section class="content-header p-2">
            <div class="row align-items-center px-2">
                <div class="col-sm-6">
                    <h3 class="card-title mb-0">Client Details</h3>
                </div>
                <div class="col-sm-6">
                    <ol class="breadcrumb float-sm-right">
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>dashboard.php">Home</a></li>
                        <li class="breadcrumb-item"><a href="<?php echo $base_url; ?>clients/index.php">Clients</a></li>
                        <li class="breadcrumb-item active">CLI-1001</li>
                    </ol>
                </div>
            </div>
        </section>
        <div class="content client-details">
            <div class="card payslip-card position-relative flex-fill p-0 profile-card">
                <div class="profile-top"></div>
                <div class="profile-content">
                    <div class="row">
                        <div class="col-lg-7">
                            <div class="summary-avatar client-avatar"> AC </div>
                            <div class="client-main-info">
                                <div class="d-flex align-items-center flex-wrap">
                                    <h4 class="client-name">Acme Corporation <span class="status-badge ml-2">Active</span></h4> 
                                </div>
                                <div class="client-meta"> 
                                    <span><i class="far fa-building mr-1"></i>Market Research</span> 
                                    <span><i class="fas fa-fingerprint mr-1"></i>CLI-1001</span> 
                                    <span><i class="fas fa-globe mr-1"></i>Production</span> 
                                </div>
                            </div>
                        </div>
                        <div class="col-lg-5 text-lg-right profile-actions">
                            <a href="client-api-usage.php?id=1001" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-chart-line"></i> API Usage </a>
                            <a href="client-credentials.php?id=1001" class="btn btn-light-custom btn-sm mr-1"> <i class="fas fa-key"></i> Credentials </a>
                            <button class="btn btn-primary border-radius btn-sm" data-toggle="modal" data-target="#editClientModal"> <i class="far fa-edit"></i> Edit Client </button>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">API Requests (30d)</div>
                            <div class="summary-value">142.6K</div>
                            <div class="summary-change green"><i class="fas fa-arrow-up"></i> 12.8% vs previous period </div>
                            <div class="summary-icon"><i class="fas fa-exchange-alt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">API Success Rate</div>
                            <div class="summary-value">99.98%</div>
                            <div class="summary-change green">Healthy </div>
                            <div class="summary-icon"><i class="fas fa-check-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">Active Projects</div>
                            <div class="summary-value">12</div>
                            <div class="summary-change yellow">18 total projects </div>
                            <div class="summary-icon"><i class="fas fa-folder-open"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label">P95 API Latency</div>
                            <div class="summary-value">210 ms</div>
                            <div class="summary-change green">Within target</div>
                            <div class="summary-icon"><i class="far fa-clock"></i></div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="row">
                <!-- COMPANY -->
                <div class="col-lg-4">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon"> <i class="far fa-building"></i> </div>
                                <div>
                                    <h3 class="card-title">Company Information</h3>
                                    <div class="section-subtitle"> Account and organization details </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body py-2">
                            <div class="detail-list">
                                <div class="detail-row">
                                    <div class="detail-label">Company</div>
                                    <div class="detail-value"> Acme Corporation </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Client ID</div>
                                    <div class="detail-value"> CLI-1001 </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Industry</div>
                                    <div class="detail-value"> Market Research </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Website</div>
                                    <div class="detail-value"> <a href="#">www.acme.com</a> </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Environment</div>
                                    <div class="detail-value"> Production </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label">Created</div>
                                    <div class="detail-value"> 12 Aug 2025 </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- CONTACT -->
                <div class="col-lg-4">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon green"> <i class="far fa-user"></i> </div>
                                <div>
                                    <h3 class="card-title">Primary Contact</h3>
                                    <div class="section-subtitle"> Client communication contact </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body py-2">
                            <div class="detail-list">
                                <div class="detail-row">
                                    <div class="detail-label"> Name </div>
                                    <div class="detail-value"> John Carter </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Job Title </div>
                                    <div class="detail-value"> Integration Manager </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Email </div>
                                    <div class="detail-value"> <a href="mailto:api@acme.com">api@acme.com</a> </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Phone </div>
                                    <div class="detail-value"> +1 212 555 0184 </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Location </div>
                                    <div class="detail-value"> New York, US </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Timezone </div>
                                    <div class="detail-value"> America/New_York </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- ACCOUNT -->
                <div class="col-lg-4">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100">
                        <div class="card-header">
                            <div class="section-heading d-flex">
                                <div class="section-icon purple"> <i class="fas fa-user-cog"></i> </div>
                                <div>
                                    <h3 class="card-title">Account Information</h3>
                                    <div class="section-subtitle"> Internal account configuration </div>
                                </div>
                            </div>
                        </div>
                        <div class="card-body py-2">
                            <div class="detail-list">
                                <div class="detail-row">
                                    <div class="detail-label"> Account Manager </div>
                                    <div class="detail-value"> Alex R. </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Currency </div>
                                    <div class="detail-value"> USD </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Payment Terms </div>
                                    <div class="detail-value"> Net 30 </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Credit Limit </div>
                                    <div class="detail-value"> $10,000 </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Billing Email </div>
                                    <div class="detail-value"> billing@acme.com </div>
                                </div>
                                <div class="detail-row">
                                    <div class="detail-label"> Last Updated </div>
                                    <div class="detail-value"> 20 Sep 2026 </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="row mt-3">
                <div class="col-lg-5 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="d-flex align-items-center justify-content-between">
                                <div class="section-heading d-flex">
                                    <div class="section-icon green"> <i class="fas fa-heartbeat"></i> </div>
                                    <div>
                                        <h3 class="card-title">Integration Health</h3>
                                        <div class="section-subtitle"> Current client integration performance </div>
                                    </div>
                                </div>
                                <span class="status-badge">Healthy</span> 
                            </div>
                        </div>
                        <div class="card-body py-2">
                            <div class="health-item">
                                <div class="d-flex justify-content-between">
                                    <div class="health-name"> API Success Rate </div>
                                    <div class="health-value"> 99.98% </div>
                                </div>
                                <div class="progress">
                                    <div class="progress-bar bg-success" style="width:99.98%"> </div>
                                </div>
                            </div>
                            <div class="health-item">
                                <div class="d-flex justify-content-between">
                                    <div class="health-name"> Webhook Delivery </div>
                                    <div class="health-value"> 99.1% </div>
                                </div>
                                <div class="progress">
                                    <div class="progress-bar bg-success" style="width:99.1%"> </div>
                                </div>
                            </div>
                            <div class="health-item">
                                <div class="d-flex justify-content-between">
                                    <div class="health-name"> Authentication Success </div>
                                    <div class="health-value"> 100% </div>
                                </div>
                                <div class="progress">
                                    <div class="progress-bar bg-success" style="width:100%"> </div>
                                </div>
                            </div>
                            <div class="health-item">
                                <div class="d-flex justify-content-between"> 
                                    <span class="health-name">Last Successful Request</span> 
                                    <span class="health-value">2 min ago</span> 
                                </div>
                            </div>
                            <div class="health-item">
                                <div class="d-flex justify-content-between"> 
                                    <span class="health-name">Open Alerts</span> 
                                    <span class="health-value text-success">0</span> 
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="col-lg-7 mb-3">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="d-flex align-items-center justify-content-between">
                                <div class="section-heading d-flex">
                                    <div class="section-icon"> <i class="fas fa-plug"></i> </div>
                                    <div>
                                        <h3 class="card-title">API Configuration</h3>
                                        <div class="section-subtitle"> Current integration configuration </div>
                                    </div>
                                </div>
                                <a href="client-credentials.php?id=1001" class="btn btn-light-custom btn-sm">Manage Credentials</a> 
                            </div>
                        </div>
                        <div class="card-body py-2">
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="api-box">
                                        <div class="api-label"> API Access </div>
                                        <div class="api-value text-success"> <i class="fas fa-check-circle mr-1"></i> Enabled </div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="api-box">
                                        <div class="api-label"> Environment </div>
                                        <div class="api-value"> Production </div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="api-box">
                                        <div class="api-label"> Rate Limit </div>
                                        <div class="api-value"> 1,000 requests / minute </div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="api-box">
                                        <div class="api-label"> Monthly Limit </div>
                                        <div class="api-value"> 1,000,000 requests </div>
                                    </div>
                                </div>
                                <div class="col-md-12">
                                    <div class="api-box">
                                        <div class="api-label"> Webhook URL </div>
                                        <div class="api-value"> https://api.acme.com/integrations/callback </div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="api-box">
                                        <div class="api-label"> IP Restriction </div>
                                        <div class="api-value"> Enabled • 3 approved IPs </div>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="api-box">
                                        <div class="api-label"> API Key </div>
                                        <div class="api-value"> pk_live_••••••••7A82 </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
          
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header">
                    <div class="d-flex align-items-center justify-content-between">
                        <div class="section-heading d-flex">
                            <div class="section-icon purple"> <i class="fas fa-folder-open"></i> </div>
                            <div>
                                <h3 class="card-title">Active Projects</h3>
                                <div class="section-subtitle"> Current projects for this client </div>
                            </div>
                        </div>
                        <a href="projects.php?client=1001" class="btn btn-light-custom btn-sm">View All Projects</a> 
                    </div>
                </div>
                <div class="table-responsive">
                    <table class="table client-table custom-table">
                        <thead>
                            <tr>
                                <th>Project</th>
                                <th>Country</th>
                                <th>Surveys</th>
                                <th>Completes</th>
                                <th>Conversion</th>
                                <th>Status</th>
                                <th>Last Activity</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td> 
                                    <span class="project-name">Consumer Technology Study</span>
                                    <div class="text-muted" style="font-size:10px"> PRJ-2481 </div>
                                </td>
                                <td>United States</td>
                                <td>4</td>
                                <td> 2,482 / 3,000 </td>
                                <td>34.8%</td>
                                <td> <span class="status-pill success">Live</span> </td>
                                <td>2 min ago</td>
                            </tr>
                            <tr>
                                <td> 
                                    <span class="project-name">Brand Awareness Q3</span>
                                    <div class="text-muted" style="font-size:10px"> PRJ-2462 </div>
                                </td>
                                <td>United Kingdom</td>
                                <td>2</td>
                                <td> 1,286 / 1,500 </td>
                                <td>41.2%</td>
                                <td> <span class="status-pill success">Live</span> </td>
                                <td>8 min ago</td>
                            </tr>
                            <tr>
                                <td> 
                                    <span class="project-name">Retail Purchase Behavior</span>
                                    <div class="text-muted" style="font-size:10px"> PRJ-2439 </div>
                                </td>
                                <td>Canada</td>
                                <td>3</td>
                                <td> 893 / 1,200 </td>
                                <td>29.7%</td>
                                <td> <span class="status-pill success">Live</span> </td>
                                <td>16 min ago</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            
            <div class="row">
                <div class="col-lg-7 mb-0">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="d-flex align-items-center justify-content-between">
                                <div class="section-heading d-flex">
                                    <div class="section-icon"> <i class="far fa-clock"></i> </div>
                                    <div>
                                        <h3 class="card-title">Recent Activity</h3>
                                        <div class="section-subtitle"> Latest client and integration events </div>
                                    </div>
                                </div>
                                <a href="client-activity.php?id=1001" class="btn btn-light-custom btn-sm">View All Activity</a> 
                            </div>
                        </div>
                        <div class="card-body pt-2">
                            <ul class="activity-list">
                                <li class="activity-item">
                                    <div class="activity-icon"> <i class="fas fa-exchange-alt"></i> </div>
                                    <div>
                                        <div class="activity-title"> API request completed successfully </div>
                                        <div class="activity-description"> POST /v1/surveys/response • 200 OK • 184 ms </div>
                                        <div class="activity-time"> 2 minutes ago </div>
                                    </div>
                                </li>
                                <li class="activity-item">
                                    <div class="activity-icon" style="background:#e7f8ef;color:#19a963"> <i class="fas fa-paper-plane"></i> </div>
                                    <div>
                                        <div class="activity-title"> Webhook delivered </div>
                                        <div class="activity-description"> Completion callback delivered successfully. </div>
                                        <div class="activity-time"> 6 minutes ago </div>
                                    </div>
                                </li>
                                <li class="activity-item">
                                    <div class="activity-icon" style="background:#f1ecff;color:#7950df"> <i class="fas fa-folder"></i> </div>
                                    <div>
                                        <div class="activity-title"> Project configuration updated </div>
                                        <div class="activity-description"> Consumer Technology Study quota was updated. </div>
                                        <div class="activity-time"> 1 hour ago </div>
                                    </div>
                                </li>
                                <li class="activity-item">
                                    <div class="activity-icon" style="background:#fff3dd;color:#e09a13"> <i class="fas fa-key"></i> </div>
                                    <div>
                                        <div class="activity-title"> API credential authenticated </div>
                                        <div class="activity-description"> Production credential ending in 7A82. </div>
                                        <div class="activity-time"> 2 hours ago </div>
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
                <!-- NOTES -->
                <div class="col-lg-5 mb-0">
                    <div class="card payslip-card position-relative flex-fill p-0 custom-card h-100 mb-0">
                        <div class="card-header">
                            <div class="d-flex align-items-center justify-content-between">
                                <div class="section-heading d-flex">
                                    <div class="section-icon orange"> <i class="far fa-sticky-note"></i> </div>
                                    <div>
                                        <h3 class="card-title">Internal Notes</h3>
                                        <div class="section-subtitle"> Visible to administrators only </div>
                                    </div>
                                </div>
                                <button class="btn btn-light-custom btn-sm" id="editNotes"> <i class="far fa-edit mr-1"></i> Edit </button> 
                            </div>
                        </div>
                        <div class="card-body">
                            <div id="notesDisplay" style="font-size:12px;line-height:1.7;color:#606980"> Strategic enterprise client. Primary traffic is generated by US and UK research projects. Coordinate production credential changes with the client's integration team before rotation. </div>
                            <div id="notesEdit" style="display:none;">
                                <textarea id="notesTextarea" class="form-control" style="height:120px">Strategic enterprise client. Primary traffic is generated by US and UK research projects. Coordinate production credential changes with the client's integration team before rotation.</textarea>
                                <div class="text-right mt-2">
                                    <button id="cancelNotes" class="btn btn-light-custom btn-sm"> Cancel </button>
                                    <button id="saveNotes" class="btn btn-primary border-radius btn-sm ml-1"> Save Notes </button>
                                </div>
                            </div>
                            <hr>
                            <div class="detail-row">
                                <div class="detail-label"> Created by </div>
                                <div class="detail-value"> Sarah L. </div>
                            </div>
                            <div class="detail-row">
                                <div class="detail-label"> Last updated </div>
                                <div class="detail-value"> 20 Sep 2026, 16:42 </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- ==================================================
        EDIT CLIENT MODAL
    ================================================== -->
    <div class="modal fade" id="editClientModal" tabindex="-1">
        <div class="modal-dialog modal-lg modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Edit Client</h5> 
                        <small class="text-muted">Update client profile information.</small> 
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <form id="editClientForm">
                    <div class="modal-body">
                        <div class="row">
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label>Company Name</label>
                                    <input type="text" class="form-control" value="Acme Corporation" required> 
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="form-group">
                                    <label>Client Code</label>
                                    <input type="text" class="form-control" value="CLI-1001" readonly> 
                                </div>
                            </div>
                            <div class="col-md-3">
                                <div class="form-group">
                                    <label>Status</label>
                                    <select class="custom-select">
                                        <option selected> Active </option>
                                        <option> Pending </option>
                                        <option> Inactive </option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label>Primary Contact</label>
                                    <input type="text" class="form-control" value="John Carter"> 
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label>Email</label>
                                    <input type="email" class="form-control" value="api@acme.com"> 
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label>Phone</label>
                                    <input type="text" class="form-control" value="+1 212 555 0184"> 
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label>Account Manager</label>
                                    <select class="custom-select">
                                        <option selected> Alex R. </option>
                                        <option> Priya K. </option>
                                        <option> Mark T. </option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label>Environment</label>
                                    <select class="custom-select">
                                        <option selected> Production </option>
                                        <option> Sandbox </option>
                                        <option> Production + Sandbox </option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label>Website</label>
                                    <input type="url" class="form-control" value="https://www.acme.com"> 
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-light-custom" data-dismiss="modal"> Cancel </button>
                        <button type="submit" class="btn btn-primary border-radius"> <i class="fas fa-save mr-1"></i> Save Changes </button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <script>
        $(function () {

            /*
            * Edit notes
            */
            $('#editNotes').on('click', function () {
                $('#notesDisplay').hide();
                $('#notesEdit').show();
            });

            $('#cancelNotes').on('click', function () {
                $('#notesEdit').hide();
                $('#notesDisplay').show();
            });

            $('#saveNotes').on('click', function () {
                var notes = $('#notesTextarea').val();
                $('#notesDisplay').text(notes);
                $('#notesEdit').hide();
                $('#notesDisplay').show();
            });

            /*
            * Edit client demo submit
            *
            * Replace this with your AJAX/API request.
            */
            $('#editClientForm').on('submit', function (e) {
                e.preventDefault();
                var form = this;
                if (!form.checkValidity()) {
                    form.reportValidity();
                    return;
                }
                $('#editClientModal').modal('hide');
                alert('Client information updated successfully.');
            });

            /*
            * Example for getting client id from:
            * client-details.php?id=1001
            */

            var params = new URLSearchParams(window.location.search);
            var clientId = params.get('id');

            if (clientId) {
                console.log('Load client:', clientId);

                /*
                * Your backend call can go here:
                *
                * $.ajax({
                *     url: '/api/clients/' + clientId,
                *     method: 'GET',
                *     success: function(client) {
                *          // Populate page from client response
                *     }
                * });
                */
            }
        });
    </script>

<?php include("../footer.php") ?>