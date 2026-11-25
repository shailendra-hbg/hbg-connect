<?php include("../header.php") ?>
<?php include("../sidebar.php") ?>

    <div class="content-wrapper">

        <div class="content clients-list supplier-payments">

            <div class="card payslip-card position-relative flex-fill p-3 client-context">
                <div class="d-flex justify-content-between align-items-center flex-wrap">
                    <div class="client-info d-flex align-items-center mb-2 mb-lg-0">
                        <div class="section-icon purple"> <i class="fas fa-hand-holding-usd"></i> </div>
                        <div>
                            <h6 class="client-name mb-0">Supplier Payments</h6>
                            <div class="client-meta"> One payable per supplier per month. Completes become payable once each client reconciles the month; rejected completes are deducted. All amounts in USD. </div>
                        </div>
                    </div>
                    <div class="context-actions d-flex align-items-center flex-wrap">
                        <button id="exportPay" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-download"></i> Export
                        </button>
                        <a href="transactions.php?period=all" class="btn btn-light-custom btn-sm mr-2">
                            <i class="fas fa-exchange-alt"></i> Transactions
                        </a>
                        <a href="reconciliation.php" class="btn btn-primary border-radius btn-sm">
                            <i class="fas fa-balance-scale"></i> Reconciliation
                        </a>
                    </div>
                </div>
            </div>

            <!-- SUMMARY -->
            <div class="row">
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Approved, Not Paid </div>
                            <div class="summary-value" id="sumApproved"> $0 </div>
                            <div class="summary-change" id="sumApprovedSub"></div>
                            <div class="summary-icon primary"><i class="fas fa-file-invoice-dollar"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Waiting on Reconciliation </div>
                            <div class="summary-value" id="sumPending"> $0 </div>
                            <div class="summary-change" id="sumPendingSub"></div>
                            <div class="summary-icon warning"><i class="fas fa-hourglass-half"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> On Hold </div>
                            <div class="summary-value" id="sumHold"> $0 </div>
                            <div class="summary-change" id="sumHoldSub"></div>
                            <div class="summary-icon danger"><i class="fas fa-pause-circle"></i></div>
                        </div>
                    </div>
                </div>
                <div class="col-xl-3 col-md-6">
                    <div class="card payslip-card position-relative flex-fill p-3 summary-card">
                        <div class="card-body p-0">
                            <div class="summary-label"> Paid, Last 90 Days </div>
                            <div class="summary-value" id="sumPaid"> $0 </div>
                            <div class="summary-change" id="sumPaidSub"></div>
                            <div class="summary-icon green"><i class="fas fa-check-circle"></i></div>
                        </div>
                    </div>
                </div>
            </div>

            <div class="card payslip-card position-relative flex-fill p-0 custom-card">
                <div class="card-header d-flex justify-content-between align-items-center flex-wrap">
                    <div class="section-heading d-flex">
                        <div class="section-icon green"> <i class="fas fa-list-alt"></i> </div>
                        <div>
                            <h3 class="card-title">Supplier Payables</h3>
                            <div class="section-subtitle" id="paySub"></div>
                        </div>
                    </div>
                </div>
                <div class="filter-row">
                    <div class="row">
                        <div class="col-lg-3 mb-2 mb-lg-0">
                            <div class="input-group input-group-md">
                                <input id="paySearch" class="form-control" placeholder="Payable, supplier, invoice, payment ref...">
                                <span class="input-group-append">
                                    <button class="btn btn-outline-theme btn-sm" id="searchBtn"><i class="fas fa-search"></i></button>
                                </span>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-6 mb-2 mb-lg-0">
                            <select id="periodFilter" class="custom-select"><option value=""> All Periods </option></select>
                        </div>
                        <div class="col-lg-3 col-md-6 mb-2 mb-lg-0">
                            <select id="supplierFilter" class="custom-select"><option value=""> All Suppliers </option></select>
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
                <div class="bulk-bar" id="bulkBar">
                    <strong id="bulkCount">0 selected</strong>
                    <button type="button" class="btn btn-light-custom btn-sm js-bulk" data-act="schedule"><i class="fas fa-calendar-check"></i> Schedule Payment</button>
                    <button type="button" class="btn btn-light-custom btn-sm js-bulk" data-act="paid"><i class="fas fa-check"></i> Mark Paid</button>
                    <button type="button" class="btn btn-link btn-sm" id="clearSel">Clear selection</button>
                </div>
                <div class="table-responsive">
                    <table id="payTable" class="table custom-table fin-table pay-table">
                        <thead>
                            <tr>
                                <th class="sel-col"><input type="checkbox" id="selAll" title="Select all payables on this page that can be scheduled or paid"></th>
                                <th>Payable</th>
                                <th>Supplier</th>
                                <th class="num">Completes</th>
                                <th class="num">Amount</th>
                                <th>Supplier Invoice</th>
                                <th>Due</th>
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
        STATEMENT MODAL
    ========================================================= -->
    <div class="modal fade" id="stmtModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title mb-2" id="stmtTitle">Payable</h5>
                        <small class="text-muted" id="stmtSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="detail-grid mb-3" id="stmtGrid"></div>
                    <div class="section-subtitle font-weight-bold mb-2">By client</div>
                    <div class="table-responsive mb-3">
                        <table class="table statement-table" id="stmtTable">
                            <thead><tr><th>Client</th><th>Reconciliation</th><th class="num">HBG Completes</th><th class="num">Rejected, Not Paid</th><th class="num">Payable</th><th class="num">Avg CPI</th><th class="num">Amount</th></tr></thead>
                            <tbody></tbody>
                            <tfoot></tfoot>
                        </table>
                    </div>
                    <div class="section-subtitle font-weight-bold mb-2">History</div>
                    <ul class="pay-history" id="stmtHistory"></ul>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-light-custom btn-sm mr-auto" id="stmtStatement"><i class="fas fa-file-download"></i> Download Statement</button>
                    <button type="button" class="btn btn-light-custom btn-sm" data-dismiss="modal"> Close </button>
                </div>
            </div>
        </div>
    </div>

    <!-- =========================================================
        ACTION MODAL (record invoice, schedule, mark paid, hold, release)
    ========================================================= -->
    <div class="modal fade" id="actModal" tabindex="-1">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <div>
                        <h5 class="modal-title" id="actTitle">Update Payable</h5>
                        <small class="text-muted" id="actSub"></small>
                    </div>
                    <button type="button" class="close" data-dismiss="modal"> <span>&times;</span> </button>
                </div>
                <div class="modal-body">
                    <div class="small mb-3" id="actText"></div>
                    <div class="form-row" id="fInvoice">
                        <div class="form-group col-md-6">
                            <label for="invRef">Supplier invoice number <span class="text-danger">*</span></label>
                            <input id="invRef" class="form-control">
                            <div class="invalid-feedback">Enter the supplier's invoice number.</div>
                        </div>
                        <div class="form-group col-md-6">
                            <label for="invAmount">Invoice amount <span class="text-danger">*</span></label>
                            <div class="input-group">
                                <div class="input-group-prepend"><span class="input-group-text">$</span></div>
                                <input type="number" id="invAmount" class="form-control" step="0.01" min="0">
                                <div class="invalid-feedback">Enter the amount on the invoice.</div>
                            </div>
                        </div>
                        <div class="col-12" id="invCheck"></div>
                    </div>
                    <div class="form-row" id="fSchedule">
                        <div class="form-group col-md-6">
                            <label for="payDate">Payment date <span class="text-danger">*</span></label>
                            <input type="date" id="payDate" class="form-control">
                            <div class="invalid-feedback">Pick today or a later date.</div>
                        </div>
                        <div class="form-group col-md-6">
                            <label for="payMethod">Method</label>
                            <select id="payMethod" class="custom-select">
                                <option>Wire (USD)</option>
                                <option>ACH</option>
                                <option>Internal transfer</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-group" id="fPaid">
                        <label for="payRef">Payment reference <span class="text-danger">*</span></label>
                        <input id="payRef" class="form-control" placeholder="Bank or ERP reference">
                        <div class="invalid-feedback">Enter the payment reference.</div>
                    </div>
                    <div class="form-group mb-0" id="fReason">
                        <label for="actReason">Reason <span class="text-danger">*</span></label>
                        <textarea id="actReason" class="form-control" rows="2" style="height:auto"></textarea>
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
            SAMPLE DATA (DEMO) — the same monthly client x supplier totals as the Finance Dashboard
            In production: GET /api/finance/supplier-payables?period=&supplier=&status=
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
            /* Payment terms and method per supplier. HBG Owned Panel is internal: its cost funds panel incentives */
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
            /* Completes the supplier reported for a month where it differs from HBG (from the reconciliation records) */
            var SUP_REPORTED = { 'SUP-000002|2026-09': 8 };
            /* Supplier invoices for last month not yet received */
            var NO_INVOICE = ['SUP-000003', 'SUP-000005'];
            var FIN_USERS = ['Anita S.', 'Rahul M.'];

            function esc(s) { return $('<div>').text(s == null ? '' : s).html(); }
            function num(v) { return Number(v || 0).toLocaleString(); }
            function money(v, dp) { dp = dp == null ? 2 : dp; return (v < 0 ? '-$' : '$') + Math.abs(Number(v || 0)).toLocaleString(undefined, { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
            function fmtDay(s) { return new Date(s + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
            function swatch(sup) { return '<span style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:5px;background:' + SUP_COLOR[sup] + '"></span>'; }
            function lastOfMonth(i) { return addDays(MONTH[i].key + '-01', MONTH[i].days - 1); }
            function cents(v) { return Math.round(v * 100) / 100; }

            /* =====================================================
            PAYABLES: one per supplier per month for the last SHOW_MONTHS closed months plus the current one
            ===================================================== */
            var PAYABLES = [], prnd = seeded('supplier-payments');
            for (var mi = CUR - SHOW_MONTHS; mi <= CUR; mi++) {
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
                    var p = {
                        id: 'SP-' + M.key.slice(2).replace('-', '') + '-' + P.code, m: mi, period: M.key, sup: k, lines: lines,
                        rec: sum('rec'), pay: sum('pay'), reported: sum('rec') + (SUP_REPORTED[k + '|' + M.key] || 0), amount: cents(sum('cost')),
                        approved: 0, pending: 0, scheduled: null, paid: 0, paidOn: '', payRef: '', hold: false, holdReason: '',
                        invoice: null, due: mi === CUR ? '' : due, history: []
                    };
                    lines.forEach(function(l) { if (l.recon === 'Reconciled') { p.approved += l.cost; } else if (mi < CUR) { p.pending += l.cost; } });
                    p.approved = cents(p.approved); p.pending = cents(p.pending);
                    /* The supplier's own invoice usually arrives within a week of month end; the internal panel needs none */
                    if (mi < CUR && !P.internal && !(mi === CUR - 1 && NO_INVOICE.indexOf(k) > -1)) {
                        var invOn = addDays(monthEnd, 2 + Math.floor(prnd() * 6));
                        p.invoice = { ref: 'INV-' + P.code + '-' + M.key.replace('-', ''), amount: k === 'SUP-000002' && mi === CUR - 1 ? cents(p.amount + 8 * p.amount / p.pay) : p.amount, on: invOn };
                        p.history.push({ on: invOn, text: 'Supplier invoice ' + p.invoice.ref + ' received for ' + money(p.invoice.amount) });
                    }
                    if (mi < CUR) { p.history.unshift({ on: addDays(monthEnd, 1), text: 'Payable created for ' + num(p.pay) + ' payable completes' }); }
                    if (mi <= CUR - 2) {
                        /* Paid the day before it was due, except Rewards Republic's last full month, held since its suspension */
                        if (k === 'SUP-000008' && mi === CUR - 2) { p.hold = true; p.holdReason = 'Supplier suspended on Oct 10 for fraud. Payment held until the quality review closes.'; p.history.push({ on: '2026-10-10', text: 'Put on hold by Rahul M.: ' + p.holdReason }); }
                        else {
                            var ref = (P.internal ? 'JRNL-' : 'PMT-') + M.key.replace('-', '') + '-' + P.code;
                            p.paid = p.amount; p.paidOn = addDays(due, -1); p.payRef = ref;
                            p.history.push({ on: addDays(due, -6), text: 'Scheduled for ' + fmtDay(addDays(due, -1)) + ' by ' + FIN_USERS[mi % 2] + ' (' + P.method + ')' });
                            p.history.push({ on: p.paidOn, text: 'Paid ' + money(p.paid) + ', reference ' + ref });
                        }
                    }
                    if (mi === CUR - 1 && k === 'SUP-000008') { p.hold = true; p.holdReason = 'Supplier suspended on Oct 10 for fraud. Payment held until the quality review closes.'; p.history.push({ on: '2026-10-10', text: 'Put on hold by Rahul M.: ' + p.holdReason }); }
                    PAYABLES.push(p);
                });
            }

            function status(p) {
                if (p.m === CUR) { return 'Accruing'; }
                if (p.hold) { return 'On Hold'; }
                var total = p.approved + p.pending;
                if (p.paid >= total - 0.005) { return 'Paid'; }
                if (p.scheduled) { return 'Scheduled'; }
                if (p.paid > 0) { return 'Part Paid'; }
                if (p.approved > 0 && p.pending > 0) { return 'Part Approved'; }
                return p.pending > 0 ? 'Pending Reconciliation' : 'Approved';
            }
            var STATUS_CLASS = { 'Accruing': 'i-none', 'On Hold': 'i-hold', 'Paid': 'i-paid', 'Scheduled': 'i-sent', 'Part Paid': 'i-approved', 'Part Approved': 'i-approved', 'Approved': 'i-approved', 'Pending Reconciliation': 'i-pending' };
            /* What can be paid now: the approved part not yet paid or scheduled */
            function payableNow(p) { return p.m < CUR && !p.hold ? cents(p.approved - p.paid) : 0; }
            function canSchedule(p) { return payableNow(p) > 0 && !p.scheduled && (p.invoice || SUP_PAY[p.sup].internal); }
            function canPay(p) { return !!p.scheduled; }
            function selectable(p) { return canSchedule(p) || canPay(p); }

            /* Filter options */
            for (var fi = CUR; fi >= CUR - SHOW_MONTHS; fi--) { $('#periodFilter').append(new Option(MONTH[fi].long + (fi === CUR ? ' (accruing)' : ''), MONTH[fi].key)); }
            $.each(SUPPLIERS, function(k, s) { $('#supplierFilter').append(new Option(s.name, k)); });
            Object.keys(STATUS_CLASS).forEach(function(s) { $('#statusFilter').append(new Option(s, s)); });

            /* =====================================================
            DATATABLE
            ===================================================== */
            var selected = {};
            var table = $('#payTable').DataTable({
                data: PAYABLES,
                pageLength: 10,
                scrollX: true,
                lengthChange: false,
                autoWidth: false,
                order: [[1, 'desc']],
                rowId: 'id',
                columns: [
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, p) { return selectable(p) ? '<input type="checkbox" class="js-sel"' + (selected[d] ? ' checked' : '') + '>' : ''; } },
                    { data: 'period', render: function(d, t, p) { return t === 'display' ? '<span class="resp-id">' + p.id + '</span><div class="sub-value">' + MONTH[p.m].long + '</div>' : d + ' ' + p.id; } },
                    { data: 'sup', render: function(d, t) { return t === 'display' ? '<span class="pay-sup">' + swatch(d) + esc(SUPPLIERS[d].name) + '</span><div class="sub-value">Net ' + SUP_PAY[d].terms + ' · ' + SUP_PAY[d].method + '</div>' : SUPPLIERS[d].name; } },
                    { data: 'pay', className: 'num', render: function(d, t, p) {
                        if (t !== 'display') { return d; }
                        var diff = p.reported - p.rec;
                        return num(d) + '<div class="sub-value">of ' + num(p.rec) + ' · ' + num(p.rec - d) + ' not paid</div>' + (diff ? '<div class="sub-value margin-low">supplier reports ' + (diff > 0 ? '+' : '') + diff + '</div>' : ''); } },
                    { data: 'amount', className: 'num', render: function(d, t, p) {
                        if (t !== 'display') { return d; }
                        var st = status(p), split = '';
                        if (st === 'Accruing') { split = 'to date, not yet payable'; }
                        else if (p.paid > 0 && p.paid < d - 0.005) { split = money(p.paid) + ' paid'; }
                        else if (p.pending > 0 && p.approved > 0) { split = money(p.approved) + ' approved · ' + money(p.pending) + ' pending'; }
                        return '<b>' + money(d) + '</b>' + (split ? '<span class="pay-split">' + split + '</span>' : ''); } },
                    { data: 'id', render: function(d, t, p) {
                        var inv = p.invoice;
                        if (t !== 'display') { return inv ? inv.ref : ''; }
                        if (SUP_PAY[p.sup].internal) { return '<span class="text-muted small">Not needed (internal)</span>'; }
                        if (p.m === CUR) { return '<span class="text-muted small">After month end</span>'; }
                        if (!inv) { return '<div class="small inv-missing"><i class="fas fa-exclamation-circle"></i> Not received</div>'; }
                        var off = cents(inv.amount - p.amount);
                        return '<div class="small">' + esc(inv.ref) + '</div><div class="sub-value' + (Math.abs(off) >= 0.01 ? ' margin-low' : '') + '">' + money(inv.amount) + (Math.abs(off) >= 0.01 ? ', ' + (off > 0 ? '+' : '') + money(off) + ' vs HBG' : ' · matches') + '</div>'; } },
                    { data: 'due', render: function(d, t, p) {
                        if (t !== 'display') { return d || '9999'; }
                        if (!d) { return '<div class="text-muted small">' + fmtDay(lastOfMonth(p.m)) + ' month end</div>'; }
                        var st = status(p), left = daysBetween(TODAY, d), note = '';
                        if (st === 'Paid') { note = 'paid ' + fmtDay(p.paidOn).replace(/, \d{4}$/, ''); }
                        else if (p.scheduled) { note = 'scheduled ' + fmtDay(p.scheduled.on).replace(/, \d{4}$/, ''); }
                        else if (st !== 'On Hold') { note = left < 0 ? '<div class="margin-low">' + -left + ' days late</div>' : 'in ' + left + ' days'; }
                        return '<div class="small" style="white-space:nowrap">' + fmtDay(d) + '</d>' + (note ? '<div class="sub-value">' + note + '</div>' : ''); } },
                    { data: 'id', render: function(d, t, p) {
                        var st = status(p);
                        if (t !== 'display') { return st; }
                        return '<span class="status-badge ' + STATUS_CLASS[st] + '">' + st + '</span>' + (st === 'Paid' && p.payRef ? '<div class="sub-value">' + esc(p.payRef) + '</div>' : '') + (p.hold ? '<div class="sub-value">' + esc(p.holdReason.split('.')[0]) + '</div>' : ''); } },
                    { data: 'id', orderable: false, searchable: false, render: function(d, t, p) {
                        var st = status(p), items = '<button type="button" class="dropdown-item js-view"><i class="fas fa-eye"></i> View Statement</button>';
                        if (p.m < CUR && !p.invoice && !SUP_PAY[p.sup].internal) { items += '<button type="button" class="dropdown-item js-act" data-act="invoice"><i class="fas fa-file-invoice"></i> Record Supplier Invoice</button>'; }
                        if (canSchedule(p)) { items += '<button type="button" class="dropdown-item js-act" data-act="schedule"><i class="fas fa-calendar-check"></i> Schedule Payment</button>'; }
                        if (canPay(p)) { items += '<button type="button" class="dropdown-item js-act" data-act="paid"><i class="fas fa-check"></i> Mark Paid</button>'; }
                        if (p.m < CUR && st !== 'Paid') { items += p.hold ? '<button type="button" class="dropdown-item js-act" data-act="release"><i class="fas fa-play-circle"></i> Release Hold</button>' : '<button type="button" class="dropdown-item text-danger js-act" data-act="hold"><i class="fas fa-pause-circle"></i> Put on Hold</button>'; }
                        return '<div class="dropdown"><button type="button" class="btn btn-sm action-btn dropdown-toggle" data-toggle="dropdown"></button><div class="dropdown-menu dropdown-menu-right">' + items + '</div></div>'; } }
                ],
                dom: 'rt' + '<"datatable-footer row align-items-center"' + '<"col-md-6"i>' + '<"col-md-6"p>' + '>',
                language: {
                    emptyTable: 'No supplier payables.',
                    zeroRecords: 'No payables match the selected filters.',
                    info: 'Showing _START_ to _END_ of _TOTAL_ payables',
                    infoEmpty: 'Showing 0 payables',
                    infoFiltered: '',
                    paginate: { previous: '<i class="fas fa-chevron-left"></i>', next: '<i class="fas fa-chevron-right"></i>' }
                }
            });
            function rowOf(el) { return table.row($(el).closest('tr')).data(); }
            function byId(id) { return PAYABLES.filter(function(p) { return p.id === id; })[0]; }

            /* Filters */
            function passes(p) {
                var per = $('#periodFilter').val(), s = $('#supplierFilter').val(), st = $('#statusFilter').val(), cur = status(p);
                if (per && p.period !== per) { return false; }
                if (s && p.sup !== s) { return false; }
                if (st === 'open') { return cur !== 'Paid' && cur !== 'Accruing'; }
                if (st && cur !== st) { return false; }
                return true;
            }
            $.fn.dataTable.ext.search.push(function(settings, data, index, p) { return settings.nTable.id !== 'payTable' || passes(p); });
            function redraw() { table.rows().invalidate(); table.draw(false); renderSummary(); renderBulk(); }
            $('#periodFilter, #supplierFilter, #statusFilter').on('change', function() { selected = {}; redraw(); });
            var searchTimer;
            $('#paySearch').on('input', function() { var v = this.value; clearTimeout(searchTimer); searchTimer = setTimeout(function() { table.search(v); redraw(); }, 300); });
            $('#searchBtn').on('click', function() { table.search($('#paySearch').val()); redraw(); });
            $('#resetFilters').on('click', function() { clearTimeout(searchTimer); $('#paySearch').val(''); $('#periodFilter, #supplierFilter').val(''); $('#statusFilter').val('open'); selected = {}; table.search(''); redraw(); });

            /* Summary: what is owed now, whatever the filters, except the supplier filter */
            function renderSummary() {
                var s = $('#supplierFilter').val(), list = PAYABLES.filter(function(p) { return !s || p.sup === s; });
                var appr = list.filter(function(p) { return payableNow(p) > 0; }), apprSum = appr.reduce(function(t, p) { return t + payableNow(p); }, 0);
                var sched = list.filter(function(p) { return p.scheduled; }), schedSum = sched.reduce(function(t, p) { return t + p.scheduled.amount; }, 0);
                var nextDue = appr.filter(function(p) { return !p.scheduled; }).map(function(p) { return p.due; }).sort()[0];
                $('#sumApproved').text(money(apprSum, 0)); $('#sumApprovedSub').text(appr.length ? appr.length + ' payable' + (appr.length === 1 ? '' : 's') + (schedSum ? ' · ' + money(schedSum, 0) + ' scheduled' : '') + (nextDue ? ' · next due ' + fmtDay(nextDue).replace(/, \d{4}$/, '') : '') : 'nothing waiting to be paid');
                var pend = list.filter(function(p) { return p.pending > 0 && p.m < CUR && !p.hold; }), pendSum = pend.reduce(function(t, p) { return t + p.pending; }, 0);
                var waits = []; pend.forEach(function(p) { p.lines.forEach(function(l) { if (l.recon !== 'Reconciled' && waits.indexOf(l.client) < 0) { waits.push(l.client); } }); });
                $('#sumPending').text(money(pendSum, 0)); $('#sumPendingSub').text(pendSum ? 'waits on ' + waits.join(', ') + ' for ' + MONTH[CUR - 1].long : 'every closed month is reconciled');
                var hold = list.filter(function(p) { return p.hold; }), holdSum = hold.reduce(function(t, p) { return t + p.amount - p.paid; }, 0);
                $('#sumHold').text(money(holdSum, 0)); $('#sumHoldSub').text(hold.length ? hold.map(function(p) { return SUPPLIERS[p.sup].name + ' ' + MONTH[p.m].label; }).join(', ') : 'no payables on hold');
                var since = addDays(TODAY, -90), paid = list.filter(function(p) { return p.paid > 0 && p.paidOn >= since; }), paidSum = paid.reduce(function(t, p) { return t + p.paid; }, 0);
                $('#sumPaid').text(money(paidSum, 0)); $('#sumPaidSub').text(paid.length + ' payment' + (paid.length === 1 ? '' : 's') + ' since ' + fmtDay(since).replace(/, \d{4}$/, ''));
                var accr = list.filter(function(p) { return p.m === CUR; }).reduce(function(t, p) { return t + p.amount; }, 0);
                $('#paySub').text(MONTH[CUR].long + ' is accruing ' + money(accr, 0) + ' so far and becomes payable after month end and reconciliation.');
            }

            /* =====================================================
            SELECTION AND BULK
            ===================================================== */
            function renderBulk() {
                var n = Object.keys(selected).length;
                $('#bulkBar').toggleClass('show', n > 0); $('#bulkCount').text(n + ' selected');
                var vis = $('#payTable tbody .js-sel');
                $('#selAll').prop('checked', vis.length > 0 && vis.filter(':checked').length === vis.length);
            }
            table.on('draw', renderBulk);
            $('#payTable').on('change', '.js-sel', function() { var p = rowOf(this); if (this.checked) { selected[p.id] = 1; } else { delete selected[p.id]; } renderBulk(); });
            $('#selAll').on('change', function() {
                var on = this.checked;
                table.rows({ page: 'current', search: 'applied' }).data().each(function(p) { if (!selectable(p)) { return; } if (on) { selected[p.id] = 1; } else { delete selected[p.id]; } });
                $('#payTable tbody .js-sel').prop('checked', on); renderBulk();
            });
            $('#clearSel').on('click', function() { selected = {}; $('#payTable .js-sel').prop('checked', false); renderBulk(); });

            /* =====================================================
            ACTIONS
            ===================================================== */
            var act = null;
            var ACT = {
                invoice: { title: 'Record Supplier Invoice', ok: 'Save Invoice', fields: ['#fInvoice'] },
                schedule: { title: 'Schedule Payment', ok: 'Schedule', fields: ['#fSchedule'] },
                paid: { title: 'Mark Paid', ok: 'Mark Paid', fields: ['#fPaid'] },
                hold: { title: 'Put on Hold', ok: 'Put on Hold', fields: ['#fReason'] },
                release: { title: 'Release Hold', ok: 'Release', fields: ['#fReason'] }
            };
            function openAct(kind, rows) {
                if (kind === 'schedule') { rows = rows.filter(canSchedule); }
                if (kind === 'paid') { rows = rows.filter(canPay); }
                if (!rows.length) { return; }
                act = { kind: kind, rows: rows };
                var one = rows.length === 1 ? rows[0] : null, total = rows.reduce(function(t, p) { return t + (kind === 'paid' ? p.scheduled.amount : (kind === 'schedule' ? payableNow(p) : p.amount - p.paid)); }, 0);
                $('#actTitle').text(ACT[kind].title); $('#actOk').text(ACT[kind].ok).toggleClass('btn-danger', kind === 'hold').toggleClass('btn-primary', kind !== 'hold');
                $('#actSub').text(one ? one.id + ' · ' + SUPPLIERS[one.sup].name + ' · ' + MONTH[one.m].long : rows.length + ' payables · ' + money(total));
                $('#fInvoice, #fSchedule, #fPaid, #fReason').hide(); ACT[kind].fields.forEach(function(f) { $(f).show(); });
                $('#actModal .is-invalid').removeClass('is-invalid'); $('#invRef, #invAmount, #payRef, #actReason').val(''); $('#invCheck').empty();
                var text = {
                    invoice: 'HBG owes <b>' + money(one ? one.amount : 0) + '</b> for ' + num(one ? one.pay : 0) + ' payable completes. The invoice is checked against this amount.',
                    schedule: 'Pays the approved amount, <b>' + money(total) + '</b>.' + (rows.some(function(p) { return p.pending > 0; }) ? ' Completes still waiting on client reconciliation are paid later, on a second run.' : '') + ' The payment goes to finance for release.',
                    paid: 'Records <b>' + money(total) + '</b> as paid. Use the bank or ERP reference so the payment can be traced.',
                    hold: 'No payment goes out while the payable is on hold. Any scheduled payment is cancelled.',
                    release: 'The payable can be scheduled again. Held since: ' + esc(one ? one.holdReason : '')
                }[kind];
                $('#actText').html(text);
                if (kind === 'schedule') {
                    var dues = rows.map(function(p) { return p.due; }).sort(), d = dues[0] > TODAY ? addDays(dues[0], -1) : TODAY;
                    $('#payDate').val(d < TODAY ? TODAY : d); $('#payMethod').val(one ? SUP_PAY[one.sup].method : 'Wire (USD)');
                }
                $('#actModal').modal('show');
            }
            $('.js-bulk').on('click', function() { openAct($(this).data('act'), PAYABLES.filter(function(p) { return selected[p.id]; })); });
            $('#payTable').on('click', '.js-act', function() { openAct($(this).data('act'), [rowOf(this)]); });
            $('#invAmount').on('input', function() {
                var p = act && act.rows[0], v = parseFloat(this.value);
                if (!p || !isFinite(v)) { $('#invCheck').empty(); return; }
                var off = cents(v - p.amount);
                $('#invCheck').html(Math.abs(off) < 0.01 ? '<div class="alert alert-light border small py-2"><i class="fas fa-check-circle text-success mr-1"></i> Matches HBG\'s amount.</div>'
                    : '<div class="alert alert-warning small py-2"><i class="fas fa-exclamation-triangle mr-1"></i> ' + (off > 0 ? '+' : '') + money(off) + ' against HBG\'s ' + money(p.amount) + '. HBG pays its own reconciled amount; raise the difference with the supplier.</div>');
            });
            $('#actOk').on('click', function() {
                if (!act) { return; }
                var k = act.kind, ok = true;
                var need = function(sel, bad) { $(sel).toggleClass('is-invalid', bad); if (bad) { ok = false; } };
                if (k === 'invoice') { need('#invRef', !$.trim($('#invRef').val())); need('#invAmount', !(parseFloat($('#invAmount').val()) > 0)); }
                if (k === 'schedule') { need('#payDate', !$('#payDate').val() || $('#payDate').val() < TODAY); }
                if (k === 'paid') { need('#payRef', !$.trim($('#payRef').val())); }
                if (k === 'hold' || k === 'release') { need('#actReason', !$.trim($('#actReason').val())); }
                if (!ok) { return; }
                /* In production: POST /api/finance/supplier-payables/{id}/{invoice|schedule|pay|hold|release} */
                act.rows.forEach(function(p) {
                    if (k === 'invoice') { p.invoice = { ref: $.trim($('#invRef').val()), amount: cents(parseFloat($('#invAmount').val())), on: TODAY }; p.history.push({ on: TODAY, text: 'Supplier invoice ' + p.invoice.ref + ' recorded by ' + USER + ' for ' + money(p.invoice.amount) }); }
                    if (k === 'schedule') { p.scheduled = { amount: payableNow(p), on: $('#payDate').val(), method: $('#payMethod').val() }; p.history.push({ on: TODAY, text: 'Scheduled ' + money(p.scheduled.amount) + ' for ' + fmtDay(p.scheduled.on) + ' by ' + USER + ' (' + p.scheduled.method + ')' }); }
                    if (k === 'paid') { p.paid = cents(p.paid + p.scheduled.amount); p.paidOn = TODAY; p.payRef = $.trim($('#payRef').val()); p.history.push({ on: TODAY, text: 'Paid ' + money(p.scheduled.amount) + ', reference ' + p.payRef + ', recorded by ' + USER }); p.scheduled = null; }
                    if (k === 'hold') { p.hold = true; p.holdReason = $.trim($('#actReason').val()); if (p.scheduled) { p.scheduled = null; } p.history.push({ on: TODAY, text: 'Put on hold by ' + USER + ': ' + p.holdReason }); }
                    if (k === 'release') { p.hold = false; p.history.push({ on: TODAY, text: 'Hold released by ' + USER + ': ' + $.trim($('#actReason').val()) }); p.holdReason = ''; }
                    delete selected[p.id];
                });
                act = null;
                $('#actModal').modal('hide');
                redraw();
            });

            /* =====================================================
            STATEMENT
            ===================================================== */
            var viewing = null;
            function openStatement(p) {
                viewing = p;
                var st = status(p), P = SUP_PAY[p.sup];
                $('#stmtTitle').text(SUPPLIERS[p.sup].name + ' · ' + MONTH[p.m].long);
                $('#stmtSub').html('<span class="status-badge ' + STATUS_CLASS[st] + '">' + st + '</span> ' + p.id);
                var info = [['Supplier ID', p.sup], ['Terms', 'Net ' + P.terms + ' after month end'], ['Method', P.method], ['Due', p.due ? fmtDay(p.due) : 'After month end'],
                    ['Approved Cost', money(p.approved)], ['Pending Reconciliation', money(p.pending)], ['Paid', p.paid ? money(p.paid) + ' on ' + fmtDay(p.paidOn) : (p.scheduled ? money(p.scheduled.amount) + ' scheduled ' + fmtDay(p.scheduled.on) : 'Not yet')], ['Supplier Invoice', P.internal ? 'Not needed' : (p.invoice ? p.invoice.ref + ' · ' + money(p.invoice.amount) : 'Not received')]];
                $('#stmtGrid').html(info.map(function(x) { return '<div><span>' + x[0] + ' : </span> <b> ' + esc(x[1]) + '</b></div>'; }).join(''));
                var RC = { 'Reconciled': 'c-reconciled', 'In Progress': 'c-progress', 'Discrepancy': 'c-discrepancy', 'In Field': 'c-field' };
                $('#stmtTable tbody').html(p.lines.map(function(l) {
                    return '<tr><td><a href="transactions.php?client=' + encodeURIComponent(l.client) + '&supplier=' + p.sup + '&period=' + p.period + '">' + esc(l.client) + '</a></td><td><span class="status-badge ' + RC[l.recon] + '">' + l.recon + '</span></td>' +
                        '<td class="num">' + num(l.rec) + '</td><td class="num">' + num(l.rec - l.pay) + '</td><td class="num">' + num(l.pay) + '</td><td class="num">' + money(l.pay ? l.cost / l.pay : 0) + '</td><td class="num">' + money(l.cost) + '</td></tr>';
                }).join(''));
                $('#stmtTable tfoot').html('<tr><td colspan="2">Total' + (p.reported !== p.rec ? ' <span class="margin-low small">(supplier reports ' + num(p.reported) + ' completes)</span>' : '') + '</td><td class="num">' + num(p.rec) + '</td><td class="num">' + num(p.rec - p.pay) + '</td><td class="num">' + num(p.pay) + '</td><td class="num">' + money(p.pay ? p.amount / p.pay : 0) + '</td><td class="num">' + money(p.amount) + '</td></tr>');
                $('#stmtHistory').html(p.history.length ? p.history.slice().reverse().map(function(h) { return '<li>' + esc(h.text) + ' <span class="fh-meta"> ' + fmtDay(h.on) + '</span></li>'; }).join('') : '<li class="text-muted">Accruing. The payable is created after ' + fmtDay(lastOfMonth(p.m)) + '.</li>');
                $('#stmtModal').modal('show');
            }
            $('#payTable').on('click', '.js-view', function() { openStatement(rowOf(this)); });
            /* Statement CSV for sending to the supplier */
            $('#stmtStatement').on('click', function() {
                var p = viewing;
                if (!p) { return; }
                var rows = [['Supplier', SUPPLIERS[p.sup].name, p.sup], ['Payable', p.id, MONTH[p.m].long], ['Status', status(p)], [], ['Client', 'Reconciliation', 'HBG Completes', 'Rejected Not Paid', 'Payable Completes', 'Amount (USD)']];
                p.lines.forEach(function(l) { rows.push([l.client, l.recon, l.rec, l.rec - l.pay, l.pay, l.cost.toFixed(2)]); });
                rows.push(['Total', '', p.rec, p.rec - p.pay, p.pay, p.amount.toFixed(2)], ['Approved', '', '', '', '', p.approved.toFixed(2)], ['Pending reconciliation', '', '', '', '', p.pending.toFixed(2)], ['Paid', '', '', '', '', p.paid.toFixed(2)]);
                download(rows, 'hbg-statement-' + p.id + '.csv');
            });
            function download(rows, name) {
                var csv = rows.map(function(row) { return row.map(function(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
                var url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
                var link = document.createElement('a');
                link.href = url; link.download = name;
                document.body.appendChild(link); link.click(); link.remove();
                URL.revokeObjectURL(url);
            }
            $('#exportPay').on('click', function() {
                var rows = [['Payable Reference', 'Supplier ID', 'Supplier', 'Period', 'HBG Completes', 'Supplier Reported', 'Payable Completes', 'Amount', 'Approved', 'Pending Reconciliation', 'Paid', 'Paid On', 'Payment Reference', 'Supplier Invoice', 'Invoice Amount', 'Due', 'Status']];
                table.rows({ search: 'applied', order: 'applied' }).data().each(function(p) {
                    rows.push([p.id, p.sup, SUPPLIERS[p.sup].name, p.period, p.rec, p.reported, p.pay, p.amount.toFixed(2), p.approved.toFixed(2), p.pending.toFixed(2), p.paid.toFixed(2), p.paidOn, p.payRef, p.invoice ? p.invoice.ref : '', p.invoice ? p.invoice.amount.toFixed(2) : '', p.due, status(p)]);
                });
                download(rows, 'hbg-supplier-payables.csv');
            });

            /* Deep links: ?supplier=SUP-000002, ?period=2026-09, ?id=SP-2609-ISL. Opens on everything not fully paid */
            var params = new URLSearchParams(window.location.search);
            $('#statusFilter').val('open');
            if (params.get('supplier') && SUPPLIERS[params.get('supplier')]) { $('#supplierFilter').val(params.get('supplier')); }
            if (params.get('period')) { $('#periodFilter').val(params.get('period')); $('#statusFilter').val(''); }
            var hit = params.get('id') && byId(params.get('id'));
            if (hit) { $('#statusFilter').val(''); $('#paySearch').val(hit.id); table.search(hit.id); }
            redraw();
            if (hit) { openStatement(hit); }
        });
    </script>

<?php include("../footer.php") ?>
