<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list invoices">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-file-invoice"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Invoices</h6>
                            <div class="client-meta"> Every invoice and credit note tied to a reconciliation period: invoices HBG sends to clients and invoices suppliers send to HBG, matched against HBG's records and passed to the accounting system. All amounts in USD. </div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <button id="exportDocs" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <a href="client-billing.php" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-file-invoice-dollar"></i> Client Billing
                        </a>
                        <a href="supplier-payments.php" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-hand-holding-usd"></i> Supplier Payments
                        </a>
                        <button id="exportAll" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-cloud-upload-alt"></i> Send to Accounting
                        </button>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Invoiced to Clients </div>
                            <div class="summary-value" id="sumSales"> $0 </div>
                            <div class="summary-change" id="sumSalesSub"></div>
                            <div class="summary-icon green"><i class="fas fa-arrow-up"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Invoiced by Suppliers </div>
                            <div class="summary-value" id="sumBills"> $0 </div>
                            <div class="summary-change" id="sumBillsSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-arrow-down"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Match Exceptions </div>
                            <div class="summary-value" id="sumExc"> 0 </div>
                            <div class="summary-change" id="sumExcSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-not-equal"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Waiting for Accounting </div>
                            <div class="summary-value" id="sumExp"> 0 </div>
                            <div class="summary-change" id="sumExpSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-cloud-upload-alt"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- AGING -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon warning"> <i class="fas fa-hourglass-half"></i> </div>
                        <div>
                            <h3 class="card-title">Aging</h3>
                            <div class="section-subtitle">Unpaid amounts by days past the due date, as of <span id="agingAsOf"></span></div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="agingTable" class="table custom-table fin-table mb-0">
                        <thead>
                            <tr>
                                <th></th>
                                <th class="num">Not Yet Due</th>
                                <th class="num">1 to 30 Days</th>
                                <th class="num">31 to 60 Days</th>
                                <th class="num">Over 60 Days</th>
                                <th class="num">Total Unpaid</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                    </table>
                </div>
            </div>

            <!-- DOCUMENTS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"> <i class="fas fa-folder-open"></i> </div>
                        <div>
                            <h3 class="card-title">Invoice Register</h3>
                            <div class="section-subtitle">One row per document. Supplier invoices are checked against HBG's payable before they are paid.</div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="docSearch" class="form-control" placeholder="Invoice number, PO, batch...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="typeFilter" class="custom-select">
                                <option value=""> All Documents </option>
                                <option value="sale">Client invoices</option>
                                <option value="bill">Supplier invoices</option>
                                <option value="credit">Credit notes</option>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="partyFilter" class="custom-select">
                                <option value=""> All Clients and Suppliers </option>
                                <optgroup label="Clients" id="partyClients"></optgroup>
                                <optgroup label="Suppliers" id="partySuppliers"></optgroup>
                            </select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="periodFilter" class="custom-select"><option value=""> All Periods </option></select>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="stateFilter" class="custom-select">
                                <option value=""> Any Match or Export State </option>
                                <option value="exception">Match exceptions</option>
                                <option value="unpaid">Not fully paid</option>
                                <option value="pending">Waiting for accounting</option>
                                <option value="held">Held from accounting</option>
                                <option value="exported">Sent to accounting</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-6">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="bulk-bar" id="bulkBar">
                    <strong id="bulkCount"></strong> <span id="bulkSum"></span>
                    <button type="button" class="btn btn-primary border-radius btn-sm ml-auto" id="bulkExport"><i class="fas fa-cloud-upload-alt"></i> Send to Accounting</button>
                    <button type="button" class="btn btn-light-custom btn-sm" id="clearSel">Clear</button>
                </div>
                <div class="table-responsive">
                    <table id="docTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th class="sel-col"><input type="checkbox" id="selAll" title="Select every document on this page that can go to accounting"></th>
                                <th>Document</th>
                                <th>Client or Supplier</th>
                                <th>Dated</th>
                                <th class="num">Amount</th>
                                <th>Match</th>
                                <th>Payment</th>
                                <th>Accounting</th>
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
        DOCUMENT MODAL
    ========================================================= -->
    <div class="modal fade" id="docModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title mb-2" id="docTitle">Document</h5>
                        <small class="text-muted" id="docSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="detail-grid mb-3" id="docGrid"></div>
                    <div class="table-responsive mb-3">
                        <table class="table mini-table" id="docLines">
                            <thead></thead>
                            <tbody></tbody>
                            <tfoot></tfoot>
                        </table>
                    </div>
                    <div class="section-subtitle font-weight-bold mb-2">History</div>
                    <ul class="fin-history" id="docHistory"></ul>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm mr-auto" id="docDownload"><i class="fas fa-file-download"></i> Download</button>
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Close </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="docAction"></button>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        ACTION MODAL (credit notes, supplier invoices, chase, accounting)
    ========================================================= -->
    <div class="modal fade" id="actModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="actTitle">Update</h5>
                        <small class="text-muted" id="actSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="small mb-3" id="actText"></div>
                    <div class="form-row" id="fDoc">
                        <div class="form-group col-md-6">
                            <label for="fRef">Supplier's reference <span class="text-danger">*</span></label>
                            <input id="fRef" class="form-control">
                            <div class="invalid-feedback">Enter the reference printed on the supplier's document.</div>
                        </div>
                        <div class="form-group col-md-6">
                            <label for="fDate">Dated <span class="text-danger">*</span></label>
                            <input type="date" id="fDate" class="form-control">
                            <div class="invalid-feedback">Pick a date after the month end and no later than today.</div>
                        </div>
                    </div>
                    <div class="form-row" id="fMoney">
                        <div class="form-group col-md-6">
                            <label for="fAmount" id="fAmountLabel">Amount <span class="text-danger">*</span></label>
                            <div class="input-group">
                                <div class="input-group-prepend"><span class="input-group-text">$</span></div>
                                <input type="number" id="fAmount" class="form-control" step="0.01" min="0.01">
                                <div class="invalid-feedback" id="fAmountError"></div>
                            </div>
                        </div>
                        <div class="form-group col-md-6" id="fReasonWrap">
                            <label for="fReason">Reason <span class="text-danger">*</span></label>
                            <select id="fReason" class="custom-select">
                                <option value="">Choose a reason</option>
                                <option>Completes rejected after invoicing</option>
                                <option>Price correction</option>
                                <option>Duplicate completes</option>
                                <option>Goodwill</option>
                            </select>
                            <div class="invalid-feedback">Choose a reason.</div>
                        </div>
                    </div>
                    <div class="form-group mb-0" id="fNoteWrap">
                        <label for="actNote">Note</label>
                        <textarea id="actNote" class="form-control" rows="2" style="height:auto"></textarea>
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
            SAMPLE DATA (DEMO) — the same monthly totals as the Finance Dashboard, with the invoices
            from Client Billing and the supplier invoices from Supplier Payments
            In production: GET /api/finance/invoices?type=&party=&period=&state=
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
            var BILLING = {
                'Cint': { code: 'CINT', contact: 'Accounts Payable, Cint', po: false, days: 27 },
                'Dynata': { code: 'DYN', contact: 'Vendor Finance, Dynata', po: false, days: 38 },
                'Toluna': { code: 'TOL', contact: 'Finance Operations, Toluna', po: false, days: 29 },
                'PureSpectrum': { code: 'PS', contact: 'Accounts Payable, PureSpectrum', po: false, days: 41 },
                'Kantar': { code: 'KAN', contact: 'Procurement, Kantar', po: false, days: 44 },
                'Ipsos': { code: 'IPS', contact: 'Supplier Invoices, Ipsos', po: true, days: 52 }
            };
            var SUP_PAY = {
                'SUP-000001': { code: 'PNG', terms: 45, method: 'Wire (USD)' },
                'SUP-000002': { code: 'ISL', terms: 45, method: 'Wire (USD)' },
                'SUP-000003': { code: 'AH', terms: 45, method: 'ACH' },
                'SUP-000004': { code: 'RPC', terms: 30, method: 'ACH' },
                'SUP-000005': { code: 'MP', terms: 45, method: 'Wire (USD)' },
                'SUP-000006': { code: 'B2B', terms: 30, method: 'ACH' },
                'SUP-000007': { code: 'HBG', terms: 30, method: 'Internal transfer', internal: true },
                'SUP-000008': { code: 'RR', terms: 45, method: 'Wire (USD)' }
            };
            var SUP_REPORTED = { 'SUP-000002|2026-09': 8 };
            var NO_INVOICE = ['SUP-000003', 'SUP-000005'];
            var INVOICE_DAY = 8, FIN_USERS = ['Anita S.', 'Rahul M.'];
            /* Documents go to the accounting system in a batch on the 5th and the 20th of each month */
            var BATCH_DAYS = [5, 20];

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function money(v, dp) { dp = dp == null ? 2 : dp; return (v < 0 ? '-$' : '$') + Math.abs(Number(v || 0)).toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function noYear(s) { return fmtDay(s).replace(/, \d{4}$/, ''); }
            function cents(v) { return Math.round(v * 100) / 100; }
            function lastOfMonth(i) { return addDays(MONTH[i].key + '-01', MONTH[i].days - 1); }
            function nextBatch(after) {
                for (var d = addDays(after, 1); ; d = addDays(d, 1)) { if (BATCH_DAYS.indexOf(+d.slice(-2)) > -1) { return d; } }
            }
            function batchRef(on) { return 'ACC-' + on.replace(/-/g, ''); }

            /* =====================================================
            CLIENT INVOICES: the same generation as Client Billing, so references, dates and payments agree
            ===================================================== */
            var PERIODS = [], brnd = seeded('client-billing');
            for (var mi = CUR - SHOW_MONTHS; mi < CUR; mi++) {
                $.each(CLIENTS, function(c, C) {
                    var t = { rec: 0, rej: 0, appr: 0, rev: 0 }, B = BILLING[c], M = MONTH[mi];
                    $.each(DATA[mi][c], function(k, v) { t.rec += v.rec; t.rej += v.rej; t.appr += v.appr; t.rev += v.rev; });
                    var p = { m: mi, period: M.key, client: c, rec: t.rec, rej: t.rej, appr: t.appr, amount: cents(t.rev), invoice: null };
                    if (RECON_STATUS[c][mi] === 'Reconciled') {
                        var issued = addDays(lastOfMonth(mi), INVOICE_DAY), due = addDays(issued, C.terms);
                        p.invoice = { ref: 'HBG-' + M.key.slice(2).replace('-', '') + '-' + B.code, issued: issued, due: due, po: B.po ? '4500' + (100000 + Math.floor(brnd() * 899999)) : '', payments: [], reminders: 0 };
                        var overdue = c === 'PureSpectrum' && mi === CUR - 2;
                        if (mi <= CUR - 2 && !overdue) {
                            var paidOn = addDays(issued, Math.min(C.terms, B.days) - Math.floor(brnd() * 5));
                            if (paidOn > addDays(TODAY, -1)) { paidOn = addDays(TODAY, -1 - Math.floor(brnd() * 3)); }
                            p.invoice.payments.push({ amount: p.amount, on: paidOn, ref: 'BNK-' + paidOn.replace(/-/g, '').slice(2) + '-' + B.code });
                        }
                        if (overdue) { p.invoice.reminders = 1; p.invoice.remindedOn = addDays(due, 4); }
                    }
                    PERIODS.push(p);
                });
            }

            /* =====================================================
            SUPPLIER PAYABLES: the same generation as Supplier Payments
            ===================================================== */
            var PAYABLES = [], prnd = seeded('supplier-payments');
            for (mi = CUR - SHOW_MONTHS; mi <= CUR; mi++) {
                $.each(SUPPLIERS, function(k) {
                    var lines = [], P = SUP_PAY[k], M = MONTH[mi];
                    $.each(DATA[mi], function(c, row) {
                        var v = row[k];
                        if (!v || !v.rec) { return; }
                        lines.push({ client: c, rec: v.rec, pay: v.pay, cost: cents(v.cost), recon: RECON_STATUS[c][mi] });
                    });
                    if (!lines.length) { return; }
                    var sum = function(f) { return lines.reduce(function(t, l) { return t + l[f]; }, 0); };
                    var monthEnd = lastOfMonth(mi), due = addDays(monthEnd, P.terms);
                    var p = { id: 'SP-' + M.key.slice(2).replace('-', '') + '-' + P.code, m: mi, period: M.key, sup: k, lines: lines, rec: sum('rec'), pay: sum('pay'),
                        reported: sum('rec') + (SUP_REPORTED[k + '|' + M.key] || 0), amount: cents(sum('cost')), approved: 0, pending: 0, paid: 0, paidOn: '', payRef: '', hold: false, invoice: null, due: mi === CUR ? '' : due };
                    lines.forEach(function(l) { if (l.recon === 'Reconciled') { p.approved += l.cost; } else if (mi < CUR) { p.pending += l.cost; } });
                    p.approved = cents(p.approved); p.pending = cents(p.pending);
                    if (mi < CUR && !P.internal && !(mi === CUR - 1 && NO_INVOICE.indexOf(k) > -1)) {
                        var invOn = addDays(monthEnd, 2 + Math.floor(prnd() * 6));
                        p.invoice = { ref: 'INV-' + P.code + '-' + M.key.replace('-', ''), amount: k === 'SUP-000002' && mi === CUR - 1 ? cents(p.amount + 8 * p.amount / p.pay) : p.amount, on: invOn };
                    }
                    if (mi <= CUR - 2) {
                        if (k === 'SUP-000008' && mi === CUR - 2) { p.hold = true; }
                        else { p.paid = p.amount; p.paidOn = addDays(due, -1); p.payRef = (P.internal ? 'JRNL-' : 'PMT-') + M.key.replace('-', '') + '-' + P.code; }
                    }
                    if (mi === CUR - 1 && k === 'SUP-000008') { p.hold = true; }
                    PAYABLES.push(p);
                });
            }
            function payableStatus(p) {
                if (p.hold) { return 'On Hold'; }
                if (p.paid >= p.approved + p.pending - 0.005) { return 'Paid'; }
                if (p.paid > 0) { return 'Part Paid'; }
                if (p.approved > 0 && p.pending > 0) { return 'Part Approved'; }
                return p.pending > 0 ? 'Pending Reconciliation' : 'Approved';
            }

            /* =====================================================
            DOCUMENTS: client invoices, supplier invoices (or the gap where one is missing) and credit notes
            ===================================================== */
            var DOCS = [];
            function exported(on) { var b = nextBatch(on); return b <= TODAY ? { batch: batchRef(b), on: b } : null; }
            PERIODS.forEach(function(p) {
                if (!p.invoice) { return; }
                var inv = p.invoice, B = BILLING[p.client];
                var d = { id: inv.ref, type: 'sale', ref: inv.ref, m: p.m, period: p.period, party: p.client, partyName: p.client, date: inv.issued, due: inv.due, amount: p.amount, expected: p.amount, po: inv.po, src: p, credits: [], acc: exported(inv.issued), held: '', reminders: inv.reminders, history: [] };
                d.history.push({ on: inv.issued, text: 'Issued for ' + num(p.appr) + ' approved completes and sent to ' + B.contact + (inv.po ? ' against PO ' + inv.po : '') });
                if (inv.remindedOn) { d.history.push({ on: inv.remindedOn, text: 'Payment reminder sent to ' + B.contact + ' by Anita S.' }); }
                inv.payments.forEach(function(x) { d.history.push({ on: x.on, text: 'Payment of ' + money(x.amount) + ' received, reference ' + x.ref }); });
                DOCS.push(d);
            });
            PAYABLES.forEach(function(p) {
                if (p.m === CUR || SUP_PAY[p.sup].internal) { return; }
                var P = SUP_PAY[p.sup], name = SUPPLIERS[p.sup].name, inv = p.invoice;
                var d = { id: inv ? inv.ref : 'MISSING-' + p.id, type: 'bill', ref: inv ? inv.ref : '', m: p.m, period: p.period, party: p.sup, partyName: name, date: inv ? inv.on : '', due: p.due, amount: inv ? inv.amount : 0, expected: p.amount, src: p, credits: [], acc: null, held: '', reminders: 0, history: [] };
                if (inv) {
                    d.history.push({ on: inv.on, text: 'Received from ' + name + ' for ' + money(inv.amount) + ' and checked against payable ' + p.id });
                    if (Math.abs(inv.amount - p.amount) > 0.005) {
                        d.held = 'Held until ' + name + ' sends a credit note for the difference.';
                        d.history.push({ on: inv.on, text: 'Does not match payable ' + p.id + ': the supplier billed ' + (p.reported - p.rec) + ' completes HBG does not have. Held from accounting.' });
                    } else { d.acc = exported(inv.on); }
                    if (p.paid) { d.history.push({ on: p.paidOn, text: 'Paid ' + money(p.paid) + ', reference ' + p.payRef }); }
                } else {
                    d.history.push({ on: addDays(lastOfMonth(p.m), 7), text: 'Expected by ' + fmtDay(addDays(lastOfMonth(p.m), 7)) + ' and not received' });
                }
                if (p.hold) { d.history.push({ on: '2026-10-10', text: 'Payment put on hold by Rahul M.: supplier suspended for fraud' }); }
                if (d.acc) { d.history.push({ on: d.acc.on, text: 'Sent to accounting in batch ' + d.acc.batch }); }
                DOCS.push(d);
            });
            DOCS.forEach(function(d) { if (d.type === 'sale' && d.acc) { d.history.push({ on: d.acc.on, text: 'Sent to accounting in batch ' + d.acc.batch }); } });
            function byId(id) { return DOCS.filter(function(d) { return d.id === id; })[0]; }
            /* Insight Supply Ltd. billed 8 completes more than HBG recorded for September; a credit note was asked for */
            DOCS.filter(function(d) { return d.type === 'bill' && d.held; }).forEach(function(bill) {
                var diff = cents(bill.amount - bill.expected), on = addDays(bill.date, 4);
                var cn = { id: 'CNR-' + bill.ref, type: 'credit', dir: 'in', ref: '', m: bill.m, period: bill.period, party: bill.party, partyName: bill.partyName, date: '', due: '', amount: -diff, expected: -diff, against: bill, state: 'Requested', requestedOn: on, credits: [], acc: null, held: '', reminders: 0, history: [{ on: on, text: 'Credit note for ' + money(diff) + ' requested from ' + bill.partyName + ' by Anita S.: 8 completes not in HBG records' }] };
                bill.credits.push(cn);
                bill.history.push({ on: on, text: 'Credit note for ' + money(diff) + ' requested from the supplier by Anita S.' });
                DOCS.push(cn);
            });

            /* =====================================================
            STATE
            ===================================================== */
            function creditTotal(d) { return cents(d.credits.reduce(function(t, c) { return t + (c.state === 'Requested' ? 0 : -c.amount); }, 0)); }
            function salePaid(d) { return cents(d.src.invoice.payments.reduce(function(t, x) { return t + x.amount; }, 0)); }
            function saleBalance(d) { return cents(d.amount - creditTotal(d) - salePaid(d)); }
            function match(d) {
                if (d.type === 'sale') { return 'Matched'; }
                if (d.type === 'credit') { return d.state === 'Requested' ? 'Awaiting' : 'Matched'; }
                if (!d.ref) { return 'Missing'; }
                return Math.abs(d.amount - creditTotal(d) - d.expected) > 0.005 ? 'Variance' : 'Matched';
            }
            var MATCH_CLASS = { 'Matched': 'c-reconciled', 'Variance': 'c-discrepancy', 'Missing': 'c-discrepancy', 'Awaiting': 'c-open' };
            function payment(d) {
                if (d.type === 'credit') { return d.dir === 'in' ? (d.state === 'Requested' ? 'Requested' : 'Received') : 'Applied'; }
                if (d.type === 'bill') { return payableStatus(d.src); }
                var bal = saleBalance(d);
                if (bal <= 0.005) { return 'Paid'; }
                if (d.due < TODAY) { return 'Overdue'; }
                return salePaid(d) > 0 || creditTotal(d) > 0 ? 'Part Paid' : 'Sent';
            }
            var PAY_CLASS = { 'Paid': 'i-paid', 'Sent': 'i-sent', 'Part Paid': 'i-approved', 'Overdue': 'i-overdue', 'On Hold': 'i-hold', 'Approved': 'i-approved', 'Part Approved': 'i-approved', 'Pending Reconciliation': 'i-pending', 'Requested': 'i-due', 'Received': 'i-paid', 'Applied': 'i-paid' };
            function accState(d) {
                if (d.acc) { return 'Sent'; }
                if (d.held) { return 'Held'; }
                if (d.type === 'bill' && !d.ref) { return 'None'; }
                if (d.type === 'credit' && d.state === 'Requested') { return 'None'; }
                return 'Waiting';
            }
            var ACC_CLASS = { 'Sent': 'i-paid', 'Held': 'i-hold', 'Waiting': 'i-due' };
            function exportable(d) { return accState(d) === 'Waiting'; }
            function isException(d) { var m = match(d); return m === 'Variance' || m === 'Missing'; }
            function unpaid(d) { return d.type === 'sale' ? saleBalance(d) : (d.type === 'bill' ? cents(d.src.amount - d.src.paid) : 0); }
            var TYPE_LABEL = { sale: 'Client invoice', bill: 'Supplier invoice', credit: 'Credit note' };

            /* Filter options */
            for (var fi = CUR - 1; fi >= CUR - SHOW_MONTHS; fi--) { $('#periodFilter').append(new Option(MONTH[fi].long, MONTH[fi].key)); }
            $.each(CLIENTS, function(c) { $('#partyClients').append(new Option(c, c)); });
            $.each(SUPPLIERS, function(k, S) { if (!SUP_PAY[k].internal) { $('#partySuppliers').append(new Option(S.name, k)); } });
            $('#agingAsOf').text(fmtDay(TODAY));

            /* =====================================================
            REGISTER TABLE
            ===================================================== */
            var selected = {};
            function docCell(d) {
                var dir = d.type === 'sale' || d.dir === 'out' ? 'out' : 'in';
                var icon = '<span class="doc-dir ' + dir + '"><i class="fas fa-arrow-' + (dir === 'out' ? 'up' : 'down') + '"></i></span>';
                var ref = d.ref || (d.type === 'bill' ? 'Not received' : 'Not received yet');
                var sub = TYPE_LABEL[d.type] + ' · ' + MONTH[d.m].long + (d.po ? ' · PO ' + d.po : '') + (d.against ? ' · against ' + d.against.ref : '');
                return '<div class="doc-dir">' + icon + esc(ref) + '</div><div class="sub-value">' + esc(sub) + '</div>';
            }
            var table = $('#docTable').DataTable({
                data: DOCS,
                pageLength: 10,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[3, 'desc']],
                rowId: function(d) { return 'doc-' + d.id.replace(/[^A-Za-z0-9]/g, '-'); },
                columns: [
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, x) { return t === 'display' && exportable(x) ? '<input type="checkbox" class="js-sel"' + (selected[x.id] ? ' checked' : '') + '>' : ''; } },
                    { data: 'ref', render: function(d, t, x) {
                        if (t !== 'display') { return t === 'filter' ? [x.ref, x.src && x.src.id, x.po, x.acc && x.acc.batch, TYPE_LABEL[x.type], MONTH[x.m].long, x.against && x.against.ref].join(' ') : TYPE_LABEL[x.type] + ' ' + x.ref; }
                        return docCell(x); } },
                    { data: 'partyName', render: function(d, t, x) {
                        if (t !== 'display') { return d; }
                        return '<div class="fin-name">' + esc(d) + '</div><div class="sub-value">' + (CLIENTS[x.party] ? esc(BILLING[x.party].contact) : x.party + ' · ' + SUP_PAY[x.party].method) + '</div>'; } },
                    { data: 'date', render: function(d, t, x) {
                        var on = d || x.requestedOn || addDays(lastOfMonth(x.m), 7);
                        if (t !== 'display') { return on + ' ' + x.id; }
                        if (!d) { return '<div class="small text-muted">' + (x.type === 'credit' ? 'asked ' + noYear(x.requestedOn) : 'expected ' + noYear(on)) + '</div>' + (x.reminders ? '<div class="sub-value">' + x.reminders + ' reminder' + (x.reminders === 1 ? '' : 's') + ' sent</div>' : ''); }
                        return '<div class="small" style="white-space:nowrap">' + fmtDay(d) + '</div>' + (x.due && x.type !== 'credit' ? '<div class="sub-value">due ' + noYear(x.due) + '</div>' : ''); } },
                    { data: 'amount', className: 'num', render: function(d, t, x) {
                        if (t !== 'display') { return x.ref || x.type === 'credit' ? d : x.expected; }
                        if (x.type === 'bill' && !x.ref) { return '<div class="text-muted">' + money(x.expected) + '</div><div class="sub-value">HBG payable</div>'; }
                        var c = creditTotal(x);
                        return '<b>' + money(d) + '</b><div class="sub-value">' + (c ? 'less ' + money(c) + ' credit' : (x.type === 'sale' ? num(x.src.appr) + ' completes' : (x.type === 'bill' ? num(x.src.pay) + ' completes' : 'credit'))) + '</div>'; } },
                    { data: 'id', render: function(d, t, x) {
                        var m = match(x);
                        if (t !== 'display') { return m; }
                        var sub = '';
                        if (x.type === 'sale') { sub = 'to reconciled revenue'; }
                        if (x.type === 'bill') { sub = m === 'Missing' ? 'no invoice for ' + x.src.id : (m === 'Variance' ? '<div class="margin-low">' + (x.src.reported - x.src.rec > 0 ? '+' : '') + (x.src.reported - x.src.rec) + ' completes · ' + (x.amount > x.expected ? '+' : '') + money(cents(x.amount - creditTotal(x) - x.expected)) + '</div>' : 'to payable ' + x.src.id); }
                        if (x.type === 'credit') { sub = m === 'Awaiting' ? 'from ' + esc(x.partyName) : 'against ' + esc(x.against.ref); }
                        return '<span class="status-badge ' + MATCH_CLASS[m] + '">' + m + '</span><div class="sub-value">' + sub + '</div>'; } },
                    { data: 'id', render: function(d, t, x) {
                        var s = payment(x);
                        if (t !== 'display') { return s; }
                        var sub = '';
                        if (x.type === 'sale') { var bal = saleBalance(x), left = daysBetween(TODAY, x.due); sub = s === 'Paid' ? (x.src.invoice.payments.length ? 'paid ' + noYear(x.src.invoice.payments[x.src.invoice.payments.length - 1].on) : 'settled by credit') : money(bal) + ' open · ' + (left < 0 ? '<span class="margin-low">' + -left + ' days late</span>' : 'due in ' + left + ' days'); }
                        if (x.type === 'bill') { sub = s === 'Paid' ? 'paid ' + noYear(x.src.paidOn) : (s === 'On Hold' ? 'supplier suspended' : (!x.ref ? 'cannot be paid without it' : money(unpaid(x)) + ' unpaid')); }
                        if (x.type === 'credit') { sub = x.dir === 'in' ? (s === 'Requested' ? 'reduces the next payment' : 'taken off the payable') : 'taken off the invoice'; }
                        return '<span class="status-badge ' + PAY_CLASS[s] + '">' + s + '</span><div class="sub-value">' + sub + '</div>'; } },
                    { data: 'id', render: function(d, t, x) {
                        var a = accState(x);
                        if (t !== 'display') { return a; }
                        if (a === 'None') { return '<span class="text-muted small">nothing to send</span>'; }
                        var sub = a === 'Sent' ? esc(x.acc.batch) : (a === 'Held' ? 'until the variance clears' : 'next batch ' + noYear(nextBatch(addDays(TODAY, -1))));
                        return '<span class="status-badge ' + ACC_CLASS[a] + '">' + a + '</span><div class="sub-value">' + sub + '</div>'; } },
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, x) {
                        var items = '<button type="button" class="dropdown-item js-view"> <i class="fas fa-eye"></i> View ' + (x.type === 'credit' ? 'Credit Note' : 'Invoice') + '</button>';
                        if (x.type === 'sale' && saleBalance(x) > 0) { items += '<button type="button" class="dropdown-item js-act" data-act="credit"><i class="fas fa-minus-circle"></i> Issue Credit Note</button>'; }
                        if (x.type === 'bill' && !x.ref) { items += '<button type="button" class="dropdown-item js-act" data-act="receive"><i class="fas fa-file-import"></i> Record Invoice Received</button><button type="button" class="dropdown-item js-act" data-act="chase"><i class="fas fa-bell"></i> Chase Supplier</button>'; }
                        if (x.type === 'bill' && match(x) === 'Variance' && !x.credits.some(function(c) { return c.state === 'Requested'; })) { items += '<button type="button" class="dropdown-item js-act" data-act="request"><i class="fas fa-undo"></i> Request Credit Note</button>'; }
                        if (x.type === 'credit' && x.state === 'Requested') { items += '<button type="button" class="dropdown-item js-act" data-act="recordcn"><i class="fas fa-file-import"></i> Record Credit Note</button>'; }
                        if (exportable(x)) { items += '<button type="button" class="dropdown-item js-act" data-act="export"><i class="fas fa-cloud-upload-alt"></i> Send to Accounting</button>'; }
                        if (x.type === 'sale') { items += '<a class="dropdown-item" href="client-billing.php?client=' + encodeURIComponent(x.party) + '&period=' + x.period + '"><i class="fas fa-file-invoice-dollar"></i> Open in Client Billing</a>'; }
                        if (x.type === 'bill') { items += '<a class="dropdown-item" href="supplier-payments.php?id=' + x.src.id + '"><i class="fas fa-hand-holding-usd"></i> Open Payable</a>'; }
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' + items + '</div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No documents.',
                    zeroRecords: 'No documents match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ documents',
                    infoEmpty: 'Showing 0 documents',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            function rowOf(el) { return table.row($(el).closest('tr')).data(); }

            function passes(d) {
                var ty = $('#typeFilter').val(), pa = $('#partyFilter').val(), per = $('#periodFilter').val(), st = $('#stateFilter').val();
                if (ty && d.type !== ty) { return false; }
                if (pa && d.party !== pa) { return false; }
                if (per && d.period !== per) { return false; }
                if (st === 'exception') { return isException(d) || (d.type === 'credit' && d.state === 'Requested'); }
                if (st === 'unpaid') { return unpaid(d) > 0.005; }
                if (st === 'pending') { return accState(d) === 'Waiting'; }
                if (st === 'held') { return accState(d) === 'Held'; }
                if (st === 'exported') { return accState(d) === 'Sent'; }
                return true;
            }
            $.fn.dataTable.ext.search.push(function(settings, data, index, d) { return settings.nTable.id !== 'docTable' || passes(d); });
            function redraw() { table.rows().invalidate(); table.draw(false); renderSummary(); renderAging(); renderBulk(); }
            $('#typeFilter, #partyFilter, #periodFilter, #stateFilter').on('change', redraw);
            var searchTimer;
            $('#docSearch').on('input', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { table.search(v); redraw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#docSearch').val()); redraw(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#docSearch').val(''); $('#typeFilter, #partyFilter, #periodFilter, #stateFilter').val(''); table.search(''); redraw(); });

            /* =====================================================
            SUMMARY AND AGING (follow the client or supplier filter)
            ===================================================== */
            function scoped() { var pa = $('#partyFilter').val(); return DOCS.filter(function(d) { return !pa || d.party === pa; }); }
            function renderSummary() {
                var list = scoped();
                var sales = list.filter(function(d) { return d.type === 'sale'; }), salesSum = sales.reduce(function(t, d) { return t + d.amount - creditTotal(d); }, 0);
                var open = sales.filter(function(d) { return saleBalance(d) > 0; });
                $('#sumSales').text(money(salesSum, 0)); $('#sumSalesSub').text(sales.length + ' invoice' + (sales.length === 1 ? '' : 's') + ' since ' + MONTH[CUR - SHOW_MONTHS].long + ' · ' + open.length + ' not fully paid');
                var bills = list.filter(function(d) { return d.type === 'bill' && d.ref; }), billSum = bills.reduce(function(t, d) { return t + d.amount - creditTotal(d); }, 0);
                var missing = list.filter(function(d) { return match(d) === 'Missing'; });
                $('#sumBills').text(money(billSum, 0)); $('#sumBillsSub').html(bills.length + ' invoice' + (bills.length === 1 ? '' : 's') + (missing.length ? ' · <span class="margin-low">' + missing.length + ' not received</span>' : ' · none missing'));
                var exc = list.filter(isException);
                $('#sumExc').text(exc.length); $('#sumExcSub').text(exc.length ? exc.map(function(d) { return d.partyName + ' ' + MONTH[d.m].label + (match(d) === 'Missing' ? ' (missing)' : ' (variance)'); }).join(', ') : 'every supplier invoice matches');
                var wait = list.filter(exportable), held = list.filter(function(d) { return accState(d) === 'Held'; });
                $('#sumExp').text(wait.length); $('#sumExpSub').text('next batch ' + noYear(nextBatch(addDays(TODAY, -1))) + (held.length ? ' · ' + held.length + ' held' : ''));
            }
            function renderAging() {
                var list = scoped(), rows = { Receivables: [0, 0, 0, 0], Payables: [0, 0, 0, 0] };
                var bucket = function(due) { var late = daysBetween(due, TODAY); return late <= 0 ? 0 : (late <= 30 ? 1 : (late <= 60 ? 2 : 3)); };
                list.forEach(function(d) {
                    var u = unpaid(d);
                    if (u <= 0.005) { return; }
                    rows[d.type === 'sale' ? 'Receivables' : 'Payables'][bucket(d.due)] += u;
                });
                var label = { Receivables: 'Owed to HBG by clients', Payables: 'Owed by HBG to suppliers, current month excluded' };
                $('#agingTable tbody').html(Object.keys(rows).map(function(k) {
                    var r = rows[k], total = r.reduce(function(t, v) { return t + v; }, 0);
                    return '<tr><td><span class="fin-name">' + k + '</span><span class="sub-value">' + label[k] + '</span></td>' + r.map(function(v, i) { return '<td class="num">' + (v ? (i > 0 ? '<span class="margin-low">' + money(v, 0) + '</span>' : money(v, 0)) : '<span class="text-muted">' + money(0, 0) + '</span>') + '</td>'; }).join('') + '<td class="num"><b>' + money(total, 0) + '</b></td></tr>';
                }).join(''));
            }

            /* =====================================================
            SELECTION
            ===================================================== */
            function renderBulk() {
                Object.keys(selected).forEach(function(id) { if (!exportable(byId(id))) { delete selected[id]; } });
                var ids = Object.keys(selected), n = ids.length;
                $('#bulkBar').toggleClass('show', n > 0);
                $('#bulkCount').text(n + ' document' + (n === 1 ? '' : 's') + ' selected');
                $('#bulkSum').text(money(ids.reduce(function(t, id) { return t + byId(id).amount; }, 0)) + ' net');
                var vis = $('#docTable tbody .js-sel');
                $('#selAll').prop('checked', vis.length > 0 && vis.filter(':checked').length === vis.length);
            }
            $('#docTable').on('change', '.js-sel', function() { var d = rowOf(this); if (this.checked) { selected[d.id] = 1; } else { delete selected[d.id]; } renderBulk(); });
            $('#selAll').on('change', function() {
                var on = this.checked;
                $('#docTable tbody .js-sel').each(function() { var d = rowOf(this); if (on) { selected[d.id] = 1; } else { delete selected[d.id]; } });
                $('#docTable tbody .js-sel').prop('checked', on); renderBulk();
            });
            $('#clearSel').on('click', function() { selected = {}; $('#docTable .js-sel').prop('checked', false); renderBulk(); });
            $('#bulkExport').on('click', function() { openAct('export', Object.keys(selected).map(byId)); });
            $('#exportAll').on('click', function() { openAct('export', DOCS.filter(exportable)); });

            /* =====================================================
            DOCUMENT VIEW
            ===================================================== */
            var viewing = null;
            function docLines(d) {
                if (d.type === 'sale') {
                    var L = [['Approved completes, ' + MONTH[d.m].long, d.src.appr, d.src.appr ? d.amount / d.src.appr : 0, d.amount]];
                    if (d.src.rej) { L.push(['Completes rejected by ' + d.party + ' (not billed)', d.src.rej, 0, 0]); }
                    return L;
                }
                if (d.type === 'bill') {
                    return d.src.lines.map(function(l) { return [l.client + ' (' + l.recon.toLowerCase() + ')', l.pay, l.pay ? l.cost / l.pay : 0, l.cost]; });
                }
                return [['Credit for completes not in HBG records, ' + MONTH[d.m].long, d.against.src.reported - d.against.src.rec, d.against.src.pay ? -d.amount / (d.against.src.reported - d.against.src.rec) : 0, d.amount]];
            }
            function openDoc(d) {
                viewing = d;
                var m = match(d), p = payment(d), a = accState(d);
                $('#docTitle').text((d.ref || (d.type === 'bill' ? 'Supplier invoice not received' : 'Credit note requested')) + ' · ' + d.partyName);
                $('#docSub').html(TYPE_LABEL[d.type] + ' · ' + MONTH[d.m].long + ' · <span class="status-badge ' + MATCH_CLASS[m] + '">' + m + '</span> <span class="status-badge ' + PAY_CLASS[p] + '">' + p + '</span>');
                var info;
                if (d.type === 'sale') {
                    info = [['Bill To', BILLING[d.party].contact], ['Terms', 'Net ' + CLIENTS[d.party].terms], ['Invoice Date', fmtDay(d.date)], ['Due', fmtDay(d.due)], ['PO Number', d.po || 'Not required'], ['Credit Notes', money(creditTotal(d))], ['Received', money(salePaid(d))], ['Balance', money(saleBalance(d))]];
                } else if (d.type === 'bill') {
                    info = [['Supplier', d.party], ['HBG Payable', d.src.id], ['Received', d.date ? fmtDay(d.date) : 'Not yet'], ['Due', fmtDay(d.due)], ['Supplier Billed', d.ref ? money(d.amount) : 'Nothing yet'], ['HBG Payable Amount', money(d.expected)], ['Completes', num(d.src.reported) + ' billed, ' + num(d.src.rec) + ' in HBG'], ['Paid', money(d.src.paid)]];
                } else {
                    info = [['Supplier', d.party], ['Against', d.against.ref], ['Requested', fmtDay(d.requestedOn)], ['Received', d.date ? fmtDay(d.date) : 'Not yet'], ['Amount', money(d.amount)], ['Supplier Reference', d.ref || 'Not yet']];
                }
                info.push(['Accounting', a === 'Sent' ? d.acc.batch + ', ' + noYear(d.acc.on) : (a === 'Held' ? 'Held' : (a === 'Waiting' ? 'Next batch ' + noYear(nextBatch(addDays(TODAY, -1))) : 'Nothing to send'))]);
                $('#docGrid').html(info.map(function(x) { return '<div><span>' + x[0] + ' :</span> <b> ' + esc(x[1]) + '</b></div>'; }).join(''));
                $('#docLines thead').html('<tr><th>' + (d.type === 'bill' ? 'Client (reconciliation)' : 'Line') + '</th><th class="num">' + (d.type === 'bill' ? 'Payable Completes' : 'Quantity') + '</th><th class="num">Unit</th><th class="num">Amount</th></tr>');
                $('#docLines tbody').html(docLines(d).map(function(l) { return '<tr><td>' + esc(l[0]) + '</td><td class="num">' + num(l[1]) + '</td><td class="num">' + money(l[2]) + '</td><td class="num">' + money(l[3]) + '</td></tr>'; }).join(''));
                var foot = '<tr><td colspan="3">' + (d.type === 'bill' ? 'HBG payable' : 'Total (USD)') + '</td><td class="num">' + money(d.type === 'bill' ? d.expected : d.amount) + '</td></tr>';
                if (d.type === 'bill' && d.ref) { foot += '<tr><td colspan="3" class="font-weight-normal">Supplier invoice ' + esc(d.ref) + '</td><td class="num font-weight-normal">' + money(d.amount) + '</td></tr>'; }
                d.credits.forEach(function(c) { foot += '<tr><td colspan="3" class="font-weight-normal">Credit note ' + esc(c.ref || '(requested)') + '</td><td class="num font-weight-normal">' + money(c.amount) + (c.state === 'Requested' ? ' requested' : '') + '</td></tr>'; });
                if (d.type === 'sale') { d.src.invoice.payments.forEach(function(x) { foot += '<tr><td colspan="3" class="font-weight-normal">Payment ' + esc(x.ref) + ', ' + noYear(x.on) + '</td><td class="num font-weight-normal">-' + money(x.amount) + '</td></tr>'; }); foot += '<tr><td colspan="3">Balance due</td><td class="num">' + money(saleBalance(d)) + '</td></tr>'; }
                if (d.type === 'bill' && d.ref) { foot += '<tr><td colspan="3">Difference</td><td class="num' + (m === 'Variance' ? ' margin-low' : '') + '">' + money(cents(d.amount - creditTotal(d) - d.expected)) + '</td></tr>'; }
                $('#docLines tfoot').html(foot);
                $('#docHistory').html(d.history.slice().sort(function(a, b) { return a.on < b.on ? 1 : (a.on > b.on ? -1 : 0); }).map(function(h) { return '<li>' + esc(h.text) + '<span class="fh-meta">' + fmtDay(h.on) + '</span></li>'; }).join(''));
                var next = d.type === 'bill' && !d.ref ? 'receive' : (d.type === 'credit' && d.state === 'Requested' ? 'recordcn' : (exportable(d) ? 'export' : ''));
                $('#docAction').toggle(!!next).data('act', next).text({ receive: 'Record Invoice Received', recordcn: 'Record Credit Note', export: 'Send to Accounting' }[next] || '');
                $('#docModal').modal('show');
            }
            $('#docTable').on('click', '.js-view', function() { openDoc(rowOf(this)); });
            $('#docAction').on('click', function() { var d = viewing, a = $(this).data('act'); $('#docModal').one('hidden.bs.modal', function() { openAct(a, [d]); }).modal('hide'); });
            $('#docDownload').on('click', function() {
                var d = viewing;
                if (!d) { return; }
                var rows = [[TYPE_LABEL[d.type], d.ref || 'Not received'], [CLIENTS[d.party] ? 'Client' : 'Supplier', d.partyName, d.party], ['Period', MONTH[d.m].long], ['Dated', d.date], ['Due', d.due], [], ['Line', 'Quantity', 'Unit (USD)', 'Amount (USD)']];
                docLines(d).forEach(function(l) { rows.push([l[0], l[1], l[2].toFixed(4), l[3].toFixed(2)]); });
                rows.push(['Total', '', '', (d.type === 'bill' ? d.expected : d.amount).toFixed(2)]);
                download(rows, 'hbg-' + (d.ref || d.id) + '.csv');
            });

            /* =====================================================
            ACTIONS
            ===================================================== */
            var act = null;
            var ACT_TITLE = { credit: 'Issue Credit Note', receive: 'Record Supplier Invoice', chase: 'Chase Supplier', request: 'Request Credit Note', recordcn: 'Record Credit Note', export: 'Send to Accounting' };
            function openAct(kind, docs) {
                if (!docs.length) { return; }
                act = { kind: kind, docs: docs };
                var d = docs[0];
                $('#actTitle').text(ACT_TITLE[kind]);
                $('#actSub').text(docs.length > 1 ? docs.length + ' documents' : (d.ref || TYPE_LABEL[d.type]) + ' · ' + d.partyName + ' · ' + MONTH[d.m].long);
                $('#actModal .is-invalid').removeClass('is-invalid'); $('#actNote').val('');
                $('#fDoc').toggle(kind === 'receive' || kind === 'recordcn');
                $('#fMoney').toggle(kind === 'credit' || kind === 'receive' || kind === 'recordcn' || kind === 'request');
                $('#fReasonWrap').toggle(kind === 'credit');
                $('#fNoteWrap').toggle(kind !== 'export');
                $('#fReason').val(''); $('#fRef').val(''); $('#fDate').val(TODAY);
                if (kind === 'credit') {
                    $('#fAmountLabel').html('Credit amount <span class="text-danger">*</span>'); $('#fAmount').val('');
                    $('#actText').html('Reduces ' + esc(d.ref) + ' for ' + esc(d.party) + '. The open balance is <b>' + money(saleBalance(d)) + '</b>; the credit note goes to ' + esc(BILLING[d.party].contact) + '.');
                }
                if (kind === 'receive') {
                    $('#fAmountLabel').html('Invoice amount <span class="text-danger">*</span>'); $('#fAmount').val(d.expected.toFixed(2)); $('#fRef').val('INV-' + SUP_PAY[d.party].code + '-' + d.period.replace('-', ''));
                    $('#actText').html('HBG\'s payable ' + esc(d.src.id) + ' is <b>' + money(d.expected) + '</b> for ' + num(d.src.pay) + ' completes. A different amount is flagged as a variance and held from accounting.');
                }
                if (kind === 'chase') {
                    $('#actText').html('Emails ' + esc(d.partyName) + ' for its ' + MONTH[d.m].long + ' invoice. HBG\'s payable is ' + money(d.expected) + ' and cannot be paid until the invoice arrives.' + (d.reminders ? ' ' + d.reminders + ' reminder' + (d.reminders === 1 ? ' has' : 's have') + ' already gone out.' : ''));
                }
                if (kind === 'request') {
                    var diff = cents(d.amount - creditTotal(d) - d.expected);
                    $('#fAmountLabel').html('Credit to ask for <span class="text-danger">*</span>'); $('#fAmount').val(diff.toFixed(2));
                    $('#actText').html(esc(d.partyName) + ' billed <b>' + money(d.amount) + '</b> against HBG\'s payable of ' + money(d.expected) + '. The invoice stays held from accounting until the credit note is recorded.');
                }
                if (kind === 'recordcn') {
                    $('#fAmountLabel').html('Credit amount <span class="text-danger">*</span>'); $('#fAmount').val((-d.amount).toFixed(2)); $('#fRef').val('');
                    $('#actText').html('Records ' + esc(d.partyName) + '\'s credit note against ' + esc(d.against.ref) + '. If it covers the difference, the invoice matches and can go to accounting.');
                }
                if (kind === 'export') {
                    var net = docs.reduce(function(t, x) { return t + x.amount; }, 0);
                    $('#actText').html('Sends <b>' + docs.length + ' document' + (docs.length === 1 ? '' : 's') + '</b> (' + money(net) + ' net) to the accounting system now as batch <b>' + batchRef(TODAY) + '</b>, instead of waiting for the batch on ' + fmtDay(nextBatch(addDays(TODAY, -1))) + '.');
                }
                $('#actOk').text(ACT_TITLE[kind]);
                $('#actModal').modal('show');
            }
            $('#docTable').on('click', '.js-act', function() { openAct($(this).data('act'), [rowOf(this)]); });
            $('#fAmount, #fRef, #fDate, #fReason').on('input change', function() { $(this).removeClass('is-invalid'); });
            $('#actOk').on('click', function() {
                if (!act) { return; }
                var k = act.kind, d = act.docs[0], note = $.trim($('#actNote').val()), ok = true, amt = cents(parseFloat($('#fAmount').val()));
                var need = function(sel, bad) { $(sel).toggleClass('is-invalid', bad); if (bad) { ok = false; } };
                if (k === 'credit') {
                    $('#fAmountError').text(amt > saleBalance(d) + 0.005 ? 'That is more than the open balance of ' + money(saleBalance(d)) + '.' : 'Enter the credit amount.');
                    need('#fAmount', !(amt > 0) || amt > saleBalance(d) + 0.005); need('#fReason', !$('#fReason').val());
                }
                if (k === 'receive' || k === 'recordcn') {
                    var dt = $('#fDate').val();
                    need('#fRef', !$.trim($('#fRef').val())); need('#fDate', !dt || dt <= lastOfMonth(d.m) || dt > TODAY);
                    $('#fAmountError').text(k === 'recordcn' && amt > -d.amount + 0.005 ? 'That is more than the ' + money(-d.amount) + ' asked for.' : 'Enter the amount on the document.');
                    need('#fAmount', !(amt > 0) || (k === 'recordcn' && amt > -d.amount + 0.005));
                }
                if (k === 'request') { $('#fAmountError').text('Enter the amount to ask for.'); need('#fAmount', !(amt > 0)); }
                if (!ok) { return; }
                var tail = note ? ': ' + note : '';
                /* In production: POST /api/finance/credit-notes · PUT /api/finance/supplier-invoices/{payable} · POST /api/finance/supplier-invoices/{payable}/reminders · POST /api/finance/accounting-batches */
                if (k === 'credit') {
                    var n = DOCS.filter(function(x) { return x.type === 'credit' && x.against === d; }).length + 1;
                    var cn = { id: 'CN-' + d.ref + '-' + n, type: 'credit', dir: 'out', ref: 'CN-' + d.ref.slice(4) + '-' + n, m: d.m, period: d.period, party: d.party, partyName: d.partyName, date: TODAY, due: '', amount: -amt, expected: -amt, against: d, state: 'Issued', credits: [], acc: null, held: '', reminders: 0, history: [{ on: TODAY, text: 'Issued by ' + USER + ' for ' + money(amt) + ' against ' + d.ref + ' (' + $('#fReason').val() + ')' + tail }] };
                    d.credits.push(cn); DOCS.push(cn); table.row.add(cn);
                    d.history.push({ on: TODAY, text: 'Credit note ' + cn.ref + ' for ' + money(amt) + ' issued by ' + USER + ' (' + $('#fReason').val() + ')' });
                }
                if (k === 'receive') {
                    d.ref = $.trim($('#fRef').val()); d.date = $('#fDate').val(); d.amount = amt;
                    d.src.invoice = { ref: d.ref, amount: amt, on: d.date };
                    d.history.push({ on: d.date, text: 'Received from ' + d.partyName + ' for ' + money(amt) + ', recorded by ' + USER + tail });
                    if (Math.abs(amt - d.expected) > 0.005) { d.held = 'Held until the variance clears.'; d.history.push({ on: TODAY, text: 'Does not match payable ' + d.src.id + ' by ' + money(cents(amt - d.expected)) + '. Held from accounting.' }); }
                }
                if (k === 'chase') { d.reminders += 1; d.history.push({ on: TODAY, text: 'Invoice requested from ' + d.partyName + ' by ' + USER + tail }); }
                if (k === 'request') {
                    var req = { id: 'CNR-' + d.ref + '-' + (d.credits.length + 1), type: 'credit', dir: 'in', ref: '', m: d.m, period: d.period, party: d.party, partyName: d.partyName, date: '', due: '', amount: -amt, expected: -amt, against: d, state: 'Requested', requestedOn: TODAY, credits: [], acc: null, held: '', reminders: 0, history: [{ on: TODAY, text: 'Credit note for ' + money(amt) + ' requested from ' + d.partyName + ' by ' + USER + tail }] };
                    d.credits.push(req); DOCS.push(req); table.row.add(req);
                    d.history.push({ on: TODAY, text: 'Credit note for ' + money(amt) + ' requested from the supplier by ' + USER });
                }
                if (k === 'recordcn') {
                    var bill = d.against;
                    d.ref = $.trim($('#fRef').val()); d.date = $('#fDate').val(); d.amount = -amt; d.state = 'Received';
                    d.history.push({ on: d.date, text: 'Received for ' + money(amt) + ', recorded by ' + USER + tail });
                    bill.history.push({ on: d.date, text: 'Credit note ' + d.ref + ' for ' + money(amt) + ' received' });
                    if (match(bill) === 'Matched' && bill.held) { bill.held = ''; bill.history.push({ on: TODAY, text: 'Now matches payable ' + bill.src.id + ' and is released for accounting' }); }
                }
                if (k === 'export') {
                    var batch = batchRef(TODAY);
                    act.docs.forEach(function(x) { x.acc = { batch: batch, on: TODAY }; x.history.push({ on: TODAY, text: 'Sent to accounting in batch ' + batch + ' by ' + USER }); delete selected[x.id]; });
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
            $('#exportDocs').on('click', function() {
                var rows = [['Type', 'Reference', 'Client or Supplier', 'ID', 'Reconciliation Period', 'Dated', 'Due', 'Amount', 'HBG Amount', 'Credit Notes', 'Unpaid', 'Match', 'Payment Status', 'Accounting', 'Batch', 'HBG Payable', 'PO']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(d) {
                    rows.push([TYPE_LABEL[d.type], d.ref, d.partyName, d.party, d.period, d.date, d.due, d.amount.toFixed(2), d.expected.toFixed(2), creditTotal(d).toFixed(2), unpaid(d).toFixed(2), match(d), payment(d), accState(d), d.acc ? d.acc.batch : '', d.type === 'bill' ? d.src.id : '', d.po || '']);
                });
                download(rows, 'hbg-invoices.csv');
            });

            /* Deep links: ?ref=HBG-2608-PS, ?party=Toluna or ?party=SUP-000002, ?period=2026-09, ?type=bill */
            var params = new URLSearchParams(window.location.search);
            if (params.get('type')) { $('#typeFilter').val(params.get('type')); }
            if (params.get('party')) { $('#partyFilter').val(params.get('party')); }
            if (params.get('period')) { $('#periodFilter').val(params.get('period')); }
            if (params.get('ref')) { $('#docSearch').val(params.get('ref')); table.search(params.get('ref')); }
            redraw();
            var hit = params.get('ref') && DOCS.filter(function(d) { return d.ref === params.get('ref'); })[0];
            if (hit) { openDoc(hit); }
        });
    </script>

<?php include("../footer.php") ?>
