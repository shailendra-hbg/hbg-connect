<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list admin-orgs">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-building"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Organizations</h6>
                            <div class="client-meta" id="dataStamp"></div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <button id="exportCsv" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-file-csv"></i> CSV
                        </button>
                        <button id="addOrg" class="btn btn-primary border-radius btn-sm"><i class="fas fa-plus"></i> Add Organization</button>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-filter="status:Active">
                        <div class="card-body p-0">
                            <div class="summary-label"> Active Organizations </div>
                            <div class="summary-value" id="sumOrgs"> 0 </div>
                            <div class="summary-change" id="sumOrgsSub"></div>
                            <div class="summary-icon green"><i class="fas fa-building"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-filter="status:Onboarding">
                        <div class="card-body p-0">
                            <div class="summary-label"> In Onboarding </div>
                            <div class="summary-value" id="sumOnb"> 0 </div>
                            <div class="summary-change" id="sumOnbSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-tasks"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-filter="check:agreement">
                        <div class="card-body p-0">
                            <div class="summary-label"> Agreements to Renew </div>
                            <div class="summary-value" id="sumAgr"> 0 </div>
                            <div class="summary-change" id="sumAgrSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-file-signature"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card clickable" data-filter="check:contacts">
                        <div class="card-body p-0">
                            <div class="summary-label"> Missing Contacts </div>
                            <div class="summary-value" id="sumCon"> 0 </div>
                            <div class="summary-change" id="sumConSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-address-card"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- DIRECTORY -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"> <i class="fas fa-building"></i> </div>
                        <div>
                            <h3 class="card-title">Organization Directory</h3>
                            <div class="section-subtitle">Every client and supplier organization: legal details, contacts, agreements and onboarding</div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="orgSearch" class="form-control" placeholder="Name, legal name, ID, contact...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="relFilter" class="custom-select">
                                <option value=""> Clients and Suppliers </option>
                                <option value="Client">Clients</option>
                                <option value="Supplier">Suppliers</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="regionFilter" class="custom-select"><option value=""> All Regions </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="statusFilter" class="custom-select">
                                <option value="current">Active, Onboarding and Suspended</option>
                                <option>Active</option>
                                <option>Onboarding</option>
                                <option>Suspended</option>
                                <option>Inactive</option>
                                <option value="">All organizations</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="checkFilter" class="custom-select">
                                <option value=""> Any Agreement and Contacts </option>
                                <option value="agreement">Agreement expired or expiring</option>
                                <option value="contacts">Required contact missing</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-6">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="orgTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th>Organization</th>
                                <th>Relationship</th>
                                <th>Country</th>
                                <th>Account Owner</th>
                                <th>Contacts</th>
                                <th>Agreement</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>

            <!-- CONTRACTING ENTITIES -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon primary"> <i class="fas fa-landmark"></i> </div>
                        <div>
                            <h3 class="card-title">HBG Contracting Entities</h3>
                            <div class="section-subtitle">The HBG company that signs the agreement, invoices the client or pays the supplier</div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="entityTable" class="table custom-table fin-table mb-0">
                        <thead>
                            <tr>
                                <th>Entity</th>
                                <th>Country</th>
                                <th>Tax ID</th>
                                <th>Currency</th>
                                <th class="num">Clients</th>
                                <th class="num">Suppliers</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        ORGANIZATION MODAL: profile, contacts, onboarding, documents, history
    ========================================================= -->
    <div class="modal fade" id="orgModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-xl">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="oTitle">Organization</h5>
                        <small class="text-muted" id="oSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="alert alert-danger small py-2 d-none" id="oErrors"></div>
                    <ul class="nav nav-tabs mb-3" id="oTabs">
                        <li class="nav-item"><a class="nav-link active" data-toggle="tab" href="#tabProfile">Profile</a></li>
                        <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabContacts">Contacts <span id="oConCount"></span></a></li>
                        <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabOnboarding">Onboarding</a></li>
                        <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabDocs">Agreements &amp; Documents</a></li>
                        <li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tabHistory" id="tabHistoryLink">History</a></li>
                    </ul>
                    <div class="tab-content">
                        <div class="tab-pane fade show active" id="tabProfile">
                            <div class="form-row">
                                <div class="form-group col-md-4">
                                    <label for="oName">Display name</label>
                                    <input id="oName" class="form-control" maxlength="80">
                                    <div class="invalid-feedback">Enter a display name.</div>
                                </div>
                                <div class="form-group col-md-4">
                                    <label for="oLegal">Legal name</label>
                                    <input id="oLegal" class="form-control" maxlength="120">
                                    <div class="invalid-feedback" id="oLegalMsg">Enter the registered legal name.</div>
                                </div>
                                <div class="form-group col-md-4">
                                    <label for="oTax">Tax / VAT ID</label>
                                    <input id="oTax" class="form-control" maxlength="40">
                                    <div class="invalid-feedback" id="oTaxMsg"></div>
                                </div>
                                <div class="form-group col-md-4">
                                    <label>Relationship</label>
                                    <div class="custom-control custom-checkbox">
                                        <input type="checkbox" class="custom-control-input" id="oIsClient">
                                        <label class="custom-control-label" for="oIsClient">Client (sends survey demand)</label>
                                    </div>
                                    <div class="custom-control custom-checkbox">
                                        <input type="checkbox" class="custom-control-input" id="oIsSupplier">
                                        <label class="custom-control-label" for="oIsSupplier">Supplier (sends respondents)</label>
                                    </div>
                                </div>
                                <div class="form-group col-md-4">
                                    <label for="oClientType">Client type</label>
                                    <select id="oClientType" class="custom-select"></select>
                                </div>
                                <div class="form-group col-md-4">
                                    <label for="oSupType">Supplier type</label>
                                    <select id="oSupType" class="custom-select"></select>
                                </div>
                                <div class="form-group col-md-3">
                                    <label for="oCountry">Country</label>
                                    <select id="oCountry" class="custom-select"></select>
                                </div>
                                <div class="form-group col-md-3">
                                    <label for="oCurrency">Currency</label>
                                    <select id="oCurrency" class="custom-select"><option>USD</option><option>EUR</option><option>GBP</option><option>INR</option></select>
                                </div>
                                <div class="form-group col-md-3">
                                    <label for="oTerms">Payment terms</label>
                                    <select id="oTerms" class="custom-select"><option>Net 30</option><option>Net 45</option><option>Net 60</option><option>Net 90</option></select>
                                </div>
                                <div class="form-group col-md-3">
                                    <label for="oEntity">HBG contracting entity</label>
                                    <select id="oEntity" class="custom-select"></select>
                                </div>
                                <div class="form-group col-md-4">
                                    <label for="oWebsite">Website</label>
                                    <input id="oWebsite" class="form-control" maxlength="120" placeholder="https://">
                                    <div class="invalid-feedback">Start with https://</div>
                                </div>
                                <div class="form-group col-md-4">
                                    <label for="oOwner">Account owner</label>
                                    <select id="oOwner" class="custom-select"></select>
                                </div>
                                <div class="form-group col-md-4">
                                    <label for="oApi">API</label>
                                    <select id="oApi" class="custom-select">
                                        <option value="yes">Connected by API</option>
                                        <option value="no">No API (manual or links only)</option>
                                    </select>
                                </div>
                                <div class="form-group col-12 mb-0">
                                    <label for="oAddress">Registered address</label>
                                    <input id="oAddress" class="form-control" maxlength="200">
                                </div>
                            </div>
                            <div class="detail-grid mt-3" id="oLinks"></div>
                        </div>
                        <div class="tab-pane fade" id="tabContacts">
                            <p class="small text-muted mb-2" id="oConHelp"></p>
                            <table class="table mini-table" id="oContacts">
                                <thead><tr><th>Name</th><th>Type</th><th>Email</th><th>Phone</th><th>Primary</th><th>Status</th><th></th></tr></thead>
                                <tbody></tbody>
                            </table>
                            <div class="form-row align-items-end" id="conForm">
                                <div class="form-group col-md-2 mb-2"><label for="cName" class="small">Name</label><input id="cName" class="form-control form-control-sm"></div>
                                <div class="form-group col-md-2 mb-2"><label for="cTitle" class="small">Job title</label><input id="cTitle" class="form-control form-control-sm"></div>
                                <div class="form-group col-md-2 mb-2"><label for="cType" class="small">Type</label><select id="cType" class="custom-select custom-select-sm"></select></div>
                                <div class="form-group col-md-2 mb-2"><label for="cEmail" class="small">Email</label><input id="cEmail" type="email" class="form-control form-control-sm"></div>
                                <div class="form-group col-md-2 mb-2"><label for="cPhone" class="small">Phone</label><input id="cPhone" class="form-control form-control-sm"></div>
                                <div class="form-group col-md-1 mb-2">
                                    <div class="custom-control custom-checkbox small"><input type="checkbox" class="custom-control-input" id="cPrimary"><label class="custom-control-label" for="cPrimary">Primary</label></div>
                                </div>
                                <div class="form-group col-md-1 mb-2"><button type="button" class="btn btn-primary border-radius btn-sm btn-block" id="cAdd"><i class="fas fa-plus"></i></button></div>
                                <div class="col-12 small text-danger d-none" id="cError"></div>
                            </div>
                        </div>
                        <div class="tab-pane fade" id="tabOnboarding">
                            <p class="small text-muted mb-2">Steps are completed in order. The last step makes the organization Active, and needs a signed agreement and the required contacts.</p>
                            <table class="table mini-table" id="oSteps">
                                <thead><tr><th>Step</th><th>Status</th><th>Done By</th><th>Note</th><th></th></tr></thead>
                                <tbody></tbody>
                            </table>
                            <div class="form-group mb-0">
                                <label for="oStepNote" class="small">Note for the next step</label>
                                <input id="oStepNote" class="form-control form-control-sm" maxlength="200" placeholder="What was checked, document reference, approver...">
                            </div>
                        </div>
                        <div class="tab-pane fade" id="tabDocs">
                            <table class="table mini-table" id="oDocs">
                                <thead><tr><th>Document</th><th>Reference</th><th>Signed</th><th>Expires</th><th>Status</th><th></th></tr></thead>
                                <tbody></tbody>
                            </table>
                            <div class="form-row align-items-end" id="docForm">
                                <div class="form-group col-md-3 mb-2"><label for="dType" class="small">Type</label><select id="dType" class="custom-select custom-select-sm"></select></div>
                                <div class="form-group col-md-3 mb-2"><label for="dRef" class="small">Reference or file name</label><input id="dRef" class="form-control form-control-sm"></div>
                                <div class="form-group col-md-2 mb-2"><label for="dSigned" class="small">Signed</label><input id="dSigned" type="date" class="form-control form-control-sm"></div>
                                <div class="form-group col-md-2 mb-2"><label for="dExpires" class="small">Expires</label><input id="dExpires" type="date" class="form-control form-control-sm"></div>
                                <div class="form-group col-md-2 mb-2"><button type="button" class="btn btn-primary border-radius btn-sm btn-block" id="dAdd"><i class="fas fa-plus"></i> Add</button></div>
                                <div class="col-12 small text-danger d-none" id="dError"></div>
                            </div>
                        </div>
                        <div class="tab-pane fade" id="tabHistory">
                            <ul class="fin-history" id="oHistory"></ul>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-sm btn-light-custom mr-auto" id="oSuspend"><i class="fas fa-pause-circle"></i> Suspend</button>
                    <button type="button" class="btn btn-sm btn-light-custom mr-auto" id="oReactivate"><i class="fas fa-play-circle"></i> Reactivate</button>
                    <button type="button" class="btn btn-sm btn-light-custom" id="oDeactivate"><i class="fas fa-ban"></i> Deactivate</button>
                    <button type="button" class="btn btn-sm btn-light-custom" data-dismiss="modal">Cancel</button>
                    <button type="button" class="btn btn-sm btn-primary border-radius" id="oSave"><i class="fas fa-save"></i> Save</button>
                </div>
            </div>
        </div>
    </div>

    <!-- STATUS CHANGE: suspend or deactivate -->
    <div class="modal fade" id="statusModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="sTitle">Suspend</h5>
                        <small class="text-muted" id="sSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="alert alert-danger small py-2 d-none" id="sErrors"></div>
                    <p class="small" id="sText"></p>
                    <ul class="fin-history mb-3" id="sImpact"></ul>
                    <div class="form-group mb-0">
                        <label for="sReason">Reason</label>
                        <textarea id="sReason" class="form-control" rows="2"></textarea>
                        <div class="invalid-feedback">Give a reason. It goes in the history and the Audit Log.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-sm btn-light-custom" data-dismiss="modal">Cancel</button>
                    <button type="button" class="btn btn-sm btn-primary border-radius" id="sConfirm">Confirm</button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            var TODAY = '2026-10-19', NOW = '14:00', USER = 'You';
            /* HBG users, for account owners */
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
            REFERENCE DATA (PRD 10.3, 10.4, 10.5, 10.42). In production these come from Master Data
            ===================================================== */
            var ENTITIES = { 'ENT-US': ['HBG Knowledge Inc.', 'United States', 'EIN 85-3012946', 'USD'], 'ENT-UK': ['HBG Knowledge Ltd.', 'United Kingdom', 'GB 318 4421 07', 'GBP'], 'ENT-IN': ['HBG Knowledge Pvt. Ltd.', 'India', 'GSTIN 27AAHCH4821Q1Z5', 'INR'] };
            var COUNTRIES = { 'United States': 'North America', 'Canada': 'North America', 'United Kingdom': 'Europe', 'Germany': 'Europe', 'Netherlands': 'Europe', 'France': 'Europe', 'Sweden': 'Europe', 'India': 'APAC', 'Singapore': 'APAC', 'Australia': 'APAC', 'Mexico': 'Latin America', 'Brazil': 'Latin America' };
            var CLIENT_TYPES = ['Sample marketplace', 'Research technology platform', 'Direct research client', 'Research agency'];
            var SUPPLIER_TYPES = ['API Supplier', 'Panel Provider', 'Affiliate', 'Publisher', 'Sample Provider', 'Network Partner', 'Other Approved Source'];
            var CONTACT_TYPES = ['Business', 'Technical', 'Finance', 'Legal', 'Quality', 'Operations'];
            var DOC_TYPES = ['MSA', 'VSA', 'NDA', 'DPA', 'RFI', 'Rate card', 'API documentation', 'Compliance certificate'];
            var CLIENT_STEPS = ['New client request', 'Due diligence', 'Documentation', 'Commercial approval', 'API readiness', 'Go-live'];
            var SUPPLIER_STEPS = ['Registration', 'Due diligence', 'RFI', 'Legal', 'Compliance', 'Commercial approval', 'API onboarding', 'Production activation'];
            var STATUS_CLASS = { 'Active': 'survey-live', 'Onboarding': 'survey-testing', 'Suspended': 'survey-paused', 'Inactive': 'survey-archived' };
            var RENEW_DAYS = 60;

            /* =====================================================
            ORGANIZATIONS. In production: GET /api/organizations
            ===================================================== */
            var PHONE = { 'United States': '+1 212 555 0', 'Canada': '+1 416 555 0', 'United Kingdom': '+44 20 7946 0', 'Germany': '+49 30 9010 0', 'Netherlands': '+31 20 794 0', 'France': '+33 1 7091 0', 'Sweden': '+46 8 5050 0', 'India': '+91 22 6170 0', 'Singapore': '+65 6123 0', 'Australia': '+61 2 9374 0', 'Mexico': '+52 55 4161 0', 'Brazil': '+55 11 3197 0' };
            var TITLES = { 'Business': 'Partnerships Director', 'Technical': 'Integration Engineer', 'Finance': 'Accounts Manager', 'Legal': 'Legal Counsel', 'Quality': 'Panel Quality Lead', 'Operations': 'Operations Manager' };
            /* [id, name, legal, tax, client [id, type], supplier [id, type], country, currency, terms, entity, owner, api, status, integrations, live surveys, domain, contacts [[name, type, primary]], docs [[type, ref, signed, expires]], steps done, created, status note] */
            var DEF = [
                ['ORG-0001', 'Toluna', 'Toluna Holdings Ltd.', 'GB 902 1176 44', ['CL-000101', 'Sample marketplace'], null, 'United Kingdom', 'USD', 'Net 45', 'ENT-UK', 'USR-0011', true, 'Active', ['INT-003'], 3, 'toluna-group.example',
                    [['Claire Martin', 'Business', true], ['Hugo Bernard', 'Technical'], ['Priyanka Shah', 'Finance'], ['Oliver Grant', 'Legal']], [['MSA', 'HBG-TOL-MSA-2024', '2024-01-15', '2027-01-14'], ['DPA', 'HBG-TOL-DPA-2024', '2024-01-15', '2027-01-14'], ['API documentation', 'Toluna Sample Exchange API v1.4.pdf', '2025-09-02', '']], 99, '2023-11-20'],
                ['ORG-0002', 'Dynata', 'Dynata LLC', 'EIN 20-4417709', ['CL-000102', 'Sample marketplace'], null, 'United States', 'USD', 'Net 60', 'ENT-US', 'USR-0012', true, 'Active', ['INT-002'], 2, 'dynata-partners.example',
                    [['Megan Hayes', 'Business', true], ['Ravi Iyer', 'Technical'], ['Laura Kim', 'Finance']], [['MSA', 'HBG-DYN-MSA-2023', '2023-12-01', '2026-11-30'], ['DPA', 'HBG-DYN-DPA-2023', '2023-12-01', '2026-11-30']], 99, '2023-06-05'],
                ['ORG-0003', 'Cint', 'Cint Group AB', 'SE 556 7821 4401', ['CL-000103', 'Research technology platform'], null, 'Sweden', 'USD', 'Net 45', 'ENT-UK', 'USR-0011', true, 'Active', ['INT-001'], 4, 'cint-partners.example',
                    [['Erik Lindqvist', 'Business', true], ['Sofia Berg', 'Technical'], ['Anders Holm', 'Finance'], ['Nora Ek', 'Operations']], [['MSA', 'HBG-CNT-MSA-2023', '2023-03-01', '2027-02-28'], ['Rate card', 'Cint rate card 2026.xlsx', '2026-01-05', '2026-12-31']], 99, '2023-01-30'],
                ['ORG-0004', 'PureSpectrum', 'PureSpectrum Inc.', 'EIN 47-2210385', ['CL-000104', 'Sample marketplace'], null, 'United States', 'USD', 'Net 30', 'ENT-US', 'USR-0012', true, 'Active', ['INT-004'], 2, 'purespectrum-partners.example',
                    [['Jason Reed', 'Business', true], ['Amy Chen', 'Technical']], [['MSA', 'HBG-PSP-MSA-2024', '2024-04-01', '2026-10-15'], ['NDA', 'HBG-PSP-NDA-2024', '2024-02-12', '']], 99, '2024-02-12'],
                ['ORG-0005', 'Lumen Research', 'Lumen Research Ltd.', 'GB 274 5530 18', ['CL-000105', 'Direct research client'], null, 'United Kingdom', 'GBP', 'Net 30', 'ENT-UK', 'USR-0011', false, 'Active', [], 1, 'lumen-research.example',
                    [['Hannah Wright', 'Business', true], ['Tom Ellis', 'Finance']], [['MSA', 'HBG-LUM-MSA-2025', '2025-05-19', '2027-05-18']], 99, '2025-04-28'],
                ['ORG-0006', 'Northwind Insights', 'Northwind Insights GmbH', 'DE 318 902 557', ['', 'Research agency'], null, 'Germany', 'EUR', 'Net 45', 'ENT-UK', 'USR-0012', true, 'Onboarding', [], 0, 'northwind-insights.example',
                    [['Lena Vogel', 'Business', true], ['Jonas Weber', 'Technical']], [['NDA', 'HBG-NWI-NDA-2026', '2026-09-08', ''], ['MSA', 'HBG-NWI-MSA-2026 (draft)', '', '']], 3, '2026-09-02'],
                ['ORG-0007', 'Panel Network Global', 'Panel Network Global Inc.', 'EIN 82-1190334', null, ['SUP-000001', 'Panel Provider'], 'United States', 'USD', 'Net 30', 'ENT-US', 'USR-0007', true, 'Active', ['INT-011'], 6, 'panelnetwork.example',
                    [['Mark Sullivan', 'Business', true], ['Kevin Park', 'Technical'], ['Diana Ross', 'Finance'], ['Julia Moore', 'Quality']], [['VSA', 'HBG-PNG-VSA-2025', '2025-02-01', '2027-01-31'], ['Compliance certificate', 'ISO 20252 certificate 2026.pdf', '2026-03-10', '2027-03-09']], 99, '2023-01-16'],
                ['ORG-0008', 'Insight Supply Ltd.', 'Insight Supply Ltd.', 'GB 611 0298 73', null, ['SUP-000002', 'Sample Provider'], 'United Kingdom', 'GBP', 'Net 30', 'ENT-UK', 'USR-0007', true, 'Active', ['INT-012'], 4, 'insightsupply.example',
                    [['Rebecca Hall', 'Business', true], ['Sam Turner', 'Technical'], ['George Lee', 'Finance'], ['Amira Patel', 'Quality']], [['VSA', 'HBG-ISL-VSA-2024', '2024-12-16', '2026-12-15']], 99, '2023-04-24'],
                ['ORG-0009', 'Audience Hub', 'Audience Hub B.V.', 'NL 8574 21 903 B01', null, ['SUP-000003', 'Network Partner'], 'Netherlands', 'EUR', 'Net 45', 'ENT-UK', 'USR-0008', true, 'Active', ['INT-013'], 3, 'audiencehub.example',
                    [['Daan de Vries', 'Business', true], ['Emma Jansen', 'Technical'], ['Lucas Bakker', 'Finance'], ['Sanne Visser', 'Quality']], [['VSA', 'HBG-AUH-VSA-2025', '2025-05-12', '2027-05-11']], 99, '2024-01-15'],
                ['ORG-0010', 'Research Panel Co.', 'Research Panel Company Ltd.', 'BN 742190558', null, ['SUP-000004', 'Panel Provider'], 'Canada', 'USD', 'Net 30', 'ENT-US', 'USR-0008', true, 'Active', ['INT-014'], 3, 'researchpanel.example',
                    [['Natalie Roy', 'Business', true], ['Ethan Clark', 'Technical'], ['Chloe Martin', 'Finance'], ['Liam Gagnon', 'Quality']], [['VSA', 'HBG-RPC-VSA-2025', '2025-02-24', '2027-02-23']], 99, '2024-02-19'],
                ['ORG-0011', 'Mobile Pulse', 'Mobile Pulse Pte. Ltd.', 'UEN 201934417K', null, ['SUP-000005', 'API Supplier'], 'Singapore', 'USD', 'Net 30', 'ENT-IN', 'USR-0008', true, 'Active', ['INT-015'], 2, 'mobilepulse.example',
                    [['Wei Lin Tan', 'Business', true], ['Arun Kumar', 'Technical'], ['Grace Ng', 'Quality']], [['VSA', 'HBG-MBP-VSA-2025', '2025-01-20', '2026-12-31']], 99, '2024-12-02'],
                ['ORG-0012', 'B2B Voices', 'B2B Voices LLC', 'EIN 88-0931276', null, ['SUP-000006', 'Panel Provider'], 'United States', 'USD', 'Net 30', 'ENT-US', 'USR-0008', true, 'Active', ['INT-016'], 2, 'b2bvoices.example',
                    [['Rachel Adams', 'Business', true], ['Noah Brooks', 'Technical'], ['Ella Price', 'Finance'], ['Owen Ward', 'Quality']], [['VSA', 'HBG-B2V-VSA-2024', '2024-11-04', '2027-11-03']], 99, '2024-09-16'],
                ['ORG-0013', 'Rewards Republic', 'Rewards Republic Pty Ltd', 'ABN 51 824 753 556', null, ['SUP-000008', 'Affiliate'], 'Australia', 'USD', 'Net 30', 'ENT-IN', 'USR-0007', true, 'Suspended', ['INT-018'], 0, 'rewardsrepublic.example',
                    [['Mia Taylor', 'Business', true], ['Jack Wilson', 'Technical'], ['Ruby Thompson', 'Finance'], ['Lucy Evans', 'Quality']], [['VSA', 'HBG-RWR-VSA-2025', '2025-06-16', '2027-06-15']], 99, '2025-05-26', 'Fraud spike on Oct 9; integration disabled Oct 10 by Kiran Patel'],
                ['ORG-0014', 'Opinion Bridge', 'Opinion Bridge S.A. de C.V.', 'RFC OBR190412KJ3', null, ['', 'Panel Provider'], 'Mexico', 'USD', 'Net 30', 'ENT-US', 'USR-0007', true, 'Onboarding', [], 0, 'opinionbridge.example',
                    [['Valeria Cruz', 'Business', true], ['Diego Ramos', 'Technical']], [['NDA', 'HBG-OPB-NDA-2026', '2026-09-21', ''], ['RFI', 'Opinion Bridge RFI response.pdf', '2026-10-06', '']], 3, '2026-09-15'],
                ['ORG-0015', 'QuickPoll Network', 'QuickPoll Network Pvt. Ltd.', 'GSTIN 29AACCQ7712M1Z8', null, ['', 'Publisher'], 'India', 'INR', 'Net 30', 'ENT-IN', 'USR-0008', false, 'Onboarding', [], 0, 'quickpoll.example',
                    [['Rohit Verma', 'Business', true]], [], 1, '2026-10-13'],
                ['ORG-0016', 'Field Echo', 'Field Echo Pesquisas Ltda.', 'CNPJ 31.442.871/0001-09', null, ['SUP-000010', 'Sample Provider'], 'Brazil', 'USD', 'Net 30', 'ENT-US', 'USR-0007', false, 'Inactive', [], 0, 'fieldecho.example',
                    [['Lucas Souza', 'Business', true], ['Ana Lima', 'Finance']], [['VSA', 'HBG-FEC-VSA-2024', '2024-04-01', '2026-03-31']], 99, '2024-03-11', 'Agreement ended Mar 31; not renewed after quality review']
            ];
            var NAME = {}; RAW.forEach(function(u) { NAME[u[0]] = u[1]; });
            function stepsFor(o) { return (o.supplier ? SUPPLIER_STEPS : CLIENT_STEPS).map(function(s) { return { name: s, skip: !o.api && /API/.test(s) }; }); }
            var ORGS = DEF.map(function(d, di) {
                var o = { id: d[0], name: d[1], legal: d[2], tax: d[3], client: d[4] ? { id: d[4][0], type: d[4][1] } : null, supplier: d[5] ? { id: d[5][0], type: d[5][1] } : null, country: d[6], currency: d[7], terms: d[8], entity: d[9], owner: d[10], api: d[11], status: d[12],
                    ints: d[13], live: d[14], website: 'https://www.' + d[15], created: d[19], note: d[20] || '', address: '' };
                o.address = { 'United States': '350 Fifth Avenue, New York, NY', 'Canada': '100 King Street W, Toronto, ON', 'United Kingdom': '30 Finsbury Square, London', 'Germany': 'Friedrichstrasse 68, Berlin', 'Netherlands': 'Herengracht 420, Amsterdam', 'France': '12 Rue de la Paix, Paris', 'Sweden': 'Kungsgatan 8, Stockholm', 'India': 'Bandra Kurla Complex, Mumbai', 'Singapore': '1 Raffles Place, Singapore', 'Australia': '200 George Street, Sydney NSW', 'Mexico': 'Paseo de la Reforma 250, Mexico City', 'Brazil': 'Avenida Paulista 1000, Sao Paulo' }[o.country];
                o.contacts = d[16].map(function(c, ci) { var p = c[0].toLowerCase().split(' '); return { name: c[0], title: TITLES[c[1]], type: c[1], email: p[0] + '.' + p[p.length - 1] + '@' + d[15], phone: PHONE[o.country] + (100 + di * 10 + ci), primary: !!c[2], active: true }; });
                o.docs = d[17].map(function(x) { return { type: x[0], ref: x[1], signed: x[2], expires: x[3] }; });
                var steps = stepsFor(o), people = o.supplier ? ['Kiran Patel', 'Anita Sharma', 'Leo Martin', 'Vikram Nair'] : ['Sanjay Mehta', 'Anita Sharma', 'Kavita Iyer', 'Neha Rao'];
                o.done = [];
                var day = o.created;
                for (var i = 0; i < Math.min(d[18], steps.length); i++) {
                    day = addDays(day, steps[i].skip ? 0 : 3 + (i * 2) % 5); if (day > TODAY) { day = TODAY; }
                    o.done.push(steps[i].skip ? ['System', day, 'Not needed: no API'] : [i === 0 ? NAME[o.owner] : people[i % people.length], day, ['Request logged', 'Company checks and sanctions screening passed', 'Documents received', 'Terms approved', 'Checks passed', 'Commercial terms approved', 'Test links and postbacks passed', 'Live'][i] || 'Done']);
                }
                o.log = [[o.created + ' 10:00', NAME[o.owner], 'Organization created (' + rel(o) + ')']];
                o.done.forEach(function(s, i) { o.log.push([s[1] + ' 16:00', s[0], 'Onboarding: ' + steps[i].name + ' ' + (s[2].indexOf('Not needed') === 0 ? 'skipped' : 'completed') + '. ' + s[2]]); });
                o.docs.forEach(function(x) { if (x.signed) { o.log.push([x.signed + ' 12:00', NAME[o.owner], x.type + ' ' + x.ref + ' signed' + (x.expires ? ', expires ' + shortDay(x.expires) : '')]); } });
                if (o.id === 'ORG-0013') { o.log.push(['2026-10-10 09:12', 'Kiran Patel', 'Suspended. Reason: fraud spike on Oct 9, supplier under review. Traffic paused on all surveys; INT-018 disabled.']); }
                if (o.id === 'ORG-0016') { o.log.push(['2026-03-31 18:00', 'Kiran Patel', 'Deactivated. Reason: agreement ended and not renewed after quality review.']); }
                if (o.id === 'ORG-0004') { o.log.push(['2026-10-02 11:20', 'Sara Lopez', 'Note: MSA renewal sent to PureSpectrum legal; waiting for signature.']); }
                o.log.sort(function(a, b) { return a[0].localeCompare(b[0]); });
                return o;
            });

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function shortDay(s) { return s.slice(0, 4) === TODAY.slice(0, 4) ? fmtDay(s).replace(/, \d{4}$/, '') : fmtDay(s); }
            function stamp(ts) { var d = ts.slice(0, 10); return (d === TODAY ? 'Today' : shortDay(d)) + ', ' + ts.slice(11); }
            function addDays(d, n) { var x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
            function daysTo(d) { return Math.round((new Date(d + 'T00:00:00') - new Date(TODAY + 'T00:00:00')) / 86400000); }
            function nowStamp() { return TODAY + ' ' + NOW; }
            function badge(cls, text) { return '<span class="status-badge ' + cls + '">' + text + '</span>'; }
            function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
            function byId(id) { return ORGS.filter(function(o) { return o.id === id; })[0]; }
            function rel(o) { return [o.client ? 'Client' : '', o.supplier ? 'Supplier' : ''].filter(Boolean).join(' and '); }
            function current(o) { return o.status !== 'Inactive'; }
            function log(o, text) { o.log.push([nowStamp(), USER, text]); }
            /* Required contacts: Business and Finance always, Technical with an API, Quality for suppliers */
            function required(o) { return ['Business', 'Finance'].concat(o.api ? ['Technical'] : [], o.supplier ? ['Quality'] : []); }
            function missing(o) { return required(o).filter(function(t) { return !o.contacts.some(function(c) { return c.active && c.type === t; }); }); }
            function agreementTypes(o) { return [o.client ? 'MSA' : '', o.supplier ? 'VSA' : ''].filter(Boolean); }
            /* The latest signed agreement of each required type, and its state */
            function agreements(o) {
                return agreementTypes(o).map(function(t) {
                    var list = o.docs.filter(function(x) { return x.type === t && x.signed; }).sort(function(a, b) { return (b.expires || '9999').localeCompare(a.expires || '9999'); });
                    var a = list[0], state = !a ? 'missing' : (a.expires && a.expires < TODAY ? 'expired' : (a.expires && daysTo(a.expires) <= RENEW_DAYS ? 'expiring' : 'ok'));
                    return { type: t, doc: a, state: state };
                });
            }
            function agreementIssue(o) { return current(o) && o.status !== 'Onboarding' && agreements(o).some(function(a) { return a.state !== 'ok'; }); }
            function contactIssue(o) { return current(o) && missing(o).length > 0; }
            function docState(o, x) {
                if (!x.signed) { return ['survey-testing', 'Draft']; }
                if (x.expires && x.expires < TODAY) { return ['survey-closed', 'Expired']; }
                var newer = o.docs.some(function(y) { return y !== x && y.type === x.type && y.signed && (y.expires || '9999') > (x.expires || '9999'); });
                if (newer) { return ['survey-archived', 'Replaced']; }
                if (x.expires && daysTo(x.expires) <= RENEW_DAYS) { return ['survey-paused', 'Expiring']; }
                return ['survey-live', 'Signed'];
            }

            $('#dataStamp').text('Client and supplier organizations, their contacts and agreements. Data to ' + fmtDay(TODAY) + ', ' + NOW + '.');
            Object.keys(COUNTRIES).map(function(c) { return COUNTRIES[c]; }).filter(function(v, i, a) { return a.indexOf(v) === i; }).forEach(function(r) { $('#regionFilter').append(new Option(r, r)); });
            Object.keys(COUNTRIES).forEach(function(c) { $('#oCountry').append(new Option(c, c)); });
            CLIENT_TYPES.forEach(function(t) { $('#oClientType').append(new Option(t, t)); });
            SUPPLIER_TYPES.forEach(function(t) { $('#oSupType').append(new Option(t, t)); });
            Object.keys(ENTITIES).forEach(function(k) { $('#oEntity').append(new Option(ENTITIES[k][0] + ' (' + ENTITIES[k][3] + ')', k)); });
            CONTACT_TYPES.forEach(function(t) { $('#cType').append(new Option(t, t)); });
            DOC_TYPES.forEach(function(t) { $('#dType').append(new Option(t, t)); });
            RAW.filter(function(u) { return u[7] === 'Active' && u[6].some(function(r) { return ['Client Partnership', 'Supply Manager', 'Project Manager'].indexOf(r[0]) > -1; }); }).forEach(function(u) { $('#oOwner').append(new Option(u[1] + ' (' + u[4] + ')', u[0])); });

            /* =====================================================
            SUMMARY AND ENTITIES
            ===================================================== */
            function renderSummary() {
                var act = ORGS.filter(function(o) { return o.status === 'Active'; });
                $('#sumOrgs').text(act.length);
                $('#sumOrgsSub').text(act.filter(function(o) { return o.client; }).length + ' clients · ' + act.filter(function(o) { return o.supplier; }).length + ' suppliers · ' + ORGS.filter(function(o) { return o.status === 'Suspended'; }).length + ' suspended');
                var onb = ORGS.filter(function(o) { return o.status === 'Onboarding'; });
                $('#sumOnb').text(onb.length); $('#sumOnbSub').text(onb.length ? onb.map(function(o) { return o.name + ': ' + nextStep(o).name; }).join(' · ') : 'none in progress');
                var ag = ORGS.filter(agreementIssue), exp = ag.filter(function(o) { return agreements(o).some(function(a) { return a.state !== 'expiring' && a.state !== 'ok'; }); }).length;
                $('#sumAgr').text(ag.length); $('#sumAgrSub').text(ag.length ? exp + ' expired or missing · ' + (ag.length - exp) + ' expiring in ' + RENEW_DAYS + ' days' : 'all agreements current');
                var mc = ORGS.filter(contactIssue);
                $('#sumCon').text(mc.length); $('#sumConSub').text(mc.length ? mc.map(function(o) { return o.name + ' (' + missing(o).join(', ') + ')'; }).slice(0, 2).join(' · ') + (mc.length > 2 ? ' · +' + (mc.length - 2) : '') : 'every organization has its contacts');
                $('#entityTable tbody').html(Object.keys(ENTITIES).map(function(k) {
                    var e = ENTITIES[k], list = ORGS.filter(function(o) { return o.entity === k && current(o); });
                    return '<tr><td><span class="fin-name">' + esc(e[0]) + '</span><span class="sub-value">' + k + '</span></td><td class="small">' + e[1] + '</td><td class="small">' + e[2] + '</td><td class="small">' + e[3] + '</td>' +
                        '<td class="num">' + list.filter(function(o) { return o.client; }).length + '</td><td class="num">' + list.filter(function(o) { return o.supplier; }).length + '</td></tr>';
                }).join(''));
            }

            /* =====================================================
            DIRECTORY
            ===================================================== */
            function nextStep(o) { var s = stepsFor(o); return s[o.done.length] || s[s.length - 1]; }
            var table = $('#orgTable').DataTable({
                data: ORGS,
                pageLength: 10,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[0, 'asc']],
                columns: [
                    { data: 'name', render: function(d, t, o) {
                        if (t !== 'display') { return [d, o.legal, o.id, o.tax, o.client ? o.client.id : '', o.supplier ? o.supplier.id : '', o.contacts.map(function(c) { return c.name + ' ' + c.email; }).join(' ')].join(' '); }
                        return '<div class="fin-name clickable js-open">' + esc(d) + '</div><div class="sub-value">' + esc(o.legal) + ' · ' + o.id + '</div>'; } },
                    { data: 'id', render: function(d, t, o) {
                        if (t !== 'display') { return rel(o); }
                        var lines = [];
                        if (o.client) { lines.push('<div class="small">Client · ' + esc(o.client.type) + '</div><div class="sub-value">' + (o.client.id || 'ID on go-live') + (o.ints.length && !o.supplier ? ' · ' + o.ints.join(', ') : '') + '</div>'); }
                        if (o.supplier) { lines.push('<div class="small">Supplier · ' + esc(o.supplier.type) + '</div><div class="sub-value">' + (o.supplier.id || 'ID on activation') + (o.ints.length ? ' · ' + o.ints.join(', ') : '') + '</div>'); }
                        return lines.join(''); } },
                    { data: 'country', render: function(d, t, o) { return t === 'display' ? '<div class="small">' + esc(d) + '</div><div class="sub-value">' + COUNTRIES[d] + ' · ' + o.currency + '</div>' : d + ' ' + COUNTRIES[d]; } },
                    { data: 'owner', render: function(d, t) { return t === 'display' ? '<div class="small">' + esc(NAME[d]) + '</div>' : NAME[d]; } },
                    { data: 'contacts', render: function(d, t, o) {
                        var n = d.filter(function(c) { return c.active; }).length, m = missing(o);
                        if (t !== 'display') { return n; }
                        return '<div class="small">' + plural(n, 'contact') + '</div><div class="sub-value' + (m.length && current(o) ? ' margin-low' : '') + '">' + (m.length ? 'no ' + m.join(', ') : 'all required types') + '</div>'; } },
                    { data: 'docs', render: function(d, t, o) {
                        var ag = agreements(o);
                        if (t !== 'display') { return ag.map(function(a) { return a.doc ? (a.doc.expires || '9999') : '0000'; }).sort()[0] || ''; }
                        return ag.map(function(a) {
                            if (!a.doc) { return '<div class="small">' + a.type + '</div><div class="sub-value' + (o.status === 'Onboarding' ? '' : ' margin-low') + '">not signed yet</div>'; }
                            var sub = a.state === 'expired' ? '<div class="margin-low">expired ' + shortDay(a.doc.expires) + '</div>' : (a.state === 'expiring' ? '<div class="margin-low">renew by ' + shortDay(a.doc.expires) + '</div>' : (a.doc.expires ? '<div class="sub-value">to ' + shortDay(a.doc.expires) + '</div>' : '<div class="sub-value">no end date</div>'));
                            return '<div class="small">' + a.type + '</div><div class="sub-value">' + sub + '</div>';
                        }).join(''); } },
                    { data: 'status', render: function(d, t, o) {
                        if (t !== 'display') { return d; }
                        var steps = stepsFor(o), sub = d === 'Onboarding' ? 'step ' + (o.done.length + 1) + ' of ' + steps.length + ': ' + nextStep(o).name : (d === 'Active' ? plural(o.live, 'live survey') : esc(o.note.split(';')[0]));
                        return badge(STATUS_CLASS[d], d) + '<div class="sub-value">' + sub + '</div>'; } },
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, o) {
                        if (t !== 'display') { return ''; }
                        var items = '<button type="button" class="dropdown-item js-act" data-act="tabProfile"> <i class="fas fa-eye"></i> View</button>' +
                            '<button type="button" class="dropdown-item js-act" data-act="tabContacts"><i class="fas fa-address-card"></i> Contacts</button>' +
                            '<button type="button" class="dropdown-item js-act" data-act="tabDocs"><i class="fas fa-file-signature"></i> Agreements</button>';
                        if (o.status === 'Onboarding') { items += '<button type="button" class="dropdown-item js-act" data-act="tabOnboarding"><i class="fas fa-tasks"></i> Onboarding</button>'; }
                        if (o.status === 'Active') { items += '<button type="button" class="dropdown-item js-act" data-act="suspend"><i class="fas fa-pause-circle"></i> Suspend</button>'; }
                        if (o.status === 'Suspended' || o.status === 'Inactive') { items += '<button type="button" class="dropdown-item js-act" data-act="reactivate"><i class="fas fa-play-circle"></i> Reactivate</button>'; }
                        if (current(o)) { items += '<button type="button" class="dropdown-item js-act" data-act="deactivate"><i class="fas fa-ban"></i> Deactivate</button>'; }
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' + items + '</div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No organizations.',
                    zeroRecords: 'No organizations match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ organizations',
                    infoEmpty: 'Showing 0 organizations',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            $.fn.dataTable.ext.search.push(function(settings, data, index, o) {
                if (settings.nTable.id !== 'orgTable') { return true; }
                var rl = $('#relFilter').val(), rg = $('#regionFilter').val(), st = $('#statusFilter').val(), ck = $('#checkFilter').val();
                if (st === 'current' && !current(o)) { return false; }
                if (st && st !== 'current' && o.status !== st) { return false; }
                if (rl === 'Client' && !o.client) { return false; }
                if (rl === 'Supplier' && !o.supplier) { return false; }
                if (ck === 'agreement' && !agreementIssue(o)) { return false; }
                if (ck === 'contacts' && !contactIssue(o)) { return false; }
                return !rg || COUNTRIES[o.country] === rg;
            });
            function redraw() { table.rows().invalidate(); table.draw(false); renderSummary(); }
            var timer;
            $('#orgSearch').on('input', function() { clearTimeout(timer); var v = this.value; timer = setTimeout(function() { table.search(v).draw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#orgSearch').val()).draw(); });
            $('#relFilter, #regionFilter, #statusFilter, #checkFilter').on('change', function() { table.draw(); });
            $('#resetFilters').on('click', function() { $('#relFilter, #regionFilter, #checkFilter, #orgSearch').val(''); $('#statusFilter').val('current'); table.search('').draw(); });
            $('.summary-card[data-filter]').on('click', function() {
                var f = $(this).data('filter').split(':');
                $('#statusFilter').val(f[0] === 'status' ? f[1] : 'current'); $('#checkFilter').val(f[0] === 'check' ? f[1] : ''); table.draw();
            });

            /* =====================================================
            ORGANIZATION MODAL
            ===================================================== */
            var editing = null;
            function openOrg(o, tab) {
                editing = o; var isNew = !o.id;
                $('#oErrors').addClass('d-none'); $('#orgModal .is-invalid').removeClass('is-invalid'); $('#cError, #dError').addClass('d-none');
                $('#oTitle').text(isNew ? 'Add Organization' : o.name);
                $('#oSub').html(isNew ? 'Starts in onboarding. Contacts, agreements and onboarding steps open once it is saved.' : o.id + ' · ' + esc(rel(o)) + ' · ' + badge(STATUS_CLASS[o.status], o.status) + (o.note ? ' · ' + esc(o.note) : ''));
                $('#oName').val(o.name); $('#oLegal').val(o.legal); $('#oTax').val(o.tax);
                $('#oIsClient').prop('checked', !!o.client); $('#oIsSupplier').prop('checked', !!o.supplier);
                $('#oClientType').val(o.client ? o.client.type : CLIENT_TYPES[0]); $('#oSupType').val(o.supplier ? o.supplier.type : SUPPLIER_TYPES[1]); relToggle();
                $('#oCountry').val(o.country); $('#oCurrency').val(o.currency); $('#oTerms').val(o.terms); $('#oEntity').val(o.entity); $('#oWebsite').val(o.website); $('#oOwner').val(o.owner); $('#oApi').val(o.api ? 'yes' : 'no'); $('#oAddress').val(o.address);
                var links = [];
                if (o.client && o.client.id) { links.push(['Client record', '<a href="../reports/client-reports.php?client=' + encodeURIComponent(o.name) + '">' + o.client.id + ' · Client Reports</a>']); }
                if (o.supplier && o.supplier.id) { links.push(['Supplier record', '<a href="../reports/supplier-reports.php?supplier=' + o.supplier.id + '">' + o.supplier.id + ' · Supplier Reports</a>']); }
                o.ints.forEach(function(i) { links.push(['Integration', '<a href="../alerts/integration-failures.php?integration=' + i + '">' + i + '</a>']); });
                if (o.id) { links.push(['Live surveys', String(o.live)], ['Created', shortDay(o.created)]); }
                $('#oLinks').html(links.map(function(x) { return '<div><span>' + x[0] + ' : </span><b> ' + x[1] + '</b></div>'; }).join(''));
                var ro = o.status === 'Inactive';
                $('#tabProfile').find('input, select').prop('disabled', ro); if (!ro) { relToggle(); }
                $('#oTabs a').not('[href="#tabProfile"]').closest('li').toggle(!isNew);
                renderContacts(); renderSteps(); renderDocs(); renderHistory();
                $('#conForm, #docForm').toggle(!ro);
                $('#oSave').toggle(!ro).html('<i class="fas fa-save"></i> ' + (isNew ? 'Create and Start Onboarding' : 'Save'));
                $('#oSuspend').toggle(o.status === 'Active'); $('#oReactivate').toggle(o.status === 'Suspended' || o.status === 'Inactive'); $('#oDeactivate').toggle(!isNew && current(o));
                $('#oTabs a[href="#' + (tab || 'tabProfile') + '"]').tab('show');
                $('#orgModal').modal('show');
            }
            function relToggle() { $('#oClientType').prop('disabled', !$('#oIsClient').is(':checked')); $('#oSupType').prop('disabled', !$('#oIsSupplier').is(':checked')); }
            $('#oIsClient, #oIsSupplier').on('change', relToggle);
            $('#oEntity').on('change', function() { if (!editing.id) { $('#oCurrency').val(ENTITIES[this.value][3] === 'INR' ? 'INR' : $('#oCurrency').val()); } });
            function renderHistory() { $('#oHistory').html(editing.log.slice().reverse().map(function(l) { return '<li>' + esc(l[2]) + '<span class="fh-meta">' + esc(l[1]) + ' · ' + stamp(l[0]) + '</span></li>'; }).join('')); }

            /* Contacts (PRD 10.5). Each change is its own call: POST/PUT /api/organizations/{id}/contacts */
            function renderContacts() {
                var o = editing, m = missing(o);
                $('#oConCount').text('(' + o.contacts.filter(function(c) { return c.active; }).length + ')');
                $('#oConHelp').html('Required for this organization: ' + required(o).join(', ') + '.' + (m.length ? ' <span class="margin-low">Missing: ' + m.join(', ') + '.</span>' : ''));
                $('#oContacts tbody').html(o.contacts.length ? o.contacts.map(function(c, i) {
                    return '<tr' + (c.active ? '' : ' class="text-muted"') + '><td><span class="fin-name">' + esc(c.name) + '</span><span class="sub-value">' + esc(c.title) + '</span></td><td>' + c.type + '</td><td><a href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a></td><td class="small">' + esc(c.phone) + '</td>' +
                        '<td>' + (c.primary ? '<i class="fas fa-star text-warning" title="Primary ' + c.type + ' contact"></i>' : (c.active && o.status !== 'Inactive' ? '<a href="#" class="js-primary small" data-i="' + i + '">Make primary</a>' : '')) + '</td>' +
                        '<td>' + badge(c.active ? 'survey-live' : 'survey-archived', c.active ? 'Active' : 'Inactive') + '</td>' +
                        '<td>' + (o.status === 'Inactive' ? '' : '<a href="#" class="js-con-toggle small" data-i="' + i + '">' + (c.active ? 'Deactivate' : 'Reactivate') + '</a>') + '</td></tr>';
                }).join('') : '<tr><td colspan="7" class="text-muted">No contacts yet.</td></tr>');
            }
            $('#oContacts').on('click', '.js-primary', function(e) {
                e.preventDefault(); var o = editing, c = o.contacts[$(this).data('i')];
                o.contacts.forEach(function(x) { if (x.type === c.type) { x.primary = false; } }); c.primary = true;
                log(o, c.name + ' is now the primary ' + c.type + ' contact'); renderContacts(); renderHistory(); redraw();
            });
            $('#oContacts').on('click', '.js-con-toggle', function(e) {
                e.preventDefault(); var o = editing, c = o.contacts[$(this).data('i')];
                c.active = !c.active; if (!c.active) { c.primary = false; }
                log(o, (c.active ? 'Reactivated' : 'Deactivated') + ' contact ' + c.name + ' (' + c.type + ')' + (!c.active && missing(o).indexOf(c.type) > -1 ? '. No active ' + c.type + ' contact left.' : ''));
                renderContacts(); renderHistory(); redraw();
            });
            $('#cAdd').on('click', function() {
                var o = editing, c = { name: $.trim($('#cName').val()), title: $.trim($('#cTitle').val()), type: $('#cType').val(), email: $.trim($('#cEmail').val()).toLowerCase(), phone: $.trim($('#cPhone').val()), primary: $('#cPrimary').is(':checked'), active: true }, err = '';
                if (!c.name) { err = 'Enter the contact name.'; }
                else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) { err = 'Enter a valid email.'; }
                else if (o.contacts.some(function(x) { return x.email === c.email; })) { err = 'This email is already a contact here.'; }
                else if (c.phone && !/^\+?[0-9 ()-]{7,20}$/.test(c.phone)) { err = 'Enter the phone with country code, for example +44 20 7946 0000.'; }
                if (err) { $('#cError').text(err).removeClass('d-none'); return; }
                $('#cError').addClass('d-none');
                if (!o.contacts.some(function(x) { return x.active && x.type === c.type; })) { c.primary = true; }
                if (c.primary) { o.contacts.forEach(function(x) { if (x.type === c.type) { x.primary = false; } }); }
                o.contacts.push(c); log(o, 'Added ' + c.type + ' contact ' + c.name + ' (' + c.email + ')' + (c.primary ? ' as primary' : ''));
                $('#cName, #cTitle, #cEmail, #cPhone').val(''); $('#cPrimary').prop('checked', false);
                renderContacts(); renderHistory(); redraw();
            });

            /* Onboarding (PRD 11.5 and 11.6) */
            function readiness(o) {
                var errs = [];
                agreements(o).forEach(function(a) { if (a.state === 'missing') { errs.push('Signed ' + a.type + ' needed'); } else if (a.state === 'expired') { errs.push(a.type + ' has expired'); } });
                missing(o).forEach(function(t) { errs.push(t + ' contact needed'); });
                return errs;
            }
            function renderSteps() {
                var o = editing, steps = stepsFor(o), next = o.done.length, ro = o.status === 'Inactive';
                $('#oSteps tbody').html(steps.map(function(s, i) {
                    var d = o.done[i], last = i === steps.length - 1, blockers = last ? readiness(o) : [];
                    var state = d ? (d[2].indexOf('Not needed') === 0 ? badge('survey-archived', 'Skipped') : badge('survey-live', 'Done')) : (i === next ? badge('survey-testing', 'Next') : badge('survey-archived', 'Waiting'));
                    var btn = !d && i === next && !ro ? '<button type="button" class="btn btn-primary border-radius btn-sm js-step"' + (blockers.length ? ' disabled title="' + esc(blockers.join('; ')) + '"' : '') + '>' + (last ? 'Complete and Activate' : 'Complete') + '</button>' : '';
                    return '<tr><td><div class="fin-name">' + (i + 1) + '. ' + esc(s.name) + '</div>' + (last && !d && blockers.length ? '<div class="sub-value margin-low">' + esc(blockers.join(' · ')) + '</div>' : '') + '</td><td>' + state + '</td><td class="small">' + (d ? esc(d[0]) + '<div class="sub-value">' + shortDay(d[1]) + '</div>' : '') + '</td><td class="small">' + (d ? esc(d[2]) : '') + '</td><td>' + btn + '</td></tr>';
                }).join(''));
                $('#oStepNote').closest('.form-group').toggle(next < steps.length && !ro);
            }
            $('#oSteps').on('click', '.js-step', function() {
                var o = editing, steps = stepsFor(o), i = o.done.length, note = $.trim($('#oStepNote').val());
                if (!note && !steps[i].skip) { $('#oStepNote').addClass('is-invalid').attr('placeholder', 'Add a note: what was checked or approved'); return; }
                $('#oStepNote').removeClass('is-invalid').val('');
                o.done.push([steps[i].skip ? 'System' : USER, TODAY, steps[i].skip ? 'Not needed: no API' : note]);
                log(o, 'Onboarding: ' + steps[i].name + ' completed. ' + (note || 'Not needed: no API'));
                while (o.done.length < steps.length - 1 && steps[o.done.length].skip) { o.done.push(['System', TODAY, 'Not needed: no API']); log(o, 'Onboarding: ' + steps[o.done.length - 1].name + ' skipped (no API)'); }
                if (o.done.length === steps.length) {
                    o.status = 'Active';
                    var ids = [];
                    if (o.client && !o.client.id) { o.client.id = 'CL-' + ('00000' + (100 + ORGS.filter(function(x) { return x.client && x.client.id; }).length + 1)).slice(-6); ids.push(o.client.id); }
                    if (o.supplier && !o.supplier.id) { o.supplier.id = 'SUP-' + ('00000' + (10 + ORGS.filter(function(x) { return x.supplier && x.supplier.id; }).length)).slice(-6); ids.push(o.supplier.id); }
                    log(o, 'Activated' + (ids.length ? ' as ' + ids.join(' and ') : '') + '. ' + NAME[o.owner] + ' and Finance notified.');
                }
                openOrg(o, 'tabOnboarding'); redraw();
            });

            /* Agreements and documents (PRD 10.42) */
            function renderDocs() {
                var o = editing;
                $('#oDocs tbody').html(o.docs.length ? o.docs.map(function(x, i) {
                    var st = docState(o, x), canRenew = (x.type === 'MSA' || x.type === 'VSA') && (st[1] === 'Expiring' || st[1] === 'Expired') && o.status !== 'Inactive';
                    return '<tr><td><span class="fin-name">' + x.type + '</span>' + (agreementTypes(o).indexOf(x.type) > -1 ? '<span class="sub-value">required agreement</span>' : '') + '</td><td class="small">' + esc(x.ref) + '</td><td class="small">' + (x.signed ? shortDay(x.signed) : '-') + '</td><td class="small">' + (x.expires ? shortDay(x.expires) : '-') + '</td><td>' + badge(st[0], st[1]) + '</td>' +
                        '<td>' + (canRenew ? '<a href="#" class="js-renew small" data-i="' + i + '">Record renewal</a>' : '') + (!x.signed && o.status !== 'Inactive' ? '<a href="#" class="js-sign small" data-i="' + i + '">Mark signed</a>' : '') + '</td></tr>';
                }).join('') : '<tr><td colspan="6" class="text-muted">No documents yet. ' + (agreementTypes(o).length ? 'A signed ' + agreementTypes(o).join(' and ') + ' is needed before activation.' : '') + '</td></tr>');
            }
            $('#oDocs').on('click', '.js-renew', function(e) {
                e.preventDefault(); var x = editing.docs[$(this).data('i')];
                $('#dType').val(x.type); $('#dRef').val(x.ref.replace(/\d{4}$/, TODAY.slice(0, 4))); $('#dSigned').val(TODAY); $('#dExpires').val(addDays(TODAY, 730)); $('#dRef').focus();
            });
            $('#oDocs').on('click', '.js-sign', function(e) {
                e.preventDefault(); var x = editing.docs[$(this).data('i')];
                $('#dType').val(x.type); $('#dRef').val(x.ref.replace(/ \(draft\)$/, '')); $('#dSigned').val(TODAY); $('#dExpires').val(/MSA|VSA|DPA/.test(x.type) ? addDays(TODAY, 730) : ''); x.replacing = true; $('#dRef').focus();
            });
            $('#dAdd').on('click', function() {
                var o = editing, x = { type: $('#dType').val(), ref: $.trim($('#dRef').val()), signed: $('#dSigned').val(), expires: $('#dExpires').val() }, err = '';
                if (!x.ref) { err = 'Enter the document reference or file name.'; }
                else if (x.signed && x.signed > TODAY) { err = 'The signed date cannot be in the future.'; }
                else if (x.expires && x.signed && x.expires <= x.signed) { err = 'The expiry date must be after the signed date.'; }
                else if ((x.type === 'MSA' || x.type === 'VSA') && x.signed && !x.expires) { err = 'An ' + x.type + ' needs an expiry date so renewals can be tracked.'; }
                else if (x.expires && x.expires < TODAY) { err = 'This document has already expired.'; }
                if (err) { $('#dError').text(err).removeClass('d-none'); return; }
                $('#dError').addClass('d-none');
                o.docs = o.docs.filter(function(y) { return !(y.replacing && y.type === x.type); });
                o.docs.forEach(function(y) { delete y.replacing; });
                o.docs.push(x); log(o, 'Added ' + x.type + ' ' + x.ref + (x.signed ? ', signed ' + shortDay(x.signed) : ' (draft)') + (x.expires ? ', expires ' + shortDay(x.expires) : ''));
                $('#dRef, #dSigned, #dExpires').val('');
                renderDocs(); renderSteps(); renderHistory(); redraw();
            });

            /* Save profile. POST /api/organizations or PUT /api/organizations/{id} */
            function blank() { return { id: '', name: '', legal: '', tax: '', client: null, supplier: null, country: 'United States', currency: 'USD', terms: 'Net 30', entity: 'ENT-US', website: 'https://', owner: $('#oOwner option:first').val(), api: true, status: 'New', ints: [], live: 0, note: '', address: '', contacts: [], docs: [], done: [], log: [] }; }
            $('#oSave').on('click', function() {
                var o = editing, f = { name: $.trim($('#oName').val()), legal: $.trim($('#oLegal').val()), tax: $.trim($('#oTax').val()), isClient: $('#oIsClient').is(':checked'), isSupplier: $('#oIsSupplier').is(':checked'), country: $('#oCountry').val(), currency: $('#oCurrency').val(),
                    terms: $('#oTerms').val(), entity: $('#oEntity').val(), website: $.trim($('#oWebsite').val()), owner: $('#oOwner').val(), api: $('#oApi').val() === 'yes', address: $.trim($('#oAddress').val()) }, errs = [];
                $('#orgModal .is-invalid').removeClass('is-invalid');
                if (!f.name) { errs.push('Enter a display name.'); $('#oName').addClass('is-invalid'); }
                if (!f.legal) { errs.push('Enter the legal name.'); $('#oLegal').addClass('is-invalid'); $('#oLegalMsg').text('Enter the registered legal name.'); }
                var dupe = ORGS.filter(function(x) { return x !== o && x.legal.toLowerCase() === f.legal.toLowerCase(); })[0];
                if (f.legal && dupe) { errs.push('"' + f.legal + '" is already ' + dupe.id + ' (' + dupe.name + '). Add the relationship there instead of a second organization.'); $('#oLegal').addClass('is-invalid'); $('#oLegalMsg').text('Already ' + dupe.id + '.'); }
                var tdupe = f.tax && ORGS.filter(function(x) { return x !== o && x.tax.replace(/\W/g, '').toLowerCase() === f.tax.replace(/\W/g, '').toLowerCase(); })[0];
                if (tdupe) { errs.push('Tax ID ' + f.tax + ' is already used by ' + tdupe.name + '.'); $('#oTax').addClass('is-invalid'); $('#oTaxMsg').text('Used by ' + tdupe.name + '.'); }
                if (!f.isClient && !f.isSupplier) { errs.push('Tick Client, Supplier or both.'); }
                if (o.id && o.client && !f.isClient && o.live) { errs.push('The client relationship has ' + plural(o.live, 'live survey') + '. Close them first.'); }
                if (o.id && o.supplier && !f.isSupplier && o.ints.length) { errs.push('The supplier relationship has an active integration (' + o.ints.join(', ') + '). Disable it first.'); }
                if (f.website && f.website !== 'https://' && !/^https:\/\/[^\s.]+\.[^\s]+$/.test(f.website)) { errs.push('The website must start with https://'); $('#oWebsite').addClass('is-invalid'); }
                if (o.id && o.ints.length && !f.api) { errs.push('This organization has an active API integration, so it cannot be set to No API.'); }
                if (errs.length) { $('#oErrors').html(errs.map(esc).join('<br>')).removeClass('d-none'); return; }
                var isNew = !o.id, changes = [];
                if (!isNew) {
                    ['name', 'legal', 'tax', 'country', 'currency', 'terms', 'entity', 'website', 'address'].forEach(function(k) { if (o[k] !== f[k]) { changes.push(k === 'entity' ? 'contracting entity to ' + ENTITIES[f.entity][0] : (k === 'terms' ? 'payment terms to ' + f.terms : k + (k === 'name' || k === 'legal' ? ' to "' + f[k] + '"' : ''))); } });
                    if (o.owner !== f.owner) { changes.push('account owner to ' + NAME[f.owner]); }
                    if (!!o.client !== f.isClient || !!o.supplier !== f.isSupplier) { changes.push('relationship to ' + [f.isClient ? 'Client' : '', f.isSupplier ? 'Supplier' : ''].filter(Boolean).join(' and ')); }
                    if (o.api !== f.api) { changes.push(f.api ? 'connected by API' : 'no API'); }
                }
                var hadSupplier = !!o.supplier;
                $.extend(o, { name: f.name, legal: f.legal, tax: f.tax, country: f.country, currency: f.currency, terms: f.terms, entity: f.entity, website: f.website === 'https://' ? '' : f.website, owner: f.owner, api: f.api, address: f.address });
                o.client = f.isClient ? (o.client ? $.extend(o.client, { type: $('#oClientType').val() }) : { id: '', type: $('#oClientType').val() }) : null;
                o.supplier = f.isSupplier ? (o.supplier ? $.extend(o.supplier, { type: $('#oSupType').val() }) : { id: '', type: $('#oSupType').val() }) : null;
                if (isNew) {
                    o.id = 'ORG-' + ('000' + (ORGS.length + 1)).slice(-4); o.status = 'Onboarding'; o.created = TODAY;
                    o.done = [[USER, TODAY, 'Request logged']];
                    log(o, 'Organization created (' + rel(o) + '). Onboarding started: ' + stepsFor(o)[0].name + ' completed.');
                    ORGS.push(o); table.row.add(o);
                } else {
                    if (o.status === 'Active' && !hadSupplier && o.supplier) { changes.push('supplier onboarding needed before traffic'); }
                    if (changes.length) { log(o, 'Updated ' + changes.join(', ')); }
                }
                redraw();
                if (isNew) { openOrg(o, 'tabContacts'); } else { $('#orgModal').modal('hide'); }
            });

            /* Suspend, deactivate, reactivate. PUT /api/organizations/{id}/status, written to the Audit Log */
            var pending = null;
            function openStatus(o, what) {
                pending = { o: o, what: what };
                var impact = [], errs = [];
                if (what === 'suspend') {
                    $('#sTitle').text('Suspend'); $('#sText').text('Use this for a quality, fraud or payment problem. Nothing is deleted and you can reactivate at any time.');
                    if (o.supplier) { impact.push('Traffic paused on all surveys' + (o.ints.length ? ' and ' + o.ints.join(', ') + ' paused' : '')); }
                    if (o.client) { impact.push(o.live ? plural(o.live, 'live survey') + ' stop taking new respondents' : 'No live surveys'); }
                    impact.push('Supplier payments and client invoices are held for review by Finance');
                } else {
                    $('#sTitle').text('Deactivate'); $('#sText').text('For an organization HBG no longer works with. History, invoices and reports are kept.');
                    if (o.live) { errs.push(plural(o.live, 'live survey') + ' still running. Close them first.'); }
                    if (o.ints.length && o.status !== 'Suspended') { errs.push('Integration ' + o.ints.join(', ') + ' is active. Disable it in API Settings first.'); }
                    impact.push('Contacts are kept but no longer receive emails');
                    impact.push('Agreements stay on file');
                }
                $('#sSub').text(o.name + ' · ' + o.id);
                $('#sImpact').html(impact.map(function(t) { return '<li>' + esc(t) + '</li>'; }).join(''));
                $('#sErrors').html(errs.map(esc).join('<br>')).toggleClass('d-none', !errs.length); $('#sConfirm').prop('disabled', errs.length > 0).text(what === 'suspend' ? 'Suspend' : 'Deactivate');
                $('#sReason').val('').removeClass('is-invalid');
                $('#orgModal').modal('hide'); $('#statusModal').modal('show');
            }
            $('#sConfirm').on('click', function() {
                var o = pending.o, reason = $.trim($('#sReason').val());
                if (!reason) { $('#sReason').addClass('is-invalid'); return; }
                if (pending.what === 'suspend') { o.status = 'Suspended'; o.note = reason; log(o, 'Suspended. Reason: ' + reason + '.' + (o.supplier ? ' Traffic paused on all surveys.' : '')); }
                else { o.status = 'Inactive'; o.note = reason; o.contacts.forEach(function(c) { c.primary = c.primary; }); log(o, 'Deactivated. Reason: ' + reason + '.'); }
                $('#statusModal').modal('hide'); redraw();
            });
            function reactivate(o) {
                var errs = readiness(o);
                if (errs.length) { openOrg(o, 'tabDocs'); $('#oErrors').html('Cannot reactivate yet: ' + errs.map(esc).join(', ') + '.').removeClass('d-none'); return; }
                var was = o.status; o.status = 'Active'; o.note = ''; log(o, 'Reactivated' + (was === 'Suspended' && o.ints.length ? '. Integration ' + o.ints.join(', ') + ' stays paused until the Integration Team re-enables it.' : '.'));
                $('#orgModal').modal('hide'); redraw();
            }
            $('#oSuspend').on('click', function() { openStatus(editing, 'suspend'); });
            $('#oDeactivate').on('click', function() { openStatus(editing, 'deactivate'); });
            $('#oReactivate').on('click', function() { reactivate(editing); });
            $('#orgTable').on('click', '.js-open', function() { openOrg(table.row($(this).closest('tr')).data()); });
            $('#orgTable').on('click', '.js-act', function() {
                var o = table.row($(this).closest('tr')).data(), a = $(this).data('act');
                if (a === 'suspend' || a === 'deactivate') { openStatus(o, a); } else if (a === 'reactivate') { reactivate(o); } else { openOrg(o, a); }
            });
            $('#addOrg').on('click', function() { openOrg(blank()); });

            $('#exportCsv').on('click', function() {
                var rows = [['Org ID', 'Name', 'Legal Name', 'Tax ID', 'Client ID', 'Client Type', 'Supplier ID', 'Supplier Type', 'Country', 'Region', 'Currency', 'Payment Terms', 'HBG Entity', 'Account Owner', 'API', 'Status', 'Contacts', 'Missing Contact Types', 'Agreements', 'Live Surveys', 'Created']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(o) {
                    rows.push([o.id, o.name, o.legal, o.tax, o.client ? o.client.id : '', o.client ? o.client.type : '', o.supplier ? o.supplier.id : '', o.supplier ? o.supplier.type : '', o.country, COUNTRIES[o.country], o.currency, o.terms, ENTITIES[o.entity][0], NAME[o.owner], o.api ? 'Yes' : 'No', o.status,
                        o.contacts.filter(function(c) { return c.active; }).map(function(c) { return c.name + ' (' + c.type + ', ' + c.email + ')'; }).join('; '), missing(o).join('; '),
                        agreements(o).map(function(a) { return a.type + ': ' + (a.doc ? a.state + (a.doc.expires ? ' to ' + a.doc.expires : '') : 'not signed'); }).join('; '), o.live, o.created]);
                });
                var url = URL.createObjectURL(new Blob([rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n')], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a'); link.href = url; link.download = 'hbg-organizations-' + TODAY + '.csv';
                document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
            });

            /* Deep links: ?id=ORG-0013, ?supplier=SUP-000008, ?client=CL-000101, ?status=Onboarding, ?check=agreement, ?type=Supplier, ?new=1 */
            var params = new URLSearchParams(window.location.search);
            if ($('#statusFilter option').filter(function() { return this.value === params.get('status'); }).length) { $('#statusFilter').val(params.get('status')); }
            if (params.get('check') === 'agreement' || params.get('check') === 'contacts') { $('#checkFilter').val(params.get('check')); }
            if (params.get('type') === 'Client' || params.get('type') === 'Supplier') { $('#relFilter').val(params.get('type')); }
            redraw();
            var target = byId(params.get('id')) || ORGS.filter(function(o) { return (o.supplier && o.supplier.id === params.get('supplier')) || (o.client && o.client.id === params.get('client')); })[0];
            if (target) { openOrg(target); } else if (params.get('new')) { openOrg(blank()); }
        });
    </script>

<?php include("../footer.php") ?>
