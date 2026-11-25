<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list admin-users">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-users"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Users</h6>
                            <div class="client-meta" id="dataStamp"></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <button id="exportCsv" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-file-csv"></i> CSV
                        </button>
                        <a class="btn btn-light-custom btn-sm mr-2" href="roles-permissions.php"><i class="fas fa-user-shield"></i> Roles &amp; Permissions</a>
                        <button id="addUser" class="btn btn-primary border-radius btn-sm"><i class="fas fa-user-plus"></i> Add User</button>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-status="Active">
                        <div class="card-body p-0">
                            <div class="summary-label"> Active Users </div>
                            <div class="summary-value" id="sumActive"> 0 </div>
                            <div class="summary-change" id="sumActiveSub"></div>
                            <div class="summary-icon green"><i class="fas fa-user-check"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-status="Invited">
                        <div class="card-body p-0">
                            <div class="summary-label"> Pending Invites </div>
                            <div class="summary-value" id="sumInvited"> 0 </div>
                            <div class="summary-change" id="sumInvitedSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-envelope"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-status="Locked">
                        <div class="card-body p-0">
                            <div class="summary-label"> Locked Out </div>
                            <div class="summary-value" id="sumLocked"> 0 </div>
                            <div class="summary-change" id="sumLockedSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-lock"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-status="review">
                        <div class="card-body p-0">
                            <div class="summary-label"> Access Review Due </div>
                            <div class="summary-value" id="sumReview"> 0 </div>
                            <div class="summary-change" id="sumReviewSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-clipboard-check"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- USER DIRECTORY -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"> <i class="fas fa-address-book"></i> </div>
                        <div>
                            <h3 class="card-title">User Directory</h3>
                            <div class="section-subtitle" id="userSub">Everyone with access to HBG Connect, their roles and what data they can see</div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="userSearch" class="form-control" placeholder="Name, email, user ID...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="deptFilter" class="custom-select"><option value=""> All Departments </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="roleFilter" class="custom-select"><option value=""> All Roles </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="statusFilter" class="custom-select">
                                <option value="current">Active, Invited and Locked</option>
                                <option value="Active">Active</option>
                                <option value="Invited">Invited</option>
                                <option value="Locked">Locked</option>
                                <option value="Inactive">Inactive</option>
                                <option value="review">Access review due</option>
                                <option value="">All users</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="authFilter" class="custom-select">
                                <option value=""> Any Sign-in Method </option>
                                <option value="SSO">Single sign-on</option>
                                <option value="MFA">Password with MFA</option>
                                <option value="nomfa">Password without MFA</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-6">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="bulk-bar" id="bulkBar">
                    <strong id="bulkCount">0 selected</strong>
                    <button type="button" class="btn btn-light-custom btn-sm" id="bulkRole"><i class="fas fa-user-tag"></i> Add Role</button>
                    <button type="button" class="btn btn-light-custom btn-sm" id="bulkCertify"><i class="fas fa-clipboard-check"></i> Certify Access</button>
                    <button type="button" class="btn btn-light-custom btn-sm" id="bulkDeactivate"><i class="fas fa-user-slash"></i> Deactivate</button>
                    <button type="button" class="btn btn-link btn-sm" id="bulkClear">Clear</button>
                </div>
                <div class="table-responsive">
                    <table id="userTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th class="sel-col">
                                    <div class="custom-control custom-checkbox">
                                        <input type="checkbox" class="custom-control-input" id="selAll">
                                        <label class="custom-control-label" for="selAll"></label>
                                    </div>
                                </th>
                                <th>User</th>
                                <th>Department</th>
                                <th>Roles</th>
                                <th>Data Access</th>
                                <th>Last Sign-in</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        USER MODAL: profile, roles, data access, security and activity
    ========================================================= -->
    <div class="modal fade" id="userModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="uTitle">User</h5>
                        <small class="text-muted" id="uSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="alert alert-danger small py-2 d-none" id="uErrors"></div>
                    <ul class="nav nav-tabs mb-3" id="uTabs">
                        <li class="nav-item"><a class="nav-link active" data-toggle="tab" href="#tabProfile">Profile</a></li>
                        <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabRoles">Roles</a></li>
                        <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabAccess">Data Access</a></li>
                        <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabSecurity" id="tabSecurityLink">Security &amp; Activity</a></li>
                    </ul>
                    <div class="tab-content">
                        <div class="tab-pane fade show active" id="tabProfile">
                            <div class="form-row">
                                <div class="form-group col-md-6">
                                    <label for="uName">Full name</label>
                                    <input id="uName" class="form-control" maxlength="80">
                                    <div class="invalid-feedback">Enter the person's name.</div>
                                </div>
                                <div class="form-group col-md-6">
                                    <label for="uEmail">Work email</label>
                                    <input id="uEmail" type="email" class="form-control" maxlength="120">
                                    <div class="invalid-feedback" id="uEmailMsg">Enter a valid email.</div>
                                </div>
                                <div class="form-group col-md-4">
                                    <label for="uDept">Department</label>
                                    <select id="uDept" class="custom-select"></select>
                                </div>
                                <div class="form-group col-md-4">
                                    <label for="uTeam">Team</label>
                                    <input id="uTeam" class="form-control" list="teamList" maxlength="60">
                                    <datalist id="teamList"></datalist>
                                </div>
                                <div class="form-group col-md-4">
                                    <label for="uManager">Manager</label>
                                    <select id="uManager" class="custom-select"></select>
                                </div>
                                <div class="form-group col-md-6">
                                    <label for="uAuth">Sign-in method</label>
                                    <select id="uAuth" class="custom-select">
                                        <option value="SSO">Single sign-on (Microsoft Entra ID)</option>
                                        <option value="Password">Email and password</option>
                                    </select>
                                    <small class="form-text text-muted" id="uAuthHelp"></small>
                                </div>
                                <div class="form-group col-md-6">
                                    <label>&nbsp;</label>
                                    <div class="custom-control custom-switch mt-1">
                                        <input type="checkbox" class="custom-control-input" id="uMfa">
                                        <label class="custom-control-label" for="uMfa">Require multi-factor authentication</label>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="tab-pane fade" id="tabRoles">
                            <p class="small text-muted mb-2">A user gets every permission of every role ticked here, for the dates given. Leave "Until" empty for no end date. Roles are set up in <a href="roles-permissions.php">Roles &amp; Permissions</a>.</p>
                            <table class="table mini-table" id="uRoles">
                                <thead><tr><th></th><th>Role</th><th>From</th><th>Until</th></tr></thead>
                                <tbody></tbody>
                            </table>
                        </div>
                        <div class="tab-pane fade" id="tabAccess">
                            <p class="small text-muted mb-2">Roles decide what a user can do. These settings decide which records they can do it on.</p>
                            <div class="form-row">
                                <div class="form-group col-md-4">
                                    <label>Clients</label>
                                    <div class="custom-control custom-switch mb-2">
                                        <input type="checkbox" class="custom-control-input scope-all" id="uAllClients" data-list="uClients">
                                        <label class="custom-control-label" for="uAllClients">All clients</label>
                                    </div>
                                    <div id="uClients"></div>
                                </div>
                                <div class="form-group col-md-4">
                                    <label>Suppliers</label>
                                    <div class="custom-control custom-switch mb-2">
                                        <input type="checkbox" class="custom-control-input scope-all" id="uAllSuppliers" data-list="uSuppliers">
                                        <label class="custom-control-label" for="uAllSuppliers">All suppliers</label>
                                    </div>
                                    <div id="uSuppliers"></div>
                                </div>
                                <div class="form-group col-md-4">
                                    <label>Projects</label>
                                    <div class="custom-control custom-switch mb-2">
                                        <input type="checkbox" class="custom-control-input scope-all" id="uAllProjects" data-list="uProjects">
                                        <label class="custom-control-label" for="uAllProjects">All projects of their clients</label>
                                    </div>
                                    <div id="uProjects"></div>
                                </div>
                                <div class="form-group col-md-6">
                                    <label for="uFinance">Financial data</label>
                                    <select id="uFinance" class="custom-select">
                                        <option value="None">Hidden (no CPI, cost, margin or invoices)</option>
                                        <option value="View">View only</option>
                                        <option value="Full">View, edit and approve</option>
                                    </select>
                                    <div class="invalid-feedback" id="uFinanceMsg"></div>
                                </div>
                            </div>
                        </div>
                        <div class="tab-pane fade" id="tabSecurity">
                            <div class="detail-grid mb-3" id="uSecGrid"></div>
                            <div class="mb-3" id="uSecActions">
                                <button type="button" class="btn btn-light-custom btn-sm mr-1" id="uReset"><i class="fas fa-key"></i> Send Password Reset</button>
                                <button type="button" class="btn btn-light-custom btn-sm mr-1" id="uSignOut"><i class="fas fa-sign-out-alt"></i> End All Sessions</button>
                                <button type="button" class="btn btn-light-custom btn-sm mr-1" id="uUnlock"><i class="fas fa-lock-open"></i> Unlock</button>
                                <button type="button" class="btn btn-light-custom btn-sm" id="uResend"><i class="fas fa-paper-plane"></i> Resend Invite</button>
                            </div>
                            <div class="section-subtitle font-weight-bold mb-2">Activity</div>
                            <ul class="fin-history" id="uHistory"></ul>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-sm btn-light-custom mr-auto" id="uDeactivate"><i class="fas fa-user-slash"></i> Deactivate</button>
                    <button type="button" class="btn btn-sm btn-light-custom mr-auto" id="uReactivate"><i class="fas fa-user-check"></i> Reactivate</button>
                    <button type="button" class="btn btn-sm btn-light-custom" id="uCertify"><i class="fas fa-clipboard-check"></i> Certify Access</button>
                    <button type="button" class="btn btn-sm btn-light-custom" data-dismiss="modal">Cancel</button>
                    <button type="button" class="btn btn-sm btn-primary border-radius" id="uSave"><i class="fas fa-save"></i> Save</button>
                </div>
            </div>
        </div>
    </div>

    <!-- DEACTIVATE -->
    <div class="modal fade" id="deactModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Deactivate</h5>
                        <small class="text-muted" id="dSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="alert alert-danger small py-2 d-none" id="dErrors"></div>
                    <p class="small">They are signed out straight away and can no longer sign in. Their records, approvals and history stay as they are. Open alerts they own are listed below so you can reassign them in Critical Alerts.</p>
                    <ul class="fin-history mb-3" id="dOwned"></ul>
                    <div class="form-group">
                        <label for="dReason">Reason</label>
                        <select id="dReason" class="custom-select">
                            <option>Left HBG</option>
                            <option>Contract ended</option>
                            <option>Moved to a role without platform access</option>
                            <option>Security concern</option>
                            <option>Other</option>
                        </select>
                    </div>
                    <div class="form-group mb-0">
                        <label for="dNote">Note</label>
                        <textarea id="dNote" class="form-control" rows="2" placeholder="Needed for a security concern or other reason"></textarea>
                        <div class="invalid-feedback">Add a note for this reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-sm btn-light-custom" data-dismiss="modal">Cancel</button>
                    <button type="button" class="btn btn-sm btn-primary border-radius" id="dConfirm"><i class="fas fa-user-slash"></i> Deactivate</button>
                </div>
            </div>
        </div>
    </div>

    <!-- BULK ADD ROLE -->
    <div class="modal fade" id="bulkRoleModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Add Role</h5>
                        <small class="text-muted" id="brSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label for="brRole">Role</label>
                        <select id="brRole" class="custom-select"></select>
                        <small class="form-text text-muted" id="brHelp"></small>
                    </div>
                    <div class="form-row">
                        <div class="form-group col-6 mb-0">
                            <label for="brFrom">From</label>
                            <input id="brFrom" type="date" class="form-control">
                        </div>
                        <div class="form-group col-6 mb-0">
                            <label for="brTo">Until</label>
                            <input id="brTo" type="date" class="form-control">
                            <div class="invalid-feedback">Must be after the start date.</div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-sm btn-light-custom" data-dismiss="modal">Cancel</button>
                    <button type="button" class="btn btn-sm btn-primary border-radius" id="brConfirm"><i class="fas fa-user-tag"></i> Add Role</button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            var TODAY = '2026-10-19', NOW = '14:00', USER = 'You', ME = 'USR-0001';
            /* Open alerts, so deactivating someone shows what they still own */
            var PEOPLE = {
                'Neha R.': 'Integration Team', 'Arjun T.': 'Integration Team', 'Priya K.': 'Project Managers', 'Daniel O.': 'Project Managers', 'Meera J.': 'Project Managers',
                'Kiran P.': 'Supply Owners', 'Leo M.': 'Supply Owners', 'Anita S.': 'Finance', 'Rahul M.': 'Finance', 'Rohan D.': 'Account Owners', 'Sara L.': 'Account Owners'
            };
            var SEVERITIES = ['Critical', 'High', 'Medium', 'Low'];
            var SEV_CLASS = { 'Critical': 'survey-closed', 'High': 'survey-paused', 'Medium': 'survey-testing', 'Low': 'survey-archived' };
            var STATE_CLASS = { 'Open': 'survey-ready', 'Acknowledged': 'survey-draft', 'Resolved': 'survey-live' };
            var TYPES = ['API', 'Project', 'Quota', 'Supplier', 'Financial'];
            /* [id, severity, type, rule, title, entity name, entity ref, link, message, raised, owner, ack [who, when], resolved [who, when, note], notes [[who, when, text]]] */
            var ROWS = [
                ['ALT-000342', 'Critical', 'API', 'Failure rate over 5% on an endpoint', 'Toluna Survey Detail calls failing', 'Toluna Sample Exchange', 'INT-003', 'integration-failures.php?integration=INT-003',
                    'Since 06:00, 57% of Survey Detail calls return 422. Toluna sends a new status value for SUR-000005 that has no HBG status mapping, so status sync has stopped for that survey.', '2026-10-19 06:20', 'Neha R.', ['Neha R.', '2026-10-19 06:41'], null,
                    [['Neha R.', '2026-10-19 07:05', 'Toluna added "Reconciling" as a status. Asked Toluna to confirm what it means before we map it.']]],
                ['ALT-000345', 'Critical', 'Project', 'Delivery at risk', 'Cloud Security Buyers DE paused at 37 of 100', 'Cloud Security Buyers (B2B) DE', 'SUR-000004', '../survey/survey-details.php?id=SUR-000004',
                    'The survey is paused with 63 completes still needed and ends on Oct 25, in 6 days. At its last pace of 4 a day it would finish at 61.', '2026-10-19 08:00', 'Daniel O.', null, null, []],
                ['ALT-000337', 'High', 'API', 'Webhook failures over 5%', 'Mobile Pulse postbacks failing', 'Mobile Pulse', 'INT-015', 'integration-failures.php?integration=INT-015',
                    'Since Oct 5 a growing share of outcome postbacks to Mobile Pulse return 500; today it is about 9%. Retries recover most of them.', '2026-10-15 11:30', 'Neha R.', ['Neha R.', '2026-10-15 12:10'], null,
                    [['Neha R.', '2026-10-15 12:25', 'Mobile Pulse has a ticket open on their side (MP-2231). Retries stay on.'], ['Neha R.', '2026-10-18 10:00', 'Still rising. Chased Mobile Pulse for a fix date.']]],
                ['ALT-000339', 'High', 'Supplier', 'Client rejection over 5%', 'Mobile Pulse rejection rate high', 'Mobile Pulse', 'SUP-000005', '../quality/quality-dashboard.php?supplier=SUP-000005',
                    'Clients rejected 8.8% of Mobile Pulse completes this year against a 5% threshold, mostly for speeding. Dynata already blocks Mobile Pulse.', '2026-10-17 09:00', 'Kiran P.', ['Kiran P.', '2026-10-17 09:40'], null,
                    [['Kiran P.', '2026-10-17 09:45', 'Quality review booked with Mobile Pulse for Oct 21.']]],
                ['ALT-000336', 'High', 'Financial', 'Reconciliation mismatch', 'Toluna September does not reconcile', 'Snack Brand Health Wave 7', 'REC-000214', '../finance/reconciliation.php?id=REC-000214',
                    'Toluna rejected 38 completes for speeding, and Insight Supply Ltd. reports 8 more completes than HBG recorded. The $19.89 invoice variance is held and a credit note has been requested.', '2026-10-05 10:15', 'Anita S.', ['Anita S.', '2026-10-05 10:30'], null,
                    [['Anita S.', '2026-10-06 15:00', 'Credit note requested from Toluna.']]],
                ['ALT-000346', 'High', 'Quota', 'Quota nearing full (90%)', '35–44 quota at 94%', 'New Car Purchase Intent 2026', 'SUR-000001', '../survey/quota-management.php?id=SUR-000001',
                    'The 35–44 age quota is at 160 of 170. It is a soft quota, so the survey keeps running, but at today\'s pace it passes target tomorrow.', '2026-10-19 10:15', 'Priya K.', null, null, []],
                ['ALT-000347', 'Medium', 'Quota', 'Quota nearing full (90%)', 'Female × 25–34 cell at 96%', 'New Car Purchase Intent 2026', 'SUR-000001', '../survey/quota-management.php?id=SUR-000001',
                    'The Female × 25–34 interlock cell is at 82 of 85.', '2026-10-19 11:40', 'Priya K.', null, null, []],
                ['ALT-000338', 'Medium', 'Financial', 'Margin under 30%', 'Toluna margin under the minimum', 'Toluna', 'Oct 2026 to date', '../reports/finance-reports.php?client=Toluna',
                    'Toluna\'s gross margin this month is 28.0%, under the 30% minimum. Its low CPIs leave little room over supplier cost.', '2026-10-12 08:00', 'Anita S.', null, null, []],
                ['ALT-000333', 'Medium', 'Financial', 'Supplier invoice missing', 'September supplier invoices missing', 'Audience Hub, Mobile Pulse', 'Sep 2026', '../finance/invoices.php?state=Missing',
                    'Audience Hub and Mobile Pulse have not sent their September invoices. HBG\'s payable is ready for both.', '2026-10-10 09:00', 'Rahul M.', ['Rahul M.', '2026-10-10 09:20'], null,
                    [['Rahul M.', '2026-10-14 16:10', 'Reminder sent to both suppliers.']]],
                ['ALT-000348', 'Medium', 'Project', 'Low conversion', 'Smart Speaker Ownership MX converting slowly', 'Smart Speaker Ownership (MX)', 'SUR-000014', '../survey/survey-performance.php?id=SUR-000014',
                    'Incidence is 12%, so the survey has 46 of 300 completes with 22 days left. It needs about 12 a day and is getting 5.', '2026-10-19 08:00', 'Daniel O.', null, null, []],
                ['ALT-000335', 'Low', 'Project', 'Project end date in 7 days', 'Cloud Security Buyers UK ends Oct 25', 'Cloud Security Buyers (B2B)', 'SUR-000003', '../survey/survey-details.php?id=SUR-000003',
                    'The survey ends on Oct 25 with 143 of 150 completes. It is on pace to finish.', '2026-10-18 08:00', 'Daniel O.', ['Daniel O.', '2026-10-18 09:15'], null, []],
                /* Resolved in the last 7 days; older ones are on Alert History */
                ['ALT-000322', 'Critical', 'API', 'Authentication failure', 'Toluna rejecting HBG\'s token', 'Toluna Sample Exchange', 'INT-003', 'integration-failures.php?integration=INT-003',
                    'Every Toluna call failed with 401 from 02:10.', '2026-10-12 02:12', 'Neha R.', ['Neha R.', '2026-10-12 02:30'], ['Neha R.', '2026-10-12 05:10', 'Toluna rotated the client secret. Updated the stored credential; calls recovered at 05:10.'], []],
                ['ALT-000326', 'High', 'API', 'Latency over 1.5 seconds at the 95th percentile', 'Dynata responses slow', 'Dynata Demand API', 'INT-002', 'api-exceptions.php?integration=INT-002',
                    'Dynata response times were up to four times normal, with timeouts on Survey Inventory.', '2026-10-14 09:30', 'Arjun T.', ['Arjun T.', '2026-10-14 09:50'], ['Arjun T.', '2026-10-16 10:00', 'Dynata finished its platform migration. Latency back to normal.'], []],
                ['ALT-000331', 'High', 'Quota', 'Quota full', 'Female quota full, survey paused', 'New Car Purchase Intent 2026', 'SUR-000001', '../survey/quota-management.php?id=SUR-000001',
                    'The hard Female quota reached 230 of 230 and the survey paused itself.', '2026-10-17 09:05', 'Priya K.', ['Priya K.', '2026-10-17 09:20'], ['Priya K.', '2026-10-17 14:32', 'Cint approved 20 extra female completes. Target raised to 250 and the survey resumed.'], []],
                ['ALT-000330', 'Medium', 'API', 'Rate limit responses (429)', 'PureSpectrum rate limiting quota polls', 'PureSpectrum Buyer API', 'INT-004', 'api-exceptions.php?integration=INT-004',
                    'Quota polling went over PureSpectrum\'s 60 a minute limit after 2 new surveys synced.', '2026-10-17 10:05', 'Arjun T.', ['Arjun T.', '2026-10-17 10:20'], ['Arjun T.', '2026-10-17 13:40', 'Polling slowed to every 90 seconds.'], []],
                ['ALT-000334', 'Low', 'Quota', 'Quota sync failure', 'Cint quota sync failed', 'New Car Purchase Intent 2026', 'SUR-000001', '../survey/quota-management.php?id=SUR-000001',
                    'Cint\'s quota endpoint returned 503.', '2026-10-18 22:40', 'Priya K.', null, ['System', '2026-10-18 22:45', 'Retried at 22:45 and succeeded.'], []]
            ];
            /* =====================================================
            REFERENCE DATA. In production: GET /api/roles, /api/clients, /api/suppliers, /api/projects
            ===================================================== */
            var ROLES = {
                'System Administrator': 'Users, roles, API settings and system settings. Must sign in with SSO or MFA.',
                'API Integration Manager': 'Set up and monitor client and supplier integrations, mappings and replays.',
                'Project Manager': 'Run surveys, quotas, allocation and supplier traffic for their clients.',
                'Supply Manager': 'Supplier setup, allocation, CPI and supplier performance.',
                'Quality Analyst': 'Fraud and quality rules, respondent review and rejections.',
                'Finance User': 'Reconciliation, invoices, supplier payables and finance reports.',
                'Client Partnership': 'Client accounts, bids and client reporting for their clients.',
                'Executive Viewer': 'Read-only dashboards and reports across the business.',
                'QA / UAT': 'Test surveys and test links. No access to live respondent data.'
            };
            var PRIVILEGED = ['System Administrator', 'API Integration Manager', 'Finance User'];
            var DEPTS = ['Technology', 'Operations', 'Supply', 'Quality', 'Finance', 'Client Partnership', 'Management', 'QA'];
            var CLIENTS = ['Toluna', 'Dynata', 'Cint', 'PureSpectrum'];
            var SUPPLIERS = ['Panel Network Global', 'Insight Supply Ltd.', 'Audience Hub', 'Research Panel Co.', 'Mobile Pulse', 'B2B Voices', 'HBG Owned Panel'];
            var PROJECTS = { 'SUR-000001': 'New Car Purchase Intent 2026', 'SUR-000003': 'Cloud Security Buyers (B2B)', 'SUR-000004': 'Cloud Security Buyers (B2B) DE', 'SUR-000008': 'Streaming Habits US', 'SUR-000011': 'Grocery Shopper Panel UK', 'SUR-000014': 'Smart Speaker Ownership (MX)' };
            var STATUS_CLASS = { 'Active': 'survey-live', 'Invited': 'survey-testing', 'Locked': 'survey-closed', 'Inactive': 'survey-archived' };
            var FINANCE = { 'None': 'Hidden', 'View': 'View only', 'Full': 'Full' };
            var ALL = '*', LOCK_AFTER = 5, INVITE_DAYS = 7, REVIEW_DAYS = 90, REVIEW_WARN = 14;

            /* =====================================================
            USERS. In production: GET /api/users
            [id, name, email, dept, team, manager, roles [[role, from, until]], status, auth, mfa, last login, created,
             access {clients, suppliers, projects, finance}, failed sign-ins, sessions, password changed, review due, actions in 30 days, status note]
            ===================================================== */
            function R(role, from, until) { return [role, from || '2025-01-06', until || '']; }
            var RAW = [
                ['USR-0001', 'Vikram Nair', 'vikram.nair@hbgknowledge.com', 'Technology', 'Platform', '', [R('System Administrator', '2023-01-09')], 'Active', 'SSO', true, '2026-10-19 13:52', '2023-01-09', [ALL, ALL, ALL, 'Full'], 0, 2, '', '2026-12-04', 412],
                ['USR-0002', 'Neha Rao', 'neha.rao@hbgknowledge.com', 'Technology', 'Integration Team', 'USR-0001', [R('API Integration Manager', '2023-03-01')], 'Active', 'SSO', true, '2026-10-19 13:31', '2023-03-01', [ALL, ALL, ALL, 'None'], 0, 1, '', '2026-11-20', 688],
                ['USR-0003', 'Arjun Thomas', 'arjun.thomas@hbgknowledge.com', 'Technology', 'Integration Team', 'USR-0001', [R('API Integration Manager', '2023-02-13')], 'Active', 'SSO', true, '2026-10-19 11:05', '2023-02-13', [ALL, ALL, ALL, 'None'], 0, 1, '', '2026-11-20', 540],
                ['USR-0004', 'Priya Kapoor', 'priya.kapoor@hbgknowledge.com', 'Operations', 'Project Managers', 'USR-0013', [R('Project Manager', '2023-04-03')], 'Active', 'SSO', true, '2026-10-19 12:48', '2023-04-03', [['Toluna', 'Dynata'], ALL, ALL, 'View'], 0, 2, '', '2026-10-28', 903],
                ['USR-0005', 'Daniel Okafor', 'daniel.okafor@hbgknowledge.com', 'Operations', 'Project Managers', 'USR-0013', [R('Project Manager', '2024-01-15')], 'Active', 'SSO', true, '2026-10-19 09:14', '2024-01-15', [['Cint', 'PureSpectrum', 'Toluna'], ALL, ALL, 'View'], 0, 1, '', '2026-10-28', 611],
                ['USR-0006', 'Meera Joshi', 'meera.joshi@hbgknowledge.com', 'Operations', 'Project Managers', 'USR-0013', [R('Project Manager', '2024-06-03'), R('QA / UAT', '2026-09-01', '2026-11-30')], 'Active', 'SSO', true, '2026-10-18 17:40', '2024-06-03', [['Dynata', 'Cint'], ALL, ALL, 'View'], 0, 0, '', '2026-10-28', 455],
                ['USR-0007', 'Kiran Patel', 'kiran.patel@hbgknowledge.com', 'Supply', 'Supply Owners', 'USR-0014', [R('Supply Manager', '2023-02-01')], 'Active', 'SSO', true, '2026-10-19 10:22', '2023-02-01', [ALL, ALL, ALL, 'View'], 0, 1, '', '2026-11-12', 397],
                ['USR-0008', 'Leo Martin', 'leo.martin@hbgknowledge.com', 'Supply', 'Supply Owners', 'USR-0007', [R('Supply Manager', '2024-09-09'), R('Quality Analyst', '2025-03-03')], 'Active', 'SSO', true, '2026-10-19 08:57', '2024-09-09', [ALL, ['Panel Network Global', 'Insight Supply Ltd.', 'Mobile Pulse', 'B2B Voices'], ALL, 'View'], 0, 1, '', '2026-11-12', 288],
                ['USR-0009', 'Anita Sharma', 'anita.sharma@hbgknowledge.com', 'Finance', 'Finance', 'USR-0014', [R('Finance User', '2023-01-16')], 'Active', 'SSO', true, '2026-10-19 13:10', '2023-01-16', [ALL, ALL, ALL, 'Full'], 0, 1, '', '2026-10-24', 356],
                ['USR-0010', 'Rahul Menon', 'rahul.menon@hbgknowledge.com', 'Finance', 'Finance', 'USR-0009', [R('Finance User', '2024-02-05')], 'Active', 'SSO', true, '2026-10-17 16:25', '2024-02-05', [ALL, ALL, ALL, 'Full'], 0, 0, '', '2026-10-24', 214],
                ['USR-0011', 'Rohan Desai', 'rohan.desai@hbgknowledge.com', 'Client Partnership', 'Account Owners', 'USR-0014', [R('Client Partnership', '2023-05-08')], 'Active', 'SSO', true, '2026-10-19 10:46', '2023-05-08', [['Toluna', 'Cint'], [], ALL, 'View'], 0, 1, '', '2026-11-05', 172],
                ['USR-0012', 'Sara Lopez', 'sara.lopez@hbgknowledge.com', 'Client Partnership', 'Account Owners', 'USR-0014', [R('Client Partnership', '2024-03-11')], 'Active', 'SSO', true, '2026-10-16 15:02', '2024-03-11', [['Dynata', 'PureSpectrum'], [], ALL, 'View'], 0, 0, '', '2026-11-05', 131],
                ['USR-0013', 'Sanjay Mehta', 'sanjay.mehta@hbgknowledge.com', 'Operations', 'Operations Leads', 'USR-0014', [R('Project Manager', '2023-01-09'), R('Executive Viewer', '2024-07-01')], 'Active', 'SSO', true, '2026-10-19 09:40', '2023-01-09', [ALL, ALL, ALL, 'View'], 0, 1, '', '2026-12-04', 240],
                ['USR-0014', 'Kavita Iyer', 'kavita.iyer@hbgknowledge.com', 'Management', 'Leadership', '', [R('Executive Viewer', '2023-01-09')], 'Active', 'SSO', true, '2026-10-18 08:12', '2023-01-09', [ALL, ALL, ALL, 'View'], 0, 1, '', '2026-12-04', 64],
                ['USR-0015', 'Tom Becker', 'tom.becker@hbgknowledge.com', 'Management', 'Leadership', 'USR-0014', [R('Executive Viewer', '2025-02-03')], 'Active', 'Password', true, '2026-10-09 19:30', '2025-02-03', [ALL, ALL, ALL, 'View'], 0, 0, '2026-07-21', '2026-12-04', 18],
                ['USR-0016', 'Fatima Khan', 'fatima.khan@hbgknowledge.com', 'Quality', 'Quality Team', 'USR-0007', [R('Quality Analyst', '2024-05-20')], 'Active', 'SSO', true, '2026-10-19 12:01', '2024-05-20', [ALL, ALL, ALL, 'None'], 0, 1, '', '2026-11-12', 377],
                ['USR-0017', 'Ishaan Gupta', 'ishaan.gupta@hbgknowledge.com', 'QA', 'QA Team', 'USR-0001', [R('QA / UAT', '2025-04-14')], 'Active', 'Password', false, '2026-10-15 11:20', '2025-04-14', [ALL, [], ['SUR-000014'], 'None'], 0, 0, '2026-05-02', '2026-11-20', 96],
                ['USR-0018', 'Pooja Reddy', 'pooja.reddy@hbgknowledge.com', 'Technology', 'Platform', 'USR-0001', [R('System Administrator', '2024-08-19'), R('API Integration Manager', '2024-08-19')], 'Active', 'SSO', true, '2026-10-14 18:05', '2024-08-19', [ALL, ALL, ALL, 'Full'], 0, 0, '', '2026-10-12', 133],
                ['USR-0019', 'Marcus Lee', 'marcus.lee@hbgknowledge.com', 'Quality', 'Quality Team', 'USR-0007', [R('Quality Analyst', '2025-08-04')], 'Locked', 'Password', true, '2026-10-16 10:44', '2025-08-04', [ALL, ALL, ALL, 'None'], 5, 0, '2026-04-30', '2026-11-12', 41, 'Locked after 5 failed sign-ins on ' + 'Oct 19, 09:10'],
                ['USR-0020', 'Ananya Bose', 'ananya.bose@hbgknowledge.com', 'Operations', 'Project Managers', 'USR-0013', [R('Project Manager', '2026-10-16')], 'Invited', 'SSO', true, '', '2026-10-16 11:30', [['Toluna'], ALL, ALL, 'View'], 0, 0, '', '2027-01-14', 0],
                ['USR-0021', 'Chris Walker', 'chris.walker@hbgknowledge.com', 'QA', 'QA Team', 'USR-0017', [R('QA / UAT', '2026-10-08')], 'Invited', 'Password', true, '', '2026-10-08 15:00', [ALL, [], ALL, 'None'], 0, 0, '', '2027-01-06', 0],
                ['USR-0022', 'Jamie Ford', 'jamie.ford@nexadev.io', 'Technology', 'Integration Team', 'USR-0002', [R('API Integration Manager', '2026-08-03', '2026-10-31')], 'Active', 'Password', true, '2026-10-19 10:15', '2026-08-03', [ALL, ALL, ALL, 'None'], 1, 1, '2026-08-03', '2026-10-31', 120],
                ['USR-0023', 'Deepak Rao', 'deepak.rao@hbgknowledge.com', 'Supply', 'Supply Owners', 'USR-0007', [R('Supply Manager', '2023-06-12', '2026-09-30')], 'Inactive', 'SSO', true, '2026-09-30 17:48', '2023-06-12', [ALL, ALL, ALL, 'View'], 0, 0, '', '', 0, 'Left HBG · deactivated Sep 30 by Vikram Nair'],
                ['USR-0024', 'Elena Rossi', 'elena.rossi@hbgknowledge.com', 'Finance', 'Finance', 'USR-0009', [R('Finance User', '2024-02-05', '2026-08-14')], 'Inactive', 'SSO', true, '2026-08-14 16:30', '2024-02-05', [ALL, ALL, ALL, 'Full'], 0, 0, '', '', 0, 'Left HBG · deactivated Aug 14 by Vikram Nair']
            ];
            var USERS = RAW.map(function(r) {
                var u = { id: r[0], name: r[1], email: r[2], dept: r[3], team: r[4], manager: r[5], roles: r[6], status: r[7], auth: r[8], mfa: r[9], last: r[10], created: r[11].slice(0, 10),
                    clients: r[12][0], suppliers: r[12][1], projects: r[12][2], finance: r[12][3], failed: r[13], sessions: r[14], pwd: r[15], review: r[16], actions: r[17], note: r[18] || '', invited: r[7] === 'Invited' ? r[11] : '' };
                u.short = u.name.split(' ')[0] + ' ' + u.name.split(' ')[1][0] + '.';
                u.log = [[r[11].length > 10 ? r[11] : r[11] + ' 09:00', 'Vikram Nair', (u.status === 'Invited' ? 'Invited' : 'Created') + ' with ' + u.roles.map(function(x) { return x[0]; }).join(', ') + '. Sign-in by ' + authLabel(u) + '.']];
                if (u.review && u.status !== 'Invited') { u.log.push([addDays(u.review, -REVIEW_DAYS) + ' 10:00', u.manager ? byId(u.manager, RAW).name : 'Vikram Nair', 'Access certified at quarterly review']); }
                if (u.pwd) { u.log.push([u.pwd + ' 09:30', u.name, 'Changed password']); }
                if (u.last) { u.log.push([u.last, u.name, 'Signed in (' + (u.auth === 'SSO' ? 'SSO' : 'password' + (u.mfa ? ' + MFA' : '')) + ')']); }
                if (u.id === 'USR-0019') { for (var i = 1; i <= 5; i++) { u.log.push(['2026-10-19 09:0' + (i + 4), 'System', 'Failed sign-in ' + i + ' of ' + LOCK_AFTER + ' (wrong password) from 82.14.6.201']); } u.log.push(['2026-10-19 09:10', 'System', 'Account locked after ' + LOCK_AFTER + ' failed sign-ins. ' + u.name + ' and System Administrators notified.']); }
                if (u.id === 'USR-0022') { u.log.push(['2026-10-19 10:13', 'System', 'Failed sign-in 1 of ' + LOCK_AFTER + ' (wrong MFA code)']); }
                if (u.id === 'USR-0006') { u.log.push(['2026-09-01 10:20', 'Sanjay Mehta', 'Added role QA / UAT until Nov 30 for the Q4 test cycle']); }
                if (u.status === 'Inactive') { u.log.push([u.roles[0][2] + ' 18:00', 'Vikram Nair', 'Deactivated (Left HBG). Sessions ended and API tokens revoked.']); }
                u.log.sort(function(a, b) { return a[0].localeCompare(b[0]); });
                return u;
            });
            function byId(id, list) { return (list || USERS).filter(function(u) { return (u.id || u[0]) === id; }).map(function(u) { return u.id ? u : { name: u[1] }; })[0]; }

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function noYear(s) { return fmtDay(s).replace(/, \d{4}$/, ''); }
            function shortDay(s) { return s.slice(0, 4) === TODAY.slice(0, 4) ? noYear(s) : fmtDay(s); }
            function stamp(ts) { var d = ts.slice(0, 10); return (d === TODAY ? 'Today' : shortDay(d)) + (ts.length > 10 ? ', ' + ts.slice(11) : ''); }
            function minutes(ts) { return Math.round((new Date(TODAY + 'T' + NOW + ':00') - new Date(ts.replace(' ', 'T') + (ts.length > 10 ? ':00' : 'T00:00:00').replace('TT', 'T'))) / 60000); }
            function ago(ts) { var m = minutes(ts); return m < 60 ? m + ' min ago' : (m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago'); }
            function addDays(d, n) { var x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
            function daysTo(d) { return Math.round((new Date(d + 'T00:00:00') - new Date(TODAY + 'T00:00:00')) / 86400000); }
            function nowStamp() { return TODAY + ' ' + NOW; }
            function badge(cls, text) { return '<span class="status-badge ' + cls + '">' + text + '</span>'; }
            function authLabel(u) { return u.auth === 'SSO' ? 'single sign-on' : 'password' + (u.mfa ? ' with MFA' : ' without MFA'); }
            function liveRoles(u) { return u.roles.filter(function(r) { return r[1] <= TODAY && (!r[2] || r[2] >= TODAY); }); }
            function hasRole(u, role) { return liveRoles(u).some(function(r) { return r[0] === role; }); }
            function current(u) { return u.status !== 'Inactive'; }
            function reviewDue(u) { return current(u) && u.status !== 'Invited' && u.review && daysTo(u.review) <= REVIEW_WARN; }
            function inviteExpired(u) { return u.status === 'Invited' && minutes(u.invited) > INVITE_DAYS * 1440; }
            function scopeText(list, all, noun, plural) { return list === ALL ? all : (list.length ? (list.length === 1 ? list[0] : list.length + ' ' + plural) : 'No ' + plural); }
            function log(u, text, who) { u.log.push([nowStamp(), who || USER, text]); }
            function ownedAlerts(u) { return ROWS.filter(function(r) { return !r[12] && r[10] === u.short; }); }
            function activeAdmins() { return USERS.filter(function(u) { return u.status === 'Active' && hasRole(u, 'System Administrator'); }); }

            $('#dataStamp').text('Internal users, roles and data access. Data to ' + fmtDay(TODAY) + ', ' + NOW + '.');
            DEPTS.forEach(function(d) { $('#deptFilter, #uDept').append(new Option(d, d)); });
            Object.keys(ROLES).forEach(function(r) { $('#roleFilter, #brRole').append(new Option(r, r)); });

            /* =====================================================
            SUMMARY
            ===================================================== */
            function renderSummary() {
                var act = USERS.filter(function(u) { return u.status === 'Active'; });
                $('#sumActive').text(act.length);
                $('#sumActiveSub').text(act.filter(function(u) { return u.last && minutes(u.last) <= 7 * 1440; }).length + ' signed in this week · ' + USERS.filter(function(u) { return u.status === 'Inactive'; }).length + ' inactive');
                var inv = USERS.filter(function(u) { return u.status === 'Invited'; }), exp = inv.filter(inviteExpired).length;
                $('#sumInvited').text(inv.length); $('#sumInvitedSub').text(inv.length ? (exp ? exp + ' invite expired, resend it' : 'all invites still valid') : 'none waiting');
                var lk = USERS.filter(function(u) { return u.status === 'Locked'; });
                $('#sumLocked').text(lk.length); $('#sumLockedSub').text(lk.length ? 'after ' + LOCK_AFTER + ' failed sign-ins · unlock from the user' : 'nobody locked out');
                var rv = USERS.filter(reviewDue), od = rv.filter(function(u) { return daysTo(u.review) < 0; }).length;
                $('#sumReview').text(rv.length); $('#sumReviewSub').text(rv.length ? od + ' overdue · ' + (rv.length - od) + ' due in ' + REVIEW_WARN + ' days' : 'all reviews up to date');
            }

            /* =====================================================
            USER TABLE
            ===================================================== */
            var selected = {};
            var table = $('#userTable').DataTable({
                data: USERS,
                pageLength: 15,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[1, 'asc']],
                rowId: function(u) { return 'user-' + u.id; },
                columns: [
                    { data: 'id', orderable: false, searchable: false, className: 'sel-col', render: function(d, t) {
                        return t === 'display' ? '<div class="custom-control custom-checkbox"><input type="checkbox" class="custom-control-input js-sel" id="sel-' + d + '" data-id="' + d + '"' + (selected[d] ? ' checked' : '') + '><label class="custom-control-label" for="sel-' + d + '"></label></div>' : ''; } },
                    { data: 'name', render: function(d, t, u) {
                        if (t !== 'display') { return [d, u.email, u.id, u.team].join(' '); }
                        return '<span class="fin-name clickable js-open" data-id="' + u.id + '">' + esc(d) + (u.id === ME ? ' (you)' : '') + '</span><span class="sub-value">' + esc(u.email) + ' · ' + u.id + '</span>'; } },
                    { data: 'dept', render: function(d, t, u) { return t === 'display' ? '<div class="small">' + esc(d) + '</div><div class="sub-value">' + esc(u.team) + '</div>' : d; } },
                    { data: 'roles', render: function(d, t, u) {
                        var live = liveRoles(u);
                        if (t !== 'display') { return live.map(function(r) { return r[0]; }).join(' '); }
                        if (!live.length) { return '<div class="small text-muted">No active role</div>' + (d.length ? '<div class="sub-value">ended ' + shortDay(d[0][2]) + '</div>' : ''); }
                        var ending = live.filter(function(r) { return r[2]; }).map(function(r) { return r[0] + ' until ' + shortDay(r[2]); });
                        return '<div class="small">' + live.map(function(r) { return esc(r[0]); }).join('<br>') + '</div>' + (ending.length ? '<div class="sub-value margin-low">' + esc(ending.join(', ')) + '</div>' : ''); } },
                    { data: 'finance', orderable: false, render: function(d, t, u) {
                        var text = scopeText(u.clients, 'All clients', 'client', 'clients') + ' · ' + scopeText(u.suppliers, 'all suppliers', 'supplier', 'suppliers').replace(/^All/, 'all').replace(/^No/, 'no');
                        return t === 'display' ? '<div class="small">' + esc(text) + '</div><div class="sub-value">Finance: ' + FINANCE[d] + (u.projects !== ALL ? ' · ' + u.projects.length + ' project' + (u.projects.length === 1 ? '' : 's') : '') + '</div>' : text + ' ' + FINANCE[d]; } },
                    { data: 'last', render: function(d, t, u) {
                        if (t !== 'display') { return d || '0'; }
                        var sub = u.auth === 'SSO' ? 'SSO' : 'Password' + (u.mfa ? ' + MFA' : ' · <div class="margin-low">no MFA</div>');
                        return '<div class="small">' + (d ? ago(d) : 'Never') + '</div><div class="sub-value">' + sub + '</div>'; } },
                    { data: 'status', render: function(d, t, u) {
                        if (t !== 'display') { return d; }
                        var sub = '';
                        if (u.status === 'Invited') { sub = inviteExpired(u) ? '<div class="margin-low">invite expired</div>' : 'invited ' + stamp(u.invited.slice(0, 10)); }
                        else if (u.status === 'Locked') { sub = u.failed + ' failed sign-ins'; }
                        else if (u.status === 'Inactive') { sub = esc(u.note.split(' · ')[0]); }
                        else if (reviewDue(u)) { sub = '<div class="' + (daysTo(u.review) < 0 ? 'margin-low' : '') + '">review ' + (daysTo(u.review) < 0 ? 'overdue since ' : 'due ') + shortDay(u.review) + '</div>'; }
                        else { sub = 'reviewed to ' + shortDay(u.review); }
                        return badge(STATUS_CLASS[d], d) + '<div class="sub-value">' + sub + '</div>'; } },
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, u) {
                        if (t !== 'display') { return ''; }
                        var items = '<button type="button" class="dropdown-item js-act" data-act="view"> <i class="fas fa-eye"></i> View</button>';
                        if (current(u)) { items += '<button type="button" class="dropdown-item js-act" data-act="roles"><i class="fas fa-user-tag"></i> Edit Roles</button><button type="button" class="dropdown-item js-act" data-act="access"><i class="fas fa-database"></i> Edit Data Access</button>'; }
                        if (u.status === 'Active' && u.auth === 'Password') { items += '<button type="button" class="dropdown-item js-act" data-act="reset"><i class="fas fa-key"></i> Send Password Reset</button>'; }
                        if (u.status === 'Locked') { items += '<button type="button" class="dropdown-item js-act" data-act="unlock"><i class="fas fa-lock-open"></i> Unlock</button>'; }
                        if (u.status === 'Invited') { items += '<button type="button" class="dropdown-item js-act" data-act="resend"><i class="fas fa-paper-plane"></i> Resend Invite</button>'; }
                        if (current(u) && u.status !== 'Invited') { items += '<button type="button" class="dropdown-item js-act" data-act="certify"><i class="fas fa-clipboard-check"></i> Certify Access</button>'; }
                        items += current(u) ? '<button type="button" class="dropdown-item js-act" data-act="deactivate"><i class="fas fa-user-slash"></i> Deactivate</button>' : '<button type="button" class="dropdown-item js-act" data-act="reactivate"><i class="fas fa-user-check"></i> Reactivate</button>';
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' + items + '</div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No users.',
                    zeroRecords: 'No users match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ users',
                    infoEmpty: 'Showing 0 users',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            $.fn.dataTable.ext.search.push(function(settings, data, index, u) {
                if (settings.nTable.id !== 'userTable') { return true; }
                var st = $('#statusFilter').val(), dept = $('#deptFilter').val(), role = $('#roleFilter').val(), auth = $('#authFilter').val();
                if (st === 'current' && !current(u)) { return false; }
                if (st === 'review' && !reviewDue(u)) { return false; }
                if (st && st !== 'current' && st !== 'review' && u.status !== st) { return false; }
                if (auth === 'SSO' && u.auth !== 'SSO') { return false; }
                if (auth === 'MFA' && !(u.auth === 'Password' && u.mfa)) { return false; }
                if (auth === 'nomfa' && !(u.auth === 'Password' && !u.mfa)) { return false; }
                return (!dept || u.dept === dept) && (!role || u.roles.some(function(r) { return r[0] === role; }));
            });
            function redraw() { table.rows().invalidate(); table.draw(false); renderSummary(); renderBulk(); }
            var timer;
            $('#userSearch').on('input', function() { clearTimeout(timer); var v = this.value; timer = setTimeout(function() { table.search(v).draw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#userSearch').val()).draw(); });
            $('#statusFilter, #deptFilter, #roleFilter, #authFilter').on('change', function() { table.draw(); });
            $('#resetFilters').on('click', function() { $('#deptFilter, #roleFilter, #authFilter, #userSearch').val(''); $('#statusFilter').val('current'); table.search('').draw(); });
            $('.summary-card[data-status]').on('click', function() { $('#statusFilter').val($(this).data('status')); table.draw(); });

            /* Bulk selection */
            function selIds() { return Object.keys(selected).filter(function(k) { return selected[k]; }); }
            function renderBulk() { var n = selIds().length; $('#bulkBar').toggleClass('show', n > 0); $('#bulkCount').text(n + ' selected'); }
            $('#userTable').on('change', '.js-sel', function() { selected[$(this).data('id')] = this.checked; renderBulk(); });
            $('#selAll').on('change', function() { var on = this.checked; table.rows({ search: 'applied', page: 'current' }).data().each(function(u) { selected[u.id] = on; }); table.rows().invalidate().draw(false); renderBulk(); });
            $('#bulkClear').on('click', function() { selected = {}; $('#selAll').prop('checked', false); redraw(); });

            /* =====================================================
            USER MODAL
            ===================================================== */
            var editing = null;
            function listChecks(box, values, chosen, label) {
                $('#' + box).html(values.map(function(v, i) {
                    var id = box + '-' + i;
                    return '<div class="custom-control custom-checkbox small"><input type="checkbox" class="custom-control-input" id="' + id + '" value="' + esc(v) + '"' + (chosen === ALL || chosen.indexOf(v) > -1 ? ' checked' : '') + '><label class="custom-control-label" for="' + id + '">' + esc(label ? label(v) : v) + '</label></div>';
                }).join(''));
            }
            function setScope(box, allId, values, chosen, label) {
                listChecks(box, values, chosen, label);
                $('#' + allId).prop('checked', chosen === ALL);
                $('#' + box + ' input').prop('disabled', chosen === ALL);
            }
            $('.scope-all').on('change', function() { var box = $(this).data('list'); $('#' + box + ' input').prop('disabled', this.checked).prop('checked', this.checked); });
            function readScope(box, allId) { return $('#' + allId).is(':checked') ? ALL : $('#' + box + ' input:checked').map(function() { return this.value; }).get(); }
            function renderRoleRows(u) {
                $('#uRoles tbody').html(Object.keys(ROLES).map(function(role, i) {
                    var r = u.roles.filter(function(x) { return x[0] === role; })[0], id = 'ur-' + i;
                    return '<tr data-role="' + esc(role) + '"><td><div class="custom-control custom-checkbox"><input type="checkbox" class="custom-control-input js-role" id="' + id + '"' + (r ? ' checked' : '') + '><label class="custom-control-label" for="' + id + '"></label></div></td>' +
                        '<td><span class="fin-name">' + esc(role) + (PRIVILEGED.indexOf(role) > -1 ? ' <i class="fas fa-shield-alt small text-muted" title="Privileged role"></i>' : '') + '</span><span class="sub-value">' + esc(ROLES[role]) + '</span></td>' +
                        '<td><input type="date" class="form-control form-control-sm js-from" value="' + (r ? r[1] : TODAY) + '"' + (r ? '' : ' disabled') + '></td>' +
                        '<td><input type="date" class="form-control form-control-sm js-to" value="' + (r ? r[2] : '') + '"' + (r ? '' : ' disabled') + '><div class="invalid-feedback">After the start date.</div></td></tr>';
                }).join(''));
            }
            $('#uRoles').on('change', '.js-role', function() { $(this).closest('tr').find('input[type=date]').prop('disabled', !this.checked); });
            $('#uAuth').on('change', authHelp);
            function authHelp() {
                var sso = $('#uAuth').val() === 'SSO';
                $('#uMfa').prop('disabled', sso).prop('checked', sso ? true : $('#uMfa').prop('checked'));
                $('#uAuthHelp').text(sso ? 'MFA is enforced by Microsoft Entra ID.' : 'For contractors and users without an HBG account. Locks after ' + LOCK_AFTER + ' failed sign-ins.');
            }
            function blank() { return { id: '', name: '', email: '', dept: 'Operations', team: '', manager: '', roles: [], status: 'New', auth: 'SSO', mfa: true, last: '', clients: [], suppliers: ALL, projects: ALL, finance: 'None', failed: 0, sessions: 0, pwd: '', review: '', actions: 0, note: '', log: [] }; }
            function openUser(u, tab) {
                editing = u; var isNew = !u.id;
                $('#uErrors').addClass('d-none'); $('#userModal .is-invalid').removeClass('is-invalid');
                $('#uTitle').text(isNew ? 'Add User' : u.name);
                $('#uSub').html(isNew ? 'They get an email invite that is valid for ' + INVITE_DAYS + ' days.' : u.id + ' · ' + badge(STATUS_CLASS[u.status], u.status) + (u.note ? ' · ' + esc(u.note) : ''));
                $('#uName').val(u.name); $('#uEmail').val(u.email); $('#uDept').val(u.dept); $('#uTeam').val(u.team);
                $('#teamList').html(USERS.map(function(x) { return x.team; }).filter(function(v, i, a) { return a.indexOf(v) === i; }).map(function(v) { return '<option value="' + esc(v) + '">'; }).join(''));
                $('#uManager').html('<option value="">No manager</option>' + USERS.filter(function(x) { return x.status === 'Active' && x.id !== u.id; }).map(function(x) { return '<option value="' + x.id + '">' + esc(x.name) + ' (' + esc(x.team) + ')</option>'; }).join('')).val(u.manager);
                $('#uAuth').val(u.auth); $('#uMfa').prop('checked', u.mfa); authHelp();
                renderRoleRows(u);
                setScope('uClients', 'uAllClients', CLIENTS, u.clients);
                setScope('uSuppliers', 'uAllSuppliers', SUPPLIERS, u.suppliers);
                setScope('uProjects', 'uAllProjects', Object.keys(PROJECTS), u.projects, function(k) { return k + ' · ' + PROJECTS[k]; });
                $('#uFinance').val(u.finance);
                var ro = u.status === 'Inactive';
                $('#userModal .tab-content').find('input, select, textarea').not('.scope-all ~ div input').prop('disabled', ro);
                if (!ro) { authHelp(); ['uClients', 'uSuppliers', 'uProjects'].forEach(function(b) { $('#' + b + ' input').prop('disabled', $('#' + b).prev().find('input').is(':checked')); }); $('#uRoles tr').each(function() { $(this).find('input[type=date]').prop('disabled', !$(this).find('.js-role').is(':checked')); }); }
                $('#tabSecurityLink').closest('li').toggle(!isNew);
                renderSecurity(u);
                $('#uSave').toggle(!ro).html('<i class="fas fa-' + (isNew ? 'paper-plane' : 'save') + '"></i> ' + (isNew ? 'Send Invite' : 'Save'));
                $('#uDeactivate').toggle(!isNew && current(u)); $('#uReactivate').toggle(ro); $('#uCertify').toggle(!isNew && current(u) && u.status !== 'Invited');
                $('#uTabs a[href="#' + (tab || 'tabProfile') + '"]').tab('show');
                $('#userModal').modal('show');
            }
            function renderSecurity(u) {
                if (!u.id) { return; }
                var info = [['Sign-in', authLabel(u)], ['Last sign-in', u.last ? stamp(u.last) : 'Never'], ['Failed sign-ins', u.failed + ' of ' + LOCK_AFTER], ['Open sessions', u.sessions],
                    ['Password changed', u.auth === 'SSO' ? 'Managed by SSO' : (u.pwd ? shortDay(u.pwd) : 'Not set yet')], ['Created', shortDay(u.created)], ['Actions, last 30 days', u.actions], ['Next access review', u.review ? shortDay(u.review) : '-']];
                $('#uSecGrid').html(info.map(function(x) { return '<div><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b></div>'; }).join(''));
                $('#uReset').toggle(u.status === 'Active' && u.auth === 'Password'); $('#uSignOut').toggle(u.sessions > 0); $('#uUnlock').toggle(u.status === 'Locked'); $('#uResend').toggle(u.status === 'Invited');
                $('#uHistory').html(u.log.slice().reverse().map(function(l) { return '<li>' + esc(l[2]) + '<span class="fh-meta">' + esc(l[1]) + ' · ' + stamp(l[0]) + '</span></li>'; }).join(''));
            }

            /* Validation. The server checks the same rules on POST /api/users and PUT /api/users/{id} */
            function readForm() {
                var roles = [];
                $('#uRoles tbody tr').each(function() { if ($(this).find('.js-role').is(':checked')) { roles.push([$(this).data('role'), $(this).find('.js-from').val(), $(this).find('.js-to').val()]); } });
                return { name: $.trim($('#uName').val()), email: $.trim($('#uEmail').val()).toLowerCase(), dept: $('#uDept').val(), team: $.trim($('#uTeam').val()), manager: $('#uManager').val(), auth: $('#uAuth').val(), mfa: $('#uMfa').is(':checked'), roles: roles,
                    clients: readScope('uClients', 'uAllClients'), suppliers: readScope('uSuppliers', 'uAllSuppliers'), projects: readScope('uProjects', 'uAllProjects'), finance: $('#uFinance').val() };
            }
            function validate(f, u) {
                var errs = [], has = function(r) { return f.roles.some(function(x) { return x[0] === r; }); };
                $('#userModal .is-invalid').removeClass('is-invalid');
                if (!f.name) { errs.push('Enter a name.'); $('#uName').addClass('is-invalid'); }
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) { errs.push('Enter a valid email.'); $('#uEmail').addClass('is-invalid'); $('#uEmailMsg').text('Enter a valid email.'); }
                else if (USERS.some(function(x) { return x.email === f.email && x.id !== u.id; })) { errs.push('Another user already has this email.'); $('#uEmail').addClass('is-invalid'); $('#uEmailMsg').text('Already used by another user.'); }
                if (f.auth === 'SSO' && !/@hbgknowledge\.com$/.test(f.email)) { errs.push('Single sign-on works only for @hbgknowledge.com emails. Use email and password for external users.'); $('#uAuth').addClass('is-invalid'); }
                if (!f.roles.length) { errs.push('Give the user at least one role.'); }
                f.roles.forEach(function(r) { if (!r[1] || (r[2] && r[2] < r[1])) { errs.push(r[0] + ': "Until" must be after "From".'); $('#uRoles tr[data-role="' + r[0] + '"] .js-to').addClass('is-invalid'); } });
                if (has('System Administrator') && f.auth === 'Password' && !f.mfa) { errs.push('System Administrators must use single sign-on or MFA.'); }
                if (has('System Administrator') && !/@hbgknowledge\.com$/.test(f.email)) { errs.push('System Administrator is only for HBG staff.'); }
                if (has('Finance User') && f.finance !== 'Full') { errs.push('Finance User needs full access to financial data.'); $('#uFinance').addClass('is-invalid'); $('#uFinanceMsg').text('Finance User needs "View, edit and approve".'); }
                if (has('QA / UAT') && f.roles.length === 1 && f.finance !== 'None') { errs.push('QA / UAT on its own should not see financial data.'); $('#uFinance').addClass('is-invalid'); $('#uFinanceMsg').text('Set to Hidden for QA / UAT.'); }
                if (f.clients !== ALL && !f.clients.length && (has('Project Manager') || has('Client Partnership'))) { errs.push('Project Managers and Client Partnership need at least one client.'); }
                if (u.id === ME && !has('System Administrator')) { errs.push('You cannot remove your own System Administrator role.'); }
                if (u.id && hasRole(u, 'System Administrator') && !has('System Administrator') && activeAdmins().length <= 1) { errs.push('At least one active System Administrator is needed.'); }
                if (f.manager && f.manager === u.id) { errs.push('A user cannot be their own manager.'); }
                return errs;
            }
            function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
            $('#uSave').on('click', function() {
                var u = editing, f = readForm(), errs = validate(f, u);
                if (errs.length) { $('#uErrors').html(errs.map(esc).join('<br>')).removeClass('d-none'); return; }
                $('#uErrors').addClass('d-none');
                if (!u.id) {
                    u.id = 'USR-' + ('000' + (USERS.length + 1)).slice(-4); u.status = 'Invited'; u.created = TODAY; u.invited = nowStamp(); u.review = addDays(TODAY, REVIEW_DAYS);
                    $.extend(u, f); u.short = u.name.split(' ')[0] + ' ' + ((u.name.split(' ')[1] || ' ')[0] || '') + '.';
                    log(u, 'Invited with ' + f.roles.map(function(r) { return r[0]; }).join(', ') + '. Invite emailed to ' + f.email + ', valid ' + INVITE_DAYS + ' days.');
                    USERS.push(u); table.row.add(u);
                } else {
                    var changes = [];
                    if (u.name !== f.name || u.email !== f.email || u.dept !== f.dept || u.team !== f.team || u.manager !== f.manager) { changes.push('Profile updated'); }
                    if (u.auth !== f.auth || u.mfa !== f.mfa) { changes.push('Sign-in changed to ' + authLabel(f) + (u.auth !== f.auth ? '. Sessions ended; they sign in again' : '')); if (u.auth !== f.auth) { u.sessions = 0; } }
                    var before = u.roles.map(function(r) { return r[0]; }), after = f.roles.map(function(r) { return r[0]; });
                    var add = after.filter(function(r) { return before.indexOf(r) < 0; }), rem = before.filter(function(r) { return after.indexOf(r) < 0; });
                    if (add.length) { changes.push('Added role ' + add.join(', ')); }
                    if (rem.length) { changes.push('Removed role ' + rem.join(', ')); }
                    if (!add.length && !rem.length && !same(u.roles, f.roles)) { changes.push('Role dates changed'); }
                    if (!same([u.clients, u.suppliers, u.projects, u.finance], [f.clients, f.suppliers, f.projects, f.finance])) {
                        changes.push('Data access changed to ' + scopeText(f.clients, 'all clients', 'client', 'clients') + ', ' + scopeText(f.suppliers, 'all suppliers', 'supplier', 'suppliers') + ', finance ' + FINANCE[f.finance].toLowerCase());
                    }
                    $.extend(u, f);
                    changes.forEach(function(c) { log(u, c); });
                }
                $('#userModal').modal('hide'); redraw();
            });

            /* Account actions. Each is a POST to /api/users/{id}/... and is written to the Audit Log */
            function act(u, what) {
                if (what === 'unlock') { u.status = 'Active'; u.failed = 0; u.note = ''; log(u, 'Unlocked. Failed sign-in count reset. ' + u.name + ' notified by email.'); }
                if (what === 'reset') { log(u, 'Password reset link emailed to ' + u.email + ' (valid 1 hour)'); }
                if (what === 'signout') { log(u, 'Ended ' + u.sessions + ' open session' + (u.sessions === 1 ? '' : 's')); u.sessions = 0; }
                if (what === 'resend') { u.invited = nowStamp(); log(u, 'Invite resent to ' + u.email + ', valid ' + INVITE_DAYS + ' days'); }
                if (what === 'certify') { u.review = addDays(TODAY, REVIEW_DAYS); log(u, 'Access certified: ' + liveRoles(u).map(function(r) { return r[0]; }).join(', ') + '. Next review ' + shortDay(u.review) + '.'); }
                if (what === 'reactivate') { u.status = 'Invited'; u.invited = nowStamp(); u.note = ''; u.review = addDays(TODAY, REVIEW_DAYS); u.roles = u.roles.map(function(r) { return [r[0], TODAY, '']; }); log(u, 'Reactivated with ' + u.roles.map(function(r) { return r[0]; }).join(', ') + '. New invite emailed to ' + u.email + '.'); }
                redraw();
                if ($('#userModal').hasClass('show') && editing === u) { openUser(u, 'tabSecurity'); }
            }
            $('#uUnlock').on('click', function() { act(editing, 'unlock'); });
            $('#uReset').on('click', function() { act(editing, 'reset'); });
            $('#uSignOut').on('click', function() { act(editing, 'signout'); });
            $('#uResend').on('click', function() { act(editing, 'resend'); });
            $('#uCertify').on('click', function() { act(editing, 'certify'); });
            $('#uReactivate').on('click', function() { act(editing, 'reactivate'); });
            $('#uDeactivate').on('click', function() { $('#userModal').modal('hide'); openDeactivate([editing]); });
            $('#userTable').on('click', '.js-open', function() { openUser(byId($(this).data('id'))); });
            $('#userTable').on('click', '.js-act', function() {
                var u = table.row($(this).closest('tr')).data(), a = $(this).data('act');
                if (a === 'view') { openUser(u); } else if (a === 'roles') { openUser(u, 'tabRoles'); } else if (a === 'access') { openUser(u, 'tabAccess'); }
                else if (a === 'deactivate') { openDeactivate([u]); } else { act(u, a); }
            });
            $('#addUser').on('click', function() { openUser(blank()); });

            /* Deactivate, one or many */
            var deactivating = [];
            function openDeactivate(list) {
                deactivating = list.filter(current);
                var errs = [];
                if (deactivating.some(function(u) { return u.id === ME; })) { errs.push('You cannot deactivate your own account.'); }
                var admins = activeAdmins(), left = admins.filter(function(a) { return deactivating.indexOf(a) < 0; });
                if (admins.length && !left.length) { errs.push('At least one active System Administrator must remain.'); }
                $('#dErrors').html(errs.map(esc).join('<br>')).toggleClass('d-none', !errs.length); $('#dConfirm').prop('disabled', errs.length > 0 || !deactivating.length);
                $('#dSub').text(deactivating.length === 1 ? deactivating[0].name + ' · ' + deactivating[0].email : deactivating.length + ' users');
                var owned = [];
                deactivating.forEach(function(u) { ownedAlerts(u).forEach(function(r) { owned.push('<li><a href="../alerts/critical-alerts.php?id=' + r[0] + '">' + r[0] + '</a> ' + esc(r[4]) + '<span class="fh-meta">' + r[1] + ' · owned by ' + esc(u.name) + '</span></li>'); }); });
                $('#dOwned').html(owned.length ? owned.join('') : '<li class="text-muted">No open alerts to hand over.</li>');
                $('#dReason').val('Left HBG'); $('#dNote').val('').removeClass('is-invalid');
                $('#deactModal').modal('show');
            }
            $('#dConfirm').on('click', function() {
                var reason = $('#dReason').val(), note = $.trim($('#dNote').val());
                if ((reason === 'Security concern' || reason === 'Other') && !note) { $('#dNote').addClass('is-invalid'); return; }
                deactivating.forEach(function(u) {
                    u.status = 'Inactive'; u.sessions = 0; u.note = reason + ' · deactivated ' + noYear(TODAY) + ' by ' + USER;
                    u.roles = u.roles.map(function(r) { return [r[0], r[1], r[2] && r[2] < TODAY ? r[2] : TODAY]; });
                    log(u, 'Deactivated (' + reason + (note ? ': ' + note : '') + '). Sessions ended and API tokens revoked.');
                    selected[u.id] = false;
                });
                $('#deactModal').modal('hide'); redraw();
            });

            /* Bulk actions */
            function selUsers() { return selIds().map(function(id) { return byId(id); }); }
            $('#bulkDeactivate').on('click', function() { openDeactivate(selUsers()); });
            $('#bulkCertify').on('click', function() { selUsers().filter(function(u) { return current(u) && u.status !== 'Invited'; }).forEach(function(u) { act(u, 'certify'); }); });
            $('#bulkRole').on('click', function() {
                var list = selUsers().filter(current);
                $('#brSub').text(list.length + ' user' + (list.length === 1 ? '' : 's') + '. Users who already have the role keep their current dates.');
                $('#brFrom').val(TODAY); $('#brTo').val('').removeClass('is-invalid'); $('#brRole').trigger('change');
                $('#bulkRoleModal').modal('show');
            });
            $('#brRole').on('change', function() { $('#brHelp').text(ROLES[this.value] || ''); });
            $('#brConfirm').on('click', function() {
                var role = $('#brRole').val(), from = $('#brFrom').val() || TODAY, to = $('#brTo').val();
                if (to && to < from) { $('#brTo').addClass('is-invalid'); return; }
                selUsers().filter(current).forEach(function(u) {
                    if (u.roles.some(function(r) { return r[0] === role; })) { return; }
                    if (role === 'System Administrator' && (!/@hbgknowledge\.com$/.test(u.email) || (u.auth === 'Password' && !u.mfa))) { log(u, 'Not given System Administrator: needs an HBG email and SSO or MFA', 'System'); return; }
                    u.roles.push([role, from, to]); if (role === 'Finance User') { u.finance = 'Full'; }
                    log(u, 'Added role ' + role + (to ? ' until ' + shortDay(to) : ''));
                });
                $('#bulkRoleModal').modal('hide'); redraw();
            });

            $('#exportCsv').on('click', function() {
                var rows = [['User ID', 'Name', 'Email', 'Department', 'Team', 'Manager', 'Roles', 'Status', 'Sign-in', 'MFA', 'Last Sign-in', 'Clients', 'Suppliers', 'Projects', 'Financial Data', 'Next Access Review', 'Created']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(u) {
                    var m = u.manager ? byId(u.manager) : null, sc = function(v) { return v === ALL ? 'All' : v.join('; '); };
                    rows.push([u.id, u.name, u.email, u.dept, u.team, m ? m.name : '', u.roles.map(function(r) { return r[0] + ' (' + r[1] + (r[2] ? ' to ' + r[2] : '') + ')'; }).join('; '), u.status, u.auth, u.mfa ? 'Yes' : 'No', u.last, sc(u.clients), sc(u.suppliers), sc(u.projects), FINANCE[u.finance], u.review, u.created]);
                });
                var url = URL.createObjectURL(new Blob([rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n')], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a'); link.href = url; link.download = 'hbg-users-' + TODAY + '.csv';
                document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
            });

            /* Deep links: ?status=Locked, ?status=review, ?role=Finance%20User, ?dept=Finance, ?id=USR-0019 opens it, ?new=1 opens Add User */
            var params = new URLSearchParams(window.location.search);
            if ($('#statusFilter option[value="' + params.get('status') + '"]').length) { $('#statusFilter').val(params.get('status')); }
            if (ROLES[params.get('role')]) { $('#roleFilter').val(params.get('role')); }
            if (DEPTS.indexOf(params.get('dept')) > -1) { $('#deptFilter').val(params.get('dept')); }
            redraw();
            if (params.get('id') && byId(params.get('id'))) { openUser(byId(params.get('id'))); }
            else if (params.get('new')) { openUser(blank()); }
        });
    </script>

<?php include("../footer.php") ?>
