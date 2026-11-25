<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list reconciliation">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-balance-scale"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Reconciliation</h6>
                            <div class="client-meta"> HBG's completes compared with what each client approved and what each supplier claims, survey by survey. A client month can be invoiced once every survey in it is reconciled. </div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <button id="exportRecon" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <a href="transactions.php" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-exchange-alt"></i> Transactions
                        </a>
                        <a href="client-billing.php" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-file-invoice-dollar"></i> Client Billing
                        </a>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Open Reconciliations </div>
                            <div class="summary-value" id="sumOpen"> 0 </div>
                            <div class="summary-change" id="sumOpenSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-balance-scale"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Rejected by Clients </div>
                            <div class="summary-value" id="sumRej"> 0 </div>
                            <div class="summary-change" id="sumRejSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-user-times"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Unmatched Supplier Claims </div>
                            <div class="summary-value" id="sumUnm"> 0 </div>
                            <div class="summary-change" id="sumUnmSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-not-equal"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Adjustments to Approve </div>
                            <div class="summary-value" id="sumAdj"> 0 </div>
                            <div class="summary-change" id="sumAdjSub"></div>
                            <div class="summary-icon green"><i class="fas fa-stamp"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- MONTH CLOSE -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-calendar-check"></i> </div>
                        <div>
                            <h3 class="card-title">Month Close by Client</h3>
                            <div class="section-subtitle">Share of HBG completes the client approved once a month is reconciled. Click a month to see its surveys below.</div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="closeTable" class="table custom-table fin-table mb-0">
                        <thead><tr></tr></thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>

            <!-- RECONCILIATION RECORDS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"> <i class="fas fa-clipboard-check"></i> </div>
                        <div>
                            <h3 class="card-title">Reconciliation Records</h3>
                            <div class="section-subtitle">One record per survey per month. HBG pays suppliers for its own count, less completes rejected for supplier quality.</div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="recSearch" class="form-control" placeholder="Record, survey ID or name...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-3 col-md-6 mb-2 mb-lg-0">
                            <select id="clientFilter" class="custom-select"><option value=""> All Clients </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="periodFilter" class="custom-select"><option value=""> All Periods </option></select>
                        </div>
                        <div class="col-lg-3 col-md-6 mb-2 mb-lg-0">
                            <select id="statusFilter" class="custom-select">
                                <option value=""> All Statuses </option>
                                <option value="open">Not reconciled</option>
                                <option>Open</option>
                                <option>In Progress</option>
                                <option>Discrepancy</option>
                                <option>Reconciled</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-6">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="recTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th>Record</th>
                                <th>Client and Period</th>
                                <th class="num">Client Approved</th>
                                <th class="num">Supplier Claimed</th>
                                <th>Differences</th>
                                <th class="num">Revenue and Cost</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>

            <!-- ADJUSTMENTS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon warning"> <i class="fas fa-stamp"></i> </div>
                        <div>
                            <h3 class="card-title">Adjustments</h3>
                            <div class="section-subtitle">Changes to revenue or cost agreed during reconciliation. Someone other than the person who raised it approves each one.</div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="adjTable" class="table custom-table fin-table mb-0">
                        <thead>
                            <tr>
                                <th>Adjustment</th>
                                <th>Record</th>
                                <th>Applies To</th>
                                <th class="num">Amount</th>
                                <th>Reason</th>
                                <th>Approval</th>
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
        RECORD MODAL
    ========================================================= -->
    <div class="modal fade" id="recModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-xl">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title mb-2" id="recTitle">Reconciliation</h5>
                        <small class="text-muted" id="recSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="detail-grid mb-3" id="recGrid"></div>
                    <div class="table-responsive mb-3">
                        <table class="table mini-table" id="recLines">
                            <thead>
                                <tr>
                                    <th>Supplier</th>
                                    <th class="num">HBG Completes</th>
                                    <th class="num">Client Approved</th>
                                    <th class="num">Rejected, Supplier Fault</th>
                                    <th class="num">Rejected, Other</th>
                                    <th class="num">Supplier Claimed</th>
                                    <th class="num">Difference</th>
                                    <th class="num">Payable</th>
                                    <th class="num">Revenue</th>
                                    <th class="num">Cost</th>
                                </tr>
                            </thead>
                            <tbody></tbody>
                            <tfoot></tfoot>
                        </table>
                    </div>
                    <div class="row">
                        <div class="col-md-6 mb-3 mb-md-0">
                            <div class="section-subtitle font-weight-bold mb-2">Rejection Reasons</div>
                            <table class="table mini-table" id="recReasons"><tbody></tbody></table>
                        </div>
                        <div class="col-md-6">
                            <div class="section-subtitle font-weight-bold mb-2">History</div>
                            <ul class="fin-history" id="recHistory"></ul>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <a class="btn btn-light-custom mr-auto btn-sm" id="recTxns" href="transactions.php"><i class="fas fa-exchange-alt"></i> View Transactions</a>
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Close </button>
                    <button type="button" class="btn btn-light-custom btn-sm" id="recAdjust"><i class="fas fa-plus"></i> Add Adjustment</button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="recAction"></button>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        ACTION MODAL (client file, adjustment, reconcile, assign, approve, reject)
    ========================================================= -->
    <div class="modal fade" id="actModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title mb-2" id="actTitle">Update</h5>
                        <small class="text-muted" id="actSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="small mb-3" id="actText"></div>
                    <div id="fFile">
                        <div class="form-row" id="fFileRows"></div>
                        <div class="form-group">
                            <label for="fileReason">Main rejection reason</label>
                            <select id="fileReason" class="custom-select">
                                <option>Speeding</option>
                                <option>Straightlining</option>
                                <option>Open-end quality</option>
                                <option>Duplicate respondent</option>
                                <option>Failed attention check</option>
                                <option>Over quota</option>
                                <option>Client link error</option>
                            </select>
                            <span class="form-help mt-1">Over quota and client link errors are HBG's cost: the supplier is still paid.</span>
                        </div>
                    </div>
                    <div class="form-row" id="fAdj">
                        <div class="form-group col-md-6">
                            <label for="adjSide">Applies to <span class="text-danger">*</span></label>
                            <select id="adjSide" class="custom-select"></select>
                        </div>
                        <div class="form-group col-md-6">
                            <label for="adjAmount">Amount <span class="text-danger">*</span></label>
                            <div class="input-group">
                                <div class="input-group-prepend"><span class="input-group-text">$</span></div>
                                <input type="number" id="adjAmount" class="form-control" step="0.01">
                                <div class="invalid-feedback">Enter an amount other than 0, for example -1.10 or 0.55.</div>
                            </div>
                            <span class="form-help mt-1">Use a minus sign to reduce.</span>
                        </div>
                    </div>
                    <div class="form-group" id="fOwner">
                        <label for="ownerSel">Owner</label>
                        <select id="ownerSel" class="custom-select"></select>
                    </div>
                    <div class="form-group mb-0" id="fNote">
                        <label for="actNote" id="actNoteLabel">Note</label>
                        <textarea id="actNote" class="form-control" rows="2" style="height:auto"></textarea>
                        <div class="invalid-feedback">Add a reason.</div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Cancel </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="actOk"> Save </button>
                </div>
            </div>
        </div>
    </div>

    <script>
        $(function() {
            /* =====================================================
            SAMPLE DATA (DEMO) — month status from the Finance Dashboard; survey records from Transactions
            (the same completes, rejections and supplier CPIs)
            In production: GET /api/finance/reconciliations?client=&period=&status= · GET /api/finance/adjustments
            ===================================================== */
            var TODAY = '2026-10-19', MONTHS = 24, USER = 'You', SHOW_MONTHS = 6;
            /* Client terms and price level. cpi is the average client CPI across that client's surveys;
               costFactor is how hard the client's audiences are to source (Toluna's low CPIs leave a thin margin) */
            var CLIENTS = {
                'Cint': { share: 30, cpi: 2.95, terms: 30, costFactor: 1.0 },
                'Dynata': { share: 25, cpi: 3.70, terms: 45, costFactor: 0.96 },
                'Toluna': { share: 18, cpi: 1.55, terms: 30, costFactor: 1.2 },
                'PureSpectrum': { share: 14, cpi: 2.60, terms: 30, costFactor: 1.04 },
                'Kantar': { share: 8, cpi: 6.40, terms: 45, costFactor: 0.92 },
                'Ipsos': { share: 5, cpi: 19.50, terms: 60, costFactor: 0.86 }
            };
            /* Supplier volume share, cost as a share of the client CPI, and client rejection rate (follows quality score) */
            var SUPPLIERS = {
                'SUP-000001': { name: 'Panel Network Global', share: 520, costRatio: 0.64, rej: 2.4 },
                'SUP-000002': { name: 'Insight Supply Ltd.', share: 260, costRatio: 0.66, rej: 3.0 },
                'SUP-000003': { name: 'Audience Hub', share: 150, costRatio: 0.62, rej: 4.6 },
                'SUP-000004': { name: 'Research Panel Co.', share: 150, costRatio: 0.65, rej: 3.6 },
                'SUP-000005': { name: 'Mobile Pulse', share: 120, costRatio: 0.55, rej: 9.0 },
                'SUP-000006': { name: 'B2B Voices', share: 60, costRatio: 0.72, rej: 2.0 },
                'SUP-000007': { name: 'HBG Owned Panel', share: 400, costRatio: 0.45, rej: 1.5 },
                'SUP-000008': { name: 'Rewards Republic', share: 90, costRatio: 0.58, rej: 12.0, suspendedOn: '2026-10-10' }
            };
            var SUP_COLOR = { 'SUP-000001': '#3f4bb0', 'SUP-000002': '#2a9d88', 'SUP-000003': '#d9a800', 'SUP-000004': '#b0478a', 'SUP-000005': '#e07b39', 'SUP-000006': '#5b8fd6', 'SUP-000007': '#6c6d6d', 'SUP-000008': '#a33b3b' };
            var CLIENT_BLOCKS = { 'Cint': ['SUP-000003'], 'Dynata': ['SUP-000005'] };
            /* HBG does not pay suppliers for completes a client rejects for quality; it absorbs the rest (quota overage, client-side errors) */
            var UNPAID_SHARE = 0.8;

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
            var rnd = seeded('finance-dashboard');

            /* Months: index MONTHS - 1 is the current month (Oct 2026, to date) */
            var T = new Date(TODAY + 'T00:00:00'), DAY = T.getDate();
            var MONTH = [];
            for (var m = 0; m < MONTHS; m++) {
                var first = new Date(T.getFullYear(), T.getMonth() - (MONTHS - 1 - m), 1), days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
                MONTH.push({ key: ymd(first).slice(0, 7), label: first.toLocaleDateString('en-US', { month: 'short' }), long: first.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }), days: days, year: first.getFullYear(), month: first.getMonth() });
            }
            var CUR = MONTHS - 1;
            /* Fraction of each month that has happened: the current month is partial */
            function sofar(i) { return i === CUR ? DAY / MONTH[i].days : 1; }

            /* DATA[m][client][sup] = { rec, rej, appr, rev, pay, cost } */
            var DATA = [];
            var supTotal = Object.keys(SUPPLIERS).reduce(function(t, k) { return t + SUPPLIERS[k].share; }, 0);
            for (m = 0; m < MONTHS; m++) {
                var month = {}, M = MONTH[m];
                /* Volume grows about 1.5% a month, with a December dip and a September research peak */
                var season = M.month === 11 ? 0.82 : (M.month === 8 ? 1.1 : (M.month === 7 ? 0.9 : 1));
                var base = 7400 * Math.pow(1.015, m) * season * (0.94 + rnd() * 0.12) * sofar(m);
                $.each(CLIENTS, function(c, C) {
                    month[c] = {};
                    var blocked = CLIENT_BLOCKS[c] || [], allowed = Object.keys(SUPPLIERS).filter(function(k) { return blocked.indexOf(k) < 0; });
                    var tot = allowed.reduce(function(t, k) { return t + SUPPLIERS[k].share; }, 0);
                    var cpi = C.cpi * (1 + (m - CUR) * 0.004) * (0.97 + rnd() * 0.06);
                    allowed.forEach(function(k) {
                        var S = SUPPLIERS[k], share = S.share / tot;
                        /* Rewards Republic stopped on its suspension date */
                        if (S.suspendedOn && M.key + '-01' > S.suspendedOn) { share = 0; }
                        if (S.suspendedOn && M.key === S.suspendedOn.slice(0, 7)) { share *= (+S.suspendedOn.slice(-2) - 1) / DAY; }
                        var rec = Math.floor(base * C.share / 100 * share * (0.85 + rnd() * 0.3) + rnd());
                        var rej = Math.floor(rec * S.rej / 100 * (0.7 + rnd() * 0.6) + rnd());
                        var appr = rec - rej, pay = rec - Math.round(rej * UNPAID_SHARE);
                        var scpi = cpi * S.costRatio * C.costFactor * (0.96 + rnd() * 0.08);
                        month[c][k] = { rec: rec, rej: rej, appr: appr, rev: appr * cpi, pay: pay, cost: pay * scpi };
                    });
                });
                DATA.push(month);
            }

            /* Reconciliation by client and month: older months are reconciled; last month is still open for two clients; the current month is in field */
            var RECON_STATUS = {};
            $.each(CLIENTS, function(c) {
                RECON_STATUS[c] = MONTH.map(function(M, i) { return i === CUR ? 'In Field' : (i === CUR - 1 && (c === 'Toluna' || c === 'Kantar') ? (c === 'Toluna' ? 'Discrepancy' : 'In Progress') : 'Reconciled'); });
            });
            var OWNERS = ['Anita S.', 'Rahul M.', USER];
            var PAID_REASONS = ['Over quota', 'Client link error'];

            /* Reconciliation records (Entity 32). lines: [supplier, HBG completes, client approved (null = no client file yet),
               rejections by reason, supplier claimed, supplier CPI] */
            var RECORDS = [
                { id: 'REC-000188', sid: 'SUR-000012', name: 'Gen Z Apparel Shopping', client: 'Cint', period: '2026-07', cpi: 2.10, status: 'Reconciled', owner: 'Rahul M.', opened: '2026-08-04', file: '2026-08-03', closed: '2026-08-06',
                    lines: [['SUP-000001', 320, 314, { 'Speeding': 1, 'Failed attention check': 3, 'Open-end quality': 1, 'Straightlining': 1 }, 320, 1.45], ['SUP-000007', 480, 472, { 'Open-end quality': 2, 'Client link error': 1, 'Speeding': 1, 'Over quota': 1, 'Duplicate respondent': 2, 'Failed attention check': 1 }, 480, 1.34]] },
                { id: 'REC-000214', sid: 'SUR-000005', name: 'Snack Brand Health Wave 7', client: 'Toluna', period: '2026-09', cpi: 1.10, status: 'Discrepancy', owner: 'Anita S.', opened: '2026-10-03', file: '2026-10-02',
                    note: 'Client rejected 38 for speeding. Insight Supply Ltd. reports 8 more completes than HBG recorded.',
                    lines: [['SUP-000007', 600, 578, { 'Speeding': 22 }, 600, 0.70], ['SUP-000002', 400, 384, { 'Speeding': 16 }, 408, 0.76]] },
                { id: 'REC-000215', sid: 'SUR-000006', name: 'Snack Brand Health Wave 7 (EN)', client: 'Toluna', period: '2026-09', cpi: 1.10, status: 'Reconciled', owner: 'Anita S.', opened: '2026-10-03', file: '2026-10-02', closed: '2026-10-05',
                    lines: [['SUP-000007', 360, 354, { 'Straightlining': 2, 'Failed attention check': 1, 'Duplicate respondent': 1, 'Open-end quality': 1, 'Client link error': 1 }, 360, 0.70], ['SUP-000002', 240, 237, { 'Client link error': 1, 'Open-end quality': 1, 'Duplicate respondent': 1 }, 240, 0.76]] },
                { id: 'REC-000216', sid: 'SUR-000003', name: 'Cloud Security Buyers (B2B)', client: 'Dynata', period: '2026-09', cpi: 14.50, status: 'Reconciled', owner: 'Rahul M.', opened: '2026-10-02', file: '2026-10-02', closed: '2026-10-04',
                    lines: [['SUP-000007', 7, 7, {}, 7, 9.28], ['SUP-000001', 7, 7, {}, 7, 10.02]] },
                { id: 'REC-000217', sid: 'SUR-000004', name: 'Cloud Security Buyers (B2B) DE', client: 'Dynata', period: '2026-09', cpi: 16.00, status: 'Reconciled', owner: 'Rahul M.', opened: '2026-10-02', file: '2026-10-02', closed: '2026-10-04',
                    lines: [['SUP-000006', 2, 2, {}, 2, 11.06], ['SUP-000001', 2, 2, {}, 2, 10.24]] },
                { id: 'REC-000218', sid: 'SUR-000015', name: 'Holiday Travel Plans 2026', client: 'Toluna', period: '2026-09', cpi: 1.95, status: 'Reconciled', owner: 'Anita S.', opened: '2026-10-03', file: '2026-10-03', closed: '2026-10-07',
                    lines: [['SUP-000007', 145, 142, { 'Open-end quality': 1, 'Client link error': 1, 'Speeding': 1 }, 145, 1.25], ['SUP-000001', 117, 114, { 'Open-end quality': 1, 'Client link error': 1, 'Straightlining': 1 }, 117, 1.35]] },
                { id: 'REC-000219', sid: 'SUR-000018', name: 'SMB Owners: Payroll Tools (B2B)', client: 'Kantar', period: '2026-09', cpi: 9.50, status: 'In Progress', owner: 'Rahul M.', opened: '2026-10-06', file: '2026-10-06',
                    note: 'Kantar is checking 4 completes flagged for open-end quality.',
                    lines: [['SUP-000007', 61, 58, { 'Open-end quality': 3 }, 61, 6.08], ['SUP-000002', 44, 43, { 'Open-end quality': 1 }, 44, 6.57]] },
                { id: 'REC-000226', sid: 'SUR-000015', name: 'Holiday Travel Plans 2026', client: 'Toluna', period: '2026-10', cpi: 1.95, status: 'Open', owner: 'Anita S.', opened: '2026-10-17', file: '2026-10-17',
                    note: 'Survey closed Oct 15. October completes only; September completes are in REC-000218.',
                    lines: [['SUP-000007', 155, 149, { 'Duplicate respondent': 3, 'Straightlining': 1, 'Speeding': 1, 'Open-end quality': 1 }, 155, 1.25], ['SUP-000001', 83, 77, { 'Failed attention check': 2, 'Straightlining': 1, 'Open-end quality': 2, 'Over quota': 1 }, 86, 1.35]] },
                { id: 'REC-000227', sid: 'SUR-000018', name: 'SMB Owners: Payroll Tools (B2B)', client: 'Kantar', period: '2026-10', cpi: 9.50, status: 'Open', owner: 'Rahul M.', opened: '2026-10-12', file: '',
                    note: 'Survey closed Oct 10. Waiting for the client file.',
                    lines: [['SUP-000007', 29, null, {}, 29, 6.08], ['SUP-000002', 16, null, {}, 17, 6.57]] }
            ];
            /* side: 'rev' or a supplier ID (cost). status: Pending Approval, Approved, Rejected */
            var ADJUSTMENTS = [
                { id: 'ADJ-000041', rec: 'REC-000215', side: 'rev', amount: 1.65, reason: 'Toluna agreed to pay 50% of CPI for 3 partial completes', by: 'Anita S.', on: '2026-10-05', status: 'Approved', decidedBy: 'Rahul M.', decidedOn: '2026-10-05' },
                { id: 'ADJ-000043', rec: 'REC-000214', side: 'SUP-000002', amount: 6.08, reason: 'Pay Insight Supply Ltd. for the 8 completes it claims beyond HBG records', by: 'Rahul M.', on: '2026-10-08', status: 'Rejected', decidedBy: 'Anita S.', decidedOn: '2026-10-08', decision: 'No redirect records for these 8. Credit note requested on invoice INV-ISL-202609.' },
                { id: 'ADJ-000046', rec: 'REC-000214', side: 'rev', amount: 13.20, reason: 'Dispute: reinstate 12 completes rejected for speeding whose LOI was above a third of the median', by: 'Anita S.', on: '2026-10-14', status: 'Pending Approval', dispute: true },
                { id: 'ADJ-000047', rec: 'REC-000226', side: 'rev', amount: 0.98, reason: 'Over quota complete: Toluna offered 50% of CPI', by: 'Anita S.', on: '2026-10-18', status: 'Pending Approval' }
            ];
            var adjSeq = 47;

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function signed(v) { return (v > 0 ? '+' : '') + num(v); }
            function money(v, dp) { dp = dp == null ? 2 : dp; return (v < 0 ? '-$' : '$') + Math.abs(Number(v || 0)).toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function noYear(s) { return fmtDay(s).replace(/, \d{4}$/, ''); }
            function cents(v) { return Math.round(v * 100) / 100; }
            function monthIdx(key) { for (var i = 0; i < MONTH.length; i++) { if (MONTH[i].key === key) { return i; } } return -1; }
            function monthLong(key) { return MONTH[monthIdx(key)].long; }
            function supName(k) { return SUPPLIERS[k].name; }

            /* =====================================================
            RECORD MATHS
            ===================================================== */
            function lineOf(l) {
                var rej = 0, fault = 0;
                $.each(l[3], function(reason, n) { rej += n; if (PAID_REASONS.indexOf(reason) < 0) { fault += n; } });
                var hasFile = l[2] !== null;
                return { sup: l[0], hbg: l[1], appr: l[2], rej: rej, fault: fault, other: rej - fault, claimed: l[4], diff: l[4] - l[1], scpi: l[5], hasFile: hasFile, payable: l[1] - fault };
            }
            function adjOf(r, status) { return ADJUSTMENTS.filter(function(a) { return a.rec === r.id && (!status || a.status === status); }); }
            function totals(r) {
                var t = { hbg: 0, appr: 0, rej: 0, fault: 0, claimed: 0, payable: 0, rev: 0, cost: 0, hasFile: true, unmatched: [] };
                r.lines.forEach(function(raw) {
                    var l = lineOf(raw);
                    t.hbg += l.hbg; t.claimed += l.claimed; t.payable += l.payable; t.cost += l.payable * l.scpi;
                    if (l.hasFile) { t.appr += l.appr; t.rej += l.rej; t.fault += l.fault; } else { t.hasFile = false; }
                    if (l.diff) { t.unmatched.push(l); }
                });
                /* Without the client file, expected revenue is HBG's count at the client CPI */
                t.rev = (t.hasFile ? t.appr : t.hbg) * r.cpi;
                adjOf(r, 'Approved').forEach(function(a) { if (a.side === 'rev') { t.rev += a.amount; } else { t.cost += a.amount; } });
                t.rev = cents(t.rev); t.cost = cents(t.cost);
                return t;
            }
            function differences(r) {
                var t = totals(r), d = [];
                if (!t.hasFile) { d.push('Awaiting File'); }
                if (t.rej) { d.push('Rejected'); }
                if (t.unmatched.length) { d.push('Unmatched'); }
                if (adjOf(r, 'Pending Approval').some(function(a) { return a.dispute; })) { d.push('Disputed'); }
                return d;
            }
            var DIFF_CLASS = { 'Awaiting File': 'c-field', 'Rejected': 'v-rejected', 'Unmatched': 'c-discrepancy', 'Disputed': 'c-open' };
            var RECON_CLASS = { 'Reconciled': 'c-reconciled', 'In Progress': 'c-progress', 'Open': 'c-open', 'Discrepancy': 'c-discrepancy', 'In Field': 'c-field' };
            var ADJ_CLASS = { 'Approved': 'v-approved', 'Pending Approval': 'i-due', 'Rejected': 'v-rejected' };
            function blockers(r) {
                var t = totals(r), b = [];
                if (!t.hasFile) { b.push('the client file has not arrived'); }
                var p = adjOf(r, 'Pending Approval').length;
                if (p) { b.push(p + ' adjustment' + (p === 1 ? ' is' : 's are') + ' waiting for approval'); }
                return b;
            }
            function byId(id) { return RECORDS.filter(function(r) { return r.id === id; })[0]; }
            function history(r) {
                var h = [{ on: r.opened, text: 'Opened by ' + r.owner + ' for ' + num(totals(r).hbg) + ' HBG completes' }];
                if (r.file) { h.push({ on: r.file, text: 'Client file received from ' + r.client }); }
                r.lines.forEach(function(raw) { var l = lineOf(raw); if (l.diff) { h.push({ on: r.file || r.opened, text: supName(l.sup) + ' claims ' + signed(l.diff) + ' completes against HBG records' }); } });
                adjOf(r).forEach(function(a) {
                    h.push({ on: a.on, text: a.id + ' raised by ' + a.by + ': ' + a.reason + ' (' + money(a.amount) + ')' });
                    if (a.decidedOn) { h.push({ on: a.decidedOn, text: a.id + ' ' + a.status.toLowerCase() + ' by ' + a.decidedBy + (a.decision ? ': ' + a.decision : '') }); }
                });
                (r.log || []).forEach(function(x) { h.push(x); });
                if (r.closed) { h.push({ on: r.closed, text: 'Reconciled by ' + (r.closedBy || r.owner) }); }
                return h.sort(function(a, b) { return a.on < b.on ? 1 : (a.on > b.on ? -1 : 0); });
            }

            /* Month status per client: the dashboard's status, set to Reconciled once every survey record in the month is */
            function monthStatus(c, mi) {
                var key = MONTH[mi].key, recs = RECORDS.filter(function(r) { return r.client === c && r.period === key; });
                if (recs.length && recs.every(function(r) { return r.status === 'Reconciled'; })) { return mi === CUR ? 'In Field' : 'Reconciled'; }
                if (recs.some(function(r) { return r.status === 'Discrepancy'; })) { return 'Discrepancy'; }
                if (mi < CUR && recs.length) { return recs.some(function(r) { return r.status === 'In Progress'; }) ? 'In Progress' : RECON_STATUS[c][mi]; }
                return RECON_STATUS[c][mi];
            }

            /* Filter options */
            for (var fi = CUR; fi >= CUR - SHOW_MONTHS; fi--) { $('#periodFilter').append(new Option(MONTH[fi].long, MONTH[fi].key)); }
            RECORDS.forEach(function(r) { if (monthIdx(r.period) < CUR - SHOW_MONTHS && !$('#periodFilter option[value="' + r.period + '"]').length) { $('#periodFilter').append(new Option(monthLong(r.period), r.period)); } });
            $.each(CLIENTS, function(c) { $('#clientFilter').append(new Option(c, c)); });
            OWNERS.forEach(function(o) { $('#ownerSel').append(new Option(o, o)); });

            /* =====================================================
            MONTH CLOSE GRID
            ===================================================== */
            function renderClose() {
                var cf = $('#clientFilter').val(), pf = $('#periodFilter').val(), months = [];
                for (var i = CUR - SHOW_MONTHS; i <= CUR; i++) { months.push(i); }
                $('#closeTable thead tr').html('<th>Client</th>' + months.map(function(i) { return '<th>' + MONTH[i].long + '</th>'; }).join(''));
                $('#closeTable tbody').html(Object.keys(CLIENTS).filter(function(c) { return !cf || c === cf; }).map(function(c) {
                    return '<tr><td><span class="fin-name">' + esc(c) + '</span></td>' + months.map(function(i) {
                        var s = monthStatus(c, i), rec = 0, appr = 0;
                        $.each(DATA[i][c], function(k, v) { rec += v.rec; appr += v.appr; });
                        var sub = i === CUR ? num(rec) + ' so far' : (s === 'Reconciled' ? (appr / rec * 100).toFixed(1) + '%' : num(rec) + ' to settle');
                        var on = cf === c && pf === MONTH[i].key;
                        return '<td class="clickable' + (on ? ' active' : '') + '" data-client="' + esc(c) + '" data-period="' + MONTH[i].key + '"><span class="status-badge ' + RECON_CLASS[s] + '">' + s + '</span> <span class="sub-value"> ' + sub + '</span></td>';
                    }).join('') + '</tr>';
                }).join(''));
            }
            $('#closeTable').on('click', 'td.clickable', function() {
                var c = $(this).data('client'), p = $(this).data('period');
                var same = $('#clientFilter').val() === c && $('#periodFilter').val() === p;
                $('#clientFilter').val(same ? '' : c); $('#periodFilter').val(same ? '' : p); $('#statusFilter').val('');
                redraw();
                if (!same) { $('html, body').animate({ scrollTop: $('#recTable').closest('.card').offset().top - 70 }, 200); }
            });

            /* =====================================================
            RECORDS TABLE
            ===================================================== */
            var table = $('#recTable').DataTable({
                data: RECORDS,
                pageLength: 10,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[1, 'desc']],
                rowId: 'id',
                columns: [
                    { data: 'id', render: function(d, t, r) {
                        if (t !== 'display') { return t === 'filter' ? d + ' ' + r.sid + ' ' + r.name : d; }
                        return '<div class="fin-name">' + d + '</div><div class="sub-value">' + r.sid + ' · ' + esc(r.name) + '</div>'; } },
                    { data: 'period', render: function(d, t, r) {
                        if (t !== 'display') { return t === 'filter' ? r.client + ' ' + monthLong(d) : d + ' ' + r.id; }
                        return '<div class="fin-name">' + esc(r.client) + '</div><div class="sub-value">' + monthLong(d) + ' · CPI ' + money(r.cpi) + '</div>'; } },
                    { data: 'id', className: 'num', render: function(d, t, r) {
                        var x = totals(r);
                        if (t !== 'display') { return x.hasFile ? x.appr : -1; }
                        if (!x.hasFile) { return '<div class="text-muted">no file</div><div class="sub-value">of ' + num(x.hbg) + ' HBG</div>'; }
                        return '<b>' + num(x.appr) + '</b><div class="sub-value">of ' + num(x.hbg) + ' HBG · ' + (x.rej ? '<div class="margin-low">' + num(x.rej) + ' rejected</div>' : 'none rejected') + '</div>'; } },
                    { data: 'id', className: 'num', render: function(d, t, r) {
                        var x = totals(r), diff = x.claimed - x.hbg;
                        if (t !== 'display') { return diff; }
                        return '<b>' + num(x.claimed) + '</b><div class="sub-value">' + (diff ? '<div class="margin-low">' + signed(diff) + ' vs HBG</div>' : 'matches HBG') + '</div>'; } },
                    { data: 'id', orderable: false, render: function(d, t, r) {
                        var ds = differences(r);
                        if (t !== 'display') { return ds.join(' '); }
                        return ds.length ? '<span class="diff-list">' + ds.map(function(x) { return '<span class="status-badge ' + DIFF_CLASS[x] + '">' + x + '</span>'; }).join('') + '</span>' : '<span class="text-muted small">none</span>'; } },
                    { data: 'id', className: 'num', render: function(d, t, r) {
                        var x = totals(r);
                        if (t !== 'display') { return x.rev; }
                        return '<b>' + money(x.rev) + '</b><div class="sub-value">' + (x.hasFile ? 'cost ' : 'expected, cost ') + money(x.cost) + '</div>'; } },
                    { data: 'status', render: function(d, t, r) {
                        if (t !== 'display') { return d; }
                        return '<div class="status-badge ' + RECON_CLASS[d] + '">' + d + '</div><div class="sub-value">' + esc(r.owner) + (r.closed ? ' · ' + noYear(r.closed) : ' · opened ' + noYear(r.opened)) + '</div>'; } },
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, r) {
                        var items = '<button type="button" class="dropdown-item js-view"> <i class="fas fa-eye"></i> View Record</button>';
                        if (r.status !== 'Reconciled') {
                            if (!totals(r).hasFile) { items += '<button type="button" class="dropdown-item js-act" data-act="file"><i class="fas fa-file-upload"></i> Enter Client File</button>'; }
                            items += '<button type="button" class="dropdown-item js-act" data-act="adjust"><i class="fas fa-plus"></i> Add Adjustment</button>';
                            if (!blockers(r).length) { items += '<button type="button" class="dropdown-item js-act" data-act="reconcile"><i class="fas fa-check"></i> Mark Reconciled</button>'; }
                            items += '<button type="button" class="dropdown-item js-act" data-act="assign"><i class="fas fa-user-edit"></i> Change Owner</button>';
                        } else if (r.period >= MONTH[CUR - 1].key) {
                            items += '<a class="dropdown-item" href="client-billing.php?client=' + encodeURIComponent(r.client) + '&period=' + r.period + '"><i class="fas fa-file-invoice-dollar"></i> Open in Client Billing</a>';
                        }
                        items += '<a class="dropdown-item" href="transactions.php?survey=' + r.sid + '&period=' + r.period + '"><i class="fas fa-exchange-alt"></i> View Transactions</a>';
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' + items + '</div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No reconciliation records.',
                    zeroRecords: 'No reconciliation records match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ records',
                    infoEmpty: 'Showing 0 records',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            function rowOf(el) { return table.row($(el).closest('tr')).data(); }

            function passes(r) {
                var c = $('#clientFilter').val(), p = $('#periodFilter').val(), s = $('#statusFilter').val();
                if (c && r.client !== c) { return false; }
                if (p && r.period !== p) { return false; }
                if (s === 'open') { return r.status !== 'Reconciled'; }
                if (s && r.status !== s) { return false; }
                return true;
            }
            $.fn.dataTable.ext.search.push(function(settings, data, index, r) { return settings.nTable.id !== 'recTable' || passes(r); });
            function redraw() { table.rows().invalidate(); table.draw(false); renderSummary(); renderClose(); renderAdjustments(); }
            $('#clientFilter, #periodFilter, #statusFilter').on('change', redraw);
            var searchTimer;
            $('#recSearch').on('input', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { table.search(v); redraw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#recSearch').val()); redraw(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#recSearch').val(''); $('#clientFilter, #periodFilter').val(''); $('#statusFilter').val('open'); table.search(''); redraw(); });

            /* =====================================================
            SUMMARY (follows the client filter)
            ===================================================== */
            function renderSummary() {
                var c = $('#clientFilter').val(), list = RECORDS.filter(function(r) { return !c || r.client === c; });
                var open = list.filter(function(r) { return r.status !== 'Reconciled'; });
                var atStake = open.reduce(function(t, r) { return t + totals(r).rev; }, 0);
                $('#sumOpen').text(open.length); $('#sumOpenSub').text(money(atStake, 0) + ' revenue waiting · ' + open.filter(function(r) { return r.status === 'Discrepancy'; }).length + ' with a discrepancy');
                var rej = 0, rejVal = 0, notPaid = 0;
                open.forEach(function(r) { var x = totals(r); rej += x.rej; rejVal += x.rej * r.cpi; r.lines.forEach(function(raw) { var l = lineOf(raw); notPaid += l.fault * l.scpi; }); });
                $('#sumRej').text(num(rej)); $('#sumRejSub').text(money(rejVal) + ' revenue lost · ' + money(notPaid) + ' not paid to suppliers');
                var unm = 0, unmVal = 0, sups = [];
                open.forEach(function(r) { totals(r).unmatched.forEach(function(l) { unm += l.diff; unmVal += l.diff * l.scpi; if (sups.indexOf(supName(l.sup)) < 0) { sups.push(supName(l.sup)); } }); });
                $('#sumUnm').text(signed(unm)); $('#sumUnmSub').text(unm ? money(unmVal) + ' claimed · ' + sups.join(', ') : 'every supplier matches HBG');
                var pend = ADJUSTMENTS.filter(function(a) { return a.status === 'Pending Approval' && (!c || byId(a.rec).client === c); });
                $('#sumAdj').text(pend.length); $('#sumAdjSub').text(pend.length ? money(pend.reduce(function(t, a) { return t + a.amount; }, 0)) + ' net · oldest ' + noYear(pend.map(function(a) { return a.on; }).sort()[0]) : 'nothing waiting');
            }

            /* =====================================================
            ADJUSTMENTS
            ===================================================== */
            function renderAdjustments() {
                var c = $('#clientFilter').val(), p = $('#periodFilter').val();
                var list = ADJUSTMENTS.filter(function(a) { var r = byId(a.rec); return (!c || r.client === c) && (!p || r.period === p); });
                list.sort(function(a, b) { return (a.status !== 'Pending Approval') - (b.status !== 'Pending Approval') || (a.on < b.on ? 1 : -1); });
                $('#adjTable tbody').html(list.length ? list.map(function(a) {
                    var r = byId(a.rec), mine = a.by === USER, items = '';
                    if (a.status === 'Pending Approval') {
                        items = mine ? '<span class="dropdown-item-text small text-muted">You raised this, so someone else approves it</span>' :
                            '<button type="button" class="dropdown-item js-adj" data-act="approve"><i class="fas fa-check"></i> Approve</button><button type="button" class="dropdown-item js-adj" data-act="reject"><i class="fas fa-times"></i> Reject</button>';
                    }
                    items += '<button type="button" class="dropdown-item js-adj" data-act="record"><i class="fas fa-eye"></i> View Record</button>';
                    return '<tr data-id="' + a.id + '"><td><span class="fin-name">' + a.id + ' </span> <div class="sub-value">' + esc(a.by) + ' · ' + noYear(a.on) + '</div></td>' +
                        '<td><span class="small">' + r.id + '</span><div class="sub-value">' + esc(r.client) + ' · ' + monthLong(r.period) + '</div></td>' +
                        '<td><span class="small">' + (a.side === 'rev' ? 'Client revenue' : 'Supplier cost') + '</span><div class="sub-value">' + esc(a.side === 'rev' ? r.client : supName(a.side)) + '</div></td>' +
                        '<td class="num"><b>' + (a.amount > 0 ? '+' : '') + money(a.amount) + '</b></td>' +
                        '<td><span class="small">' + esc(a.reason) + '</span>' + (a.decision ? '<span class="sub-value">' + esc(a.decision) + '</span>' : '') + '</td>' +
                        '<td><span class="status-badge ' + ADJ_CLASS[a.status] + '">' + a.status + '</span><div class="sub-value">' + (a.decidedBy ? esc(a.decidedBy) + ' · ' + noYear(a.decidedOn) : 'since ' + noYear(a.on)) + '</div></td>' +
                        '<td><div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' + items + '</div></div></td></tr>';
                }).join('') : '<tr><td colspan="7" class="text-center text-muted small">No adjustments for this selection.</td></tr>');
            }
            function adjById(id) { return ADJUSTMENTS.filter(function(a) { return a.id === id; })[0]; }
            $('#adjTable').on('click', '.js-adj', function() {
                var a = adjById($(this).closest('tr').data('id')), k = $(this).data('act');
                if (k === 'record') { openRecord(byId(a.rec)); return; }
                openAct(k, byId(a.rec), a);
            });

            /* =====================================================
            RECORD VIEW
            ===================================================== */
            var viewing = null;
            function openRecord(r) {
                viewing = r;
                var x = totals(r), ds = differences(r);
                $('#recTitle').text(r.id + ' · ' + r.name);
                $('#recSub').html(r.sid + ' · ' + esc(r.client) + ' · ' + monthLong(r.period) + ' · <span class="status-badge ' + RECON_CLASS[r.status] + '">' + r.status + '</span>');
                var info = [['Owner', r.owner], ['Opened', fmtDay(r.opened)], ['Client File', r.file ? fmtDay(r.file) : 'Not received'], ['Reconciled', r.closed ? fmtDay(r.closed) : 'Not yet'],
                    ['Difference Type', ds.length ? ds.join(', ') : 'None'], ['Client CPI', money(r.cpi)], ['Approved Revenue', money(x.rev) + (x.hasFile ? '' : ' expected')], ['Supplier Cost', money(x.cost)]];
                if (r.note) { info.push(['Note', r.note]); }
                $('#recGrid').html(info.map(function(i) { return '<div' + (i[0] === 'Note' ? ' class="full"' : '') + '><span>' + i[0] + ' : </span> <b> ' + esc(i[1]) + '</b></div>'; }).join(''));
                $('#recLines tbody').html(r.lines.map(function(raw) {
                    var l = lineOf(raw);
                    return '<tr><td>' + esc(supName(l.sup)) + '</td><td class="num">' + num(l.hbg) + '</td><td class="num">' + (l.hasFile ? num(l.appr) : '<span class="text-muted">no file</span>') + '</td><td class="num">' + num(l.fault) + '</td><td class="num">' + num(l.other) + '</td>' +
                        '<td class="num">' + num(l.claimed) + '</td><td class="num' + (l.diff ? ' margin-low' : '') + '">' + signed(l.diff) + '</td><td class="num">' + num(l.payable) + '</td>' +
                        '<td class="num">' + money((l.hasFile ? l.appr : l.hbg) * r.cpi) + '</td><td class="num">' + money(l.payable * l.scpi) + '</td></tr>';
                }).join(''));
                var adjRev = 0, adjCost = 0;
                adjOf(r, 'Approved').forEach(function(a) { if (a.side === 'rev') { adjRev += a.amount; } else { adjCost += a.amount; } });
                $('#recLines tfoot').html((adjRev || adjCost ? '<tr><td colspan="8" class="font-weight-normal">Approved adjustments</td><td class="num font-weight-normal">' + money(adjRev) + '</td><td class="num font-weight-normal">' + money(adjCost) + '</td></tr>' : '') +
                    '<tr><td>Total</td><td class="num">' + num(x.hbg) + '</td><td class="num">' + (x.hasFile ? num(x.appr) : '') + '</td><td class="num">' + num(x.fault) + '</td><td class="num">' + num(x.rej - x.fault) + '</td><td class="num">' + num(x.claimed) + '</td><td class="num">' + signed(x.claimed - x.hbg) + '</td><td class="num">' + num(x.payable) + '</td><td class="num">' + money(x.rev) + '</td><td class="num">' + money(x.cost) + '</td></tr>');
                var reasons = {};
                r.lines.forEach(function(raw) { $.each(raw[3], function(k, n) { reasons[k] = (reasons[k] || 0) + n; }); });
                var keys = Object.keys(reasons).sort(function(a, b) { return reasons[b] - reasons[a]; });
                $('#recReasons tbody').html(keys.length ? keys.map(function(k) { return '<tr><td>' + esc(k) + '<span class="sub-value">' + (PAID_REASONS.indexOf(k) > -1 ? 'HBG absorbs, supplier still paid' : 'supplier fault, not paid') + '</span></td><td class="num">' + num(reasons[k]) + '</td></tr>'; }).join('') : '<tr><td class="text-muted">' + (x.hasFile ? 'No rejections.' : 'Waiting for the client file.') + '</td></tr>');
                $('#recHistory').html(history(r).map(function(h) { return '<li>' + esc(h.text) + '<span class="fh-meta">' + fmtDay(h.on) + '</span></li>'; }).join(''));
                $('#recTxns').attr('href', 'transactions.php?survey=' + r.sid + '&period=' + r.period);
                var open = r.status !== 'Reconciled', next = open ? (!x.hasFile ? 'file' : (blockers(r).length ? '' : 'reconcile')) : '';
                $('#recAdjust').toggle(open);
                $('#recAction').toggle(!!next).data('act', next).text(next === 'file' ? 'Enter Client File' : 'Mark Reconciled');
                $('#recModal').modal('show');
            }
            $('#recTable').on('click', '.js-view', function() { openRecord(rowOf(this)); });
            function fromRecord(kind) { var r = viewing; $('#recModal').one('hidden.bs.modal', function() { openAct(kind, r); }).modal('hide'); }
            $('#recAction').on('click', function() { fromRecord($(this).data('act')); });
            $('#recAdjust').on('click', function() { fromRecord('adjust'); });

            /* =====================================================
            ACTIONS
            ===================================================== */
            var act = null;
            var TITLE = { file: 'Enter Client File', adjust: 'Add Adjustment', reconcile: 'Mark Reconciled', assign: 'Change Owner', approve: 'Approve Adjustment', reject: 'Reject Adjustment' };
            function openAct(kind, r, adj) {
                act = { kind: kind, r: r, adj: adj };
                var x = totals(r);
                $('#actTitle').text(TITLE[kind]);
                $('#actSub').text((adj ? adj.id + ' · ' : '') + r.id + ' · ' + r.client + ' · ' + monthLong(r.period));
                $('#actModal .is-invalid').removeClass('is-invalid'); $('#actNote').val('');
                $('#fFile').toggle(kind === 'file'); $('#fAdj').toggle(kind === 'adjust'); $('#fOwner').toggle(kind === 'assign');
                $('#actNoteLabel').html(kind === 'adjust' || kind === 'reject' ? 'Reason <span class="text-danger">*</span>' : 'Note');
                if (kind === 'file') {
                    $('#fFileRows').html(r.lines.map(function(raw, i) {
                        var l = lineOf(raw);
                        return '<div class="form-group col-md-6"><label for="fileAppr' + i + '">' + esc(supName(l.sup)) + ': approved of ' + num(l.hbg) + '</label><input type="number" id="fileAppr' + i + '" class="form-control js-appr" min="0" max="' + l.hbg + '" value="' + l.hbg + '"><div class="invalid-feedback">Enter 0 to ' + num(l.hbg) + '.</div></div>';
                    }).join(''));
                    $('#actText').html('Enter the counts from ' + esc(r.client) + '\'s file. The rest count as rejected for the reason below.');
                }
                if (kind === 'adjust') {
                    $('#adjSide').html('<option value="rev">Client revenue: ' + esc(r.client) + '</option>' + r.lines.map(function(raw) { return '<option value="' + raw[0] + '">Supplier cost: ' + esc(supName(raw[0])) + '</option>'; }).join(''));
                    $('#adjAmount').val('');
                    $('#actText').html('Revenue is ' + money(x.rev) + ' and cost is ' + money(x.cost) + '. The adjustment counts once someone other than you approves it.');
                }
                if (kind === 'reconcile') {
                    var unm = x.unmatched.map(function(l) { return esc(supName(l.sup)) + ' (' + signed(l.diff) + ')'; }).join(', ');
                    $('#actText').html('Closes ' + r.id + ' at <b>' + money(x.rev) + '</b> revenue for ' + num(x.appr) + ' approved completes and <b>' + money(x.cost) + '</b> cost for ' + num(x.payable) + ' payable completes.' +
                        (unm ? ' Suppliers are paid for HBG\'s count, so the unmatched claims from ' + unm + ' are not paid.' : '') +
                        (RECORDS.filter(function(o) { return o !== r && o.client === r.client && o.period === r.period && o.status !== 'Reconciled'; }).length ? '' : ' This is the last open survey for ' + esc(r.client) + ' in ' + monthLong(r.period) + ', so the month becomes ready to invoice.'));
                }
                if (kind === 'assign') { $('#ownerSel').val(r.owner); $('#actText').text('The owner works the record with the client and suppliers.'); }
                if (kind === 'approve' || kind === 'reject') {
                    $('#actText').html((adj.amount > 0 ? '+' : '') + money(adj.amount) + ' to ' + (adj.side === 'rev' ? esc(r.client) + ' revenue' : esc(supName(adj.side)) + ' cost') + ', raised by ' + esc(adj.by) + ': ' + esc(adj.reason) + (kind === 'approve' ? '. It is applied to the record straight away.' : '.'));
                }
                $('#actOk').text(TITLE[kind]);
                $('#actModal').modal('show');
            }
            $('#recTable').on('click', '.js-act', function() { openAct($(this).data('act'), rowOf(this)); });
            $('#actModal').on('input', '.js-appr, #adjAmount, #actNote', function() { $(this).removeClass('is-invalid'); });
            $('#actOk').on('click', function() {
                if (!act) { return; }
                var k = act.kind, r = act.r, a = act.adj, note = $.trim($('#actNote').val()), ok = true;
                var need = function(sel, bad) { $(sel).toggleClass('is-invalid', bad); if (bad) { ok = false; } };
                var counts = [];
                if (k === 'file') { $('.js-appr').each(function(i) { var v = parseInt(this.value, 10); need(this, isNaN(v) || v < 0 || v > r.lines[i][1]); counts.push(v); }); }
                if (k === 'adjust') { var amt = cents(parseFloat($('#adjAmount').val())); need('#adjAmount', !amt); need('#actNote', !note); }
                if (k === 'reject') { need('#actNote', !note); }
                if (!ok) { return; }
                r.log = r.log || [];
                /* In production: PUT /api/finance/reconciliations/{id} · POST /api/finance/adjustments · POST /api/finance/adjustments/{id}/approve|reject */
                if (k === 'file') {
                    var reason = $('#fileReason').val();
                    r.lines.forEach(function(l, i) { l[2] = counts[i]; l[3] = {}; if (l[1] - counts[i] > 0) { l[3][reason] = l[1] - counts[i]; } });
                    r.file = TODAY; r.status = 'In Progress';
                    r.log.push({ on: TODAY, text: 'Client counts entered by ' + USER + (note ? ': ' + note : '') });
                }
                if (k === 'adjust') {
                    adjSeq += 1;
                    ADJUSTMENTS.push({ id: 'ADJ-' + ('000000' + adjSeq).slice(-6), rec: r.id, side: $('#adjSide').val(), amount: amt, reason: note, by: USER, on: TODAY, status: 'Pending Approval' });
                }
                if (k === 'reconcile') { r.status = 'Reconciled'; r.closed = TODAY; r.closedBy = USER; if (note) { r.log.push({ on: TODAY, text: 'Note from ' + USER + ': ' + note }); } }
                if (k === 'assign') { var o = $('#ownerSel').val(); if (o !== r.owner) { r.log.push({ on: TODAY, text: 'Owner changed from ' + r.owner + ' to ' + o + ' by ' + USER }); r.owner = o; } }
                if (k === 'approve' || k === 'reject') {
                    a.status = k === 'approve' ? 'Approved' : 'Rejected'; a.decidedBy = USER; a.decidedOn = TODAY; a.decision = note;
                    /* A record with a rejected or approved dispute and no other open item moves back to In Progress */
                    if (r.status === 'Discrepancy' && !adjOf(r, 'Pending Approval').length) { r.status = 'In Progress'; r.log.push({ on: TODAY, text: 'Discrepancy resolved; back to In Progress' }); }
                }
                act = null;
                $('#actModal').modal('hide');
                redraw();
            });

            /* =====================================================
            EXPORT
            ===================================================== */
            function download(rows, name) {
                var csv = rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
                var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a');
                link.href = url; link.download = name;
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            }
            $('#exportRecon').on('click', function() {
                var rows = [['Reconciliation ID', 'Survey ID', 'Survey', 'Client', 'Period', 'Supplier ID', 'Supplier', 'HBG Completes', 'Client Approved', 'Rejected Supplier Fault', 'Rejected Other', 'Supplier Claimed', 'Difference', 'Payable Completes', 'Client CPI', 'Supplier CPI', 'Revenue', 'Cost', 'Difference Type', 'Status', 'Owner', 'Reconciliation Date']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(r) {
                    var ds = differences(r).join('; ');
                    r.lines.forEach(function(raw) {
                        var l = lineOf(raw);
                        rows.push([r.id, r.sid, r.name, r.client, r.period, l.sup, supName(l.sup), l.hbg, l.hasFile ? l.appr : '', l.fault, l.other, l.claimed, l.diff, l.payable, r.cpi.toFixed(2), l.scpi.toFixed(2), ((l.hasFile ? l.appr : l.hbg) * r.cpi).toFixed(2), (l.payable * l.scpi).toFixed(2), ds, r.status, r.owner, r.closed || '']);
                    });
                });
                download(rows, 'hbg-reconciliation.csv');
            });

            /* Deep links: ?client=Toluna&period=2026-09 (from Client Billing), ?id=REC-000214. Opens on records not yet reconciled */
            var params = new URLSearchParams(window.location.search);
            $('#statusFilter').val('open');
            if (params.get('client') && CLIENTS[params.get('client')]) { $('#clientFilter').val(params.get('client')); }
            if (params.get('period') && $('#periodFilter option[value="' + params.get('period') + '"]').length) { $('#periodFilter').val(params.get('period')); $('#statusFilter').val(''); }
            redraw();
            if (params.get('id') && byId(params.get('id'))) { openRecord(byId(params.get('id'))); }
        });
    </script>

<?php include("../footer.php") ?>
