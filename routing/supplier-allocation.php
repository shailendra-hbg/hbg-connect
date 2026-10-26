<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list supplier-allocation">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-truck"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Supplier Allocation</h6>
                            <div class="client-meta"> Every supplier's access to every survey: CPI, share of traffic, caps and progress. A supplier relationship does not give access to every survey. </div>
                        </div>
                    </div>
                    <div class="context-actions">
                        <button id="exportAlloc" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <a href="allocation-rules.php" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-random"></i> Allocation Rules
                        </a>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Active Allocations </div>
                            <div class="summary-value" id="sumActive"> 0 </div>
                            <div class="summary-change" id="sumActiveSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-truck"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Below Margin </div>
                            <div class="summary-value" id="sumMargin"> 0 </div>
                            <div class="summary-change" id="sumMarginSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-percentage"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Caps Nearly Used </div>
                            <div class="summary-value" id="sumCaps"> 0 </div>
                            <div class="summary-change" id="sumCapsSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-tachometer-alt"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Supplier Cost to Date </div>
                            <div class="summary-value" id="sumCost"> $0 </div>
                            <div class="summary-change" id="sumCostSub"></div>
                            <div class="summary-icon green"><i class="fas fa-dollar-sign"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-th-list"></i> </div>
                        <div>
                            <h3 class="card-title">Allocations</h3>
                            <div class="section-subtitle"> One row per supplier per survey (PRD 10.23 Supplier Allocation) </div>
                        </div>
                    </div>
                    <div class="btn-group view-switch" role="group">
                        <button type="button" class="btn btn-light-custom btn-sm active" data-view="list"><i class="fas fa-list"></i> List</button>
                        <button type="button" class="btn btn-light-custom btn-sm" data-view="supplier"><i class="fas fa-th-large"></i> By Supplier</button>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="allocSearch" class="form-control" placeholder="Search survey, supplier, ID...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="supplierFilter" class="custom-select"><option value=""> All Suppliers </option></select>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="clientFilter" class="custom-select"><option value=""> All Clients </option></select>
                        </div>
                        <div class="col-lg-2 col-md-4 mb-2 mb-lg-0">
                            <select id="surveyStatusFilter" class="custom-select"><option value=""> All Survey Status </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="issueFilter" class="custom-select">
                                <option value=""> All Allocations </option>
                                <option value="Active">Active only</option>
                                <option value="Paused">Paused only</option>
                                <option value="margin">Below margin</option>
                                <option value="cap">Cap nearly used</option>
                                <option value="split">Survey split not 100%</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-6">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>

                <!-- LIST VIEW -->
                <div id="listView">
                    <div class="bulk-bar" id="bulkBar">
                        <strong id="bulkCount">0 selected</strong>
                        <button type="button" class="btn btn-light-custom btn-sm js-bulk" data-act="pause"><i class="fas fa-pause"></i> Pause</button>
                        <button type="button" class="btn btn-light-custom btn-sm js-bulk" data-act="resume"><i class="fas fa-play"></i> Resume</button>
                        <button type="button" class="btn btn-light-custom btn-sm js-bulk" data-act="cpi"><i class="fas fa-dollar-sign"></i> Change CPI</button>
                        <button type="button" class="btn btn-link btn-sm" id="clearSel">Clear</button>
                    </div>
                    <div class="table-responsive">
                        <table id="allocTable" class="table custom-table alloc-list">
                            <thead>
                                <tr>
                                    <th class="sel-col"><input type="checkbox" id="selAll" title="Select all on this page"></th>
                                    <th>Survey</th>
                                    <th>Supplier</th>
                                    <th>Status</th>
                                    <th class="text-right">Supplier CPI</th>
                                    <th class="text-right">Share</th>
                                    <th>Traffic Cap</th>
                                    <th class="text-right">Completes</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody></tbody>
                        </table>
                    </div>
                </div>

                <!-- BY SUPPLIER VIEW -->
                <div id="supplierView" class="p-3" style="display:none">
                    <div class="row" id="supplierCards"></div>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        EDIT ALLOCATION MODAL
    ========================================================= -->
    <div class="modal fade" id="editModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <form id="editForm" novalidate>
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="editTitle">Edit Allocation</h5>
                        <small class="text-muted" id="editSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="form-row">
                        <div class="col-md-4 col-6 form-group">
                            <label for="eStatus">Allocation Status</label>
                            <select id="eStatus" class="custom-select"><option>Active</option><option>Paused</option></select>
                        </div>
                        <div class="col-md-4 col-6 form-group">
                            <label for="eCpi">Supplier CPI</label>
                            <div class="input-group"><div class="input-group-prepend"><span class="input-group-text">$</span></div><input type="number" id="eCpi" class="form-control" min="0.01" step="0.01" required><div class="invalid-feedback">Enter a CPI above 0.</div></div>
                            <small class="form-text" id="eMargin"></small>
                        </div>
                        <div class="col-md-4 col-6 form-group">
                            <label for="ePct">Allocation %</label>
                            <div class="input-group"><input type="number" id="ePct" class="form-control" min="0" max="100" required><div class="input-group-append"><span class="input-group-text">%</span></div></div>
                            <small class="form-text text-muted" id="ePctHelp"></small>
                        </div>
                        <div class="col-md-4 col-6 form-group">
                            <label for="eCap">Traffic Cap</label>
                            <input type="number" id="eCap" class="form-control" min="0" placeholder="No cap">
                        </div>
                        <div class="col-md-4 col-6 form-group">
                            <label for="eDaily">Daily Cap</label>
                            <input type="number" id="eDaily" class="form-control" min="0" placeholder="No cap">
                        </div>
                        <div class="col-md-2 col-6 form-group">
                            <label for="ePriority">Priority</label>
                            <input type="number" id="ePriority" class="form-control" min="1">
                        </div>
                        <div class="col-md-2 col-6 form-group">
                            <label for="eQuality">Min Quality</label>
                            <input type="number" id="eQuality" class="form-control" min="0" max="100">
                        </div>
                        <div class="col-md-6 form-group">
                            <label for="eStart">Start Date</label>
                            <input type="date" id="eStart" class="form-control">
                        </div>
                        <div class="col-md-6 form-group">
                            <label for="eEnd">End Date</label>
                            <input type="date" id="eEnd" class="form-control">
                            <div class="invalid-feedback">End date must be on or after the start date.</div>
                        </div>
                    </div>
                    <div class="form-group mb-0">
                        <label for="eReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="eReason" class="form-control" rows="2" style="height:auto" required></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <a href="#" class="btn btn-light-custom mr-auto" id="eSurveyLink"><i class="fas fa-user-check"></i> All suppliers on this survey</a>
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="submit" class="btn btn-primary btn-sm border-radius"> Save </button>
                </div>
                </form>
            </div>
        </div>
    </div>

    <!-- =========================================================
        BULK / PAUSE / RESUME MODAL
    ========================================================= -->
    <div class="modal fade" id="bulkModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="bulkTitle">Update Allocations</h5>
                        <small class="text-muted" id="bulkSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="form-group" id="bulkCpiWrap">
                        <label for="bulkCpi">Change supplier CPI by</label>
                        <div class="input-group" style="max-width:220px"><input type="number" id="bulkCpi" class="form-control" step="1" value="5"><div class="input-group-append"><span class="input-group-text">%</span></div></div>
                        <small class="form-text text-muted">Use a negative number to lower CPI. Results round to the cent.</small>
                    </div>
                    <div id="bulkWarn"></div>
                    <div class="form-group mb-0">
                        <label for="bulkReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="bulkReason" class="form-control" rows="2" style="height:auto"></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="bulkOk"> Apply </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — same allocations as Survey > Supplier Eligibility
            In production: GET /api/supplier-allocations?supplier=&client=&status=
            ===================================================== */
            var BASICS = {
                'SUR-000001': ['New Car Purchase Intent 2026', 'Cint', 'PRJ-000001', 'Auto Intenders Q4', 'CNT-88412031', 'US', 'English', 3.25, 12, 28, 500, 412, 'DMT', 'Live', 'API', '2026-10-02', '2026-10-31'],
                'SUR-000002': ['New Car Purchase Intent 2026 (CA)', 'Cint', 'PRJ-000001', 'Auto Intenders Q4', 'CNT-88412044', 'CA', 'English', 3.60, 12, 24, 200, 88, 'DM', 'Live', 'API', '2026-10-05', '2026-10-31'],
                'SUR-000003': ['Cloud Security Buyers (B2B)', 'Dynata', 'PRJ-000002', 'IT Decision Makers 2026', 'DYN-5530192', 'UK', 'English', 14.50, 20, 8, 150, 143, 'D', 'Live', 'API', '2026-09-28', '2026-10-25'],
                'SUR-000004': ['Cloud Security Buyers (B2B) DE', 'Dynata', 'PRJ-000002', 'IT Decision Makers 2026', 'DYN-5530207', 'DE', 'German', 16.00, 20, 6, 100, 37, 'D', 'Paused', 'API', '2026-09-28', '2026-10-25'],
                'SUR-000005': ['Snack Brand Health Wave 7', 'Toluna', 'PRJ-000003', 'FMCG Snack Tracker', 'TOL-201145', 'IN', 'Hindi', 1.10, 15, 45, 1000, 1000, 'DMT', 'Reconciliation', 'API', '2026-09-01', '2026-09-30'],
                'SUR-000006': ['Snack Brand Health Wave 7 (EN)', 'Toluna', 'PRJ-000003', 'FMCG Snack Tracker', 'TOL-201146', 'IN', 'English', 1.10, 15, 52, 600, 600, 'DMT', 'Closed', 'API', '2026-09-01', '2026-09-30'],
                'SUR-000007': ['Oncologist Treatment Preferences', 'Ipsos', 'PRJ-000004', 'Healthcare HCP Panel', 'IPS-HC-7781', 'US', 'English', 85.00, 25, 4, 60, 0, 'D', 'Testing', 'Manual', '2026-10-21', '2026-11-20'],
                'SUR-000008': ['Video Streaming Subscriptions', 'PureSpectrum', 'PRJ-000005', 'Streaming Habits', 'PS-0049321', 'AU', 'English', 2.40, 10, 35, 400, 221, 'DMT', 'Live', 'API', '2026-10-08', '2026-11-08'],
                'SUR-000009': ['Video Streaming Subscriptions (FR)', 'PureSpectrum', 'PRJ-000005', 'Streaming Habits', 'PS-0049322', 'FR', 'French', 2.90, 10, 30, 300, 0, 'DM', 'Ready', 'API', '2026-10-20', '2026-11-08'],
                'SUR-000010': ['Digital Wallet Usage Study', 'Kantar', 'PRJ-000006', 'Fintech Adoption', 'KAN-310-77', 'SG', 'English', 4.75, 18, 22, 250, 0, 'M', 'Draft', 'Manual', '2026-10-28', '2026-11-30'],
                'SUR-000011': ['Digital Wallet Usage Study (JP)', 'Kantar', 'PRJ-000006', 'Fintech Adoption', 'KAN-310-78', 'JP', 'Japanese', 6.20, 18, 18, 200, 0, 'M', 'Draft', 'Manual', '2026-10-28', '2026-11-30'],
                'SUR-000012': ['Gen Z Apparel Shopping', 'Cint', 'PRJ-000007', 'Gen Z Fashion', 'CNT-88399120', 'US', 'English', 2.10, 8, 40, 800, 800, 'MT', 'Archived', 'API', '2026-07-01', '2026-07-31'],
                'SUR-000013': ['Smart Speaker Ownership', 'Dynata', 'PRJ-000008', 'Smart Home Devices', 'DYN-5541870', 'US', 'Spanish', 2.75, 11, 33, 350, 198, 'DMT', 'Live', 'API', '2026-10-10', '2026-11-10'],
                'SUR-000014': ['Smart Speaker Ownership (MX)', 'Dynata', 'PRJ-000008', 'Smart Home Devices', 'DYN-5541871', 'MX', 'Spanish', 1.85, 11, 12, 300, 46, 'DM', 'Live', 'API', '2026-10-10', '2026-11-10'],
                'SUR-000015': ['Holiday Travel Plans 2026', 'Toluna', 'PRJ-000009', 'Travel Recovery', 'TOL-201390', 'UK', 'English', 1.95, 14, 38, 500, 500, 'DMT', 'Closed', 'API', '2026-09-15', '2026-10-15'],
                'SUR-000016': ['Type 2 Diabetes Patient Journey', 'Ipsos', 'PRJ-000010', 'Pharma Patient Journey', 'IPS-PJ-1022', 'DE', 'German', 22.00, 22, 7, 120, 54, 'DM', 'Live', 'Manual', '2026-10-06', '2026-11-15'],
                'SUR-000017': ['Retail Media Ad Recall', 'PureSpectrum', 'PRJ-000011', 'Retail Media Study', 'PS-0050018', 'CA', 'French', 3.10, 9, 26, 250, 0, 'DMT', 'Testing', 'API', '2026-10-22', '2026-11-12'],
                'SUR-000018': ['SMB Owners: Payroll Tools (B2B)', 'Kantar', 'PRJ-000012', 'SMB Payroll Software', 'KAN-322-04', 'IN', 'English', 9.50, 16, 10, 150, 150, 'D', 'Reconciliation', 'Manual', '2026-09-10', '2026-10-10']
            };
            var MIN_MARGIN = 30;
            var SUPPLIERS = {
                'SUP-000001': { name: 'Panel Network Global', status: 'Active', markets: ['US', 'CA', 'UK', 'AU', 'DE', 'FR', 'MX'], devices: 'DMT', quality: 92, fraud: 1.2 },
                'SUP-000002': { name: 'Insight Supply Ltd.', status: 'Active', markets: ['US', 'CA', 'UK', 'DE', 'IN', 'SG', 'JP'], devices: 'DMT', quality: 88, fraud: 1.8 },
                'SUP-000003': { name: 'Audience Hub', status: 'Active', markets: ['US', 'UK', 'AU', 'JP', 'SG'], devices: 'DMT', quality: 81, fraud: 2.6 },
                'SUP-000004': { name: 'Research Panel Co.', status: 'Active', markets: ['US', 'CA', 'FR', 'DE', 'MX'], devices: 'DM', quality: 85, fraud: 2.0 },
                'SUP-000005': { name: 'Mobile Pulse', status: 'Active', markets: ['US', 'IN', 'SG'], devices: 'M', quality: 64, fraud: 6.8 },
                'SUP-000006': { name: 'B2B Voices', status: 'Active', markets: ['US', 'UK', 'DE'], devices: 'D', quality: 90, fraud: 1.0 },
                'SUP-000007': { name: 'HBG Owned Panel', status: 'Active', markets: ['US', 'UK', 'IN', 'AU'], devices: 'DMT', quality: 94, fraud: 0.6 },
                'SUP-000008': { name: 'Rewards Republic', status: 'Suspended', markets: ['US', 'AU'], devices: 'MT', quality: 58, fraud: 9.4 }
            };
            var SUP_COLOR = { 'SUP-000001': '#3f4bb0', 'SUP-000002': '#2a9d88', 'SUP-000003': '#d9a800', 'SUP-000004': '#b0478a', 'SUP-000005': '#e07b39', 'SUP-000006': '#5b8fd6', 'SUP-000007': '#6c6d6d', 'SUP-000008': '#a33b3b' };
            var CLIENT_BLOCKS = { 'Cint': ['SUP-000003'], 'Dynata': ['SUP-000005'] };
            var FRAUD_MAX = 5;
            var FULL = {
                'SUR-000001': [
                    { sup: 'SUP-000001', status: 'Active', cpi: 2.10, pct: 50, cap: 1500, daily: 300, priority: 1, quality: 75, start: '2026-10-02', end: '2026-10-31', starts: 870, completes: 214 },
                    { sup: 'SUP-000002', status: 'Active', cpi: 2.25, pct: 30, cap: 900, daily: 200, priority: 2, quality: 75, start: '2026-10-02', end: '2026-10-31', starts: 520, completes: 121 },
                    { sup: 'SUP-000007', status: 'Active', cpi: 1.50, pct: 20, cap: 600, daily: 150, priority: 3, quality: 80, start: '2026-10-05', end: '2026-10-31', starts: 349, completes: 77 }
                ]
            };
            /* Same demo rule as Supplier Eligibility: the two best-quality suppliers that cover the market and device */
            function derive(b) {
                var comp = b[11], ir = b[9], starts = comp ? Math.round(comp / (ir / 100 * 0.82)) : 0;
                var c1 = Math.round(comp * 0.6), s1 = Math.round(starts * 0.6), cpi = +(b[7] * 0.64).toFixed(2);
                var allStarts = Math.round(b[10] / (ir / 100 * 0.82)), blocked = CLIENT_BLOCKS[b[1]] || [];
                var picks = Object.keys(SUPPLIERS).filter(function(k) {
                    var s = SUPPLIERS[k];
                    return s.status === 'Active' && s.markets.indexOf(b[5]) > -1 && blocked.indexOf(k) < 0 && s.fraud <= FRAUD_MAX && b[12].split('').some(function(d) { return s.devices.indexOf(d) > -1; });
                }).sort(function(x, y) { return SUPPLIERS[y].quality - SUPPLIERS[x].quality; }).slice(0, 2);
                var shares = picks.length === 1 ? [[100, comp, starts]] : [[60, c1, s1], [40, comp - c1, starts - s1]];
                return picks.map(function(k, i) {
                    var sh = shares[i];
                    return { sup: k, status: 'Active', cpi: +(cpi * (i ? 1.08 : 1)).toFixed(2), pct: sh[0], cap: Math.round(allStarts * sh[0] / 100 * 1.3), daily: Math.round(b[10] / (i ? 3 : 2)), priority: i + 1, quality: 75, start: b[15], end: b[16], starts: sh[2], completes: sh[1] };
                });
            }
            var ROWS = [];
            $.each(BASICS, function(sid, b) {
                $.each(FULL[sid] || derive(b), function(i, a) {
                    ROWS.push($.extend(a, { id: 'AL-' + sid.slice(-4) + '-' + (i + 1), sid: sid, survey: b[0], client: b[1], country: b[5], clientCpi: b[7], surveyStatus: b[13], required: b[10] }));
                });
            });

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function money(v, dp) { dp = dp == null ? 2 : dp; return '$' + Number(v || 0).toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
            function margin(a) { return a.clientCpi ? (a.clientCpi - a.cpi) / a.clientCpi * 100 : 0; }
            function capPct(a) { return a.cap === '' || !a.cap ? null : a.starts / a.cap * 100; }
            function splitSum(sid) { return ROWS.filter(function(r) { return r.sid === sid && r.status === 'Active'; }).reduce(function(t, r) { return t + (+r.pct || 0); }, 0); }
            var LIVE = ['Live', 'Paused', 'Ready', 'Testing'];

            /* Filter options */
            $.each(SUPPLIERS, function(k, s) { $('#supplierFilter').append(new Option(s.name, k)); });
            var clients = []; $.each(BASICS, function(sid, b) { if (clients.indexOf(b[1]) < 0) { clients.push(b[1]); } });
            $.each(clients.sort(), function(i, c) { $('#clientFilter').append(new Option(c, c)); });
            $.each(['Draft', 'Testing', 'Ready', 'Live', 'Paused', 'Closed', 'Reconciliation', 'Archived'], function(i, s) { $('#surveyStatusFilter').append(new Option(s, s)); });

            /* =====================================================
            DATATABLE
            ===================================================== */
            var selected = {};
            var table = $('#allocTable').DataTable({
                data: ROWS,
                pageLength: 10,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[1, 'asc']],
                rowId: 'id',
                columns: [
                    { data: 'id', orderable: false, searchable: false, render: function(d) { return '<input type="checkbox" class="js-sel"' + (selected[d] ? ' checked' : '') + '>'; } },
                    { data: 'survey', render: function(d, t, a) {
                        if (t !== 'display') { return a.sid + ' ' + d + ' ' + a.client; }
                        var sum = splitSum(a.sid);
                        return '<a class="rule-name" href="../survey/supplier-eligibility.php?id=' + a.sid + '">' + esc(d) + '</a><span class="sub-value">' + a.sid + ' · ' + esc(a.client) + ' · ' + a.country + ' · ' + a.surveyStatus + '</span>' +
                            (sum !== 100 && sum > 0 ? '<div class="m-low small"><i class="fas fa-exclamation-circle"></i> Active split ' + sum + '%</div>' : ''); } },
                    { data: 'sup', render: function(d, t, a) {
                        if (t !== 'display') { return SUPPLIERS[d].name + ' ' + d; }
                        return '<span class="sw" style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px;background:' + SUP_COLOR[d] + '"></span><strong>' + esc(SUPPLIERS[d].name) + '</strong><span class="sub-value d-block">' + a.id + ' · priority ' + a.priority + ' · min Q ' + a.quality + '</span>'; } },
                    { data: 'status', render: function(d, t) { return t === 'display' ? '<span class="status-badge ' + (d === 'Active' ? 'r-active' : 'r-inactive') + '">' + d + '</span>' : d; } },
                    { data: 'cpi', className: 'num', render: function(d, t, a) {
                        if (t !== 'display') { return d; }
                        var m = margin(a);
                        return money(d) + '<div class="small ' + (m < MIN_MARGIN ? 'm-low' : 'm-ok') + '">' + m.toFixed(1) + '% margin</div><div class="sub-value">client ' + money(a.clientCpi) + '</div>'; } },
                    { data: 'pct', className: 'num', render: function(d, t, a) { return t === 'display' ? d + '%<div class="sub-value">' + num(Math.round(a.required * d / 100)) + ' completes</div>' : d; } },
                    { data: 'cap', render: function(d, t, a) {
                        var p = capPct(a);
                        if (t !== 'display') { return p == null ? -1 : p; }
                        if (p == null) { return '<span class="sub-value">No cap</span>'; }
                        return '<div class="cap-use"><span class="small">' + num(a.starts) + ' / ' + num(d) + '</span><div class="progress"><div class="progress-bar ' + (p >= 100 ? 'full' : (p >= 90 ? 'near' : '')) + '" style="width:' + Math.min(100, p) + '%"></div></div><span class="sub-value">daily ' + (a.daily === '' ? 'no cap' : num(a.daily)) + '</span></div>'; } },
                    { data: 'completes', className: 'num', render: function(d, t, a) { return t === 'display' ? num(d) + '<div class="sub-value">cost ' + money(d * a.cpi, 0) + '</div>' : d; } },
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, a) {
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' +
                            '<button type="button" class="dropdown-item js-edit"><i class="fas fa-pen"></i> Edit Allocation</button>' +
                            (a.status === 'Active' ? '<button type="button" class="dropdown-item text-warning js-one" data-act="pause"><i class="fas fa-pause"></i> Pause Traffic</button>' : '<button type="button" class="dropdown-item text-success js-one" data-act="resume"><i class="fas fa-play"></i> Resume Traffic</button>') +
                            '<a class="dropdown-item" href="../survey/supplier-eligibility.php?id=' + a.sid + '"><i class="fas fa-user-check"></i> Survey Supplier Eligibility</a>' +
                            '<a class="dropdown-item" href="../supplier/supplier-details.php?id=' + a.sup + '"><i class="fas fa-external-link-alt"></i> Supplier Details</a></div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No supplier allocations yet.',
                    zeroRecords: 'No allocations match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ allocations',
                    infoEmpty: 'Showing 0 allocations',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            function rowAlloc(el) { return table.row($(el).closest('tr')).data(); }
            function refresh() { table.rows().invalidate().draw(false); renderSummary(); renderSuppliers(); renderBulk(); }

            /* Filters */
            function passes(a) {
                var sup = $('#supplierFilter').val(), cl = $('#clientFilter').val(), ss = $('#surveyStatusFilter').val(), is = $('#issueFilter').val();
                if (sup && a.sup !== sup) { return false; }
                if (cl && a.client !== cl) { return false; }
                if (ss && a.surveyStatus !== ss) { return false; }
                if (is === 'Active' || is === 'Paused') { return a.status === is; }
                if (is === 'margin') { return margin(a) < MIN_MARGIN; }
                if (is === 'cap') { var p = capPct(a); return p != null && p >= 90; }
                if (is === 'split') { var s = splitSum(a.sid); return s !== 100; }
                return true;
            }
            $.fn.dataTable.ext.search.push(function(settings, data, index, a) { return settings.nTable.id !== 'allocTable' || passes(a); });
            $('#supplierFilter, #clientFilter, #surveyStatusFilter, #issueFilter').on('change', function() { table.draw(); renderSuppliers(); });
            var searchTimer;
            $('#allocSearch').on('keyup', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { table.search(v).draw(); renderSuppliers(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#allocSearch').val()).draw(); renderSuppliers(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#allocSearch').val(''); $('#supplierFilter, #clientFilter, #surveyStatusFilter, #issueFilter').val(''); table.search('').draw(); renderSuppliers(); });

            /* Summary (live and upcoming surveys only, since closed work no longer routes) */
            function renderSummary() {
                var open = ROWS.filter(function(a) { return LIVE.indexOf(a.surveyStatus) > -1; });
                var act = open.filter(function(a) { return a.status === 'Active'; });
                var sups = {}; $.each(act, function(i, a) { sups[a.sup] = 1; });
                $('#sumActive').text(act.length); $('#sumActiveSub').text(Object.keys(sups).length + ' suppliers on ' + open.map(function(a) { return a.sid; }).filter(function(v, i, s) { return s.indexOf(v) === i; }).length + ' open surveys');
                var low = open.filter(function(a) { return margin(a) < MIN_MARGIN; });
                $('#sumMargin').text(low.length); $('#sumMarginSub').text('under the ' + MIN_MARGIN + '% margin floor');
                var caps = act.filter(function(a) { var p = capPct(a); return p != null && p >= 90; });
                $('#sumCaps').text(caps.length); $('#sumCapsSub').text('active allocations at 90%+ of traffic cap');
                var cost = ROWS.reduce(function(t, a) { return t + a.completes * a.cpi; }, 0), rev = ROWS.reduce(function(t, a) { return t + a.completes * a.clientCpi; }, 0);
                $('#sumCost').text(money(cost, 0)); $('#sumCostSub').text(rev ? ((rev - cost) / rev * 100).toFixed(1) + '% margin on ' + money(rev, 0) + ' revenue' : '');
            }

            /* =====================================================
            BY SUPPLIER VIEW (respects the filters)
            ===================================================== */
            function renderSuppliers() {
                var rows = table.rows({ search: 'applied' }).data().toArray(), by = {};
                $.each(rows, function(i, a) { (by[a.sup] = by[a.sup] || []).push(a); });
                var html = Object.keys(SUPPLIERS).filter(function(k) { return by[k]; }).map(function(k) {
                    var list = by[k], s = SUPPLIERS[k], act = list.filter(function(a) { return a.status === 'Active'; }).length;
                    var comp = list.reduce(function(t, a) { return t + a.completes; }, 0), cost = list.reduce(function(t, a) { return t + a.completes * a.cpi; }, 0), rev = list.reduce(function(t, a) { return t + a.completes * a.clientCpi; }, 0);
                    return '<div class="col-xl-4 col-md-6 mb-3"><div class="sup-card"><div class="s-head"><div><span class="sw" style="display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px;background:' + SUP_COLOR[k] + '"></span><span class="s-name">' + esc(s.name) + '</span><div class="sub-value">' + k + ' · quality ' + s.quality + ' · fraud ' + s.fraud + '%</div></div>' +
                        '<span class="status-badge ' + (s.status === 'Active' ? 'r-active' : 'r-expired') + '">' + s.status + '</span></div>' +
                        '<div class="s-grid"><div><b>' + list.length + '</b>surveys (' + act + ' active)</div><div><b>' + num(comp) + '</b>completes</div><div><b>' + (rev ? ((rev - cost) / rev * 100).toFixed(0) + '%' : '—') + '</b>margin</div></div>' +
                        '<div class="s-surveys">' + list.map(function(a) { return '<a href="../survey/supplier-eligibility.php?id=' + a.sid + '">' + a.sid + '</a> ' + a.pct + '%'; }).join(' · ') + '</div>' +
                        '<button type="button" class="btn btn-light-custom btn-sm mt-2 js-filter-sup" data-sup="' + k + '"><i class="fas fa-filter"></i> Show in list</button></div></div>';
                }).join('');
                $('#supplierCards').html(html || '<div class="col-12 text-muted small">No allocations match the selected filters.</div>');
            }
            $('.view-switch .btn').on('click', function() {
                $('.view-switch .btn').removeClass('active'); $(this).addClass('active');
                var v = $(this).data('view');
                $('#listView').toggle(v === 'list'); $('#supplierView').toggle(v === 'supplier');
                if (v === 'supplier') { renderSuppliers(); }
            });
            $('#supplierCards').on('click', '.js-filter-sup', function() {
                $('#supplierFilter').val($(this).data('sup')); table.draw();
                $('.view-switch .btn[data-view="list"]').trigger('click');
            });

            /* =====================================================
            SELECTION + BULK ACTIONS
            ===================================================== */
            function renderBulk() {
                var n = Object.keys(selected).length;
                $('#bulkBar').toggleClass('show', n > 0); $('#bulkCount').text(n + ' selected');
                var vis = $('#allocTable tbody .js-sel');
                $('#selAll').prop('checked', vis.length > 0 && vis.filter(':checked').length === vis.length);
            }
            $('#allocTable').on('change', '.js-sel', function() { var a = rowAlloc(this); if (this.checked) { selected[a.id] = 1; } else { delete selected[a.id]; } renderBulk(); });
            $('#selAll').on('change', function() {
                var on = this.checked;
                table.rows({ page: 'current', search: 'applied' }).data().each(function(a) { if (on) { selected[a.id] = 1; } else { delete selected[a.id]; } });
                $('#allocTable tbody .js-sel').prop('checked', on); renderBulk();
            });
            $('#clearSel').on('click', function() { selected = {}; $('#allocTable .js-sel').prop('checked', false); renderBulk(); });
            table.on('draw', renderBulk);

            var bulk = null;
            function openBulk(act, rows) {
                bulk = { act: act, rows: rows };
                var titles = { pause: 'Pause Traffic', resume: 'Resume Traffic', cpi: 'Change Supplier CPI' };
                $('#bulkTitle').text(titles[act]); $('#bulkSub').text(rows.length === 1 ? rows[0].survey + ' · ' + SUPPLIERS[rows[0].sup].name : rows.length + ' allocations');
                $('#bulkCpiWrap').toggle(act === 'cpi'); $('#bulkReason').val('').removeClass('is-invalid');
                bulkWarn();
                $('#bulkModal').modal('show');
            }
            function bulkWarn() {
                if (!bulk) { return; }
                var w = [];
                if (bulk.act === 'pause') {
                    var live = bulk.rows.filter(function(a) { return a.surveyStatus === 'Live' && a.status === 'Active'; });
                    $.each(live, function(i, a) { if (ROWS.filter(function(r) { return r.sid === a.sid && r.status === 'Active' && bulk.rows.indexOf(r) < 0; }).length === 0) { w.push(a.sid + ' would have no active supplier.'); } });
                }
                if (bulk.act === 'cpi') {
                    var f = 1 + (+$('#bulkCpi').val() || 0) / 100;
                    var low = bulk.rows.filter(function(a) { var c = +(a.cpi * f).toFixed(2); return a.clientCpi && (a.clientCpi - c) / a.clientCpi * 100 < MIN_MARGIN; });
                    if (low.length) { w.push(low.length + ' allocation' + (low.length > 1 ? 's' : '') + ' would be under the ' + MIN_MARGIN + '% margin floor.'); }
                }
                $('#bulkWarn').html(w.length ? '<div class="alert alert-warning small"><i class="fas fa-exclamation-triangle mr-1"></i> ' + w.map(esc).join('<br>') + '</div>' : '');
            }
            $('#bulkCpi').on('input', bulkWarn);
            $('.js-bulk').on('click', function() { var rows = ROWS.filter(function(a) { return selected[a.id]; }); if (rows.length) { openBulk($(this).data('act'), rows); } });
            $('#allocTable').on('click', '.js-one', function() { openBulk($(this).data('act'), [rowAlloc(this)]); });
            $('#bulkOk').on('click', function() {
                var reason = $.trim($('#bulkReason').val());
                $('#bulkReason').toggleClass('is-invalid', !reason);
                if (!reason || !bulk) { return; }
                /* In production: PATCH /api/supplier-allocations with { ids, change, reason } */
                var f = 1 + (+$('#bulkCpi').val() || 0) / 100;
                $.each(bulk.rows, function(i, a) {
                    if (bulk.act === 'pause') { a.status = 'Paused'; }
                    if (bulk.act === 'resume') { a.status = 'Active'; }
                    if (bulk.act === 'cpi') { a.cpi = Math.max(0.01, +(a.cpi * f).toFixed(2)); }
                });
                bulk = null; selected = {};
                $('#bulkModal').modal('hide');
                refresh();
            });

            /* =====================================================
            EDIT ONE ALLOCATION
            ===================================================== */
            var editing = null;
            function showMargin() {
                var v = +$('#eCpi').val();
                if (!editing || !v) { $('#eMargin').text(''); return; }
                var m = (editing.clientCpi - v) / editing.clientCpi * 100;
                $('#eMargin').text(m.toFixed(1) + '% margin on ' + money(editing.clientCpi) + (m < MIN_MARGIN ? ', under the ' + MIN_MARGIN + '% floor' : '')).toggleClass('text-danger', m < MIN_MARGIN).toggleClass('text-success', m >= MIN_MARGIN);
            }
            function showPct() {
                if (!editing) { return; }
                var others = ROWS.filter(function(r) { return r.sid === editing.sid && r !== editing && r.status === 'Active'; }).reduce(function(t, r) { return t + (+r.pct || 0); }, 0);
                var total = others + ($('#eStatus').val() === 'Active' ? (+$('#ePct').val() || 0) : 0);
                $('#ePctHelp').text('Survey active split: ' + total + '%' + (total !== 100 ? ' (should be 100%)' : '')).toggleClass('text-danger', total !== 100).toggleClass('text-muted', total === 100);
            }
            $('#allocTable').on('click', '.js-edit', function() {
                var a = editing = rowAlloc(this);
                $('#editForm').removeClass('was-validated');
                $('#editTitle').text(SUPPLIERS[a.sup].name + ' on ' + a.sid);
                $('#editSub').text(a.id + ' · ' + a.survey + ' · ' + a.surveyStatus);
                $('#eStatus').val(a.status); $('#eCpi').val(a.cpi.toFixed(2)); $('#ePct').val(a.pct); $('#eCap').val(a.cap); $('#eDaily').val(a.daily);
                $('#ePriority').val(a.priority); $('#eQuality').val(a.quality); $('#eStart').val(a.start); $('#eEnd').val(a.end); $('#eReason').val('');
                $('#eSurveyLink').attr('href', '../survey/supplier-eligibility.php?id=' + a.sid);
                showMargin(); showPct();
                $('#editModal').modal('show');
            });
            $('#eCpi').on('input', showMargin);
            $('#ePct, #eStatus').on('input change', showPct);
            $('#editForm').on('submit', function(e) {
                e.preventDefault();
                var bad = $('#eStart').val() && $('#eEnd').val() && $('#eEnd').val() < $('#eStart').val();
                document.getElementById('eEnd').setCustomValidity(bad ? 'before start' : '');
                if (!this.checkValidity()) { $(this).addClass('was-validated'); return; }
                /* In production: PUT /api/supplier-allocations/{id} with { allocation, reason } */
                $.extend(editing, {
                    status: $('#eStatus').val(), cpi: +(+$('#eCpi').val()).toFixed(2), pct: +$('#ePct').val() || 0,
                    cap: $('#eCap').val() === '' ? '' : +$('#eCap').val(), daily: $('#eDaily').val() === '' ? '' : +$('#eDaily').val(),
                    priority: Math.max(1, +$('#ePriority').val() || 1), quality: +$('#eQuality').val() || 0, start: $('#eStart').val(), end: $('#eEnd').val()
                });
                $('#editModal').modal('hide');
                refresh();
            });

            /* =====================================================
            EXPORT
            ===================================================== */
            $('#exportAlloc').on('click', function() {
                var rows = [['Allocation ID', 'Survey ID', 'Survey', 'Client', 'Market', 'Survey Status', 'Supplier ID', 'Supplier', 'Status', 'Supplier CPI', 'Client CPI', 'Margin %', 'Allocation %', 'Traffic Cap', 'Daily Cap', 'Priority', 'Min Quality', 'Starts', 'Completes', 'Start', 'End']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(a) {
                    rows.push([a.id, a.sid, a.survey, a.client, a.country, a.surveyStatus, a.sup, SUPPLIERS[a.sup].name, a.status, a.cpi.toFixed(2), a.clientCpi.toFixed(2), margin(a).toFixed(1), a.pct, a.cap, a.daily, a.priority, a.quality, a.starts, a.completes, a.start, a.end]);
                });
                var csv = rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
                var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a');
                link.href = url; link.download = 'hbg-supplier-allocations.csv';
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            });

            renderSummary();
            renderBulk();
        });
    </script>

<?php include("../footer.php") ?>
