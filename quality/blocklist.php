<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list blocklist">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-ban"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Blocklist</h6>
                            <div class="client-meta"> IPs, networks, devices, respondents and supplier PIDs stopped at the security layer, plus the allowlist of trusted exceptions. </div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <div class="btn-group range-switch mr-2" role="group" id="rangeSwitch">
                            <button type="button" class="btn btn-light-custom btn-sm" data-range="1">Today</button>
                            <button type="button" class="btn btn-light-custom btn-sm active" data-range="7">7 Days</button>
                            <button type="button" class="btn btn-light-custom btn-sm" data-range="30">30 Days</button>
                        </div>
                        <button id="exportEntries" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <button id="openImport" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-file-import"></i> Bulk Import
                        </button>
                        <button id="openAdd" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-plus"></i> Add Entry
                        </button>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Active Blocks </div>
                            <div class="summary-value" id="sumActive"> 0 </div>
                            <div class="summary-change" id="sumActiveSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-ban"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Blocked Attempts </div>
                            <div class="summary-value" id="sumHits"> 0 </div>
                            <div class="summary-change" id="sumHitsSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-shield-alt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Expiring in 7 Days </div>
                            <div class="summary-value" id="sumExpiring"> 0 </div>
                            <div class="summary-change" id="sumExpiringSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-hourglass-half"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Allowlist Exceptions </div>
                            <div class="summary-value" id="sumAllow"> 0 </div>
                            <div class="summary-change" id="sumAllowSub"></div>
                            <div class="summary-icon green"><i class="fas fa-check-circle"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- CHARTS -->
            <div class="row">
                <div class="col-lg-8 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card qd-chart mb-0">
                        <div class="chart-title">Blocked Attempts by Entry Type</div>
                        <div class="chart-sub" id="hitSub"></div>
                        <div class="chart-wrap"><canvas id="hitChart"></canvas></div>
                        <div class="qd-legend" id="hitLegend"></div>
                    </div>
                </div>
                <div class="col-lg-4 mb-3">
                    <div class="card payslip-card position-relative flex-fill custom-card qd-chart mb-0">
                        <div class="chart-title">Most Hit Entries</div>
                        <div class="chart-sub" id="topSub"></div>
                        <ul class="reason-list" id="topList"></ul>
                    </div>
                </div>
            </div>

            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-list-alt"></i> </div>
                        <div>
                            <h3 class="card-title" id="entryTitle">Blocklist Entries</h3>
                            <div class="section-subtitle" id="entrySub"></div>
                        </div>
                    </div>
                    <div class="btn-group range-switch" role="group" id="listSwitch">
                        <button type="button" class="btn btn-light-custom btn-sm active" data-list="block">Blocklist</button>
                        <button type="button" class="btn btn-light-custom btn-sm" data-list="allow">Allowlist</button>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="entrySearch" class="form-control" placeholder="Value, entry ID, reason...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="typeFilter" class="custom-select"><option value=""> All Entry Types </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="scopeFilter" class="custom-select">
                                <option value=""> All Scopes </option>
                                <option value="global">Global</option>
                                <option value="supplier">One supplier</option>
                                <option value="client">One client</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="sourceFilter" class="custom-select"><option value=""> All Sources </option></select>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="statusFilter" class="custom-select">
                                <option value="Active">Active</option>
                                <option value="expiring">Expiring in 7 days</option>
                                <option value="Expired">Expired</option>
                                <option value="Removed">Removed</option>
                                <option value="">All statuses</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-4">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="bulk-bar" id="bulkBar">
                    <strong id="bulkCount">0 selected</strong>
                    <button type="button" class="btn btn-light-custom btn-sm js-bulk" data-act="extend"><i class="fas fa-calendar-plus"></i> Extend 90 Days</button>
                    <button type="button" class="btn btn-light-custom btn-sm js-bulk" data-act="remove"><i class="fas fa-trash-alt"></i> Remove</button>
                    <button type="button" class="btn btn-link btn-sm" id="clearSel">Clear selection</button>
                </div>
                <div class="table-responsive">
                    <table id="entryTable" class="table custom-table entry-table">
                        <thead>
                            <tr>
                                <th class="sel-col"><input type="checkbox" id="selAll" title="Select all entries on this page"></th>
                                <th>Entry</th>
                                <th>Scope</th>
                                <th>Source</th>
                                <th>Added</th>
                                <th>Expires</th>
                                <th class="text-right" id="hitHead">Blocked</th>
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
        ADD / EDIT ENTRY MODAL
    ========================================================= -->
    <div class="modal fade" id="entryModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="formTitle">Add Entry</h5>
                        <small class="text-muted" id="formSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="form-group">
                        <label class="d-block">List</label>
                        <div class="btn-group range-switch" role="group" id="formList">
                            <button type="button" class="btn btn-light-custom btn-sm active" data-list="block"><i class="fas fa-ban"></i> Block</button>
                            <button type="button" class="btn btn-light-custom btn-sm" data-list="allow"><i class="fas fa-check"></i> Allow</button>
                        </div>
                        <span class="form-help mt-1" id="formListHelp"></span>
                    </div>
                    <div class="form-row">
                        <div class="form-group col-md-5">
                            <label for="formType">Type <span class="text-danger">*</span></label>
                            <select id="formType" class="custom-select"></select>
                        </div>
                        <div class="form-group col-md-7">
                            <label for="formValue">Value <span class="text-danger">*</span></label>
                            <input id="formValue" class="form-control mono" autocomplete="off">
                            <div class="invalid-feedback" id="formValueError"></div>
                            <span class="form-help mt-1" id="formValueHelp"></span>
                        </div>
                    </div>
                    <div class="form-row">
                        <div class="form-group col-md-5">
                            <label for="formScope">Applies to</label>
                            <select id="formScope" class="custom-select">
                                <option value="global">All suppliers and surveys</option>
                                <option value="supplier">One supplier</option>
                                <option value="client">One client's surveys</option>
                            </select>
                        </div>
                        <div class="form-group col-md-7" id="formSupWrap">
                            <label for="formSup">Supplier <span class="text-danger">*</span></label>
                            <select id="formSup" class="custom-select"><option value="">Choose a supplier</option></select>
                            <div class="invalid-feedback">Choose a supplier.</div>
                        </div>
                        <div class="form-group col-md-7" id="formClientWrap">
                            <label for="formClient">Client <span class="text-danger">*</span></label>
                            <select id="formClient" class="custom-select"><option value="">Choose a client</option></select>
                            <div class="invalid-feedback">Choose a client.</div>
                        </div>
                    </div>
                    <div class="form-group" id="formSkipsWrap">
                        <label for="formSkips">Checks to skip</label>
                        <select id="formSkips" class="custom-select"></select>
                    </div>
                    <div class="form-row">
                        <div class="form-group col-md-5">
                            <label for="formExpiry">Expires</label>
                            <select id="formExpiry" class="custom-select">
                                <option value="0">Never</option>
                                <option value="7">In 7 days</option>
                                <option value="30">In 30 days</option>
                                <option value="90">In 90 days</option>
                                <option value="365">In 1 year</option>
                                <option value="date">On a date</option>
                            </select>
                        </div>
                        <div class="form-group col-md-7" id="formDateWrap">
                            <label for="formDate">Expiry date <span class="text-danger">*</span></label>
                            <input type="date" id="formDate" class="form-control">
                            <div class="invalid-feedback">Pick a date after today.</div>
                        </div>
                    </div>
                    <div id="formConflict"></div>
                    <div class="form-group mb-0">
                        <label for="formReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="formReason" class="form-control" rows="2" style="height:auto"></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="formOk"> Add Entry </button>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        BULK IMPORT MODAL
    ========================================================= -->
    <div class="modal fade" id="importModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title">Bulk Import</h5>
                        <small class="text-muted">One value per line. The type of each line is detected from its format.</small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="row">
                        <div class="col-md-7 mb-3">
                            <label for="importText">Values <span class="text-danger">*</span></label>
                            <textarea id="importText" class="form-control mono" rows="9" style="height:auto" placeholder="185.220.101.47&#10;45.133.1.0/24&#10;AS24940&#10;fp_9c1e…a07b&#10;RSP-0209931"></textarea>
                            <span class="form-help mt-1">Accepts IP addresses, IP ranges in CIDR form, networks (AS numbers), device fingerprints and respondent IDs. Supplier PIDs import only when one supplier is chosen.</span>
                        </div>
                        <div class="col-md-5">
                            <div class="form-group">
                                <label class="d-block">List</label>
                                <div class="btn-group range-switch" role="group" id="importList">
                                    <button type="button" class="btn btn-light-custom btn-sm active" data-list="block"><i class="fas fa-ban"></i> Block</button>
                                    <button type="button" class="btn btn-light-custom btn-sm" data-list="allow"><i class="fas fa-check"></i> Allow</button>
                                </div>
                            </div>
                            <div class="form-group">
                                <label for="importSup">Applies to</label>
                                <select id="importSup" class="custom-select"><option value="">All suppliers and surveys</option></select>
                            </div>
                            <div class="form-group">
                                <label for="importExpiry">Expires</label>
                                <select id="importExpiry" class="custom-select">
                                    <option value="0">Never</option>
                                    <option value="30">In 30 days</option>
                                    <option value="90" selected>In 90 days</option>
                                    <option value="365">In 1 year</option>
                                </select>
                            </div>
                            <div class="form-group mb-0">
                                <label for="importReason">Reason <span class="text-danger">*</span></label>
                                <textarea id="importReason" class="form-control" rows="2" style="height:auto"></textarea>
                                <div class="invalid-feedback">Add a reason.</div>
                            </div>
                        </div>
                    </div>
                    <div id="importResult"></div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm mr-auto" id="importCheck"><i class="fas fa-check-double"></i> Check List</button>
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="importOk" disabled> Import </button>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        ENTRY DETAIL MODAL
    ========================================================= -->
    <div class="modal fade" id="viewModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="viewTitle">Entry</h5>
                        <small class="text-muted" id="viewSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="review-grid mb-3" id="viewGrid"></div>
                    <div class="row">
                        <div class="col-md-7 mb-3 mb-md-0">
                            <div class="section-subtitle font-weight-bold mb-2" id="viewHitTitle">Recent attempts</div>
                            <div class="hit-wrap" id="viewHits"></div>
                        </div>
                        <div class="col-md-5">
                            <div class="section-subtitle font-weight-bold mb-2">History</div>
                            <ul class="event-list" id="viewHistory"></ul>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm mr-auto text-danger" id="viewRemove"><i class="fas fa-trash-alt"></i> Remove</button>
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Close </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="viewEdit"> Edit Entry </button>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        CONFIRM MODAL (remove, restore, extend; one entry or many)
    ========================================================= -->
    <div class="modal fade" id="confirmModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="confirmTitle">Confirm</h5>
                        <small class="text-muted" id="confirmSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="small mb-3" id="confirmText"></div>
                    <div class="form-group mb-0">
                        <label for="confirmReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="confirmReason" class="form-control" rows="2" style="height:auto"></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="confirmOk"> Confirm </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — same suppliers, surveys and fraud rules as the other Quality & Fraud pages
            In production: GET /api/blocklist?list=&type=&scope=&source=&status= and GET /api/blocklist/hits?from=&to=
            ===================================================== */
            var TODAY = '2026-10-19', NOW_HOUR = 14, USER = 'You', HISTORY_DAYS = 60;
            var REVIEWERS = ['Priya K.', 'Daniel R.', 'Mark T.'];
            var SUPPLIERS = {
                'SUP-000001': { name: 'Panel Network Global', pid: 'PNG', markets: ['US', 'CA', 'UK', 'AU', 'DE', 'MX'], w: 6 },
                'SUP-000002': { name: 'Insight Supply Ltd.', pid: 'ISL', markets: ['US', 'CA', 'UK', 'DE', 'IN'], w: 5 },
                'SUP-000003': { name: 'Audience Hub', pid: 'AH', markets: ['US', 'UK', 'AU'], w: 6 },
                'SUP-000004': { name: 'Research Panel Co.', pid: 'RPC', markets: ['US', 'CA', 'DE', 'MX'], w: 4 },
                'SUP-000005': { name: 'Mobile Pulse', pid: 'MP', markets: ['US', 'IN'], w: 12 },
                'SUP-000006': { name: 'B2B Voices', pid: 'B2B', markets: ['US', 'UK', 'DE'], w: 1 },
                'SUP-000007': { name: 'HBG Owned Panel', pid: 'HBG', markets: ['US', 'UK', 'IN', 'AU'], w: 2 },
                'SUP-000008': { name: 'Rewards Republic', pid: 'RR', markets: ['US', 'AU'], w: 5, suspendedOn: '2026-10-10' }
            };
            var SUP_COLOR = { 'SUP-000001': '#3f4bb0', 'SUP-000002': '#2a9d88', 'SUP-000003': '#d9a800', 'SUP-000004': '#b0478a', 'SUP-000005': '#e07b39', 'SUP-000006': '#5b8fd6', 'SUP-000007': '#6c6d6d', 'SUP-000008': '#a33b3b' };
            var SURVEYS = [['SUR-000001', 'US', 'Cint'], ['SUR-000002', 'CA', 'Cint'], ['SUR-000003', 'UK', 'Dynata'], ['SUR-000008', 'AU', 'PureSpectrum'], ['SUR-000013', 'US', 'Dynata'], ['SUR-000014', 'MX', 'Dynata'], ['SUR-000016', 'DE', 'Ipsos'], ['SUR-000005', 'IN', 'Toluna'], ['SUR-000015', 'UK', 'Toluna']];
            var CLIENTS = ['Cint', 'Dynata', 'Ipsos', 'PureSpectrum', 'Toluna'];
            var CLIENT_BLOCKS = { 'Cint': ['SUP-000003'], 'Dynata': ['SUP-000005'] };
            /* Entry types: how a value is checked and shown. rate is the base daily hit rate of an active entry */
            var TYPES = {
                ip: { name: 'IP address', noun: 'IP address', color: '#3f4bb0', rate: 0.09, help: 'A single IPv4 address, for example 185.220.101.47.', test: function(v) { return /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.test(v) && v.split('.').every(function(p) { return +p <= 255; }); } },
                range: { name: 'IP range', noun: 'IP range', color: '#5b8fd6', rate: 0.5, help: 'CIDR form from /16 to /31, for example 45.133.1.0/24.', test: function(v) { var m = /^(.+)\/(\d{1,2})$/.exec(v); return !!m && TYPES.ip.test(m[1]) && +m[2] >= 16 && +m[2] <= 31; } },
                asn: { name: 'Network (ASN)', noun: 'network', color: '#2a9d88', rate: 1.1, help: 'An autonomous system number, for example AS24940. Blocks every IP the network announces.', test: function(v) { return /^AS\d{1,10}$/.test(v); } },
                device: { name: 'Device', noun: 'device', color: '#e07b39', rate: 0.12, help: 'A device fingerprint from the security layer, starting fp_.', test: function(v) { return /^fp_[0-9a-f]{4}(…|\.\.\.)?[0-9a-f]{4,60}$/.test(v); } },
                respondent: { name: 'Respondent', noun: 'respondent', color: '#b0478a', rate: 0.05, help: 'An HBG respondent ID, for example RSP-0209931.', test: function(v) { return /^RSP-\d{7}$/.test(v); } },
                pid: { name: 'Supplier PID', noun: 'supplier PID', color: '#d9a800', rate: 0.06, help: 'The panelist ID the supplier sends. Always tied to one supplier.', test: function(v) { return /^[A-Za-z0-9_-]{3,40}$/.test(v); } }
            };
            var SOURCES = {
                rule: { name: 'Fraud rule', icon: 'fa-robot' },
                review: { name: 'Event review', icon: 'fa-user-secret' },
                duplicate: { name: 'Duplicate Detection', icon: 'fa-clone' },
                risk: { name: 'Fraud Dashboard', icon: 'fa-shield-alt' },
                client: { name: 'Client request', icon: 'fa-building' },
                import: { name: 'Bulk import', icon: 'fa-file-import' },
                manual: { name: 'Added manually', icon: 'fa-user-edit' }
            };
            /* What an allowlist entry lets through */
            var SKIPS = { all: 'All fraud checks', ip: 'IP checks (VPN, reputation, geo, velocity)', velocity: 'Velocity checks only', device: 'Device and duplicate checks' };
            var ASNS = [['AS16509', 'Amazon (hosting)'], ['AS24940', 'Hetzner (hosting)'], ['AS16276', 'OVH (hosting)'], ['AS63949', 'Linode (hosting)'], ['AS20473', 'Vultr (hosting)'], ['AS212238', 'Datacamp (VPN exit)'], ['AS396982', 'Google Cloud (hosting)'], ['AS9009', 'M247 (VPN provider)']];

            function seeded(str) {
                var h = 1779033703 ^ str.length;
                for (var i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
                return function() {
                    h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16;
                    return (h >>> 0) / 4294967296;
                };
            }
            function ymd(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
            function addDays(s, n) { var d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
            function daysBetween(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000); }
            var rnd = seeded('blocklist');
            function pick(a) { return a[Math.floor(rnd() * a.length)]; }
            function pickW(map) { var t = 0, k; for (k in map) { t += map[k].w; } var x = rnd() * t; for (k in map) { x -= map[k].w; if (x < 0) { return k; } } return k; }
            function hex(n) { var s = ''; while (s.length < n) { s += Math.floor(rnd() * 16).toString(16); } return s; }
            /* Public addresses only: skips the private, loopback and link-local first octets */
            function ipv4() { var a; do { a = 20 + Math.floor(rnd() * 200); } while ([127, 169, 172, 192].indexOf(a) > -1); return a + '.' + Math.floor(rnd() * 250) + '.' + Math.floor(rnd() * 250) + '.' + (1 + Math.floor(rnd() * 250)); }
            /* Share of a day's traffic that has arrived by NOW_HOUR, from the platform's hourly curve */
            var HOUR_CURVE = [0.3, 0.2, 0.15, 0.15, 0.2, 0.35, 0.6, 0.85, 1, 1.1, 1.15, 1.2, 1.25, 1.2, 1.15, 1.1, 1.1, 1.2, 1.35, 1.45, 1.4, 1.2, 0.9, 0.55];
            var DAY_SHARE = HOUR_CURVE.slice(0, NOW_HOUR + 1).reduce(function(a, b) { return a + b; }, 0) / HOUR_CURVE.reduce(function(a, b) { return a + b; }, 0);

            /* Per type: which sources add entries, the scope they use and how long they last (0 = never expires) */
            var PLAN = {
                ip: { n: 64, sources: [['rule', 0.45, 14], ['review', 0.3, 90], ['manual', 0.1, 0], ['import', 0.15, 365]] },
                range: { n: 18, sources: [['risk', 0.3, 365], ['manual', 0.4, 0], ['import', 0.3, 365]] },
                asn: { n: 6, sources: [['manual', 1, 0]] },
                device: { n: 82, sources: [['rule', 0.5, 30], ['duplicate', 0.25, 90], ['review', 0.25, 0]] },
                respondent: { n: 34, sources: [['review', 0.5, 0], ['client', 0.3, 0], ['duplicate', 0.2, 0]] },
                pid: { n: 16, sources: [['duplicate', 0.6, 0], ['manual', 0.4, 0]] }
            };
            var RULE_REF = { ip: ['FR-0003', 'FR-0009'], device: ['FR-0001', 'FR-0007', 'FR-0011'] };
            var RULE_NAME = { 'FR-0001': 'Duplicate fingerprint', 'FR-0003': 'VPN or proxy', 'FR-0007': 'High-risk device', 'FR-0009': 'IP velocity', 'FR-0011': 'Bot behaviour' };
            var MANUAL_REASON = {
                ip: ['Repeated fraud from this address across surveys', 'Known click farm address reported by a client'],
                range: ['Hosting range used to cycle VPN exits', 'Range linked to an incentive fraud ring', 'Datacenter block with no residential users'],
                asn: ['Hosting network, no genuine panel traffic', 'VPN exit network'],
                pid: ['Supplier confirmed the panelist is fraudulent', 'PID reused across many respondent IDs']
            };

            var ENTRIES = [], seq = 120;
            function newId() { seq += 1; return 'BL-' + ('000000' + seq).slice(-6); }
            function supPick() { return pickW(SUPPLIERS); }
            function sourceRef(src, type) {
                if (src === 'rule') { return pick(RULE_REF[type]); }
                if (src === 'review') { return 'QE-' + ('000000' + (47200 + Math.floor(rnd() * 1100))).slice(-6); }
                if (src === 'duplicate') { return 'DUP-' + ('0000' + (8000 + Math.floor(rnd() * 270))).slice(-5); }
                if (src === 'import') { return 'IMP-00' + (11 + Math.floor(rnd() * 9)); }
                return '';
            }
            function reasonFor(src, ref, type, client) {
                if (src === 'rule') { return 'Added automatically by ' + ref + ' ' + RULE_NAME[ref]; }
                if (src === 'review') { return 'Fraud confirmed in ' + ref; }
                if (src === 'duplicate') { return 'Repeat entries found in ' + ref; }
                if (src === 'risk') { return 'Top risk source on the Fraud Dashboard'; }
                if (src === 'client') { return client + ' asked us to exclude this respondent from their surveys'; }
                if (src === 'import') { return 'Imported from the partner abuse feed'; }
                return pick(MANUAL_REASON[type] || ['Added after investigation']);
            }
            $.each(PLAN, function(type, p) {
                for (var i = 0; i < p.n; i++) {
                    var x = rnd(), s = p.sources[0];
                    for (var j = 0; j < p.sources.length; j++) { x -= p.sources[j][1]; if (x < 0) { s = p.sources[j]; break; } }
                    var src = s[0], life = s[1] ? s[2] : 0, ref = sourceRef(src, type);
                    /* Auto-added entries churn, so most of them are recent; manual ones go back 18 months */
                    var added = addDays(TODAY, -Math.floor(Math.pow(rnd(), src === 'rule' ? 1.2 : 1.8) * (src === 'rule' ? 120 : 540)));
                    var sup = supPick(), scope = 'global', client = '';
                    if (type === 'pid') { scope = 'supplier'; }
                    else if (src === 'client') { scope = 'client'; client = pick(CLIENTS); }
                    else if (type === 'ip' && rnd() < 0.12) { scope = 'supplier'; }
                    var value = type === 'ip' ? ipv4()
                        : type === 'range' ? (rnd() < 0.8 ? ipv4().replace(/\.\d+$/, '.0') + '/24' : ipv4().replace(/\.\d+\.\d+$/, '.0.0') + '/16')
                        : type === 'asn' ? ASNS[i][0]
                        : type === 'device' ? 'fp_' + hex(4) + '…' + hex(4)
                        : type === 'respondent' ? 'RSP-0' + (204118 + Math.floor(rnd() * 12000))
                        : SUPPLIERS[sup].pid + '-' + (10000 + Math.floor(rnd() * 89999));
                    var by = src === 'rule' ? 'System' : pick(REVIEWERS);
                    var e = {
                        id: newId(), list: 'block', type: type, value: value, label: type === 'asn' ? ASNS[i][1] : '', scope: scope, sup: scope === 'supplier' ? sup : '', client: client, skips: '',
                        source: src, ref: ref, reason: reasonFor(src, ref, type, client), added: added, addedBy: by, expires: life ? addDays(added, life) : '', removed: '', removedBy: '',
                        heat: 0.3 + Math.pow(rnd(), 2) * 3.5, hits: 0, prevHits: 0, lastHit: null,
                        history: [{ date: added, text: (by === 'System' ? 'Added by ' + ref : 'Added by ' + by) + (life ? ', expiring after ' + life + ' days' : '') }]
                    };
                    /* Some older manual entries were taken off again */
                    if (src !== 'rule' && daysBetween(added, TODAY) > 40 && rnd() < 0.08) {
                        e.removed = addDays(added, 20 + Math.floor(rnd() * (daysBetween(added, TODAY) - 20)));
                        e.removedBy = pick(REVIEWERS);
                        e.history.push({ date: e.removed, text: 'Removed by ' + e.removedBy + ': ' + pick(['Shared mobile carrier IP, genuine users affected', 'Supplier fixed the PID mapping', 'False positive confirmed with the client']) });
                    }
                    /* A few rule entries were renewed once by a reviewer */
                    if (src === 'rule' && rnd() < 0.15 && e.expires < TODAY && daysBetween(e.expires, TODAY) < 40) {
                        var renewed = e.expires;
                        e.expires = addDays(renewed, 90);
                        e.history.push({ date: renewed, text: 'Extended 90 days by ' + pick(REVIEWERS) });
                    }
                    ENTRIES.push(e);
                }
            });
            /* The device the Fraud Dashboard shows as Blocklisted */
            ENTRIES.push({
                id: newId(), list: 'block', type: 'device', value: 'fp_41d0…e93c', label: '', scope: 'global', sup: '', client: '', skips: '', source: 'risk', ref: '', reason: 'Top risk source on the Fraud Dashboard, 64 attempts through Mobile Pulse in 7 days',
                added: '2026-10-16', addedBy: 'Daniel R.', expires: '', removed: '', removedBy: '', heat: 3.2, hits: 0, prevHits: 0, lastHit: null, history: [{ date: '2026-10-16', text: 'Added by Daniel R. from the Fraud Dashboard' }]
            });
            /* Allowlist: trusted networks, QA devices and client test respondents */
            [
                ['range', '203.0.113.0/28', 'global', '', 'ip', 'HBG office network. Staff test links from here', '2025-11-04', '', 'manual'],
                ['range', '198.51.100.0/27', 'global', '', 'all', 'QA lab VPN used for survey link testing', '2026-02-17', '', 'manual'],
                ['asn', 'AS786', 'global', '', 'velocity', 'Jisc university network. Shared campus NAT trips the velocity rule', '2026-05-22', '', 'manual'],
                ['device', 'fp_0a11…c3d2', 'global', '', 'all', 'QA test device (iPhone 15)', '2026-03-09', '2027-03-09', 'manual'],
                ['device', 'fp_0a11…77e0', 'global', '', 'all', 'QA test device (Pixel 8)', '2026-03-09', '2027-03-09', 'manual'],
                ['device', 'fp_5b72…0e19', 'global', '', 'device', 'QA test device (Windows desktop)', '2026-06-30', '2026-10-24', 'manual'],
                ['respondent', 'RSP-0200001', 'client', 'Dynata', 'all', 'Dynata soft-launch test respondent', '2026-09-28', '2026-10-28', 'client'],
                ['respondent', 'RSP-0200002', 'client', 'Dynata', 'all', 'Dynata soft-launch test respondent', '2026-09-28', '2026-10-28', 'client'],
                ['ip', '192.0.2.41', 'client', 'Ipsos', 'ip', 'Ipsos office IP for their own test completes', '2026-08-12', '', 'client'],
                ['ip', '192.0.2.77', 'client', 'Toluna', 'ip', 'Toluna office IP, project kickoff testing', '2026-07-01', '2026-09-30', 'client'],
                ['device', 'fp_93ce…4a10', 'global', '', 'device', 'Kiosk tablet at a client research facility', '2026-04-15', '', 'manual']
            ].forEach(function(a) {
                var by = pick(REVIEWERS);
                ENTRIES.push({
                    id: newId(), list: 'allow', type: a[0], value: a[1], label: a[0] === 'asn' ? 'Jisc (education)' : '', scope: a[2], sup: '', client: a[3], skips: a[4], source: a[8], ref: '', reason: a[5],
                    added: a[6], addedBy: by, expires: a[7], removed: '', removedBy: '', heat: a[0] === 'asn' ? 4 : 1, hits: 0, prevHits: 0, lastHit: null, history: [{ date: a[6], text: 'Added by ' + by }]
                });
            });

            function status(e) { return e.removed ? 'Removed' : (e.expires && e.expires < TODAY ? 'Expired' : 'Active'); }
            function lastDay(e) { return e.removed ? e.removed : (e.expires && e.expires < TODAY ? e.expires : TODAY); }

            /* Daily hits for the last HISTORY_DAYS days (index 0 = today, partial up to NOW_HOUR).
               Sources hit hard right after they are blocked, then fall back to a trickle */
            function fillDaily(e) {
                var r = seeded(e.id + e.value), base = TYPES[e.type].rate * (e.list === 'allow' ? 6 : 1);
                e.daily = [];
                for (var k = 0; k < HISTORY_DAYS; k++) {
                    var day = addDays(TODAY, -k), n = 0;
                    if (day >= e.added && day <= lastDay(e)) {
                        var age = daysBetween(e.added, day), m = base * e.heat * (Math.exp(-age / 12) * 2.2 + 0.25) * (k === 0 ? DAY_SHARE : 1);
                        n = Math.floor(m + r());
                    }
                    e.daily.push(n);
                }
                var first = e.daily.findIndex(function(v) { return v > 0; });
                if (first > -1) { e.lastHit = new Date(addDays(TODAY, -first) + 'T00:00:00'); e.lastHit.setHours(first === 0 ? Math.floor(r() * (NOW_HOUR + 1)) : 6 + Math.floor(r() * 17), Math.floor(r() * 60)); }
                else { e.lastHit = null; }
            }
            ENTRIES.forEach(fillDaily);

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function swatch(color) { return '<span style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px;background:' + color + '"></span>'; }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function when(d) { return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
            function maskIp(s) { var p = s.split('.'); return p[0] + '.' + p[1] + '.x.' + p[3]; }
            /* Single IPs are personal data, so they are masked like everywhere else in Quality & Fraud */
            function shown(e) { return e.type === 'ip' ? maskIp(e.value) : e.value; }
            function scopeText(e) { return e.scope === 'supplier' ? SUPPLIERS[e.sup].name : (e.scope === 'client' ? e.client + ' surveys' : 'All suppliers and surveys'); }
            function sourceLink(e) {
                if (e.source === 'review' && e.ref) { return '<a href="suspicious-activity.php?id=' + e.ref + '">' + e.ref + '</a>'; }
                if (e.source === 'duplicate' && e.ref) { return '<a href="duplicate-detection.php">' + e.ref + '</a>'; }
                if (e.source === 'risk') { return '<a href="fraud-dashboard.php">Top risk sources</a>'; }
                return esc(e.ref || (e.addedBy === 'System' ? '' : e.addedBy));
            }
            function plural(n, w) { return num(n) + ' ' + w + (n === 1 ? '' : 's'); }

            /* Filter options */
            $.each(TYPES, function(k, t) { $('#typeFilter, #formType').append(new Option(t.name, k)); });
            $.each(SOURCES, function(k, s) { $('#sourceFilter').append(new Option(s.name, k)); });
            $.each(SUPPLIERS, function(k, s) { $('#formSup, #importSup').append(new Option(s.name, k)); });
            CLIENTS.forEach(function(c) { $('#formClient').append(new Option(c, c)); });
            $.each(SKIPS, function(k, s) { $('#formSkips').append(new Option(s, k)); });

            /* =====================================================
            RANGE: hits in the selected period and the one before it
            ===================================================== */
            var range = 7, list = 'block';
            function sumDays(e, from, to) { var t = 0; for (var k = from; k <= to; k++) { t += e.daily[k] || 0; } return t; }
            function recompute() {
                ENTRIES.forEach(function(e) {
                    if (range === 1) { e.hits = e.daily[0]; e.prevHits = Math.round(e.daily[1] * DAY_SHARE); }
                    else { e.hits = sumDays(e, 0, range - 1); e.prevHits = sumDays(e, range, range * 2 - 1); }
                });
            }
            function rangeLabel() { return range === 1 ? 'today' : 'last ' + range + ' days'; }
            recompute();

            /* =====================================================
            DATATABLE
            ===================================================== */
            var selected = {};
            var STATUS_CLASS = { Active: 'b-active', Expired: 'b-expired', Removed: 'b-removed' };
            function selectable(e) { return status(e) !== 'Removed'; }
            var table = $('#entryTable').DataTable({
                data: ENTRIES,
                pageLength: 10,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[4, 'desc']],
                rowId: 'id',
                columns: [
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, e) { return selectable(e) ? '<input type="checkbox" class="js-sel"' + (selected[d] ? ' checked' : '') + '>' : ''; } },
                    { data: 'value', render: function(d, t, e) {
                        if (t !== 'display') { return t === 'filter' ? shown(e) + ' ' + e.id + ' ' + e.label + ' ' + e.reason : shown(e); }
                        return '<div class="mono entry-value">' + esc(shown(e)) + '</div><span class="sub-value">' + TYPES[e.type].name + (e.label ? ' · ' + esc(e.label) : '') + ' · ' + e.id + '</span>'; } },
                    { data: 'scope', render: function(d, t, e) {
                        if (t !== 'display') { return scopeText(e); }
                        return '<span class="entry-scope">' + (e.scope === 'supplier' ? swatch(SUP_COLOR[e.sup]) : '') + esc(scopeText(e)) + '</span>' + (e.list === 'allow' ? '<span class="sub-value">Skips: ' + esc(SKIPS[e.skips]) + '</span>' : ''); } },
                    { data: 'source', render: function(d, t, e) {
                        if (t !== 'display') { return SOURCES[d].name + ' ' + e.ref; }
                        var link = sourceLink(e);
                        return '<div class="entry-scope"><i class="fas ' + SOURCES[d].icon + ' text-muted mr-1"></i>' + SOURCES[d].name + '</div>' + (link ? '<span class="sub-value">' + link + '</span>' : ''); } },
                    { data: 'added', render: function(d, t, e) { return t === 'display' ? '<div class="entry-date">' + fmtDay(d) + '</div><span class="sub-value">' + esc(e.addedBy) + '</span>' : d + ' ' + e.id; } },
                    { data: 'expires', render: function(d, t, e) {
                        if (t !== 'display') { return d || '9999-12-31'; }
                        if (!d) { return '<span class="entry-date text-muted">Never</span>'; }
                        var left = daysBetween(TODAY, d), st = status(e);
                        return '<div class="entry-date">' + fmtDay(d) + '</div>' + (st === 'Active' ? '<span class="sub-value' + (left <= 7 ? ' rate-warn' : '') + '">' + (left === 0 ? 'ends today' : 'in ' + plural(left, 'day')) + '</span>' : ''); } },
                    { data: 'hits', className: 'num', render: function(d, t, e) { return t === 'display' ? '<b>' + num(d) + '</b>' + (e.lastHit ? '<div class="sub-value">last ' + when(e.lastHit) + '</div>' : '<div class="sub-value">no hits yet</div>') : d; } },
                    { data: 'id', render: function(d, t, e) {
                        var st = status(e);
                        if (t !== 'display') { return st; }
                        var cls = st === 'Active' && e.list === 'allow' ? 'b-allowed' : STATUS_CLASS[st];
                        return '<span class="status-badge ' + cls + '">' + st + '</span>' + (e.removed ? '<span class="sub-value entry-note">by ' + esc(e.removedBy) + ', ' + fmtDay(e.removed) + '</span>' : ''); } },
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, e) {
                        var st = status(e);
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                            '<button type="button" class="dropdown-item js-view"><i class="fas fa-eye"></i> View Entry</button>' +
                            (st !== 'Removed' ? '<button type="button" class="dropdown-item js-edit"><i class="fas fa-pen"></i> Edit</button>' : '') +
                            (st === 'Active' ? '<button type="button" class="dropdown-item js-act" data-act="extend"><i class="fas fa-calendar-plus"></i> Extend 90 Days</button><button type="button" class="dropdown-item text-danger js-act" data-act="remove"><i class="fas fa-trash-alt"></i> Remove</button>'
                                : '<button type="button" class="dropdown-item js-act" data-act="restore"><i class="fas fa-undo"></i> Restore</button>') +
                            '</div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No entries.',
                    zeroRecords: 'No entries match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ entries',
                    infoEmpty: 'Showing 0 entries',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            function rowOf(el) { return table.row($(el).closest('tr')).data(); }

            /* Filters */
            function passes(e) {
                var ty = $('#typeFilter').val(), sc = $('#scopeFilter').val(), so = $('#sourceFilter').val(), st = $('#statusFilter').val(), s = status(e);
                if (e.list !== list) { return false; }
                if (ty && e.type !== ty) { return false; }
                if (sc && e.scope !== sc) { return false; }
                if (so && e.source !== so) { return false; }
                if (st === 'expiring') { return s === 'Active' && !!e.expires && daysBetween(TODAY, e.expires) <= 7; }
                if (st && s !== st) { return false; }
                return true;
            }
            $.fn.dataTable.ext.search.push(function(settings, data, index, e) { return settings.nTable.id !== 'entryTable' || passes(e); });
            function redraw() { table.rows().invalidate(); table.draw(); renderSummary(); renderCharts(); renderBulk(); }
            $('#typeFilter, #scopeFilter, #sourceFilter, #statusFilter').on('change', function() { table.draw(); renderCharts(); });
            var searchTimer;
            $('#entrySearch').on('keyup', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { table.search(v).draw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#entrySearch').val()).draw(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#entrySearch').val(''); $('#typeFilter, #scopeFilter, #sourceFilter').val(''); $('#statusFilter').val('Active'); table.search('').draw(); renderCharts(); });
            $('#rangeSwitch .btn').on('click', function() {
                $('#rangeSwitch .btn').removeClass('active'); $(this).addClass('active');
                range = +$(this).data('range'); recompute(); redraw();
            });
            $('#listSwitch .btn').on('click', function() {
                $('#listSwitch .btn').removeClass('active'); $(this).addClass('active');
                list = $(this).data('list'); selected = {};
                $('#entryTitle').text(list === 'block' ? 'Blocklist Entries' : 'Allowlist Entries');
                $('#hitHead').text(list === 'block' ? 'Blocked' : 'Let Through');
                $('#entrySub').text(list === 'block' ? 'Entries matched at the security layer are stopped before the survey. Blocked counts follow the date range.' : 'Trusted values that skip some or all fraud checks. The allowlist wins over the blocklist when both match.');
                redraw();
            });

            /* =====================================================
            SUMMARY AND CHARTS
            ===================================================== */
            function delta(now, prev) {
                if (!prev) { return now ? '<span class="delta bad">new</span>' : '<span class="delta flat">no change</span>'; }
                var p = (now - prev) / prev * 100;
                if (Math.abs(p) < 0.5) { return '<span class="delta flat">no change</span>'; }
                /* More blocked attempts means more fraud reaching the platform, so a rise reads as bad */
                return '<span class="delta ' + (p > 0 ? 'bad' : 'good') + '">' + (p > 0 ? '+' : '') + p.toFixed(0) + '%</span>';
            }
            function renderSummary() {
                var blocks = ENTRIES.filter(function(e) { return e.list === 'block'; }), active = blocks.filter(function(e) { return status(e) === 'Active'; });
                var recent = blocks.filter(function(e) { return daysBetween(e.added, TODAY) < 7; }).length;
                $('#sumActive').text(num(active.length)); $('#sumActiveSub').text(recent + ' added in the last 7 days');
                var hits = blocks.reduce(function(t, e) { return t + e.hits; }, 0), prev = blocks.reduce(function(t, e) { return t + e.prevHits; }, 0);
                $('#sumHits').text(num(hits)); $('#sumHitsSub').html(delta(hits, prev) + ' vs ' + (range === 1 ? 'same hours yesterday' : 'previous ' + range + ' days'));
                var soon = active.filter(function(e) { return e.expires && daysBetween(TODAY, e.expires) <= 7; });
                $('#sumExpiring').text(num(soon.length)); $('#sumExpiringSub').text(soon.length ? soon.filter(function(e) { return e.source === 'rule'; }).length + ' added by fraud rules' : 'nothing ends this week');
                var allow = ENTRIES.filter(function(e) { return e.list === 'allow' && status(e) === 'Active'; });
                $('#sumAllow').text(num(allow.length)); $('#sumAllowSub').text(num(allow.reduce(function(t, e) { return t + e.hits; }, 0)) + ' entries let through, ' + rangeLabel());
            }

            var hitChart = null;
            function chartRows() {
                /* The chart and top list follow the type, scope and source filters, but not status: expired and removed entries still blocked traffic earlier in the range */
                var ty = $('#typeFilter').val(), sc = $('#scopeFilter').val(), so = $('#sourceFilter').val();
                return ENTRIES.filter(function(e) { return e.list === list && (!ty || e.type === ty) && (!sc || e.scope === sc) && (!so || e.source === so); });
            }
            function renderCharts() {
                var rows = chartRows(), labels = [], series = {}, keys = Object.keys(TYPES);
                keys.forEach(function(k) { series[k] = []; });
                if (range === 1) {
                    /* Today by hour: each entry's count spread over the hours so far by the traffic curve */
                    var w = HOUR_CURVE.slice(0, NOW_HOUR + 1), wt = w.reduce(function(a, b) { return a + b; }, 0);
                    for (var h = 0; h <= NOW_HOUR; h++) { labels.push(('0' + h).slice(-2) + ':00'); }
                    keys.forEach(function(k) {
                        var total = rows.filter(function(e) { return e.type === k; }).reduce(function(t, e) { return t + e.daily[0]; }, 0), acc = 0, done = 0;
                        w.forEach(function(x) { acc += x; var upto = Math.round(total * acc / wt); series[k].push(upto - done); done = upto; });
                    });
                } else {
                    for (var d = range - 1; d >= 0; d--) {
                        labels.push(new Date(addDays(TODAY, -d) + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
                        keys.forEach(function(k) { series[k].push(rows.filter(function(e) { return e.type === k; }).reduce(function(t, e) { return t + e.daily[d]; }, 0)); });
                    }
                }
                var total = rows.reduce(function(t, e) { return t + e.hits; }, 0);
                $('#hitSub').text(num(total) + (list === 'block' ? ' attempts blocked, ' : ' entries let through, ') + (range === 1 ? 'today by hour, up to ' + NOW_HOUR + ':59' : rangeLabel() + ', by day'));
                $('#hitLegend').html(keys.map(function(k) { return '<span class="lg"><span class="sw" style="background:' + TYPES[k].color + ';height:8px;width:8px"></span>' + TYPES[k].name + '</span>'; }).join(''));
                if (hitChart) { hitChart.destroy(); }
                hitChart = new Chart(document.getElementById('hitChart'), {
                    type: 'bar',
                    data: { labels: labels, datasets: keys.map(function(k) { return { label: TYPES[k].name, data: series[k], backgroundColor: TYPES[k].color, borderColor: '#fff', borderWidth: { top: 1 }, borderSkipped: false, borderRadius: 4, maxBarThickness: 16 }; }) },
                    options: {
                        responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false },
                        plugins: { legend: { display: false }, tooltip: { backgroundColor: '#202654', padding: 10, boxPadding: 4, filter: function(x) { return x.raw > 0; } } },
                        scales: {
                            x: { stacked: true, grid: { display: false }, border: { display: false }, ticks: { color: '#8a8b8b', font: { size: 11 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 10 } },
                            y: { stacked: true, beginAtZero: true, border: { display: false }, grid: { color: '#eef0f2' }, ticks: { color: '#8a8b8b', font: { size: 11 }, maxTicksLimit: 5, precision: 0 } }
                        }
                    }
                });

                var top = rows.filter(function(e) { return e.hits > 0; }).sort(function(a, b) { return b.hits - a.hits; }).slice(0, 7), max = top.length ? top[0].hits : 1;
                $('#topSub').text(list === 'block' ? 'Entries that stopped the most attempts, ' + rangeLabel() : 'Allowlist entries used most, ' + rangeLabel());
                $('#topList').html(top.length ? top.map(function(e) {
                    return '<li><div class="rl-top"><span class="rl-name"><a href="#" class="js-top mono" data-id="' + e.id + '">' + esc(shown(e)) + '</a> <small class="text-muted">' + TYPES[e.type].name + '</small></span><span class="rl-n">' + num(e.hits) + '</span></div>' +
                        '<div class="rl-bar"><span style="width:' + Math.max(3, e.hits / max * 100) + '%;background:' + TYPES[e.type].color + '"></span></div></li>';
                }).join('') : '<li class="text-muted">No hits in this range.</li>');
            }
            $('#topList').on('click', '.js-top', function(ev) { ev.preventDefault(); openView(byId($(this).data('id'))); });

            /* =====================================================
            SELECTION AND BULK ACTIONS
            ===================================================== */
            function byId(id) { return ENTRIES.filter(function(e) { return e.id === id; })[0]; }
            function renderBulk() {
                var n = Object.keys(selected).length;
                $('#bulkBar').toggleClass('show', n > 0); $('#bulkCount').text(n + ' selected');
                var vis = $('#entryTable tbody .js-sel');
                $('#selAll').prop('checked', vis.length > 0 && vis.filter(':checked').length === vis.length);
            }
            table.on('draw', renderBulk);
            $('#entryTable').on('change', '.js-sel', function() { var e = rowOf(this); if (this.checked) { selected[e.id] = 1; } else { delete selected[e.id]; } renderBulk(); });
            $('#selAll').on('change', function() {
                var on = this.checked;
                table.rows({ page: 'current', search: 'applied' }).data().each(function(e) { if (!selectable(e)) { return; } if (on) { selected[e.id] = 1; } else { delete selected[e.id]; } });
                $('#entryTable tbody .js-sel').prop('checked', on); renderBulk();
            });
            $('#clearSel').on('click', function() { selected = {}; $('#entryTable .js-sel').prop('checked', false); renderBulk(); });

            /* One confirm flow for remove, restore and extend, on one entry or a selection */
            var pending = null;
            function extendTo(e) { return addDays(e.expires && e.expires > TODAY ? e.expires : TODAY, 90); }
            function askAction(act, rows) {
                var skipped = 0;
                if (act === 'extend') { skipped = rows.length; rows = rows.filter(function(e) { return e.expires; }); skipped -= rows.length; }
                if (!rows.length) { return; }
                pending = { act: act, rows: rows };
                var one = rows.length === 1 ? rows[0] : null, what = one ? TYPES[one.type].noun + ' ' + shown(one) : num(rows.length) + ' entries';
                $('#confirmTitle').text({ remove: 'Remove from ' + (rows[0].list === 'block' ? 'Blocklist' : 'Allowlist'), restore: 'Restore Entry', extend: 'Extend 90 Days' }[act]);
                $('#confirmSub').text(one ? one.id + ' · ' + shown(one) : what);
                $('#confirmText').html({
                    remove: rows[0].list === 'block' ? 'New entries from ' + esc(one ? 'this ' + TYPES[one.type].noun : 'these values') + ' will reach surveys again, subject to the fraud rules. The entry stays here as Removed, with its history.' : 'The fraud checks apply to ' + esc(one ? 'this ' + TYPES[one.type].noun : 'these values') + ' again from the next entry.',
                    restore: 'The entry becomes active again, expiring on <b>' + fmtDay(addDays(TODAY, 90)) + '</b>. You can change the expiry with Edit.',
                    extend: (one ? 'The entry now expires on <b>' + fmtDay(extendTo(one)) + '</b>.' : 'Each entry gets 90 more days from its current expiry, or from today if it has already expired.') + (skipped ? ' ' + (skipped === 1 ? '1 entry never expires and is left as it is.' : num(skipped) + ' entries never expire and are left as they are.') : '')
                }[act]);
                $('#confirmOk').toggleClass('btn-danger', act === 'remove').toggleClass('btn-primary', act !== 'remove').text({ remove: 'Remove', restore: 'Restore', extend: 'Extend' }[act]);
                $('#confirmReason').val('').removeClass('is-invalid');
                $('#confirmModal').modal('show');
            }
            $('.js-bulk').on('click', function() { askAction($(this).data('act'), ENTRIES.filter(function(e) { return selected[e.id]; })); });
            $('#entryTable').on('click', '.js-act', function() { askAction($(this).data('act'), [rowOf(this)]); });
            $('#confirmOk').on('click', function() {
                var reason = $.trim($('#confirmReason').val());
                $('#confirmReason').toggleClass('is-invalid', !reason);
                if (!reason || !pending) { return; }
                /* In production: PATCH /api/blocklist with { ids, action, reason } */
                pending.rows.forEach(function(e) {
                    if (pending.act === 'remove') { e.removed = TODAY; e.removedBy = USER; e.history.push({ date: TODAY, text: 'Removed by ' + USER + ': ' + reason }); }
                    else if (pending.act === 'restore') { e.removed = ''; e.removedBy = ''; e.expires = addDays(TODAY, 90); e.history.push({ date: TODAY, text: 'Restored by ' + USER + ' until ' + fmtDay(e.expires) + ': ' + reason }); }
                    else { e.expires = extendTo(e); e.history.push({ date: TODAY, text: 'Extended to ' + fmtDay(e.expires) + ' by ' + USER + ': ' + reason }); }
                    delete selected[e.id];
                    fillDaily(e);
                });
                pending = null;
                $('#confirmModal').modal('hide');
                recompute(); redraw();
            });

            /* =====================================================
            ADD AND EDIT
            ===================================================== */
            var editing = null, formList = 'block';
            function setFormList(l) {
                formList = l;
                $('#formList .btn').removeClass('active').filter('[data-list="' + l + '"]').addClass('active');
                $('#formListHelp').text(l === 'block' ? 'Matching entries are stopped at security, before the survey.' : 'Matching entries skip the checks you choose. Use for test devices and trusted networks.');
                $('#formSkipsWrap').toggle(l === 'allow');
                checkConflict();
            }
            function syncForm() {
                var type = $('#formType').val();
                if (type === 'pid') { $('#formScope').val('supplier'); }
                $('#formScope option[value="global"], #formScope option[value="client"]').prop('disabled', type === 'pid');
                $('#formSupWrap').toggle($('#formScope').val() === 'supplier');
                $('#formClientWrap').toggle($('#formScope').val() === 'client');
                $('#formDateWrap').toggle($('#formExpiry').val() === 'date');
                $('#formValue').attr('placeholder', TYPES[type].help.replace(/^.*for example /, '').replace(/\.$/, ''));
                $('#formValueHelp').text(TYPES[type].help);
                checkConflict();
            }
            function normalise(type, v) { v = $.trim(v); return type === 'asn' ? v.toUpperCase().replace(/^AS\s*/, 'AS') : (type === 'respondent' ? v.toUpperCase() : (type === 'device' ? v.toLowerCase().replace('...', '…') : v)); }
            function sameKey(a, type, value) { return a.type === type && a.value === value && status(a) === 'Active'; }
            /* Warn about an existing active entry for the same value, on either list */
            function checkConflict() {
                var type = $('#formType').val(), value = normalise(type, $('#formValue').val()), html = '';
                if (value && TYPES[type].test(value)) {
                    ENTRIES.forEach(function(a) {
                        if (a === editing || !sameKey(a, type, value)) { return; }
                        html += a.list === formList ? '<div class="alert alert-warning small py-2"><i class="fas fa-exclamation-triangle mr-1"></i> Already on the ' + (a.list === 'block' ? 'blocklist' : 'allowlist') + ' as ' + a.id + ' (' + esc(scopeText(a)) + '). Edit that entry instead if you only need to change it.</div>'
                            : '<div class="alert alert-light border small py-2"><i class="fas fa-info-circle mr-1"></i> This value is on the ' + (a.list === 'block' ? 'blocklist' : 'allowlist') + ' as ' + a.id + '. The allowlist wins while both are active.</div>';
                    });
                }
                $('#formConflict').html(html);
            }
            function openForm(e) {
                editing = e || null;
                $('#formTitle').text(e ? 'Edit Entry' : 'Add Entry'); $('#formSub').text(e ? e.id + ' · ' + shown(e) : 'Takes effect on the next entry through the security layer');
                $('#formOk').text(e ? 'Save Changes' : 'Add Entry');
                $('#formType').val(e ? e.type : 'ip').prop('disabled', !!e);
                $('#formValue').val(e ? (e.type === 'ip' ? shown(e) : e.value) : '').prop('disabled', !!e).removeClass('is-invalid');
                $('#formList .btn').prop('disabled', !!e);
                $('#formScope').val(e ? e.scope : 'global'); $('#formSup').val(e ? e.sup : '').removeClass('is-invalid'); $('#formClient').val(e ? e.client : '').removeClass('is-invalid');
                $('#formSkips').val(e && e.skips ? e.skips : 'all');
                $('#formExpiry').val(e && e.expires ? 'date' : '0'); $('#formDate').val(e && e.expires ? e.expires : '').removeClass('is-invalid');
                $('#formReason').val('').removeClass('is-invalid');
                setFormList(e ? e.list : list); syncForm();
                $('#entryModal').modal('show');
            }
            $('#openAdd').on('click', function() { openForm(null); });
            $('#entryTable').on('click', '.js-edit', function() { openForm(rowOf(this)); });
            $('#formList .btn').on('click', function() { setFormList($(this).data('list')); });
            $('#formType, #formScope, #formExpiry').on('change', syncForm);
            $('#formValue').on('input', function() { $(this).removeClass('is-invalid'); checkConflict(); });
            $('#formOk').on('click', function() {
                var type = $('#formType').val(), value = normalise(type, $('#formValue').val()), scope = $('#formScope').val(), reason = $.trim($('#formReason').val()), ok = true;
                if (!editing) {
                    var err = !value ? 'Enter a value.' : (!TYPES[type].test(value) ? 'That is not a valid ' + TYPES[type].noun + '. ' + TYPES[type].help : '');
                    if (!err && ENTRIES.some(function(a) { return a.list === formList && sameKey(a, type, value); })) { err = 'This ' + TYPES[type].noun + ' is already on the ' + (formList === 'block' ? 'blocklist' : 'allowlist') + '.'; }
                    $('#formValueError').text(err); $('#formValue').toggleClass('is-invalid', !!err); ok = !err;
                }
                var supBad = scope === 'supplier' && !$('#formSup').val(), clientBad = scope === 'client' && !$('#formClient').val();
                $('#formSup').toggleClass('is-invalid', supBad); $('#formClient').toggleClass('is-invalid', clientBad);
                var ex = $('#formExpiry').val(), expires = ex === 'date' ? $('#formDate').val() : (+ex ? addDays(TODAY, +ex) : '');
                var dateBad = ex === 'date' && (!expires || expires <= TODAY);
                $('#formDate').toggleClass('is-invalid', dateBad);
                $('#formReason').toggleClass('is-invalid', !reason);
                if (!ok || supBad || clientBad || dateBad || !reason) { return; }
                var e = editing;
                if (e) {
                    /* In production: PATCH /api/blocklist/{id} with { scope, supplier, client, skips, expires, reason } */
                    var changes = [];
                    if (scope !== e.scope || $('#formSup').val() !== e.sup || $('#formClient').val() !== e.client) { changes.push('scope to ' + (scope === 'supplier' ? SUPPLIERS[$('#formSup').val()].name : (scope === 'client' ? $('#formClient').val() + ' surveys' : 'all suppliers and surveys'))); }
                    if (expires !== e.expires) { changes.push('expiry to ' + (expires ? fmtDay(expires) : 'never')); }
                    if (e.list === 'allow' && $('#formSkips').val() !== e.skips) { changes.push('skipped checks to ' + SKIPS[$('#formSkips').val()].toLowerCase()); }
                    e.scope = scope; e.sup = scope === 'supplier' ? $('#formSup').val() : ''; e.client = scope === 'client' ? $('#formClient').val() : '';
                    e.expires = expires; if (e.list === 'allow') { e.skips = $('#formSkips').val(); }
                    e.history.push({ date: TODAY, text: (changes.length ? 'Changed ' + changes.join(', ') : 'Saved with no changes') + ' by ' + USER + ': ' + reason });
                } else {
                    /* In production: POST /api/blocklist with { list, type, value, scope, supplier, client, skips, expires, reason } */
                    e = {
                        id: newId(), list: formList, type: type, value: value, label: '', scope: scope, sup: scope === 'supplier' ? $('#formSup').val() : '', client: scope === 'client' ? $('#formClient').val() : '', skips: formList === 'allow' ? $('#formSkips').val() : '',
                        source: 'manual', ref: '', reason: reason, added: TODAY, addedBy: USER, expires: expires, removed: '', removedBy: '', heat: 0, hits: 0, prevHits: 0, lastHit: null,
                        history: [{ date: TODAY, text: 'Added by ' + USER + (expires ? ', expiring ' + fmtDay(expires) : '') }]
                    };
                    ENTRIES.unshift(e); table.row.add(e);
                }
                fillDaily(e);
                $('#entryModal').modal('hide');
                if (!editing && list !== e.list) { $('#listSwitch .btn[data-list="' + e.list + '"]').trigger('click'); }
                recompute(); redraw();
            });

            /* =====================================================
            BULK IMPORT
            ===================================================== */
            var importList = 'block', importRows = null;
            function detect(v, sup) {
                var order = ['range', 'ip', 'asn', 'device', 'respondent'];
                for (var i = 0; i < order.length; i++) { var n = normalise(order[i], v); if (TYPES[order[i]].test(n)) { return { type: order[i], value: n }; } }
                return sup && TYPES.pid.test(v) ? { type: 'pid', value: v } : null;
            }
            $('#openImport').on('click', function() {
                importRows = null; $('#importText').val(''); $('#importReason').val('').removeClass('is-invalid'); $('#importSup').val(''); $('#importExpiry').val('90');
                $('#importList .btn').removeClass('active').filter('[data-list="' + list + '"]').addClass('active'); importList = list;
                $('#importResult').empty(); $('#importOk').prop('disabled', true);
                $('#importModal').modal('show');
            });
            $('#importList .btn').on('click', function() { $('#importList .btn').removeClass('active'); $(this).addClass('active'); importList = $(this).data('list'); importRows = null; $('#importOk').prop('disabled', true); });
            $('#importText, #importSup').on('input change', function() { importRows = null; $('#importOk').prop('disabled', true); $('#importResult').empty(); });
            $('#importCheck').on('click', function() {
                var sup = $('#importSup').val(), seen = {}, bad = [], dupes = [], counts = {};
                importRows = [];
                $('#importText').val().split(/\r?\n/).map($.trim).filter(Boolean).forEach(function(line) {
                    var d = detect(line, sup);
                    if (!d) { bad.push(line); return; }
                    var key = d.type + '|' + d.value;
                    if (seen[key] || ENTRIES.some(function(a) { return a.list === importList && sameKey(a, d.type, d.value); })) { dupes.push(line); return; }
                    seen[key] = 1; importRows.push(d); counts[d.type] = (counts[d.type] || 0) + 1;
                });
                var parts = Object.keys(counts).map(function(k) { return counts[k] + ' ' + TYPES[k].name.toLowerCase().replace('(asn)', '').trim(); });
                $('#importResult').html('<div class="import-result">' +
                    '<div><b class="text-success">' + plural(importRows.length, 'value') + ' ready</b>' + (parts.length ? ': ' + esc(parts.join(', ')) : '') + '</div>' +
                    (dupes.length ? '<div class="text-muted">' + plural(dupes.length, 'value') + ' skipped, already listed or repeated</div>' : '') +
                    (bad.length ? '<div class="rate-warn">' + plural(bad.length, 'line') + ' not recognised' + (sup ? '' : '. Choose a supplier to import supplier PIDs') + '</div><ul class="mono">' + bad.slice(0, 20).map(function(b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul>' : '') +
                    '</div>');
                $('#importOk').prop('disabled', !importRows.length);
            });
            $('#importOk').on('click', function() {
                var reason = $.trim($('#importReason').val());
                $('#importReason').toggleClass('is-invalid', !reason);
                if (!reason || !importRows || !importRows.length) { return; }
                /* In production: POST /api/blocklist/import with { list, values, supplier, expires, reason } */
                var sup = $('#importSup').val(), days = +$('#importExpiry').val(), batch = 'IMP-00' + (20 + Math.floor(Math.random() * 9));
                importRows.forEach(function(d) {
                    var e = {
                        id: newId(), list: importList, type: d.type, value: d.value, label: '', scope: sup ? 'supplier' : 'global', sup: sup, client: '', skips: importList === 'allow' ? 'all' : '',
                        source: 'import', ref: batch, reason: reason, added: TODAY, addedBy: USER, expires: days ? addDays(TODAY, days) : '', removed: '', removedBy: '', heat: 0, hits: 0, prevHits: 0, lastHit: null,
                        history: [{ date: TODAY, text: 'Imported by ' + USER + ' in ' + batch }]
                    };
                    fillDaily(e); ENTRIES.unshift(e); table.row.add(e);
                });
                $('#importModal').modal('hide');
                if (list !== importList) { $('#listSwitch .btn[data-list="' + importList + '"]').trigger('click'); }
                $('#statusFilter').val('Active'); recompute(); redraw();
            });

            /* =====================================================
            ENTRY DETAIL
            ===================================================== */
            var viewing = null;
            function openView(e) {
                viewing = e;
                var st = status(e);
                $('#viewTitle').text(TYPES[e.type].name + ' · ' + shown(e));
                $('#viewSub').html('<span class="status-badge ' + (st === 'Active' && e.list === 'allow' ? 'b-allowed' : STATUS_CLASS[st]) + '">' + st + '</span> ' + e.id + ' on the ' + (e.list === 'block' ? 'blocklist' : 'allowlist'));
                var info = [['Value', shown(e)], ['Type', TYPES[e.type].name + (e.label ? ' · ' + e.label : '')], ['Applies to', scopeText(e)], [e.list === 'allow' ? 'Skips' : 'Source', e.list === 'allow' ? SKIPS[e.skips] : SOURCES[e.source].name + (e.ref ? ' · ' + e.ref : '')],
                    ['Added', fmtDay(e.added) + ' by ' + e.addedBy], ['Expires', e.expires ? fmtDay(e.expires) : 'Never'], [e.list === 'block' ? 'Blocked, 30 days' : 'Let through, 30 days', num(sumDays(e, 0, 29))], ['Last hit', e.lastHit ? when(e.lastHit) : 'None']];
                $('#viewGrid').html(info.map(function(x) { return '<div><span>' + x[0] + '</span><b>' + esc(x[1]) + '</b></div>'; }).join('') + '<div style="grid-column:1/-1"><span>Reason</span><b>' + esc(e.reason) + '</b></div>');
                /* Recent attempts rebuilt from the daily counts, newest first. In production: GET /api/blocklist/{id}/hits */
                var r = seeded('hits' + e.id), rows = [], pool = SURVEYS.filter(function(s) { return e.scope !== 'client' || s[2] === e.client; });
                for (var k = 0; k < HISTORY_DAYS && rows.length < 25; k++) {
                    for (var n = 0; n < e.daily[k] && rows.length < 25; n++) {
                        var sup = e.scope === 'supplier' ? e.sup : Object.keys(SUPPLIERS)[Math.floor(Math.pow(r(), 1.5) * 8)], sv = pool[Math.floor(r() * pool.length)];
                        var t = new Date(addDays(TODAY, -k) + 'T00:00:00'); t.setHours(k === 0 ? Math.floor(r() * (NOW_HOUR + 1)) : Math.floor(r() * 24), Math.floor(r() * 60));
                        rows.push({ t: t, sup: sup, sid: sv[0], client: sv[2] });
                    }
                }
                rows.sort(function(a, b) { return b.t - a.t; });
                $('#viewHitTitle').text(e.list === 'block' ? 'Recent blocked attempts' : 'Recent entries let through');
                $('#viewHits').html(rows.length ? '<table class="table hit-table"><thead><tr><th>Time</th><th>Supplier</th><th>Survey</th></tr></thead><tbody>' + rows.map(function(h) {
                    return '<tr><td style="white-space:nowrap">' + when(h.t) + '</td><td>' + swatch(SUP_COLOR[h.sup]) + esc(SUPPLIERS[h.sup].name) + '</td><td><a href="../survey/survey-performance.php?id=' + h.sid + '">' + h.sid + '</a> · ' + esc(h.client) + '</td></tr>';
                }).join('') + '</tbody></table>' : '<div class="p-3 text-muted small">No attempts in the last ' + HISTORY_DAYS + ' days.</div>');
                $('#viewHistory').html(e.history.slice().reverse().map(function(h) { return '<li><div class="ev-main"><div class="ev-title">' + esc(h.text) + '</div><div class="ev-meta">' + fmtDay(h.date) + '</div></div></li>'; }).join(''));
                $('#viewEdit').toggle(st !== 'Removed');
                $('#viewRemove').html(st === 'Active' ? '<i class="fas fa-trash-alt"></i> Remove' : '<i class="fas fa-undo"></i> Restore').toggleClass('text-danger', st === 'Active');
                $('#viewModal').modal('show');
            }
            $('#entryTable').on('click', '.js-view', function() { openView(rowOf(this)); });
            function fromView(fn) { var e = viewing; $('#viewModal').one('hidden.bs.modal', function() { fn(e); }).modal('hide'); }
            $('#viewEdit').on('click', function() { fromView(function(e) { openForm(e); }); });
            $('#viewRemove').on('click', function() { fromView(function(e) { askAction(status(e) === 'Active' ? 'remove' : 'restore', [e]); }); });

            /* =====================================================
            EXPORT
            ===================================================== */
            $('#exportEntries').on('click', function() {
                var rows = [['Entry ID', 'List', 'Type', 'Value', 'Label', 'Applies To', 'Skips', 'Source', 'Source Ref', 'Reason', 'Added', 'Added By', 'Expires', 'Status', (list === 'block' ? 'Blocked' : 'Let Through') + ' (' + rangeLabel() + ')', 'Last Hit']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(e) {
                    rows.push([e.id, e.list === 'block' ? 'Blocklist' : 'Allowlist', TYPES[e.type].name, shown(e), e.label, scopeText(e), e.skips ? SKIPS[e.skips] : '', SOURCES[e.source].name, e.ref, e.reason, e.added, e.addedBy, e.expires || 'Never', status(e), e.hits, e.lastHit ? when(e.lastHit) : '']);
                });
                var csv = rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
                var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a');
                link.href = url; link.download = 'hbg-' + (list === 'block' ? 'blocklist' : 'allowlist') + '.csv';
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            });

            /* Deep links: ?list=allow opens the allowlist, ?q=fp_41d0 searches, ?id=BL-... opens an entry */
            var params = new URLSearchParams(window.location.search);
            if (params.get('q')) { $('#entrySearch').val(params.get('q')); table.search(params.get('q')); $('#statusFilter').val(''); }
            $('#listSwitch .btn[data-list="' + (params.get('list') === 'allow' ? 'allow' : 'block') + '"]').trigger('click');
            var hit = params.get('id') && byId(params.get('id'));
            if (hit) { openView(hit); }
        });
    </script>

<?php include("../footer.php") ?>
