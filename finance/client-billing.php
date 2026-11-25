<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list client-billing">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-file-invoice-dollar"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Client Billing</h6>
                            <div class="client-meta"> What each client owes HBG, month by month: approved revenue once the month is reconciled, the invoice raised for it and what has been collected. All amounts in USD. </div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <button id="exportBilling" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <a href="reconciliation.php" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-balance-scale"></i> Reconciliation
                        </a>
                        <a href="invoices.php" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-file-invoice"></i> Invoices
                        </a>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Unbilled Revenue </div>
                            <div class="summary-value" id="sumUnbilled"> $0 </div>
                            <div class="summary-change" id="sumUnbilledSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-hourglass-start"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Waiting on Reconciliation </div>
                            <div class="summary-value" id="sumDraft"> $0 </div>
                            <div class="summary-change" id="sumDraftSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-balance-scale"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Outstanding Receivables </div>
                            <div class="summary-value" id="sumOpen"> $0 </div>
                            <div class="summary-change" id="sumOpenSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-file-invoice"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Collected, Last 90 Days </div>
                            <div class="summary-value" id="sumPaid"> $0 </div>
                            <div class="summary-change" id="sumPaidSub"></div>
                            <div class="summary-icon green"><i class="fas fa-check-circle"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- CLIENT ACCOUNTS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-building"></i> </div>
                        <div>
                            <h3 class="card-title">Client Accounts</h3>
                            <div class="section-subtitle">Click a client to see its billing periods below</div>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="accountTable" class="table custom-table fin-table account-table mb-0">
                        <thead>
                            <tr>
                                <th>Client</th>
                                <th>Terms</th>
                                <th class="num">Billed This Year</th>
                                <th class="num">Outstanding</th>
                                <th class="num">Overdue</th>
                                <th class="num">Avg Days to Pay</th>
                                <th>Last Payment</th>
                            </tr>
                        </thead>
                        <tbody></tbody>
                        <tfoot><tr><td>Total</td><td></td><td class="num"></td><td class="num"></td><td class="num"></td><td class="num"></td><td></td></tr></tfoot>
                    </table>
                </div>
            </div>

            <!-- BILLING PERIODS -->
            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon purple"> <i class="fas fa-calendar-alt"></i> </div>
                        <div>
                            <h3 class="card-title" id="periodTitle">Billing Periods</h3>
                            <div class="section-subtitle">One row per client per month. A month is invoiced once the client has reconciled it.</div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="billSearch" class="form-control" placeholder="Invoice number, PO, payment ref...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="periodFilter" class="custom-select"><option value=""> All Periods </option></select>
                        </div>
                        <div class="col-lg-3 col-md-6 mb-2 mb-lg-0">
                            <select id="clientFilter" class="custom-select"><option value=""> All Clients </option></select>
                        </div>
                        <div class="col-lg-3 col-md-6 mb-2 mb-lg-0">
                            <select id="statusFilter" class="custom-select">
                                <option value=""> All Statuses </option>
                                <option value="open">Not fully paid</option>
                            </select>
                        </div>
                        <div class="col-lg-1 col-md-6">
                            <button id="resetFilters" class="btn btn-primary border-radius btn-block"> <i class="fas fa-redo"></i></button>
                        </div>
                    </div>
                </div>
                <div class="table-responsive">
                    <table id="billTable" class="table custom-table fin-table">
                        <thead>
                            <tr>
                                <th>Period</th>
                                <th>Client</th>
                                <th class="num">Approved Completes</th>
                                <th class="num">Amount</th>
                                <th>Reconciliation</th>
                                <th>Invoice</th>
                                <th>Due</th>
                                <th class="num">Balance</th>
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
        INVOICE MODAL
    ========================================================= -->
    <div class="modal fade" id="invModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title mb-2" id="invTitle">Invoice</h5>
                        <small class="text-muted" id="invSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="detail-grid mb-3" id="invGrid"></div>
                    <div class="table-responsive mb-3">
                        <table class="table mini-table" id="invLines">
                            <thead><tr><th>Line</th><th class="num">Quantity</th><th class="num">Unit</th><th class="num">Amount</th></tr></thead>
                            <tbody></tbody>
                            <tfoot></tfoot>
                        </table>
                    </div>
                    <div class="section-subtitle font-weight-bold mb-2">History</div>
                    <ul class="fin-history" id="invHistory"></ul>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm mr-auto" id="invDownload"><i class="fas fa-file-download"></i> Download</button>
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Close </button>
                    <button type="button" class="btn btn-primary btn-sm border-radius" id="invAction"></button>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        ACTION MODAL (issue invoice, record payment, send reminder)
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
                    <div class="form-row" id="fIssue">
                        <div class="form-group col-md-6">
                            <label for="issueDate">Invoice date <span class="text-danger">*</span></label>
                            <input type="date" id="issueDate" class="form-control">
                            <div class="invalid-feedback">Pick a date after the month end and no later than today.</div>
                        </div>
                        <div class="form-group col-md-6">
                            <label for="issuePo">Client PO number <span class="text-danger" id="poStar">*</span></label>
                            <input id="issuePo" class="form-control">
                            <div class="invalid-feedback">This client needs a PO number on every invoice.</div>
                        </div>
                    </div>
                    <div class="form-row" id="fPay">
                        <div class="form-group col-md-6">
                            <label for="payAmount">Amount received <span class="text-danger">*</span></label>
                            <div class="input-group">
                                <div class="input-group-prepend"><span class="input-group-text">$</span></div>
                                <input type="number" id="payAmount" class="form-control" step="0.01" min="0.01">
                                <div class="invalid-feedback" id="payAmountError"></div>
                            </div>
                        </div>
                        <div class="form-group col-md-6">
                            <label for="payDate">Received on <span class="text-danger">*</span></label>
                            <input type="date" id="payDate" class="form-control">
                            <div class="invalid-feedback">Pick a date between the invoice date and today.</div>
                        </div>
                        <div class="form-group col-12">
                            <label for="payRef">Bank reference <span class="text-danger">*</span></label>
                            <input id="payRef" class="form-control">
                            <div class="invalid-feedback">Enter the bank reference.</div>
                        </div>
                    </div>
                    <div class="form-group mb-0" id="fNote">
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
            SAMPLE DATA (DEMO) — the same monthly client x supplier totals as the Finance Dashboard
            In production: GET /api/finance/client-billing?client=&period=&status=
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
            /* Billing set-up per client. Invoices go out on the 8th of the month after reconciliation; Ipsos needs a PO on each one */
            var BILLING = {
                'Cint': { code: 'CINT', contact: 'Accounts Payable, Cint', po: false, days: 27 },
                'Dynata': { code: 'DYN', contact: 'Vendor Finance, Dynata', po: false, days: 38 },
                'Toluna': { code: 'TOL', contact: 'Finance Operations, Toluna', po: false, days: 29 },
                'PureSpectrum': { code: 'PS', contact: 'Accounts Payable, PureSpectrum', po: false, days: 41 },
                'Kantar': { code: 'KAN', contact: 'Procurement, Kantar', po: false, days: 44 },
                'Ipsos': { code: 'IPS', contact: 'Supplier Invoices, Ipsos', po: true, days: 52 }
            };
            var INVOICE_DAY = 8, FIN_USERS = ['Anita S.', 'Rahul M.'];

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function money(v, dp) { dp = dp == null ? 2 : dp; return (v < 0 ? '-$' : '$') + Math.abs(Number(v || 0)).toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function noYear(s) { return fmtDay(s).replace(/, \d{4}$/, ''); }
            function cents(v) { return Math.round(v * 100) / 100; }
            function lastOfMonth(i) { return addDays(MONTH[i].key + '-01', MONTH[i].days - 1); }
            function clientTotals(mi, c) {
                var t = { rec: 0, rej: 0, appr: 0, rev: 0 };
                $.each(DATA[mi][c], function(k, v) { t.rec += v.rec; t.rej += v.rej; t.appr += v.appr; t.rev += v.rev; });
                t.rev = cents(t.rev);
                return t;
            }

            /* =====================================================
            BILLING PERIODS: one per client per month, last SHOW_MONTHS closed months plus the current one.
            Invoice states follow the Finance Dashboard: last month is Sent for reconciled clients and Draft for the rest;
            older months are Paid, except PureSpectrum's August invoice, which is overdue
            ===================================================== */
            var PERIODS = [], brnd = seeded('client-billing');
            for (var mi = CUR - SHOW_MONTHS; mi <= CUR; mi++) {
                $.each(CLIENTS, function(c, C) {
                    var t = clientTotals(mi, c), B = BILLING[c], M = MONTH[mi];
                    var p = { id: c + '|' + M.key, m: mi, period: M.key, client: c, rec: t.rec, rej: t.rej, appr: t.appr, amount: t.rev, recon: RECON_STATUS[c][mi], invoice: null, history: [] };
                    if (mi < CUR) { p.history.push({ on: addDays(lastOfMonth(mi), 1), text: 'Billing period closed with ' + num(t.appr) + ' approved of ' + num(t.rec) + ' HBG completes' }); }
                    if (mi < CUR && p.recon === 'Reconciled') {
                        var issued = addDays(lastOfMonth(mi), INVOICE_DAY), due = addDays(issued, C.terms);
                        p.invoice = { ref: 'HBG-' + M.key.slice(2).replace('-', '') + '-' + B.code, issued: issued, due: due, po: B.po ? '4500' + (100000 + Math.floor(brnd() * 899999)) : '', payments: [], reminders: 0 };
                        p.history.push({ on: addDays(issued, -3), text: 'Reconciled with ' + c + ' by ' + FIN_USERS[mi % 2] });
                        p.history.push({ on: issued, text: 'Invoice ' + p.invoice.ref + ' sent to ' + B.contact + (p.invoice.po ? ' against PO ' + p.invoice.po : '') });
                        var overdue = c === 'PureSpectrum' && mi === CUR - 2;
                        if (mi <= CUR - 2 && !overdue) {
                            /* Paid around the client's usual days to pay, never after today */
                            var paidOn = addDays(issued, Math.min(C.terms, B.days) - Math.floor(brnd() * 5));
                            if (paidOn > addDays(TODAY, -1)) { paidOn = addDays(TODAY, -1 - Math.floor(brnd() * 3)); }
                            p.invoice.payments.push({ amount: p.amount, on: paidOn, ref: 'BNK-' + paidOn.replace(/-/g, '').slice(2) + '-' + B.code });
                            p.history.push({ on: paidOn, text: 'Payment of ' + money(p.amount) + ' received, reference BNK-' + paidOn.replace(/-/g, '').slice(2) + '-' + B.code });
                        }
                        if (overdue) { p.invoice.reminders = 1; p.history.push({ on: addDays(due, 4), text: 'Payment reminder sent to ' + B.contact + ' by Anita S.' }); }
                    }
                    PERIODS.push(p);
                });
            }

            function paidOf(p) { return p.invoice ? cents(p.invoice.payments.reduce(function(t, x) { return t + x.amount; }, 0)) : 0; }
            function balance(p) { return p.invoice ? cents(p.amount - paidOf(p)) : 0; }
            function status(p) {
                if (p.m === CUR) { return 'Accruing'; }
                if (!p.invoice) { return p.recon === 'Reconciled' ? 'Ready to Invoice' : 'Draft'; }
                var bal = balance(p);
                if (bal <= 0.005) { return 'Paid'; }
                if (p.invoice.due < TODAY) { return 'Overdue'; }
                return paidOf(p) > 0 ? 'Part Paid' : 'Sent';
            }
            var STATUS_CLASS = { 'Accruing': 'i-none', 'Draft': 'i-draft', 'Ready to Invoice': 'i-due', 'Sent': 'i-sent', 'Part Paid': 'i-approved', 'Overdue': 'i-overdue', 'Paid': 'i-paid' };
            var RECON_CLASS = { 'Reconciled': 'c-reconciled', 'In Progress': 'c-progress', 'Open': 'c-open', 'Discrepancy': 'c-discrepancy', 'In Field': 'c-field' };
            function isOpen(p) { var s = status(p); return s !== 'Paid' && s !== 'Accruing'; }

            /* Filter options */
            for (var fi = CUR; fi >= CUR - SHOW_MONTHS; fi--) { $('#periodFilter').append(new Option(MONTH[fi].long + (fi === CUR ? ' (accruing)' : ''), MONTH[fi].key)); }
            $.each(CLIENTS, function(c) { $('#clientFilter').append(new Option(c, c)); });
            Object.keys(STATUS_CLASS).forEach(function(s) { $('#statusFilter').append(new Option(s, s)); });

            /* =====================================================
            CLIENT ACCOUNTS
            ===================================================== */
            function renderAccounts() {
                var year = MONTH[CUR].year, active = $('#clientFilter').val(), tot = { billed: 0, open: 0, over: 0 };
                $('#accountTable tbody').html(Object.keys(CLIENTS).map(function(c) {
                    var C = CLIENTS[c], B = BILLING[c], mine = PERIODS.filter(function(p) { return p.client === c; });
                    /* Billed this year: invoiced months in this year (older months from the monthly totals) plus any issued here */
                    var billed = 0;
                    for (var i = 0; i < CUR; i++) { if (MONTH[i].year === year && (i < CUR - SHOW_MONTHS)) { billed += clientTotals(i, c).rev; } }
                    mine.forEach(function(p) { if (p.invoice && MONTH[p.m].year === year) { billed += p.amount; } });
                    var open = mine.reduce(function(t, p) { return t + balance(p); }, 0), over = mine.filter(function(p) { return status(p) === 'Overdue'; }).reduce(function(t, p) { return t + balance(p); }, 0);
                    var last = mine.reduce(function(l, p) { (p.invoice ? p.invoice.payments : []).forEach(function(x) { if (!l || x.on > l.on) { l = x; } }); return l; }, null);
                    tot.billed += billed; tot.open += open; tot.over += over;
                    return '<tr data-client="' + esc(c) + '" class="' + (active === c ? 'active' : '') + '"><td><span class="fin-name">' + esc(c) + (B.po ? '<span class="po-tag">PO</span>' : '') + '</span><div class="sub-value">' + esc(B.contact) + '</div></td>' +
                        '<td>Net ' + C.terms + '</td><td class="num">' + money(billed, 0) + '</td><td class="num">' + money(open, 0) + '</td>' +
                        '<td class="num">' + (over > 0 ? '<span class="margin-low">' + money(over, 0) + '</span>' : '<span class="text-muted">none</span>') + '</td>' +
                        '<td class="num">' + B.days + ' days <div class="sub-value ' + (B.days > C.terms ? 'margin-low' : '') + '">' + (B.days > C.terms ? (B.days - C.terms) + ' over terms' : 'within terms') + '</div></td>' +
                        '<td>' + (last ? '<span class="small">' + noYear(last.on) + '</span><div class="sub-value">' + money(last.amount, 0) + '</div>' : '<span class="text-muted small">none</span>') + '</td></tr>';
                }).join(''));
                var f = $('#accountTable tfoot td');
                f.eq(2).text(money(tot.billed, 0)); f.eq(3).text(money(tot.open, 0)); f.eq(4).text(money(tot.over, 0));
            }
            $('#accountTable').on('click', 'tbody tr', function() {
                var c = $(this).data('client');
                $('#clientFilter').val($('#clientFilter').val() === c ? '' : c);
                redraw();
                $('html, body').animate({ scrollTop: $('#billTable').closest('.card').offset().top - 70 }, 200);
            });

            /* =====================================================
            BILLING PERIODS TABLE
            ===================================================== */
            var table = $('#billTable').DataTable({
                data: PERIODS,
                pageLength: 10,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[0, 'desc']],
                rowId: function(p) { return 'bp-' + p.id.replace(/[^A-Za-z0-9]/g, '-'); },
                columns: [
                    { data: 'period', render: function(d, t, p) {
                        if (t !== 'display') { return t === 'filter' ? MONTH[p.m].long + ' ' + (p.invoice ? p.invoice.ref + ' ' + p.invoice.po + ' ' + p.invoice.payments.map(function(x) { return x.ref; }).join(' ') : '') : d + ' ' + (9e9 - p.amount).toFixed(0); }
                        return '<span class="fin-name">' + (p.invoice ? p.invoice.ref : MONTH[p.m].long) + '</span><div class="sub-value">' + (p.invoice ? MONTH[p.m].long + (p.invoice.po ? ' · PO ' + p.invoice.po : '') : (p.m === CUR ? 'to ' + noYear(TODAY) : 'no invoice yet')) + '</div>'; } },
                    { data: 'client', render: function(d, t) { return t === 'display' ? '<span class="fin-name">' + esc(d) + '</span><div class="sub-value">Net ' + CLIENTS[d].terms + '</div>' : d; } },
                    { data: 'appr', className: 'num', render: function(d, t, p) { return t === 'display' ? num(d) + '<div class="sub-value">of ' + num(p.rec) + ' · ' + num(p.rej) + ' rejected</div>' : d; } },
                    { data: 'amount', className: 'num', render: function(d, t, p) { return t === 'display' ? '<b>' + money(d) + '</b><div class="sub-value">' + (p.m === CUR ? 'to date' : 'avg CPI ' + money(p.appr ? d / p.appr : 0)) + '</div>' : d; } },
                    { data: 'recon', render: function(d, t) { return t === 'display' ? '<span class="status-badge ' + RECON_CLASS[d] + '">' + d + '</span>' : d; } },
                    { data: 'id', render: function(d, t, p) {
                        var s = status(p);
                        if (t !== 'display') { return s; }
                        return '<span class="status-badge ' + STATUS_CLASS[s] + '">' + s + '</span><div class="sub-value">' + (p.invoice ? 'sent ' + noYear(p.invoice.issued) : (s === 'Draft' ? 'waits for reconciliation' : (s === 'Accruing' ? 'invoiced after month end' : 'reconciled, not invoiced'))) + '</div>'; } },
                    { data: 'id', render: function(d, t, p) {
                        if (t !== 'display') { return p.invoice ? p.invoice.due : '9999'; }
                        if (!p.invoice) { return '<div class="text-muted small">not set</div>'; }
                        var s = status(p), left = daysBetween(TODAY, p.invoice.due), last = p.invoice.payments[p.invoice.payments.length - 1];
                        var note = s === 'Paid' ? 'paid ' + noYear(last.on) : (left < 0 ? '<div class="margin-low">' + -left + ' days late</div>' + (p.invoice.reminders ? ' · ' + p.invoice.reminders + ' reminder' + (p.invoice.reminders === 1 ? '' : 's') : '') : 'in ' + left + ' days');
                        return '<div class="small" style="white-space:nowrap">' + fmtDay(p.invoice.due) + '</div><div class="sub-value">' + note + '</div>'; } },
                    { data: 'id', className: 'num', render: function(d, t, p) {
                        var b = balance(p);
                        if (t !== 'display') { return b; }
                        if (!p.invoice) { return '<div class="text-muted">' + money(0) + '</div>'; }
                        return (b > 0 ? '<b>' + money(b) + '</b>' : money(0)) + '<div class="sub-value">' + money(paidOf(p)) + ' received</div>'; } },
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, p) {
                        var s = status(p), items = '<button type="button" class="dropdown-item js-view"> <i class="fas fa-eye"></i> ' + (p.invoice ? 'View Invoice' : 'Preview Invoice') + '</button>';
                        if (s === 'Ready to Invoice') { items += '<button type="button" class="dropdown-item js-act" data-act="issue"><i class="fas fa-paper-plane"></i> Issue Invoice</button>'; }
                        if (p.invoice && balance(p) > 0) { items += '<button type="button" class="dropdown-item js-act" data-act="pay"><i class="fas fa-money-check-alt"></i> Record Payment</button>'; }
                        if (s === 'Overdue' || s === 'Sent' || s === 'Part Paid') { items += '<button type="button" class="dropdown-item js-act" data-act="remind"><i class="fas fa-bell"></i> Send Reminder</button>'; }
                        if (s === 'Draft') { items += '<a class="dropdown-item" href="reconciliation.php?client=' + encodeURIComponent(p.client) + '&period=' + p.period + '"><i class="fas fa-balance-scale"></i> Open Reconciliation</a>'; }
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' + items + '</div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No billing periods.',
                    zeroRecords: 'No billing periods match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ billing periods',
                    infoEmpty: 'Showing 0 billing periods',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            function rowOf(el) { return table.row($(el).closest('tr')).data(); }

            function passes(p) {
                var per = $('#periodFilter').val(), c = $('#clientFilter').val(), st = $('#statusFilter').val();
                if (per && p.period !== per) { return false; }
                if (c && p.client !== c) { return false; }
                if (st === 'open') { return isOpen(p); }
                if (st && status(p) !== st) { return false; }
                return true;
            }
            $.fn.dataTable.ext.search.push(function(settings, data, index, p) { return settings.nTable.id !== 'billTable' || passes(p); });
            function redraw() {
                table.rows().invalidate(); table.draw(false); renderSummary(); renderAccounts();
                var c = $('#clientFilter').val();
                $('#periodTitle').text(c ? 'Billing Periods · ' + c : 'Billing Periods');
            }
            $('#periodFilter, #clientFilter, #statusFilter').on('change', redraw);
            var searchTimer;
            $('#billSearch').on('input', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { table.search(v); redraw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#billSearch').val()); redraw(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#billSearch').val(''); $('#periodFilter, #clientFilter').val(''); $('#statusFilter').val('open'); table.search(''); redraw(); });

            /* Summary follows the client filter only */
            function renderSummary() {
                var c = $('#clientFilter').val(), list = PERIODS.filter(function(p) { return !c || p.client === c; });
                var acc = list.filter(function(p) { return p.m === CUR; }), accSum = acc.reduce(function(t, p) { return t + p.amount; }, 0);
                var draft = list.filter(function(p) { return status(p) === 'Draft'; }), draftSum = draft.reduce(function(t, p) { return t + p.amount; }, 0);
                var ready = list.filter(function(p) { return status(p) === 'Ready to Invoice'; }), readySum = ready.reduce(function(t, p) { return t + p.amount; }, 0);
                $('#sumUnbilled').text(money(accSum + draftSum + readySum, 0));
                $('#sumUnbilledSub').text(money(accSum, 0) + ' accruing in ' + MONTH[CUR].label + (readySum ? ' · ' + money(readySum, 0) + ' ready to invoice' : ''));
                $('#sumDraft').text(money(draftSum, 0)); $('#sumDraftSub').text(draft.length ? draft.map(function(p) { return p.client + ' ' + MONTH[p.m].label; }).join(', ') : 'every closed month is reconciled');
                var open = list.filter(function(p) { return p.invoice && balance(p) > 0; }), openSum = open.reduce(function(t, p) { return t + balance(p); }, 0);
                var over = open.filter(function(p) { return status(p) === 'Overdue'; }), overSum = over.reduce(function(t, p) { return t + balance(p); }, 0);
                $('#sumOpen').text(money(openSum, 0)); $('#sumOpenSub').html(open.length + ' invoice' + (open.length === 1 ? '' : 's') + (overSum ? ' · <span class="margin-low">' + money(overSum, 0) + ' overdue</span>' : ' · none overdue'));
                var since = addDays(TODAY, -90), got = 0, n = 0;
                list.forEach(function(p) { (p.invoice ? p.invoice.payments : []).forEach(function(x) { if (x.on >= since) { got += x.amount; n += 1; } }); });
                $('#sumPaid').text(money(got, 0)); $('#sumPaidSub').text(n + ' payment' + (n === 1 ? '' : 's') + ' since ' + noYear(since));
            }

            /* =====================================================
            INVOICE (preview for months without one)
            ===================================================== */
            var viewing = null;
            function invoiceLines(p) {
                var lines = [['Approved completes, ' + MONTH[p.m].long, p.appr, p.appr ? p.amount / p.appr : 0, p.amount]];
                if (p.rej) { lines.push(['Completes rejected by ' + p.client + ' (not billed)', p.rej, 0, 0]); }
                return lines;
            }
            function openInvoice(p) {
                viewing = p;
                var s = status(p), inv = p.invoice, B = BILLING[p.client];
                $('#invTitle').text((inv ? inv.ref : 'Invoice preview') + ' · ' + p.client);
                $('#invSub').html('<span class="status-badge ' + STATUS_CLASS[s] + '">' + s + '</span> ' + MONTH[p.m].long + ' · <span class="status-badge ' + RECON_CLASS[p.recon] + '">' + p.recon + '</span>');
                var info = [['Bill To', B.contact], ['Terms', 'Net ' + CLIENTS[p.client].terms], ['Invoice Date', inv ? fmtDay(inv.issued) : 'Not issued'], ['Due', inv ? fmtDay(inv.due) : 'Not set'],
                    ['PO Number', inv && inv.po ? inv.po : (B.po ? 'Required' : 'Not required')], ['Reconciliation Period', MONTH[p.m].long], ['Received', money(paidOf(p))], ['Balance', money(balance(p))]];
                $('#invGrid').html(info.map(function(x) { return '<div><span>' + x[0] + ' : </span><b> ' + esc(x[1]) + '</b></div>'; }).join(''));
                $('#invLines tbody').html(invoiceLines(p).map(function(l) { return '<tr><td>' + esc(l[0]) + '</td><td class="num">' + num(l[1]) + '</td><td class="num">' + money(l[2]) + '</td><td class="num">' + money(l[3]) + '</td></tr>'; }).join(''));
                $('#invLines tfoot').html('<tr><td colspan="3">Total (USD)' + (p.m === CUR ? ', to date' : '') + '</td><td class="num">' + money(p.amount) + '</td></tr>' +
                    (inv ? inv.payments.map(function(x) { return '<tr><td colspan="3" class="font-weight-normal">Payment ' + esc(x.ref) + ', ' + noYear(x.on) + '</td><td class="num font-weight-normal">-' + money(x.amount) + '</td></tr>'; }).join('') + '<tr><td colspan="3">Balance due</td><td class="num">' + money(balance(p)) + '</td></tr>' : ''));
                $('#invHistory').html(p.history.length ? p.history.slice().reverse().map(function(h) { return '<li>' + esc(h.text) + ' <span class="fh-meta"> ' + fmtDay(h.on) + '</span></li>'; }).join('') : '<li class="text-muted">Accruing. The month closes on ' + fmtDay(lastOfMonth(p.m)) + '.</li>');
                var next = s === 'Ready to Invoice' ? 'issue' : (inv && balance(p) > 0 ? 'pay' : '');
                $('#invAction').toggle(!!next).data('act', next).text(next === 'issue' ? 'Issue Invoice' : 'Record Payment');
                $('#invModal').modal('show');
            }
            $('#billTable').on('click', '.js-view', function() { openInvoice(rowOf(this)); });
            $('#invAction').on('click', function() { var p = viewing, a = $(this).data('act'); $('#invModal').one('hidden.bs.modal', function() { openAct(a, p); }).modal('hide'); });
            $('#invDownload').on('click', function() {
                var p = viewing;
                if (!p) { return; }
                var inv = p.invoice, rows = [['Invoice', inv ? inv.ref : 'Preview'], ['Client', p.client, BILLING[p.client].contact], ['Period', MONTH[p.m].long], ['Invoice Date', inv ? inv.issued : ''], ['Due', inv ? inv.due : ''], ['PO', inv ? inv.po : ''], [], ['Line', 'Quantity', 'Unit (USD)', 'Amount (USD)']];
                invoiceLines(p).forEach(function(l) { rows.push([l[0], l[1], l[2].toFixed(4), l[3].toFixed(2)]); });
                rows.push(['Total', '', '', p.amount.toFixed(2)], ['Received', '', '', paidOf(p).toFixed(2)], ['Balance', '', '', balance(p).toFixed(2)]);
                download(rows, 'hbg-invoice-' + (inv ? inv.ref : p.client + '-' + p.period) + '.csv');
            });

            /* =====================================================
            ACTIONS
            ===================================================== */
            var acting = null;
            function openAct(kind, p) {
                acting = { kind: kind, p: p };
                var B = BILLING[p.client], inv = p.invoice;
                $('#actTitle').text({ issue: 'Issue Invoice', pay: 'Record Payment', remind: 'Send Reminder' }[kind]);
                $('#actSub').text(p.client + ' · ' + MONTH[p.m].long + (inv ? ' · ' + inv.ref : ''));
                $('#fIssue').toggle(kind === 'issue'); $('#fPay').toggle(kind === 'pay');
                $('#actModal .is-invalid').removeClass('is-invalid'); $('#actNote').val('');
                if (kind === 'issue') {
                    $('#issueDate').val(TODAY); $('#issuePo').val(''); $('#poStar').toggle(B.po);
                    $('#actText').html('Bills <b>' + money(p.amount) + '</b> for ' + num(p.appr) + ' approved completes, due in ' + CLIENTS[p.client].terms + ' days. It goes to ' + esc(B.contact) + '.');
                }
                if (kind === 'pay') {
                    $('#payAmount').val(balance(p).toFixed(2)); $('#payDate').val(TODAY); $('#payRef').val('');
                    $('#actText').html('Balance due <b>' + money(balance(p)) + '</b> on ' + esc(inv.ref) + '. A smaller amount is recorded as a part payment.');
                }
                if (kind === 'remind') {
                    var late = daysBetween(inv.due, TODAY);
                    $('#actText').html('Sends ' + esc(B.contact) + ' a reminder for <b>' + money(balance(p)) + '</b> on ' + esc(inv.ref) + (late > 0 ? ', ' + late + ' days past due.' : ', due ' + fmtDay(inv.due) + '.') + (inv.reminders ? ' ' + inv.reminders + ' reminder' + (inv.reminders === 1 ? ' has' : 's have') + ' already gone out.' : ''));
                }
                $('#actOk').text({ issue: 'Issue Invoice', pay: 'Record Payment', remind: 'Send Reminder' }[kind]);
                $('#actModal').modal('show');
            }
            $('#billTable').on('click', '.js-act', function() { openAct($(this).data('act'), rowOf(this)); });
            $('#payAmount').on('input', function() { $(this).removeClass('is-invalid'); });
            $('#actOk').on('click', function() {
                if (!acting) { return; }
                var k = acting.kind, p = acting.p, B = BILLING[p.client], note = $.trim($('#actNote').val()), ok = true;
                var need = function(sel, bad) { $(sel).toggleClass('is-invalid', bad); if (bad) { ok = false; } };
                if (k === 'issue') {
                    var d = $('#issueDate').val();
                    need('#issueDate', !d || d <= lastOfMonth(p.m) || d > TODAY);
                    need('#issuePo', B.po && !$.trim($('#issuePo').val()));
                }
                if (k === 'pay') {
                    var amt = cents(parseFloat($('#payAmount').val())), pd = $('#payDate').val();
                    var badAmt = !(amt > 0) || amt > balance(p) + 0.005;
                    $('#payAmountError').text(amt > balance(p) + 0.005 ? 'That is more than the balance of ' + money(balance(p)) + '.' : 'Enter the amount received.');
                    need('#payAmount', badAmt); need('#payDate', !pd || pd < p.invoice.issued || pd > TODAY); need('#payRef', !$.trim($('#payRef').val()));
                }
                if (!ok) { return; }
                /* In production: POST /api/finance/client-invoices with { client, period, date, po } · POST /api/finance/client-invoices/{ref}/payments · POST /api/finance/client-invoices/{ref}/reminders */
                if (k === 'issue') {
                    var issued = $('#issueDate').val();
                    p.invoice = { ref: 'HBG-' + p.period.slice(2).replace('-', '') + '-' + B.code, issued: issued, due: addDays(issued, CLIENTS[p.client].terms), po: $.trim($('#issuePo').val()), payments: [], reminders: 0 };
                    p.history.push({ on: issued, text: 'Invoice ' + p.invoice.ref + ' issued by ' + USER + ' and sent to ' + B.contact + (p.invoice.po ? ' against PO ' + p.invoice.po : '') + (note ? ': ' + note : '') });
                }
                if (k === 'pay') {
                    var x = { amount: cents(parseFloat($('#payAmount').val())), on: $('#payDate').val(), ref: $.trim($('#payRef').val()) };
                    p.invoice.payments.push(x);
                    p.history.push({ on: x.on, text: 'Payment of ' + money(x.amount) + ' recorded by ' + USER + ', reference ' + x.ref + (note ? ': ' + note : '') });
                }
                if (k === 'remind') { p.invoice.reminders += 1; p.history.push({ on: TODAY, text: 'Payment reminder sent to ' + B.contact + ' by ' + USER + (note ? ': ' + note : '') }); }
                acting = null;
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
            $('#exportBilling').on('click', function() {
                var rows = [['Client', 'Period', 'HBG Completes', 'Client Approved', 'Rejected', 'Approved Revenue', 'Reconciliation Status', 'Invoice Reference', 'PO', 'Invoice Date', 'Due', 'Received', 'Balance', 'Invoice Status']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(p) {
                    var inv = p.invoice;
                    rows.push([p.client, p.period, p.rec, p.appr, p.rej, p.amount.toFixed(2), p.recon, inv ? inv.ref : '', inv ? inv.po : '', inv ? inv.issued : '', inv ? inv.due : '', paidOf(p).toFixed(2), balance(p).toFixed(2), status(p)]);
                });
                download(rows, 'hbg-client-billing.csv');
            });

            /* Deep links: ?client=Toluna, ?period=2026-09. Opens on everything not fully paid */
            var params = new URLSearchParams(window.location.search);
            $('#statusFilter').val('open');
            if (params.get('client') && CLIENTS[params.get('client')]) { $('#clientFilter').val(params.get('client')); }
            if (params.get('period')) { $('#periodFilter').val(params.get('period')); $('#statusFilter').val(''); }
            redraw();
        });
    </script>

<?php include("../footer.php") ?>