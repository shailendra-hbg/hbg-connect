<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list admin-roles">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-user-shield"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Roles &amp; Permissions</h6>
                            <div class="client-meta" id="dataStamp"></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <button id="exportCsv" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-file-csv"></i> CSV
                        </button>
                        <a class="btn btn-light-custom btn-sm mr-2" href="users.php"><i class="fas fa-users"></i> Users</a>
                        <button id="addRole" class="btn btn-primary border-radius btn-sm"><i class="fas fa-plus"></i> Create Role</button>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Roles </div>
                            <div class="summary-value" id="sumRoles"> 0 </div>
                            <div class="summary-change" id="sumRolesSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-user-tag"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Permissions </div>
                            <div class="summary-value" id="sumPerms"> 0 </div>
                            <div class="summary-change" id="sumPermsSub"></div>
                            <div class="summary-icon purple"><i class="fas fa-key"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Privileged Users </div>
                            <div class="summary-value" id="sumPriv"> 0 </div>
                            <div class="summary-change" id="sumPrivSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-shield-alt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Duty Conflicts </div>
                            <div class="summary-value" id="sumSod"> 0 </div>
                            <div class="summary-change" id="sumSodSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-balance-scale"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- ROLES -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"> <i class="fas fa-user-tag"></i> </div>
                        <div>
                            <h3 class="card-title">Roles</h3>
                            <div class="section-subtitle">Each role is a set of permissions. A user gets every permission of every role they hold.</div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-4 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="roleSearch" class="form-control" placeholder="Role name, description, permission...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-3 col-md-6 mb-2 mb-lg-0">
                            <select id="typeFilter" class="custom-select">
                                <option value=""> System and Custom Roles </option>
                                <option value="System">System roles</option>
                                <option value="Custom">Custom roles</option>
                            </select>
                        </div>
                        <div class="col-lg-3 col-md-6 mb-2 mb-lg-0">
                            <select id="statusFilter" class="custom-select">
                                <option value=""> Any Status </option>
                                <option>Active</option>
                                <option>Inactive</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-6">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="roleTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th>Role</th>
                                <th>Type</th>
                                <th class="num">Users</th>
                                <th>Permissions</th>
                                <th>Last Changed</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>

            <!-- MATRIX -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon primary"> <i class="fas fa-th"></i> </div>
                        <div>
                            <h3 class="card-title">Permission Matrix</h3>
                            <div class="section-subtitle" id="matrixSub">Which role can do what. Select a tick to edit that role.</div>
                        </div>
                    </div>
                    <div class="d-flex align-items-center flex-wrap">
                        <select id="moduleFilter" class="custom-select custom-select-sm mr-2" style="width:auto"><option value=""> All Modules </option></select>
                        <div class="custom-control custom-switch mr-2">
                            <input type="checkbox" class="custom-control-input" id="privOnly">
                            <label class="custom-control-label small" for="privOnly">Privileged only</label>
                        </div>
                        <button id="exportMatrix" class="btn btn-light-custom btn-sm"><i class="fas fa-file-csv"></i> CSV</button>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="matrix" class="table custom-table fin-table mb-0">
                        <thead></thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>

            <!-- SEPARATION OF DUTIES -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon danger"> <i class="fas fa-balance-scale"></i> </div>
                        <div>
                            <h3 class="card-title">Separation of Duties</h3>
                            <div class="section-subtitle">Permission pairs one person should not hold together, through one role or several. System Administrators are exempt and reviewed separately.</div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="sodTable" class="table custom-table fin-table mb-0">
                        <thead>
                            <tr>
                                <th>Rule</th>
                                <th>Permissions</th>
                                <th>Roles Holding Both</th>
                                <th>Users Holding Both</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        ROLE MODAL: details, permissions, users, history
    ========================================================= -->
    <div class="modal fade" id="roleModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-xl">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="rTitle">Role</h5>
                        <small class="text-muted" id="rSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="alert alert-danger small py-2 d-none" id="rErrors"></div>
                    <div class="alert alert-warning small py-2 d-none" id="rLocked"></div>
                    <ul class="nav nav-tabs mb-3" id="rTabs">
                        <li class="nav-item"><a class="nav-link active" data-toggle="tab" href="#tabDetails">Details</a></li>
                        <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabPerms">Permissions <span id="rPermCount"></span></a></li>
                        <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabUsers" id="tabUsersLink">Users</a></li>
                        <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabHistory" id="tabHistoryLink">History</a></li>
                    </ul>
                    <div class="tab-content">
                        <div class="tab-pane fade show active" id="tabDetails">
                            <div class="form-row">
                                <div class="form-group col-md-6">
                                    <label for="rName">Role name</label>
                                    <input id="rName" class="form-control" maxlength="60">
                                    <div class="invalid-feedback" id="rNameMsg">Enter a name.</div>
                                </div>
                                <div class="form-group col-md-6" id="rCopyGroup">
                                    <label for="rCopy">Start from</label>
                                    <select id="rCopy" class="custom-select"></select>
                                </div>
                                <div class="form-group col-12">
                                    <label for="rDesc">What this role is for</label>
                                    <textarea id="rDesc" class="form-control" rows="2" maxlength="300"></textarea>
                                </div>
                                <div class="form-group col-md-4">
                                    <label for="rFinance">Default financial data for new users</label>
                                    <select id="rFinance" class="custom-select">
                                        <option value="None">Hidden</option>
                                        <option value="View">View only</option>
                                        <option value="Full">View, edit and approve</option>
                                    </select>
                                </div>
                                <div class="form-group col-md-4">
                                    <label for="rReview">Access review</label>
                                    <select id="rReview" class="custom-select">
                                        <option value="30">Every 30 days</option>
                                        <option value="90">Every 90 days</option>
                                        <option value="180">Every 180 days</option>
                                    </select>
                                </div>
                                <div class="form-group col-md-4">
                                    <label>&nbsp;</label>
                                    <div class="custom-control custom-switch mt-1">
                                        <input type="checkbox" class="custom-control-input" id="rMfa">
                                        <label class="custom-control-label" for="rMfa">Holders must use SSO or MFA</label>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="tab-pane fade" id="tabPerms">
                            <p class="small text-muted mb-2">Ticking any action also gives View on that module. <i class="fas fa-shield-alt"></i> marks privileged permissions. Data access (which clients, suppliers and projects) is set per user.</p>
                            <div class="table-responsive">
                                <table class="table mini-table" id="rPerms"><thead></thead><tbody></tbody></table>
                            </div>
                            <div class="form-group mt-3 mb-0 d-none" id="rReasonGroup">
                                <label for="rReason" id="rReasonLabel">Reason for the change</label>
                                <textarea id="rReason" class="form-control" rows="2" placeholder="Shown in the Audit Log and to the users affected"></textarea>
                                <div class="invalid-feedback">A reason is needed when the change affects users.</div>
                            </div>
                        </div>
                        <div class="tab-pane fade" id="tabUsers">
                            <table class="table mini-table" id="rUsers">
                                <thead><tr><th>User</th><th>Department</th><th>From</th><th>Until</th><th>Status</th></tr></thead>
                                <tbody></tbody>
                            </table>
                        </div>
                        <div class="tab-pane fade" id="tabHistory">
                            <ul class="fin-history" id="rHistory"></ul>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-sm btn-light-custom mr-auto" id="rDeactivate"><i class="fas fa-ban"></i> Deactivate</button>
                    <button type="button" class="btn btn-sm btn-light-custom mr-auto" id="rActivate"><i class="fas fa-check"></i> Activate</button>
                    <button type="button" class="btn btn-sm btn-light-custom" id="rCopyBtn"><i class="fas fa-copy"></i> Copy</button>
                    <button type="button" class="btn btn-sm btn-light-custom" data-dismiss="modal">Cancel</button>
                    <button type="button" class="btn btn-sm btn-primary border-radius" id="rSave"><i class="fas fa-save"></i> Save</button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            var TODAY = '2026-10-19', NOW = '14:00', USER = 'You';
            /* Roles, users and reference data shared with the Users page */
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
            /* =====================================================
            PERMISSION CATALOG. Module.Action, from PRD 10.39 and 5.11. In production: GET /api/permissions
            ===================================================== */
            var ACTIONS = ['View', 'Create', 'Edit', 'Approve', 'Activate', 'Deactivate', 'Delete', 'Export', 'Configure', 'Administer'];
            var MODULES = [
                ['Dashboard', 'Dashboards', ['View']],
                ['Client', 'Clients', ['View', 'Create', 'Edit', 'Deactivate', 'Export']],
                ['Supplier', 'Suppliers', ['View', 'Create', 'Edit', 'Configure', 'Deactivate', 'Export']],
                ['Project', 'Projects', ['View', 'Create', 'Edit', 'Approve', 'Export']],
                ['Survey', 'Surveys', ['View', 'Create', 'Edit', 'Activate', 'Deactivate', 'Export']],
                ['Quota', 'Quotas', ['View', 'Edit', 'Configure']],
                ['Routing', 'Routing and allocation', ['View', 'Edit', 'Approve', 'Configure']],
                ['API.Integration', 'API integrations', ['View', 'Create', 'Edit', 'Activate', 'Deactivate']],
                ['API.Credential', 'API credentials', ['View', 'Edit', 'Administer']],
                ['API.Logs', 'API logs and replays', ['View', 'Export', 'Configure']],
                ['Traffic', 'Sessions and transactions', ['View', 'Edit', 'Export']],
                ['Quality', 'Quality and fraud', ['View', 'Approve', 'Configure', 'Export']],
                ['Report', 'Reports and exports', ['View', 'Export', 'Configure']],
                ['Finance.Revenue', 'Revenue, cost and margin', ['View', 'Export']],
                ['Finance.Reconcile', 'Reconciliation', ['View', 'Edit', 'Approve']],
                ['Finance.Invoice', 'Client invoices', ['View', 'Create', 'Approve', 'Export']],
                ['Finance.Payable', 'Supplier payables', ['View', 'Approve', 'Export']],
                ['Alert', 'Alerts and alert rules', ['View', 'Edit', 'Configure']],
                ['User', 'Users', ['View', 'Create', 'Edit', 'Deactivate', 'Administer']],
                ['Role', 'Roles and permissions', ['View', 'Edit', 'Administer']],
                ['Settings', 'API and system settings', ['View', 'Configure']],
                ['Audit', 'Audit logs', ['View', 'Export']]
            ];
            var HINTS = { 'Supplier.Configure': 'CPI, caps and redirects', 'Routing.Approve': 'allocation changes over 20%', 'API.Credential.View': 'see keys and secrets', 'API.Credential.Edit': 'rotate keys', 'API.Logs.Configure': 'replay failed calls',
                'Traffic.Edit': 'change a status', 'Quality.Approve': 'accept client rejections', 'Survey.Edit': 'includes test links', 'Alert.Edit': 'acknowledge, assign, resolve', 'Alert.Configure': 'alert rules', 'User.Administer': 'unlock, reset, certify', 'Role.Administer': 'change any role' };
            var PERMS = []; MODULES.forEach(function(m) { m[2].forEach(function(a) { PERMS.push(m[0] + '.' + a); }); });
            var PRIV_PERMS = ['API.Credential.View', 'API.Credential.Edit', 'API.Credential.Administer', 'User.Administer', 'Role.Edit', 'Role.Administer', 'Settings.Configure', 'Finance.Invoice.Approve', 'Finance.Payable.Approve', 'Audit.Export'];
            var SOD = [
                ['SOD-01', 'Who sets supplier rates should not approve what we pay them', 'Supplier.Configure', 'Finance.Payable.Approve'],
                ['SOD-02', 'Who manages a supplier should not accept rejections against it', 'Supplier.Configure', 'Quality.Approve'],
                ['SOD-03', 'Who can see API secrets should not be able to export the audit trail', 'API.Credential.View', 'Audit.Export'],
                ['SOD-04', 'Who manages roles should not also export the audit trail', 'Role.Administer', 'Audit.Export']
            ];
            function expand(spec) {
                var out = [];
                spec.split(' ').forEach(function(s) {
                    if (s === '*') { out = PERMS.slice(); return; }
                    if (s === '*.View') { PERMS.forEach(function(p) { if (/\.View$/.test(p)) { out.push(p); } }); return; }
                    if (s.slice(-2) === '.*') { var m = s.slice(0, -2); PERMS.forEach(function(p) { if (p.slice(0, p.lastIndexOf('.')) === m) { out.push(p); } }); return; }
                    if (s[0] === '-') { out = out.filter(function(p) { return p !== s.slice(1); }); return; }
                    out.push(s);
                });
                return out.filter(function(p, i) { return out.indexOf(p) === i && PERMS.indexOf(p) > -1; });
            }
            /* [name, code, type, status, spec, default finance, review days, MFA, changed [who, when], history] */
            var DEF = [
                ['System Administrator', 'SA', 'System', 'Active', '*', 'Full', 30, true, ['Vikram Nair', '2026-06-02 10:00']],
                ['API Integration Manager', 'API', 'System', 'Active', 'Dashboard.View Client.View Supplier.View Project.View Survey.View API.Integration.* API.Credential.View API.Credential.Edit API.Logs.* Traffic.View Traffic.Export Report.View Report.Export Alert.View Alert.Edit Alert.Configure Settings.View Audit.View', 'None', 90, true, ['Vikram Nair', '2026-08-11 15:20']],
                ['Project Manager', 'PM', 'System', 'Active', 'Dashboard.View Client.View Supplier.View Project.* Survey.* Quota.* Routing.View Routing.Edit API.Logs.View Traffic.View Traffic.Export Quality.View Report.View Report.Export Finance.Revenue.View Alert.View Alert.Edit', 'View', 90, false, ['Sanjay Mehta', '2026-07-14 11:00']],
                ['Supply Manager', 'SUP', 'System', 'Active', 'Dashboard.View Supplier.* Project.View Survey.View Quota.View Routing.* Traffic.View Traffic.Export Quality.View Report.View Report.Export Finance.Revenue.View Alert.View Alert.Edit', 'View', 90, false, ['Kiran Patel', '2026-09-22 09:40']],
                ['Quality Analyst', 'QUA', 'System', 'Active', 'Dashboard.View Supplier.View Survey.View Traffic.* Quality.* Report.View Report.Export Alert.View Alert.Edit', 'None', 90, false, ['Vikram Nair', '2026-05-18 14:10']],
                ['Finance User', 'FIN', 'System', 'Active', 'Dashboard.View Client.View Supplier.View Project.View Finance.Revenue.* Finance.Reconcile.* Finance.Invoice.* Finance.Payable.* Report.* Alert.View Alert.Edit Audit.View', 'Full', 90, true, ['Anita Sharma', '2026-04-06 10:30']],
                ['Client Partnership', 'CP', 'System', 'Active', 'Dashboard.View Client.View Client.Create Client.Edit Client.Export Project.View Project.Create Survey.View Report.View Report.Export Finance.Revenue.View Alert.View', 'View', 90, false, ['Kavita Iyer', '2026-03-09 16:00']],
                ['Executive Viewer', 'EXE', 'System', 'Active', '*.View -API.Credential.View -User.View -Role.View -Settings.View Report.Export Finance.Revenue.Export', 'View', 180, true, ['Kavita Iyer', '2026-03-09 16:05']],
                ['QA / UAT', 'QA', 'System', 'Active', 'Dashboard.View Survey.View Survey.Edit Quota.View API.Logs.View Alert.View', 'None', 90, false, ['Vikram Nair', '2026-09-01 10:00']],
                ['Supply Coordinator', 'SCO', 'Custom', 'Active', 'Dashboard.View Supplier.View Supplier.Edit Supplier.Export Project.View Survey.View Quota.View Routing.View Routing.Edit Traffic.View Quality.View Report.View Alert.View Alert.Edit', 'Hidden', 90, false, ['Kiran Patel', '2026-10-02 12:15']],
                ['Reconciliation Support (Temp)', 'RST', 'Custom', 'Inactive', 'Dashboard.View Client.View Project.View Finance.Reconcile.View Finance.Reconcile.Edit Report.View', 'View', 30, true, ['Anita Sharma', '2026-08-29 17:00']]
            ];
            var ROLE_LIST = DEF.map(function(d) {
                var r = { name: d[0], code: d[1], type: d[2], status: d[3], perms: expand(d[4]), finance: d[5] === 'Hidden' ? 'None' : d[5], review: d[6], mfa: d[7], changed: d[8], desc: ROLES[d[0]] || '' };
                if (r.name === 'Supply Coordinator') { r.desc = 'Day-to-day supplier traffic and allocation without changing rates or approving allocation changes.'; }
                if (r.name === 'Reconciliation Support (Temp)') { r.desc = 'Temporary help for the Q3 close. Edit reconciliation lines; no approval or invoices.'; }
                r.log = [[d[2] === 'System' ? '2023-01-09 09:00' : addDays(d[8][1].slice(0, 10), -30) + ' 09:00', d[2] === 'System' ? 'System' : d[8][0], (d[2] === 'System' ? 'System role created' : 'Created') + ' with ' + r.perms.length + ' permissions']];
                if (r.code === 'API') { r.log.push(['2026-08-11 15:20', 'Vikram Nair', 'Added Alert.Configure. Reason: integration team now owns API alert rules.']); }
                if (r.code === 'SUP') { r.log.push(['2026-09-22 09:40', 'Kiran Patel', 'Added Routing.Approve. Reason: supply owners approve allocation changes over 20%.']); }
                if (r.code === 'QA') { r.log.push(['2026-09-01 10:00', 'Vikram Nair', 'Removed Traffic.View. Reason: QA should not see live respondent data.']); }
                if (r.code === 'RST') { r.log.push(['2026-08-29 17:00', 'Anita Sharma', 'Deactivated. Reason: Q3 close finished; no users left in the role.']); }
                if (r.code !== 'API' && r.code !== 'SUP' && r.code !== 'QA' && r.code !== 'RST' && d[2] === 'System') { r.log.push([d[8][1], d[8][0], 'Reviewed role permissions; no change']); }
                return r;
            });
            var USERS = RAW.map(function(r) { return { id: r[0], name: r[1], dept: r[3], roles: r[6], status: r[7] }; });

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function shortDay(s) { return s.slice(0, 4) === TODAY.slice(0, 4) ? fmtDay(s).replace(/, \d{4}$/, '') : fmtDay(s); }
            function stamp(ts) { var d = ts.slice(0, 10); return (d === TODAY ? 'Today' : shortDay(d)) + ', ' + ts.slice(11); }
            function addDays(d, n) { var x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
            function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
            function nowStamp() { return TODAY + ' ' + NOW; }
            function badge(cls, text) { return '<span class="status-badge ' + cls + '">' + text + '</span>'; }
            function byName(n) { return ROLE_LIST.filter(function(r) { return r.name === n; })[0]; }
            function moduleOf(p) { return p.slice(0, p.lastIndexOf('.')); }
            function actionOf(p) { return p.slice(p.lastIndexOf('.') + 1); }
            function privIcon(p) { return PRIV_PERMS.indexOf(p) > -1 ? ' <i class="fas fa-shield-alt text-muted" title="Privileged"></i>' : ''; }
            function live(ur) { return ur[1] <= TODAY && (!ur[2] || ur[2] >= TODAY); }
            function holders(role, all) { return USERS.filter(function(u) { return (all || u.status !== 'Inactive') && u.roles.some(function(ur) { return ur[0] === role.name && (all || live(ur)); }); }); }
            function userPerms(u) { var out = {}; u.roles.filter(live).forEach(function(ur) { var r = byName(ur[0]); if (r && r.status === 'Active') { r.perms.forEach(function(p) { out[p] = (out[p] || []).concat(r.name); }); } }); return out; }
            function isAdmin(u) { return u.roles.some(function(ur) { return ur[0] === 'System Administrator' && live(ur); }); }
            function sodHits(rule) {
                var roles = ROLE_LIST.filter(function(r) { return r.name !== 'System Administrator' && r.perms.indexOf(rule[2]) > -1 && r.perms.indexOf(rule[3]) > -1; });
                var users = USERS.filter(function(u) { if (u.status === 'Inactive' || isAdmin(u)) { return false; } var up = userPerms(u); return up[rule[2]] && up[rule[3]]; }).map(function(u) { var up = userPerms(u); return { u: u, via: [up[rule[2]], up[rule[3]]] }; });
                return { roles: roles, users: users };
            }
            $('#dataStamp').text('What each role can do across HBG Connect. Data to ' + fmtDay(TODAY) + ', ' + NOW + '.');
            MODULES.forEach(function(m) { $('#moduleFilter').append(new Option(m[1], m[0])); });

            /* =====================================================
            SUMMARY
            ===================================================== */
            function renderSummary() {
                var sys = ROLE_LIST.filter(function(r) { return r.type === 'System'; }).length, inact = ROLE_LIST.filter(function(r) { return r.status === 'Inactive'; }).length;
                $('#sumRoles').text(ROLE_LIST.length); $('#sumRolesSub').text(sys + ' system · ' + (ROLE_LIST.length - sys) + ' custom · ' + inact + ' inactive');
                $('#sumPerms').text(PERMS.length); $('#sumPermsSub').text('across ' + MODULES.length + ' modules · ' + PRIV_PERMS.length + ' privileged');
                var priv = USERS.filter(function(u) { if (u.status === 'Inactive') { return false; } var up = userPerms(u); return PRIV_PERMS.some(function(p) { return up[p]; }); });
                $('#sumPriv').text(priv.length); $('#sumPrivSub').text(priv.filter(isAdmin).length + ' System Administrators · of ' + USERS.filter(function(u) { return u.status !== 'Inactive'; }).length + ' users');
                var users = {}, roles = {};
                SOD.forEach(function(s) { var h = sodHits(s); h.users.forEach(function(x) { users[x.u.id] = 1; }); h.roles.forEach(function(r) { roles[r.name] = 1; }); });
                $('#sumSod').text(Object.keys(users).length); $('#sumSodSub').text(Object.keys(users).length || Object.keys(roles).length ? plural(Object.keys(users).length, 'user') + ' · ' + plural(Object.keys(roles).length, 'role') + ' break a rule' : 'no rule broken');
            }

            /* =====================================================
            ROLES TABLE
            ===================================================== */
            var table = $('#roleTable').DataTable({
                data: ROLE_LIST,
                pageLength: 10,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[1, 'asc']],
                columns: [
                    { data: 'name', render: function(d, t, r) { return t === 'display' ? '<div class="fin-name clickable js-open">' + esc(d) + '</div><div class="sub-value">' + esc(r.desc) + '</div>' : d + ' ' + r.desc + ' ' + r.perms.join(' '); } },
                    { data: 'type', render: function(d, t) { return t === 'display' ? '<div class="small">' + d + '</div><div class="sub-value">' + (d === 'System' ? 'cannot be renamed' : 'made by HBG') + '</div>' : d; } },
                    { data: 'name', className: 'num', render: function(d, t, r) { var n = holders(r).length; return t === 'display' ? (n ? '<a href="users.php?role=' + encodeURIComponent(d) + '">' + n + '</a>' : '0') : n; } },
                    { data: 'perms', render: function(d, t, r) {
                        if (t !== 'display') { return d.length; }
                        var mods = MODULES.filter(function(m) { return d.some(function(p) { return moduleOf(p) === m[0]; }); }).length, priv = d.filter(function(p) { return PRIV_PERMS.indexOf(p) > -1; }).length;
                        return '<div class="small">' + d.length + ' of ' + PERMS.length + '</div><div class="sub-value">' + mods + ' modules' + (priv ? ' · ' + priv + ' privileged' : '') + '</div>'; } },
                    { data: 'changed', render: function(d, t) { return t === 'display' ? '<div class="small">' + stamp(d[1]) + '</div><div class="sub-value">' + esc(d[0]) + '</div>' : d[1]; } },
                    { data: 'status', render: function(d, t, r) { return t === 'display' ? badge(d === 'Active' ? 'survey-live' : 'survey-archived', d) + '<div class="sub-value">' + (r.mfa ? 'SSO or MFA · ' : '') + 'review ' + r.review + ' d</div>' : d; } },
                    { data: 'name', orderable: false, searchable: false, render: function(d, t, r) {
                        if (t !== 'display') { return ''; }
                        var items = '<button type="button" class="dropdown-item js-act" data-act="view"><i class="fas fa-eye"></i> View</button>';
                        if (d !== 'System Administrator') { items += '<button type="button" class="dropdown-item js-act" data-act="perms"><i class="fas fa-key"></i> Edit Permissions</button>'; }
                        items += '<button type="button" class="dropdown-item js-act" data-act="copy"><i class="fas fa-copy"></i> Copy</button>';
                        if (r.type === 'Custom') { items += r.status === 'Active' ? '<button type="button" class="dropdown-item js-act" data-act="deactivate"><i class="fas fa-ban"></i> Deactivate</button>' : '<button type="button" class="dropdown-item js-act" data-act="activate"><i class="fas fa-check"></i> Activate</button>'; }
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' + items + '</div></div>'; } }
                ],
                dom: 'rt',
                language: { zeroRecords: 'No roles match the selected filters.' }
            });
            $.fn.dataTable.ext.search.push(function(settings, data, index, r) {
                if (settings.nTable.id !== 'roleTable') { return true; }
                var ty = $('#typeFilter').val(), st = $('#statusFilter').val();
                return (!ty || r.type === ty) && (!st || r.status === st);
            });
            var timer;
            $('#roleSearch').on('input', function() { clearTimeout(timer); var v = this.value; timer = setTimeout(function() { table.search(v).draw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#roleSearch').val()).draw(); });
            $('#typeFilter, #statusFilter').on('change', function() { table.draw(); });
            $('#resetFilters').on('click', function() { $('#typeFilter, #statusFilter, #roleSearch').val(''); table.search('').draw(); });
            function redraw() { table.rows().invalidate(); table.draw(false); renderSummary(); renderMatrix(); renderSod(); }

            /* =====================================================
            MATRIX
            ===================================================== */
            function renderMatrix() {
                var roles = ROLE_LIST.filter(function(r) { return r.status === 'Active'; }), mod = $('#moduleFilter').val(), priv = $('#privOnly').is(':checked');
                $('#matrix thead').html('<tr><th>Permission</th>' + roles.map(function(r) { return '<th class="text-center clickable js-col" data-role="' + esc(r.name) + '" title="' + esc(r.name) + '">' + r.code + '</th>'; }).join('') + '</tr>');
                var html = '';
                MODULES.forEach(function(m) {
                    if (mod && m[0] !== mod) { return; }
                    var perms = m[2].map(function(a) { return m[0] + '.' + a; }).filter(function(p) { return !priv || PRIV_PERMS.indexOf(p) > -1; });
                    if (!perms.length) { return; }
                    html += '<tr><td colspan="' + (roles.length + 1) + '" class="section-subtitle font-weight-bold">' + esc(m[1]) + '</td></tr>';
                    perms.forEach(function(p) {
                        html += '<tr><td><span class="small">' + p + privIcon(p) + '</span>' + (HINTS[p] ? '<span class="sub-value">' + HINTS[p] + '</span>' : '') + '</td>' + roles.map(function(r) {
                            var on = r.perms.indexOf(p) > -1;
                            return '<td class="text-center clickable js-cell" data-role="' + esc(r.name) + '">' + (on ? '<i class="fas fa-check text-success"></i>' : '<span class="text-muted">·</span>') + '</td>';
                        }).join('') + '</tr>';
                    });
                });
                $('#matrix tbody').html(html);
                $('#matrixSub').text('Active roles: ' + roles.map(function(r) { return r.code + ' ' + r.name; }).join(', ') + '. Select a column or tick to edit that role.');
            }
            $('#moduleFilter, #privOnly').on('change', renderMatrix);
            $('#matrix').on('click', '.js-cell, .js-col', function() { var r = byName($(this).data('role')); openRole(r, r.name === 'System Administrator' ? 'tabDetails' : 'tabPerms'); });
            $('#exportMatrix').on('click', function() {
                var rows = [['Permission', 'Module', 'Privileged'].concat(ROLE_LIST.map(function(r) { return r.name + (r.status === 'Inactive' ? ' (inactive)' : ''); }))];
                PERMS.forEach(function(p) { rows.push([p, moduleOf(p), PRIV_PERMS.indexOf(p) > -1 ? 'Yes' : 'No'].concat(ROLE_LIST.map(function(r) { return r.perms.indexOf(p) > -1 ? 'Yes' : ''; }))); });
                download(rows, 'hbg-permission-matrix-' + TODAY + '.csv');
            });
            $('#exportCsv').on('click', function() {
                var rows = [['Role', 'Type', 'Status', 'Description', 'Users', 'Permissions', 'Default Financial Data', 'Review Days', 'SSO or MFA Required', 'Last Changed', 'Changed By']];
                ROLE_LIST.forEach(function(r) { rows.push([r.name, r.type, r.status, r.desc, holders(r).length, r.perms.join('; '), FINANCE[r.finance], r.review, r.mfa ? 'Yes' : 'No', r.changed[1], r.changed[0]]); });
                download(rows, 'hbg-roles-' + TODAY + '.csv');
            });
            function download(rows, name) {
                var url = URL.createObjectURL(new Blob([rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n')], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a'); link.href = url; link.download = name;
                document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
            }

            /* =====================================================
            SEPARATION OF DUTIES
            ===================================================== */
            function renderSod() {
                $('#sodTable tbody').html(SOD.map(function(s) {
                    var h = sodHits(s);
                    var roles = h.roles.length ? h.roles.map(function(r) { return '<a href="#" class="js-role" data-role="' + esc(r.name) + '">' + esc(r.name) + '</a>'; }).join(', ') : '<div class="text-muted">None</div>';
                    var users = h.users.length ? h.users.map(function(x) { return '<a href="users.php?id=' + x.u.id + '">' + esc(x.u.name) + '</a><div class="sub-value">' + esc(x.via[0].join(', ')) + (x.via[0].join() === x.via[1].join() ? '' : ' + ' + esc(x.via[1].join(', '))) + '</div>'; }).join('') : '<div class="text-muted small">None</div>';
                    return '<tr><td><div class="fin-name">' + esc(s[1]) + '</div><div class="sub-value">' + s[0] + '</div></td><td><div class="small">' + s[2] + '<br>' + s[3] + '</div></td><td class="small">' + roles + '</td><td class="small">' + users +
                        (h.users.length ? '' : '') + '</td></tr>';
                }).join(''));
            }
            $('#sodTable').on('click', '.js-role', function(e) { e.preventDefault(); openRole(byName($(this).data('role')), 'tabPerms'); });

            /* =====================================================
            ROLE MODAL
            ===================================================== */
            var editing = null, draft = [];
            function renderPermEditor(locked) {
                $('#rPerms thead').html('<tr><th>Module</th>' + ACTIONS.map(function(a) { return '<th class="text-center">' + a + '</th>'; }).join('') + '</tr>');
                $('#rPerms tbody').html(MODULES.map(function(m, mi) {
                    return '<tr data-mod="' + m[0] + '"><td><span class="fin-name clickable js-mod">' + esc(m[1]) + '</span><span class="sub-value">' + m[0] + '</span></td>' + ACTIONS.map(function(a, ai) {
                        if (m[2].indexOf(a) < 0) { return '<td class="text-center text-muted">-</td>'; }
                        var p = m[0] + '.' + a, id = 'rp-' + mi + '-' + ai;
                        return '<td class="text-center" title="' + p + (HINTS[p] ? ': ' + HINTS[p] : '') + '"><div class="custom-control custom-checkbox d-inline-block"><input type="checkbox" class="custom-control-input js-perm" id="' + id + '" data-perm="' + p + '"' + (draft.indexOf(p) > -1 ? ' checked' : '') + (locked ? ' disabled' : '') + '><label class="custom-control-label" for="' + id + '"></label></div>' + (PRIV_PERMS.indexOf(p) > -1 ? '<i class="fas fa-shield-alt text-muted small"></i>' : '') + '</td>';
                    }).join('') + '</tr>';
                }).join(''));
                permCount();
            }
            function readPerms() { return $('#rPerms .js-perm:checked').map(function() { return $(this).data('perm'); }).get(); }
            function permCount() { var n = $('#rPerms .js-perm:checked').length; $('#rPermCount').text('(' + n + ')'); showReason(); }
            function showReason() {
                if (!editing || !editing.name || editing.isNew) { $('#rReasonGroup').addClass('d-none'); return; }
                var now = readPerms(), changed = now.length !== editing.perms.length || now.some(function(p) { return editing.perms.indexOf(p) < 0; });
                var n = holders(editing).length;
                $('#rReasonGroup').toggleClass('d-none', !changed);
                $('#rReasonLabel').text('Reason for the change' + (n ? ' (affects ' + n + ' user' + (n === 1 ? '' : 's') + ')' : ''));
            }
            $('#rPerms').on('change', '.js-perm', function() {
                var p = $(this).data('perm'), row = $(this).closest('tr');
                if (this.checked && actionOf(p) !== 'View') { row.find('.js-perm[data-perm$=".View"]').prop('checked', true); }
                if (!this.checked && actionOf(p) === 'View') { row.find('.js-perm').prop('checked', false); }
                permCount();
            });
            $('#rPerms').on('click', '.js-mod', function() {
                var boxes = $(this).closest('tr').find('.js-perm:not(:disabled)'), on = boxes.filter(':checked').length < boxes.length;
                boxes.prop('checked', on); permCount();
            });
            function openRole(r, tab) {
                editing = r; draft = r.perms.slice();
                var isNew = !!r.isNew, sa = r.name === 'System Administrator';
                $('#rErrors, #rLocked').addClass('d-none'); $('#roleModal .is-invalid').removeClass('is-invalid'); $('#rReason').val('');
                $('#rTitle').text(isNew ? 'Create Role' : r.name);
                $('#rSub').html(isNew ? 'A custom role. Assign it to users from the Users page.' : r.type + ' role · ' + badge(r.status === 'Active' ? 'survey-live' : 'survey-archived', r.status) + ' · ' + holders(r).length + ' users · ' + r.perms.length + ' permissions');
                $('#rName').val(r.name).prop('disabled', r.type === 'System');
                $('#rDesc').val(r.desc); $('#rFinance').val(r.finance); $('#rReview').val(String(r.review)); $('#rMfa').prop('checked', r.mfa).prop('disabled', sa);
                $('#rCopyGroup').toggle(isNew);
                $('#rCopy').html('<option value="">Nothing (no permissions)</option>' + ROLE_LIST.map(function(x) { return '<option' + (x.name === r.copiedFrom ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join(''));
                if (sa) { $('#rLocked').html('System Administrator always has every permission, so it cannot be edited here. Changes to who holds it are made on the <a href="users.php?role=System%20Administrator">Users</a> page.').removeClass('d-none'); }
                if (r.name === 'Executive Viewer') { $('#rLocked').text('Executive Viewer is read-only: it can only hold View and Export permissions.').removeClass('d-none'); }
                renderPermEditor(sa);
                var users = holders(r, true);
                $('#rUsers tbody').html(users.length ? users.map(function(u) {
                    var ur = u.roles.filter(function(x) { return x[0] === r.name; })[0];
                    return '<tr><td><a href="users.php?id=' + u.id + '">' + esc(u.name) + '</a></td><td>' + esc(u.dept) + '</td><td>' + shortDay(ur[1]) + '</td><td>' + (ur[2] ? shortDay(ur[2]) : '-') + '</td><td>' + badge(STATUS_CLASS[u.status], u.status) + '</td></tr>';
                }).join('') : '<tr><td colspan="5" class="text-muted">Nobody holds this role.</td></tr>');
                $('#tabUsersLink, #tabHistoryLink').closest('li').toggle(!isNew);
                $('#rHistory').html((r.log || []).slice().reverse().map(function(l) { return '<li>' + esc(l[2]) + '<span class="fh-meta">' + esc(l[1]) + ' · ' + stamp(l[0]) + '</span></li>'; }).join(''));
                $('#rSave').toggle(!sa).html('<i class="fas fa-save"></i> ' + (isNew ? 'Create Role' : 'Save'));
                $('#rCopyBtn').toggle(!isNew);
                $('#rDeactivate').toggle(!isNew && r.type === 'Custom' && r.status === 'Active'); $('#rActivate').toggle(!isNew && r.status === 'Inactive');
                $('#rTabs a[href="#' + (tab || 'tabDetails') + '"]').tab('show');
                $('#roleModal').modal('show');
            }
            $('#rCopy').on('change', function() { var src = byName(this.value); draft = src ? src.perms.slice() : []; renderPermEditor(false); if (src && !$('#rDesc').val()) { $('#rDesc').val('Based on ' + src.name + '. '); } $('#rFinance').val(src ? src.finance : 'None'); });
            function newRole(from) { return { isNew: true, name: from ? 'Copy of ' + from.name : '', type: 'Custom', status: 'Active', perms: from ? from.perms.slice() : [], finance: from ? from.finance : 'None', review: from ? from.review : 90, mfa: from ? from.mfa : false, desc: from ? from.desc : '', copiedFrom: from ? from.name : '' }; }
            $('#addRole').on('click', function() { openRole(newRole()); });
            $('#rCopyBtn').on('click', function() { var src = editing; $('#roleModal').one('hidden.bs.modal', function() { openRole(newRole(src)); }).modal('hide'); });

            /* Save. The server checks the same rules on POST /api/roles and PUT /api/roles/{id}, and writes the change to the Audit Log */
            $('#rSave').on('click', function() {
                var r = editing, name = $.trim($('#rName').val()), perms = readPerms(), errs = [], reason = $.trim($('#rReason').val());
                $('#roleModal .is-invalid').removeClass('is-invalid');
                if (!name) { errs.push('Enter a role name.'); $('#rName').addClass('is-invalid'); $('#rNameMsg').text('Enter a name.'); }
                else if (ROLE_LIST.some(function(x) { return x !== r && x.name.toLowerCase() === name.toLowerCase(); })) { errs.push('Another role already has this name.'); $('#rName').addClass('is-invalid'); $('#rNameMsg').text('Already used.'); }
                if (!perms.length) { errs.push('Give the role at least one permission.'); }
                if (r.name === 'Executive Viewer' && perms.some(function(p) { return ['View', 'Export'].indexOf(actionOf(p)) < 0; })) { errs.push('Executive Viewer can only hold View and Export permissions.'); }
                if (perms.some(function(p) { return /^(User|Role)\.Administer$/.test(p); }) && r.name !== 'System Administrator') { errs.push('User.Administer and Role.Administer are kept for System Administrator.'); }
                if (perms.some(function(p) { return PRIV_PERMS.indexOf(p) > -1; }) && !$('#rMfa').is(':checked')) { errs.push('A role with privileged permissions must require SSO or MFA.'); }
                if ($('#rFinance').val() === 'None' && perms.some(function(p) { return /^Finance\./.test(p) && actionOf(p) !== 'View'; })) { errs.push('A role that can change financial data cannot default to hiding it.'); }
                var added = perms.filter(function(p) { return r.perms.indexOf(p) < 0; }), removed = r.perms.filter(function(p) { return perms.indexOf(p) < 0; });
                if (!r.isNew && (added.length || removed.length) && holders(r).length && !reason) { errs.push('Give a reason: the change affects ' + holders(r).length + ' users.'); $('#rReason').addClass('is-invalid'); }
                var sod = SOD.filter(function(s) { return perms.indexOf(s[2]) > -1 && perms.indexOf(s[3]) > -1 && (r.perms.indexOf(s[2]) < 0 || r.perms.indexOf(s[3]) < 0); });
                if (sod.length) { errs.push('This would break ' + sod.map(function(s) { return s[0] + ' (' + s[2] + ' with ' + s[3] + ')'; }).join(', ') + '. Remove one of the pair.'); }
                if (errs.length) { $('#rErrors').html(errs.map(esc).join('<br>')).removeClass('d-none'); return; }
                var parts = [];
                if (r.isNew) {
                    delete r.isNew; r.code = name.split(/\s+/).map(function(w) { return w[0]; }).join('').toUpperCase().slice(0, 3); r.log = [];
                    parts.push('Created' + (r.copiedFrom ? ' as a copy of ' + r.copiedFrom : '') + ' with ' + perms.length + ' permissions');
                } else {
                    if (added.length) { parts.push('Added ' + added.join(', ')); }
                    if (removed.length) { parts.push('Removed ' + removed.join(', ')); }
                    if (r.desc !== $.trim($('#rDesc').val()) || r.finance !== $('#rFinance').val() || String(r.review) !== $('#rReview').val() || r.mfa !== $('#rMfa').is(':checked') || r.name !== name) { parts.push('Updated role details'); }
                }
                r.name = name; r.perms = perms; r.desc = $.trim($('#rDesc').val()); r.finance = $('#rFinance').val(); r.review = +$('#rReview').val(); r.mfa = $('#rMfa').is(':checked'); r.changed = [USER, nowStamp()];
                if (ROLE_LIST.indexOf(r) < 0) { ROLE_LIST.push(r); table.row.add(r); }
                if (parts.length) { r.log.push([nowStamp(), USER, parts.join('. ') + (reason ? '. Reason: ' + reason : '') + (holders(r).length && (added.length || removed.length) ? '. ' + holders(r).length + ' users notified.' : '')]); }
                $('#roleModal').modal('hide'); redraw();
            });
            function setStatus(r, st) {
                if (st === 'Inactive' && holders(r).length) {
                    openRole(r, 'tabUsers');
                    $('#rErrors').html('Move the ' + holders(r).length + ' users off this role before deactivating it. <a href="users.php?role=' + encodeURIComponent(r.name) + '">Open them in Users</a>').removeClass('d-none');
                    return;
                }
                r.status = st; r.changed = [USER, nowStamp()]; r.log.push([nowStamp(), USER, st === 'Active' ? 'Activated' : 'Deactivated. Users can no longer be given this role.']);
                $('#roleModal').modal('hide'); redraw();
            }
            $('#rDeactivate').on('click', function() { setStatus(editing, 'Inactive'); });
            $('#rActivate').on('click', function() { setStatus(editing, 'Active'); });
            $('#roleTable').on('click', '.js-open', function() { openRole(table.row($(this).closest('tr')).data()); });
            $('#roleTable').on('click', '.js-act', function() {
                var r = table.row($(this).closest('tr')).data(), a = $(this).data('act');
                if (a === 'view') { openRole(r); } else if (a === 'perms') { openRole(r, 'tabPerms'); } else if (a === 'copy') { openRole(newRole(r)); }
                else { setStatus(r, a === 'activate' ? 'Active' : 'Inactive'); }
            });

            /* Deep links: ?role=Finance%20User opens it, ?module=Finance.Invoice filters the matrix, ?privileged=1, ?new=1 */
            var params = new URLSearchParams(window.location.search);
            if (MODULES.some(function(m) { return m[0] === params.get('module'); })) { $('#moduleFilter').val(params.get('module')); }
            if (params.get('privileged')) { $('#privOnly').prop('checked', true); }
            redraw();
            if (byName(params.get('role'))) { openRole(byName(params.get('role'))); } else if (params.get('new')) { openRole(newRole()); }
        });
    </script>

<?php include("../footer.php") ?>
